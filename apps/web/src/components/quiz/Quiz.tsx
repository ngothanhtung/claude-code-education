'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { AccountDto } from '@simbook/types';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, CircleCheckIcon, LightbulbIcon, RotateCcwIcon, TimerIcon } from 'lucide-react';
import { signInHref, useAccount, useOutbox } from '@/components/account-context';
import { Segmented } from '@/components/Controls';
import ToolToggle from '@/components/ToolToggle';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NO_API } from '@/lib/api';
import { checkEntry, trialEntry } from '@/lib/exam-log';
import type { SaveState } from '@/lib/log-outbox';
import { fmt } from '@/lib/format';
import { examKey, reviewHref, type Exam } from '@/lib/exams';
import { getLesson, getSubject, getTopic, lessonHref, topicNo, type LessonSlug, type TopicId } from '@/lib/lessons';
import { KIND_NAME, fraction, isComplete, score, type ExamData, type QuestionKind } from '@/lib/quiz';
import HelpDialog, { type HelpKind } from './HelpDialog';
import QuestionView, { Figures, Lines } from './QuestionView';
import { useQuiz } from './useQuiz';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Làm một đề ôn tập: mỗi lần một câu, chữ lớn để chiếu lên bảng.
 * Luyện tập: bấm "Kiểm tra" là biết đúng sai. Thi thử: tính giờ, nộp bài mới chấm.
 * Bài tự luận (nếu có) đứng sau các câu trắc nghiệm. Cách giải và phương pháp mở ở tấm trượt từ cạnh dưới, bấm từ cột bên phải.
 */
export default function Quiz(props: { exam: Exam; data: ExamData; rev: string; source?: string }) {
  const { account } = useAccount();
  // đổi người dùng thì dựng lại, để bài của người trước không còn trên màn hình
  return <Paper key={account === undefined ? 'cho' : (account?.id ?? 'khach')} {...props} account={account} />;
}

