'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ACCOUNT_LIMITS, classCodeSchema, classIdSchema, newClassSchema,
  type ClassDetailDto, type ClassPreviewDto, type ClassStudentDto, type JoinedClassDto, type JoinResultDto, type MyClassesDto, type TaughtClassDto, type TempPasswordDto,
} from '@simbook/types';
import { signInHref, useAccount } from '@/components/account-context';
import { api, ApiError, NO_API } from '@/lib/api';
import Confirm from './Confirm';
import { Failed, LogEntryView, LogList } from './LogBook';

const day = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short' });
const time = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const classHref = (id: string) => `/lop-hoc?lop=${encodeURIComponent(id)}`;
const studentHref = (id: string, student: string) => `${classHref(id)}&hs=${encodeURIComponent(student)}`;
const statusOf = (e: unknown) => (e instanceof ApiError ? e.status : 0);
const Back = () => <p className="log-back"><Link href="/lop-hoc">Tất cả lớp</Link></p>;

/** Tải `path`; `missing`: không có, hoặc không phải của người này. Đổi `path` thì phải đổi `key` của component */
function useLoad<T>(path: string) {
  const { refresh } = useAccount();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<'missing' | 'failed' | null>(null);
  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await api<T>(path));
    } catch (e) {
      const status = statusOf(e);
      if (status === 401) void refresh();
      setError([400, 403, 404].includes(status) ? 'missing' : 'failed');
    }
  }, [path, refresh]);
  useEffect(() => void load(), [load]);
  return { data, error, load };
}

// ---------- học sinh ----------
function JoinForm({ onJoined }: { onJoined: () => void }) {
  const [text, setText] = useState('');
  const [found, setFound] = useState<{ code: string; preview: ClassPreviewDto } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function look(e: FormEvent) {
    e.preventDefault();
    setDone('');
    const code = classCodeSchema.safeParse(text).data;
    if (!code) return setError('Hãy nhập mã lớp');
    setError('');
    setBusy(true);
    try {
      const preview = await api<ClassPreviewDto>(`/classes/by-code/${code}`);
      if (preview.joined) setDone(`Bạn đã ở trong lớp ${preview.name}.`);
      else setFound({ code, preview });
    } catch (err) {
      setError(statusOf(err) === 404 ? 'Mã lớp không đúng. Hãy xem lại mã giáo viên đưa.' : 'Chưa kết nối được. Hãy thử lại.');
    } finally {
      setBusy(false);
    }
  }

  async function join() {
    const { already, class: c } = await api<JoinResultDto>('/classes/join', 'POST', { code: found!.code });
    setDone(already ? `Bạn đã ở trong lớp ${c.name}.` : `Bạn đã vào lớp ${c.name}.`);
    setFound(null);
    setText('');
    onJoined();
  }

  return (
    <>
      {found ? (
        <Confirm action="Vào lớp" failed="Bạn chưa vào lớp." onConfirm={join} onCancel={() => setFound(null)}>
          <h3>Vào lớp {found.preview.name}?</h3>
          <p>Giáo viên: <b>{found.preview.teacher}</b></p>
          <p>Từ lúc vào lớp, giáo viên sẽ xem được họ tên, tên đăng nhập và nhật ký ôn tập của bạn, và đặt lại được mật khẩu SimBook cho bạn khi bạn quên. Các bài làm trước đó giáo viên không thấy. Bạn rời lớp lúc nào cũng được.</p>
        </Confirm>
      ) : (
        <form className="class-form" onSubmit={look} noValidate>
          <div className="account-field">
            <label htmlFor="ma-lop">Mã lớp</label>
            <input
              id="ma-lop" value={text} maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false}
              aria-invalid={error ? true : undefined} aria-describedby={error ? 'ma-lop-loi' : undefined} onChange={(e) => setText(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy}>Tìm lớp</button>
          {error && <p id="ma-lop-loi" className="class-error" role="alert">{error}</p>}
        </form>
      )}
      <p role="status">{done}</p>
    </>
  );
}

function JoinedClass({ item, onLeft }: { item: JoinedClassDto; onLeft: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <li>
      <div className="class-row">
        <span className="log-name"><b>{item.name}</b><span>Giáo viên {item.teacher}, vào lớp {day.format(new Date(item.joinedAt))}</span></span>
        {!asking && <button type="button" className="btn btn-secondary" onClick={() => setAsking(true)}>Rời lớp</button>}
      </div>
      {asking && (
        <Confirm
          action="Rời lớp" failed="Bạn vẫn ở trong lớp." onCancel={() => setAsking(false)}
          onConfirm={async () => {
            await api(`/classes/${item.id}/membership`, 'DELETE');
            onLeft();
          }}
        >
          <p>Rời lớp {item.name}? Giáo viên của lớp sẽ không xem được nhật ký của bạn nữa. Nhật ký của bạn vẫn còn đủ.</p>
        </Confirm>
      )}
    </li>
  );
}

