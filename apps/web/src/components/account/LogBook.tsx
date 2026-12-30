'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { logIdSchema, type LogDetailDto, type LogItemDto, type LogPageDto, type TrialQuestion } from '@simbook/types';
import { signInHref, useAccount, useOutbox } from '@/components/account-context';
import { Rich } from '@/components/Tex';
import { api, ApiError, NO_API } from '@/lib/api';
import { fmt } from '@/lib/format';
import { EXAMS, examHref, examKey, reviewHref } from '@/lib/exams';
import { getGrade, getSubject, SUBJECTS } from '@/lib/lessons';

type Item = Pick<LogItemDto, 'subject' | 'exam'>;
type TrialItem = Extract<LogItemDto, { kind: 'thi-thu' }>;

const RESULT: Record<TrialQuestion['result'], { name: string; cls: string }> = {
  dung: { name: 'Đúng', cls: 'is-ok' },
  'mot-phan': { name: 'Đúng một phần', cls: 'is-half' },
  sai: { name: 'Sai', cls: 'is-bad' },
  'chua-tra-loi': { name: 'Chưa trả lời', cls: '' },
};
const time = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

const Time = ({ at }: { at: string }) => <time dateTime={at}>{time.format(new Date(at))}</time>;
const points = (e: TrialItem) => `${fmt(e.score, 2)}/${fmt(e.maxScore, 2)} điểm`;

const examOf = (e: Item) => EXAMS.find((x) => x.subject === e.subject && x.slug === e.exam);
/** Đề đã gỡ khỏi web vẫn đọc được mục cũ */
function nameOf(e: Item): string {
  const subject = SUBJECTS.find((s) => s.id === e.subject);
  const exam = examOf(e);
  return `${subject ? `${subject.title} ${getGrade(subject.grade).no}` : e.subject} · ${exam?.nav ?? e.exam}`;
}

function Verdict({ result }: { result: TrialQuestion['result'] }) {
  return <span className={`log-result ${RESULT[result].cls}`}>{RESULT[result].name}</span>;
}

export function Failed({ retry, text = 'Chưa tải được nhật ký. Các mục đã ghi vẫn còn.' }: { retry: () => void; text?: string }) {
  return (
    <div role="alert">
      <p>{text}</p>
      <p><button type="button" className="btn btn-secondary" onClick={retry}>Thử lại</button></p>
    </div>
  );
}

