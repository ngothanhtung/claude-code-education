'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ACCOUNT_LIMITS, newPasswordSchema, registerSchema } from '@simbook/types';
import { signInHref, useAccount } from '@/components/account-context';
import { ApiError, NO_API } from '@/lib/api';
import { backTo } from '@/lib/back-to';
import GoogleButton from './GoogleButton';

type Field = 'displayName' | 'username' | 'password' | 'again';
type Errors = Partial<Record<Field | 'form', string>>;

const TEXT = {
  login: { button: 'Đăng nhập', failed: 'đăng nhập' },
  register: { button: 'Đăng ký', failed: 'đăng ký' },
  replace: { button: 'Đặt mật khẩu mới', failed: 'đặt mật khẩu mới' },
};

/** Đăng nhập, đăng ký bằng tên đăng nhập, và thay mật khẩu tạm bằng mật khẩu mới (`replace`) */
export default function AccountForm({ mode }: { mode: 'login' | 'register' | 'replace' }) {
  const router = useRouter();
  const ve = useSearchParams().get('ve') ?? '/';
  const { account, enter, replacePassword, refresh } = useAccount();
  const [values, setValues] = useState<Record<Field, string>>({ displayName: '', username: '', password: '', again: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'register';
  /** có đặt mật khẩu: phải nhập hai lần */
  const sets = mode !== 'login';

  if (NO_API) return <p>Bản SimBook này không có tài khoản. Mọi đề ôn tập vẫn làm được bình thường.</p>;
  if (mode === 'replace' && account === undefined) return <p>Đang tải…</p>;
  if (mode === 'replace' && !account) return <p>Hãy <Link href={signInHref(ve)}>đăng nhập</Link> bằng mật khẩu tạm trước.</p>;
  if (mode === 'replace' ? !account?.mustChangePassword && !busy : account && !busy) {
    return <p>Bạn đang đăng nhập với tên <b>{account?.displayName}</b>. Muốn dùng tài khoản khác thì đăng xuất trước.</p>;
  }

  function check(): Errors {
    if (!sets) {
      return {
        ...(values.username.trim() ? {} : { username: 'Hãy nhập tên đăng nhập' }),
        ...(values.password ? {} : { password: 'Hãy nhập mật khẩu' }),
      };
    }
    const out: Errors = {};
    for (const issue of (isNew ? registerSchema : newPasswordSchema).safeParse(values).error?.issues ?? []) out[issue.path[0] as Field] ??= issue.message;
    if (values.again !== values.password) out.again = 'Hai lần nhập mật khẩu không giống nhau';
    return out;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found = check();
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const { displayName, username, password } = values;
      const next = mode === 'replace' ? await replacePassword(password)
        : await enter(isNew ? '/account/register' : '/account/login', isNew ? { displayName, username, password } : { username, password });
      router.push(next.mustChangePassword ? `/doi-mat-khau?ve=${encodeURIComponent(backTo(ve))}` : backTo(ve));
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setBusy(false);
      if (mode === 'replace' && status === 400) setErrors({ password: 'Mật khẩu mới phải khác mật khẩu tạm' });
      else if (mode === 'replace' && status !== 0) {
        // phiên đã hết, hoặc mật khẩu vừa được đặt lại lần nữa
        setErrors({ form: 'Chưa đặt được mật khẩu mới. Hãy đăng nhập lại.' });
        void refresh();
      } else if (status === 429) {
        const at = new Date(Date.now() + (err as ApiError).retryAfter * 1000 + 59_000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        setErrors({ form: `Đăng nhập sai quá nhiều lần nên tạm khóa. Hãy thử lại lúc ${at}.` });
      } else if (status === 403) setErrors({ form: 'Mật khẩu tạm đã hết hạn. Hãy nhờ đặt lại lần nữa.' });
      else if (status === 409) setErrors({ username: 'Tên đăng nhập đã có người dùng, hãy chọn tên khác' });
      else if (status === 401) setErrors({ form: 'Tên đăng nhập hoặc mật khẩu không đúng' });
      else if (status === 0) setErrors({ form: `Chưa kết nối được nên chưa ${TEXT[mode].failed}. Hãy thử lại. Bạn vẫn làm đề được mà không cần tài khoản.` });
      else setErrors({ form: 'Thông tin chưa đúng quy định, hãy kiểm tra lại' });
    }
  }

  const field = (name: Field, label: string, type: string, autoComplete: string, hint?: string) => (
    <div className="account-field">
      <label htmlFor={`tk-${name}`}>{label}</label>
      <input
        id={`tk-${name}`} name={name} type={type} value={values[name]} autoComplete={autoComplete}
        autoCapitalize={name === 'displayName' ? 'words' : 'none'} spellCheck={false}
        aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] || hint ? `tk-${name}-mo-ta` : undefined}
        onChange={(e) => setValues({ ...values, [name]: e.target.value })}
      />
      {(errors[name] || hint) && <p id={`tk-${name}-mo-ta`} className={errors[name] ? 'account-error' : undefined}>{errors[name] ?? hint}</p>}
    </div>
  );

  return (
    <form className="account-form" onSubmit={submit} noValidate>
      {mode !== 'replace' && <GoogleButton />}
      {isNew && field('displayName', 'Họ tên', 'text', 'name')}
      {mode !== 'replace' && field('username', 'Tên đăng nhập', 'text', 'username', isNew ? '3 đến 30 ký tự: chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang' : undefined)}
      {field('password', mode === 'replace' ? 'Mật khẩu mới' : 'Mật khẩu', 'password', sets ? 'new-password' : 'current-password', sets ? `Ít nhất ${ACCOUNT_LIMITS.passwordMin} ký tự` : undefined)}
      {sets && field('again', 'Nhập lại mật khẩu', 'password', 'new-password')}
      <p className="account-error" role="alert">{errors.form}</p>
      <button type="submit" className="btn btn-primary" disabled={busy}>{TEXT[mode].button}</button>
      {mode !== 'replace' && <p>
        {isNew ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
        <Link href={signInHref(ve, isNew ? '/dang-nhap' : '/dang-ky')}>{isNew ? 'Đăng nhập' : 'Đăng ký'}</Link>
      </p>}
    </form>
  );
}