// ---------- giáo viên ----------
function CreateForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function create(e: FormEvent) {
    e.preventDefault();
    const input = newClassSchema.safeParse({ name });
    if (!input.success) return setError(input.error.issues[0].message);
    setError('');
    setBusy(true);
    try {
      router.push(classHref((await api<TaughtClassDto>('/classes', 'POST', input.data)).id));
    } catch (err) {
      setError(statusOf(err) === 403 ? 'Tài khoản này không còn quyền giáo viên.' : 'Chưa tạo được lớp. Hãy tải lại trang xem lớp đã có chưa rồi thử lại.');
      setBusy(false);
    }
  }

  return (
    <form className="class-form" onSubmit={create} noValidate>
      <div className="account-field">
        <label htmlFor="ten-lop">Tên lớp mới</label>
        <input
          id="ten-lop" value={name} autoComplete="off" aria-invalid={error ? true : undefined} aria-describedby={error ? 'ten-lop-loi' : undefined}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy}>Tạo lớp</button>
      {error && <p id="ten-lop-loi" className="class-error" role="alert">{error}</p>}
    </form>
  );
}

function Student({ classId, student, onRemoved }: { classId: string; student: ClassStudentDto; onRemoved: () => void }) {
  const [asking, setAsking] = useState<'password' | 'remove' | null>(null);
  const [temp, setTemp] = useState('');
  const path = `/classes/${classId}/students/${student.id}`;
  return (
    <li>
      <div className="class-row">
        <span className="log-name">
          <Link href={studentHref(classId, student.id)}>{student.displayName}</Link>
          <span>{student.username ? `Tên đăng nhập ${student.username}` : 'Đăng nhập bằng Google'}, vào lớp {day.format(new Date(student.joinedAt))}</span>
          <span>{student.entries} mục nhật ký{student.lastDoneAt && `, gần nhất ${time.format(new Date(student.lastDoneAt))}`}</span>
        </span>
        {!asking && (
          <span className="class-buttons">
            {student.username && <button type="button" className="btn btn-secondary" onClick={() => setAsking('password')}>Đặt lại mật khẩu</button>}
            <button type="button" className="btn btn-secondary" onClick={() => setAsking('remove')}>Đưa ra khỏi lớp</button>
          </span>
        )}
      </div>
      {temp && (
        <div className="class-confirm" role="status">
          <p>Mật khẩu tạm của {student.displayName}: <strong className="class-code">{temp}</strong></p>
          <p>Hãy chép lại ngay, mật khẩu này chỉ hiện một lần và dùng được trong {ACCOUNT_LIMITS.tempPasswordHours} giờ. Khi đăng nhập, học sinh sẽ phải đặt mật khẩu mới.</p>
          <p><button type="button" className="btn btn-secondary" onClick={() => setTemp('')}>Đã chép xong</button></p>
        </div>
      )}
      {asking === 'password' && (
        <Confirm
          key="password" action="Đặt lại mật khẩu" failed="Chưa nhận được mật khẩu tạm." onCancel={() => setAsking(null)}
          onConfirm={async () => {
            setTemp((await api<TempPasswordDto>(`${path}/password`, 'POST', {})).password);
            setAsking(null);
          }}
        >
          <p>Đặt lại mật khẩu của {student.displayName}? Mật khẩu cũ sẽ không dùng được nữa và học sinh bị đăng xuất ở mọi máy. Nhật ký vẫn còn đủ.</p>
        </Confirm>
      )}
      {asking === 'remove' && (
        <Confirm
          key="remove" action="Đưa ra khỏi lớp" failed="Học sinh vẫn ở trong lớp." onCancel={() => setAsking(null)}
          onConfirm={async () => {
            await api(path, 'DELETE');
            onRemoved();
          }}
        >
          <p>Đưa {student.displayName} ra khỏi lớp? Bạn sẽ không xem được nhật ký của học sinh này qua lớp nữa. Nếu học sinh vào lại, bạn chỉ thấy các bài làm từ lần vào đó.</p>
        </Confirm>
      )}
    </li>
  );
}

function OneClass({ id }: { id: string }) {
  const { data, error, load } = useLoad<ClassDetailDto>(`/classes/${encodeURIComponent(id)}`);
  if (error === 'missing') return <><p>Không tìm thấy lớp này trong các lớp bạn dạy.</p><Back /></>;
  if (!data) return error ? <Failed retry={() => void load()} text="Chưa tải được lớp." /> : <p>Đang tải…</p>;
  return (
    <section aria-labelledby="lop-ten">
      <h2 id="lop-ten">Lớp {data.name}</h2>
      <p>Mã lớp: <strong className="class-code">{data.code}</strong></p>
      <p>Học sinh đăng nhập SimBook, mở <b>Lớp học</b> trong menu tài khoản rồi nhập mã này.</p>
      {error && <Failed retry={() => void load()} text="Chưa tải lại được, danh sách dưới đây có thể đã cũ." />}
      <h3>Học sinh ({data.students.length})</h3>
      {data.students.length ? (
        <ul className="class-list">
          {data.students.map((s) => <Student key={s.id} classId={data.id} student={s} onRemoved={() => void load()} />)}
        </ul>
      ) : <p>Lớp chưa có học sinh.</p>}
      <Back />
    </section>
  );
}