function Paper({ exam, data, rev, source, account }: { exam: Exam; data: ExamData; rev: string; source?: string; account: AccountDto | null | undefined }) {
  const quiz = useQuiz(account === undefined ? null : examKey(exam, account?.id), rev, exam.minutes);
  const outbox = useOutbox();
  /** mã mục nhật ký của từng câu, trong lần mở trang này */
  const [entries, setEntries] = useState<Record<number, string>>({});
  const { mode, practice, trial } = quiz;
  const [at, setAt] = useState(0);
  const [topic, setTopic] = useState<TopicId | 'all'>('all');
  const [asking, setAsking] = useState(false);
  /** câu vừa bấm Kiểm tra, để chỉ chúc mừng một lần */
  const [fresh, setFresh] = useState<number | null>(null);
  const [help, setHelp] = useState<HelpKind | null>(null);
  const card = useRef<HTMLElement>(null);
  const subject = getSubject(exam.subject);

  const { cau } = data;
  const essays = data.bai ?? [];
  const total = cau.length + essays.length;
  const inTrial = mode === 'thi-thu';
  const answers = inTrial ? trial.answers : practice.answers;
  const waiting = inTrial && trial.end === null;
  const graded = (i: number) => (inTrial ? trial.done : practice.checked.includes(i));

  // lọc theo chủ đề khi luyện tập (đề có nhiều chủ đề)
  const topicOf = (i: number) => (cau[i]?.bai ? getTopic(getLesson(cau[i].bai!).topic).id : undefined);
  const topics = [...new Set(cau.map((_, i) => topicOf(i)).filter((t) => t !== undefined))].sort((a, b) => Number(topicNo(a)) - Number(topicNo(b)));
  const canFilter = !inTrial && !essays.length && topics.length > 1;
  const shown = Array.from({ length: total }, (_, i) => i).filter((i) => !canFilter || topic === 'all' || topicOf(i) === topic);
  const pos = Math.max(0, shown.indexOf(at));
  const cur = shown[pos];
  const q = cau[cur];
  const essay = essays[cur - cau.length];

  const go = (i: number) => {
    setAt(i);
    setAsking(false);
    // màn hình nhỏ: thẻ câu hỏi có thể đang nằm ngoài khung nhìn
    const top = card.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) card.current?.scrollIntoView({ block: 'start' });
  };
  const prev = shown[pos - 1];
  const next = shown[pos + 1];

  useEffect(() => () => setFresh(null), [cur]);

  const kinds = (['chon', 'dung-sai', 'dien'] as QuestionKind[]).filter((k) => cau.some((c) => c.k === k));
  const byKind = kinds.length > 1 && !essays.length;
  const groups = byKind
    ? kinds.map((k) => ({ name: KIND_NAME[k], items: shown.filter((i) => cau[i]?.k === k) }))
    : [
        { name: 'Trắc nghiệm', items: shown.filter((i) => i < cau.length) },
        { name: 'Tự luận', items: shown.filter((i) => i >= cau.length) },
      ];

  const done = cau.filter((c, i) => isComplete(c, answers[i])).length;
  const checkedOk = practice.checked.filter((i) => fraction(cau[i], practice.answers[i]) === 1).length;

  function cell(i: number) {
    if (i >= cau.length) return { cls: '', say: '' };
    if (graded(i)) {
      const f = fraction(cau[i], answers[i]);
      return f === 1 ? { cls: ' is-ok', say: ', đúng' } : f > 0 ? { cls: ' is-half', say: ', đúng một phần' } : { cls: ' is-bad', say: ', sai' };
    }
    return isComplete(cau[i], answers[i]) ? { cls: ' is-done', say: ', đã trả lời' } : { cls: '', say: '' };
  }

  function submit() {
    if (done < cau.length && !asking) {
      setAsking(true);
      return;
    }
    setAsking(false);
    quiz.submit();
    card.current?.scrollIntoView({ block: 'start' });
  }

  /** Ghi câu vừa kiểm tra vào nhật ký; kết quả chấm hiện ngay, không chờ ghi xong */
  function record(i: number) {
    if (!account) return;
    const id = outbox.add(checkEntry(account.id, exam, rev, i, cau[i], practice.answers[i]));
    setEntries((old) => ({ ...old, [i]: id }));
  }

  // Lượt thi đã nộp (bấm nộp, hết giờ, hoặc mở lại sau khi hết giờ) thì ghi một lần; mã mục có từ lúc bắt đầu nên ghi lại không sao
  const { markLogged } = quiz;
  useEffect(() => {
    if (!account || !trial.done || !trial.id || trial.logged) return;
    outbox.add(trialEntry(account.id, exam, rev, data, trial), trial.id);
    markLogged();
  }, [account, data, exam, markLogged, outbox, rev, trial]);

  const showLog = !NO_API && account !== undefined;
  const trialLog = showLog && (
    <LogNote guest={!account} hint={trial.done ? '' : 'Kết quả sẽ được ghi vào nhật ký khi bạn nộp bài.'} saving={outbox.status(trial.id)} waiting={outbox.waiting()} />
  );

  // đang thi thử thì chưa cho xem
  const canHelp = !inTrial || trial.done;
  const name = q ? `Câu ${cur + 1}` : `Bài ${cur - cau.length + 1}`;

  return (
    <>
      <header className='masthead'>
        <div>
          <p className='sgk-ref'>
            {subject.title} · {exam.scope}
          </p>
          <h1>{exam.title}</h1>
        </div>
      </header>

      <main className='quiz' aria-busy={!quiz.ready}>
        <section className='quiz-card' ref={card} aria-label='Câu hỏi'>
          {inTrial && trial.done && <Result data={data} answers={trial.answers} onPick={go} note={trialLog} />}

          {waiting ? (
            <div className='quiz-start'>
              <h2>Thi thử {exam.minutes} phút</h2>
              <p>
                {cau.length} câu trắc nghiệm{essays.length ? ` và ${essays.length} bài tự luận làm ra giấy` : ''}. Đồng hồ chạy từ lúc bấm Bắt đầu, hết giờ máy tự nộp bài. Nộp bài xong mới xem được đáp án.
              </p>
              <button
                type='button'
                className='btn btn-primary'
                onClick={() => {
                  setAt(0);
                  quiz.start();
                }}
              >
                Bắt đầu
              </button>
              {trialLog}
            </div>
          ) : (
            <>
              <div className='quiz-card-head'>
                <h2>{name}</h2>
                <span>{q ? `${KIND_NAME[q.k]} · ${fmt(data.diem[q.k], 2)} điểm` : 'Tự luận · làm ra giấy'}</span>
              </div>

              {q && <QuestionView key={`${mode}-${cur}`} id={`${mode}-${cur}`} q={q} answer={answers[cur]} graded={graded(cur)} fresh={!inTrial && fresh === cur} locked={!quiz.ready || graded(cur)} onAnswer={(a) => quiz.answer(cur, a)} />}

              {essay && (
                <div className='quiz-body'>
                  <div className='quiz-q'>
                    <Lines text={essay.q} />
                  </div>
                  <Figures list={essay.hinh} />
                  {inTrial && !trial.done && <p className='quiz-note'>Cách giải xem được sau khi nộp bài.</p>}
                </div>
              )}

              {inTrial && !trial.done && trialLog}
              {!inTrial && showLog && q && (
                <LogNote guest={!account} hint={graded(cur) ? '' : 'Kết quả sẽ được ghi vào nhật ký khi bạn bấm Kiểm tra.'} saving={outbox.status(entries[cur])} waiting={outbox.waiting()} />
              )}
              <div className='quiz-actions'>
                <button type='button' className='btn btn-secondary' disabled={prev === undefined} onClick={() => go(prev)}>
                  <ArrowLeftIcon /> Câu trước
                </button>
                {!inTrial &&
                  q &&
                  (graded(cur) ? (
                    <button key='retry' type='button' className='btn btn-secondary' onClick={() => {
                      quiz.retry(cur);
                      setEntries(({ [cur]: _, ...rest }) => rest);
                    }}>
                      <RotateCcwIcon /> Làm lại câu này
                    </button>
                  ) : (
                    <button
                      key='check'
                      type='button'
                      className='btn btn-primary'
                      disabled={!quiz.ready || !isComplete(q, answers[cur])}
                      onClick={() => {
                        setFresh(cur);
                        quiz.check(cur);
                        record(cur);
                      }}
                    >
                      Kiểm tra
                    </button>
                  ))}
                <button type='button' className='btn btn-secondary' disabled={next === undefined} onClick={() => go(next)}>
                  Câu sau <ArrowRightIcon />
                </button>
              </div>
            </>
          )}
        </section>

        <aside className='quiz-aside'>
          <section className='quiz-side' aria-label='Cách làm và danh sách câu'>
            <div className='quiz-side-head'>
              <Segmented
                name='quiz-mode'
                legend='Cách làm'
                className='mode'
                options={[
                  { value: 'luyen-tap', label: 'Luyện tập' },
                  { value: 'thi-thu', label: 'Thi thử' },
                ]}
                value={mode}
                onChange={(m) => {
                  quiz.setMode(m);
                  setAt(0);
                  setAsking(false);
                }}
              />
            </div>

            {inTrial && !waiting && !trial.done && (
              <p className={`quiz-clock${quiz.left <= 300 ? ' is-late' : ''}`}>
                <TimerIcon aria-hidden='true' />
                <span role='timer' aria-label='Thời gian còn lại'>
                  {clock(quiz.left)}
                </span>
              </p>
            )}

            {canFilter && (
              <div className='quiz-filter'>
                <label htmlFor='quiz-topic'>Chủ đề</label>
                <Select
                  value={topic}
                  onValueChange={(v) => {
                    const t = v as TopicId | 'all';
                    setTopic(t);
                    setAt(cau.findIndex((_, i) => t === 'all' || topicOf(i) === t));
                  }}
                >
                  <SelectTrigger id='quiz-topic' className='w-full min-w-0 text-foreground *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position='popper' align='start' className='max-w-(--radix-select-trigger-width)'>
                    <SelectGroup>
                      <SelectItem value='all'>Tất cả ({cau.length} câu)</SelectItem>
                      {topics.map((t) => (
                        <SelectItem key={t} value={t}>
                          {getTopic(t).title} ({cau.filter((_, i) => topicOf(i) === t).length} câu)
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            )}

            {!waiting &&
              groups.map(
                (g) =>
                  g.items.length > 0 && (
                    <div key={g.name} className='quiz-group'>
                      <h3>{g.name}</h3>
                      <div className='quiz-grid'>
                        {g.items.map((i) => {
                          const { cls, say } = cell(i);
                          const name = i < cau.length ? `Câu ${i + 1}` : `Bài ${i - cau.length + 1}`;
                          return (
                            <Button key={i} type='button' variant='outline' size={i < cau.length ? 'icon' : 'default'} className={`quiz-cell${cls}`} aria-current={i === cur ? 'step' : undefined} aria-label={name + say} onClick={() => go(i)}>
                              {i < cau.length ? i + 1 : name}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  ),
              )}

            {!inTrial && (
              <div className='quiz-sum'>
                <p>
                  Đã kiểm tra{' '}
                  <b>
                    {practice.checked.length}/{cau.length}
                  </b>{' '}
                  câu, đúng <b>{checkedOk}</b> câu.
                </p>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => {
                    quiz.resetPractice();
                    setAt(shown[0]);
                  }}
                  disabled={!Object.keys(practice.answers).length}
                >
                  <RotateCcwIcon /> Làm lại cả đề
                </Button>
              </div>
            )}
            {inTrial && !waiting && !trial.done && (
              <div className='quiz-sum'>
                <p aria-live='polite'>
                  {asking ? (
                    <>
                      Còn <b>{cau.length - done}</b> câu chưa trả lời xong. Vẫn nộp bài?
                    </>
                  ) : (
                    <>
                      Đã trả lời{' '}
                      <b>
                        {done}/{cau.length}
                      </b>{' '}
                      câu.
                    </>
                  )}
                </p>
                <Button type='button' onClick={submit}>
                  {asking ? 'Vẫn nộp bài' : 'Nộp bài'}
                </Button>
                {asking && (
                  <Button type='button' variant='outline' onClick={() => setAsking(false)}>
                    Làm tiếp
                  </Button>
                )}
              </div>
            )}
            {inTrial && trial.done && (
              <div className='quiz-sum'>
                <Button
                  type='button'
                  onClick={() => {
                    quiz.resetTrial();
                    setAt(0);
                  }}
                >
                  <RotateCcwIcon /> Thi lại
                </Button>
              </div>
            )}
          </section>

          {canHelp && (
            <section className='quiz-side' aria-labelledby='quiz-help-title'>
              <div className='quiz-side-head'>
                <h2 id='quiz-help-title'>Hướng dẫn giải</h2>
                <span>{name}</span>
              </div>
              <div className='quiz-help'>
                {(q ?? essay)?.pp && (
                  <button type='button' className='btn btn-secondary' aria-haspopup='dialog' onClick={() => setHelp('pp')}>
                    <LightbulbIcon /> Phương pháp giải
                  </button>
                )}
                <button type='button' className='btn btn-secondary' aria-haspopup='dialog' onClick={() => setHelp('giai')}>
                  <BookOpenIcon /> Xem cách giải
                </button>
                {(q ?? essay)?.da && (
                  <button type='button' className='btn btn-secondary' aria-haspopup='dialog' onClick={() => setHelp('da')}>
                    <CircleCheckIcon /> Đáp án đúng
                  </button>
                )}
              </div>
            </section>
          )}
        </aside>
      </main>

      {help && canHelp && <HelpDialog kind={help} name={name} q={q} essay={essay} source={source} onClose={() => setHelp(null)} />}

      <p className='footnote quiz-foot'>
        {source && <>{source} </>}
        <Link href={reviewHref(exam.subject)}>Xem tất cả đề của môn</Link>
      </p>

      {(subject.calculator || subject.periodicTable) && (
        <div className='tool-dock'>
          {subject.periodicTable && <ToolToggle tool='periodicTable' />}
          {subject.calculator && <ToolToggle tool='calculator' />}
        </div>
      )}
    </>
  );
}

/** Kết quả thi thử: điểm, điểm từng dạng, các bài nên ôn lại */
function Result({ data, answers, onPick, note }: { data: ExamData; answers: Parameters<typeof score>[1]; onPick: (i: number) => void; note: ReactNode }) {
  const { got, max } = score(data, answers);
  const kinds = (['chon', 'dung-sai', 'dien'] as QuestionKind[]).filter((k) => data.cau.some((c) => c.k === k));
  const weak = new Map<LessonSlug, number[]>();
  data.cau.forEach((c, i) => {
    if (c.bai && fraction(c, answers[i]) < 1) weak.set(c.bai, [...(weak.get(c.bai) ?? []), i]);
  });
  return (
    <div className='quiz-result'>
      <p className='quiz-score' role='status'>
        <b>{fmt(got, 2)}</b> / {fmt(max, 2)} điểm{data.bai ? ' phần trắc nghiệm' : ''}
      </p>
      {note}
      {kinds.length > 1 && (
        <ul className='quiz-parts'>
          {kinds.map((k) => {
            const idx = data.cau.flatMap((c, i) => (c.k === k ? [i] : []));
            const g = idx.reduce((s, i) => s + data.diem[k] * fraction(data.cau[i], answers[i]), 0);
            return (
              <li key={k}>
                {KIND_NAME[k]}: <b>{fmt(g, 2)}</b> / {fmt(idx.length * data.diem[k], 2)}
              </li>
            );
          })}
        </ul>
      )}
      {data.bai && <p>Phần tự luận (6 điểm): mở từng bài, bấm Xem cách giải để so rồi tự chấm.</p>}
      {weak.size > 0 && (
        <>
          <h3>Nên ôn lại</h3>
          <ul className='quiz-weak'>
            {[...weak].map(([slug, list]) => (
              <li key={slug}>
                <Link href={lessonHref(slug)}>{getLesson(slug).title}</Link>
                <span>
                  {list.map((i) => (
                    <button key={i} type='button' onClick={() => onPick(i)}>
                      câu {i + 1}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** Kết quả có được ghi vào nhật ký không; `hint`: câu nhắc khi chưa có gì để ghi */
function LogNote({ guest, hint, saving, waiting }: { guest: boolean; hint: string; saving?: SaveState; waiting: number }) {
  const path = usePathname() ?? '/';
  if (guest) {
    return (
      <p className='quiz-log'>
        Chưa đăng nhập, kết quả không được ghi. <Link href={signInHref(path)}>Đăng nhập</Link>
      </p>
    );
  }
  return (
    <p className='quiz-log' role='status'>
      {!saving && hint}
      {saving === 'dang' && 'Đang lưu…'}
      {saving === 'xong' && 'Đã lưu'}
      {saving === 'cho' && 'Chưa lưu. Kết quả được giữ trên máy này và tự lưu khi có kết nối.'}
      {saving === 'de-mat' && 'Chưa lưu. Trình duyệt không cho giữ kết quả, nên có thể mất khi bạn đóng trang.'}
      {!saving && waiting > 0 && ` Còn ${waiting} kết quả chưa lưu, sẽ tự lưu khi có kết nối.`}
    </p>
  );
}