/** Danh sách ở `path` của API; `version` đổi thì tải lại */
export function LogList({ path, href, empty, version }: { path: string; href: (entry: string) => string; empty: ReactNode; version?: number }) {
  const { refresh } = useAccount();
  const [page, setPage] = useState<LogPageDto | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (before?: string | null) => {
    setFailed(false);
    try {
      const next = await api<LogPageDto>(`${path}${before ? `?before=${before}` : ''}`);
      setPage((old) => ({ next: next.next, entries: before && old ? [...old.entries, ...next.entries] : next.entries }));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) void refresh();
      setFailed(true);
    }
  }, [path, refresh]);
  useEffect(() => void load(), [load, version]);

  if (!page) return failed ? <Failed retry={() => void load()} /> : <p>Đang tải…</p>;
  if (!page.entries.length) return empty;
  return (
    <>
      <ul className="log-list">
        {page.entries.map((e) => (
          <li key={e.id}>
            <Link href={href(e.id)}>
              {e.kind === 'luyen-de' ? (
                <>
                  <span className="log-name"><b>{nameOf(e)}, câu {e.question}</b><span>Luyện đề, <Time at={e.doneAt} /></span></span>
                  <Verdict result={e.result} />
                </>
              ) : (
                <>
                  <span className="log-name"><b>{nameOf(e)}</b><span>Thi thử, <Time at={e.doneAt} />{e.essays > 0 && ', không chấm phần tự luận'}</span></span>
                  <span className="log-result is-score">{points(e)}</span>
                </>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {failed && <Failed retry={() => void load(page.next)} />}
      {page.next && !failed && <p><button type="button" className="btn btn-secondary" onClick={() => void load(page.next)}>Xem thêm</button></p>}
    </>
  );
}

/** Mục còn trên máy này; lưu xong thì danh sách tự tải lại */
function MyList() {
  const waiting = useOutbox().waiting();
  return (
    <>
      {waiting > 0 && <p role="status">Còn {waiting} kết quả làm trên máy này chưa lưu, sẽ tự lưu khi có kết nối.</p>}
      <LogList
        path="/log" href={(id) => `/nhat-ky?muc=${id}`} version={waiting}
        empty={(
          <>
            <p>Chưa có bài nào. Chọn một đề ôn tập để bắt đầu:</p>
            <ul className="log-start">
              {SUBJECTS.filter((s) => EXAMS.some((e) => e.subject === s.id)).map((s) => (
                <li key={s.id}><Link href={reviewHref(s.id)}>{s.title} {getGrade(s.grade).no}</Link></li>
              ))}
            </ul>
          </>
        )}
      />
    </>
  );
}

function Answers({ list }: { list: TrialQuestion['answers'] }) {
  return (
    <ul className="log-answers">
      {list.map((a, i) => (
        <li key={i}><span><Rich text={a.text} /></span><Verdict result={a.ok ? 'dung' : 'sai'} /></li>
      ))}
    </ul>
  );
}

/** Một mục ở `path` của API, chỉ xem. `mine`: của chính người đang xem */
export function LogEntryView({ path, id, revisions, mine }: { path: string; id: string; revisions: Record<string, string>; mine?: boolean }) {
  const { refresh } = useAccount();
  const [entry, setEntry] = useState<LogDetailDto | null>(null);
  const [error, setError] = useState<'missing' | 'failed' | null>(null);

  const load = useCallback(async () => {
    if (!logIdSchema.safeParse(id).success) return setError('missing');
    setError(null);
    try {
      setEntry(await api<LogDetailDto>(`${path}/${encodeURIComponent(id)}`));
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      if (status === 401) void refresh();
      setError(status === 404 || status === 400 ? 'missing' : 'failed');
    }
  }, [path, id, refresh]);
  useEffect(() => void load(), [load]);

  const exam = entry && examOf(entry);
  return (
    <>
      {error === 'missing' && <p>Không tìm thấy mục này trong nhật ký{mine && ' của bạn'}.</p>}
      {error === 'failed' && <Failed retry={() => void load()} />}
      {!entry && !error && <p>Đang tải…</p>}
      {entry && (
        <section aria-labelledby="muc-ten">
          <h2 id="muc-ten">{nameOf(entry)}{entry.kind === 'luyen-de' && `, câu ${entry.question}`}</h2>
          {entry.kind === 'luyen-de'
            ? <p>Luyện đề, <Time at={entry.doneAt} /> <Verdict result={entry.result} /></p>
            : (
              <>
                <p>Thi thử <span className="log-result is-score">{points(entry)}</span></p>
                <p>Bắt đầu <Time at={entry.startedAt} />, nộp bài <Time at={entry.doneAt} />.</p>
                {entry.essays > 0 && <p>Điểm chỉ tính các câu trắc nghiệm. {entry.essays} bài tự luận không được chấm.</p>}
              </>
            )}
          {exam && revisions[examKey(exam)] !== entry.revision && <p className="log-changed">Đề đã thay đổi từ lần làm này. Kết quả dưới đây là của đề cũ.</p>}
          <h3>Câu trả lời{mine && ' của bạn'}</h3>
          {entry.kind === 'luyen-de' ? <Answers list={entry.answers} /> : (
            <ol className="log-questions">
              {entry.questions.map((q, i) => (
                <li key={i}>
                  <h4>Câu {i + 1} <Verdict result={q.result} /></h4>
                  {q.answers.length > 1 ? <Answers list={q.answers} /> : q.answers.map((a) => <p key={a.text}><Rich text={a.text} /></p>)}
                </li>
              ))}
            </ol>
          )}
          {exam && <p><Link className="btn btn-primary" href={examHref(exam)}>Mở đề này</Link></p>}
        </section>
      )}
    </>
  );
}

/** Nhật ký của người đang đăng nhập; `?muc=` mở một mục. `revisions`: mã nội dung hiện tại của mọi đề, theo `examKey` */
export default function LogBook({ revisions }: { revisions: Record<string, string> }) {
  const { account } = useAccount();
  const muc = useSearchParams().get('muc');
  if (NO_API) return <p>Bản SimBook này không có tài khoản nên không ghi nhật ký.</p>;
  if (account === undefined) return <p>Đang tải…</p>;
  if (!account) {
    return (
      <>
        <p>Bạn cần đăng nhập để xem nhật ký.</p>
        <p><Link className="btn btn-primary" href={signInHref(muc ? `/nhat-ky?muc=${encodeURIComponent(muc)}` : '/nhat-ky')}>Đăng nhập</Link></p>
      </>
    );
  }
  if (!muc) return <MyList key={account.id} />;
  return (
    <>
      <LogEntryView key={`${account.id}-${muc}`} path="/log" id={muc} revisions={revisions} mine />
      <p className="log-back"><Link href="/nhat-ky">Tất cả mục nhật ký</Link></p>
    </>
  );
}