function StudentLog({ id, student, entry, revisions }: { id: string; student: string; entry: string | null; revisions: Record<string, string> }) {
  const { data, error, load } = useLoad<ClassDetailDto>(`/classes/${encodeURIComponent(id)}`);
  const who = data?.students.find((s) => s.id === student);
  if (error === 'missing' || (data && !who)) return <><p>Không tìm thấy học sinh này trong các lớp bạn dạy.</p><Back /></>;
  if (!data || !who) return error ? <Failed retry={() => void load()} text="Chưa tải được nhật ký của học sinh." /> : <p>Đang tải…</p>;
  const path = `/classes/${data.id}/students/${who.id}/log`;
  const list = studentHref(data.id, who.id);
  return (
    <>
      <p className="class-who"><b>{who.displayName}</b>, lớp {data.name}</p>
      {entry ? <LogEntryView key={entry} path={path} id={entry} revisions={revisions} /> : (
        <>
          <p>Các bài làm từ lúc vào lớp, {time.format(new Date(who.joinedAt))}.</p>
          <LogList path={path} href={(e) => `${list}&muc=${e}`} empty={<p>Chưa có bài nào từ lúc vào lớp.</p>} />
        </>
      )}
      {entry && <p className="log-back"><Link href={list}>Tất cả bài của {who.displayName}</Link></p>}
      <p className="log-back"><Link href={classHref(data.id)}>Danh sách lớp {data.name}</Link></p>
    </>
  );
}

function Home({ accountId }: { accountId: string }) {
  const { data, error, load } = useLoad<MyClassesDto>('/classes');
  if (!data) return error ? <Failed retry={() => void load()} text="Chưa tải được danh sách lớp." /> : <p>Đang tải…</p>;
  const stale = error && <Failed retry={() => void load()} text="Chưa tải lại được, danh sách dưới đây có thể đã cũ." />;
  if (data.teacher) {
    return (
      <section aria-labelledby="lop-day">
        <h2 id="lop-day">Lớp bạn dạy</h2>
        {stale}
        {data.teaching.length ? (
          <ul className="log-list">
            {data.teaching.map((c) => (
              <li key={c.id}>
                <Link href={classHref(c.id)}>
                  <span className="log-name"><b>{c.name}</b><span>{c.students} học sinh</span></span>
                  <span className="log-result is-score">Mã {c.code}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p>Bạn chưa có lớp nào. Tạo lớp để nhận mã đưa cho học sinh.</p>}
        <CreateForm />
      </section>
    );
  }
  return (
    <>
      <section aria-labelledby="lop-hoc">
        <h2 id="lop-hoc">Lớp bạn đang học</h2>
        {stale}
        {data.joined.length ? (
          <ul className="class-list">
            {data.joined.map((c) => <JoinedClass key={c.id} item={c} onLeft={() => void load()} />)}
          </ul>
        ) : <p>Bạn chưa vào lớp nào. Nhập mã giáo viên đưa để vào lớp.</p>}
        <JoinForm onJoined={() => void load()} />
      </section>
      <details className="class-teacher">
        <summary>Bạn là giáo viên?</summary>
        <p>Để tạo lớp, tài khoản cần được cấp quyền giáo viên. Hãy gửi mã tài khoản này cho người vận hành SimBook: <code>{accountId}</code></p>
        {data.joined.length > 0 && <p>Tài khoản đang ở trong lớp như học sinh thì cần rời lớp trước.</p>}
      </details>
    </>
  );
}

/** Trang Lớp học. `?lop=`: một lớp của giáo viên; thêm `&hs=`: nhật ký của một học sinh; thêm `&muc=`: một mục */
export default function ClassBook({ revisions }: { revisions: Record<string, string> }) {
  const { account } = useAccount();
  const query = useSearchParams();
  const [lop, hs, muc] = ['lop', 'hs', 'muc'].map((k) => query.get(k));
  if (NO_API) return <p>Bản SimBook này không có tài khoản nên không có lớp học.</p>;
  if (account === undefined) return <p>Đang tải…</p>;
  if (!account) {
    const here = query.size ? `/lop-hoc?${query}` : '/lop-hoc';
    return (
      <>
        <p>Bạn cần đăng nhập để vào lớp hoặc xem lớp của mình.</p>
        <p><Link className="btn btn-primary" href={signInHref(here)}>Đăng nhập</Link></p>
      </>
    );
  }
  if (lop && !classIdSchema.safeParse(lop).success) return <><p>Không tìm thấy lớp này trong các lớp bạn dạy.</p><Back /></>;
  const key = `${account.id}-${lop}-${hs}`;
  if (lop && hs) return <StudentLog key={key} id={lop} student={hs} entry={muc} revisions={revisions} />;
  return lop ? <OneClass key={key} id={lop} /> : <Home key={key} accountId={account.id} />;
}
