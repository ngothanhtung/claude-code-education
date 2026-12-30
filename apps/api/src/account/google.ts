import { createHash, randomBytes } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import type { Env } from '../config/env.js';

/** Địa chỉ của Google (https://accounts.google.com/.well-known/openid-configuration); kiểm thử thay bằng máy chủ giả */
export const GOOGLE_ENDPOINTS = Symbol('GOOGLE_ENDPOINTS');
export interface GoogleEndpoints { auth: string; token: string }
export const googleEndpoints: GoogleEndpoints = {
  auth: 'https://accounts.google.com/o/oauth2/v2/auth',
  token: 'https://oauth2.googleapis.com/token',
};

export const CALLBACK = '/api/v1/account/google/callback';
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

/** Một lần bấm "Đăng nhập bằng Google", giữ trong cookie của trình duyệt tới khi Google trả lời */
const attemptSchema = z.object({ state: z.string().min(1), nonce: z.string().min(1), verifier: z.string().min(1), ve: z.string() });
export type GoogleAttempt = z.infer<typeof attemptSchema>;

/** Không lấy email và ảnh: chưa có chức năng nào cần (SRS-37) */
const claimsSchema = z.object({
  iss: z.string(), aud: z.string(), exp: z.number(), nonce: z.string(), sub: z.string().min(1).max(255), name: z.string().optional().catch(undefined),
});
export type GoogleUser = { googleId: string; displayName: string };

const random = () => randomBytes(32).toString('base64url');

/** Đăng nhập bằng Google theo OpenID Connect, đổi mã ở máy chủ nên client secret không ra trình duyệt */
@Injectable()
export class GoogleSignIn {
  private readonly log = new Logger(GoogleSignIn.name);
  readonly webOrigin: string;
  private readonly clientId?: string;
  private readonly secret?: string;

  constructor(config: ConfigService<Env, true>, @Inject(GOOGLE_ENDPOINTS) private readonly google: GoogleEndpoints) {
    this.webOrigin = config.get('WEB_ORIGIN', { infer: true });
    this.clientId = config.get('GOOGLE_CLIENT_ID', { infer: true });
    this.secret = config.get('GOOGLE_CLIENT_SECRET', { infer: true });
  }

  get enabled(): boolean {
    return !!this.clientId && !!this.secret;
  }

  begin(ve: unknown): { url: string; attempt: string } {
    const a: GoogleAttempt = { state: random(), nonce: random(), verifier: random(), ve: this.pathOf(ve) };
    const url = new URL(this.google.auth);
    url.search = new URLSearchParams({
      client_id: this.clientId!, redirect_uri: this.webOrigin + CALLBACK, response_type: 'code', scope: 'openid email profile',
      state: a.state, nonce: a.nonce, code_challenge: createHash('sha256').update(a.verifier).digest('base64url'), code_challenge_method: 'S256',
      // máy dùng chung có thể còn tài khoản Google của người trước: luôn cho chọn
      prompt: 'select_account',
    }).toString();
    return { url: url.href, attempt: Buffer.from(JSON.stringify(a)).toString('base64url') };
  }

  readAttempt(raw: string | undefined): GoogleAttempt | null {
    try {
      return attemptSchema.parse(JSON.parse(Buffer.from(raw ?? '', 'base64url').toString()));
    } catch {
      return null;
    }
  }

  /** Đổi mã lấy danh tính; null khi Google từ chối, không phản hồi, hoặc trả lời không dành cho lần đăng nhập này */
  async identify(code: string, attempt: GoogleAttempt): Promise<GoogleUser | null> {
    try {
      const res = await fetch(this.google.token, {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        body: new URLSearchParams({
          code, client_id: this.clientId!, client_secret: this.secret!, redirect_uri: this.webOrigin + CALLBACK,
          grant_type: 'authorization_code', code_verifier: attempt.verifier,
        }),
      });
      const body = await res.json() as { id_token?: unknown; error?: unknown };
      if (!res.ok) {
        this.log.warn(`Google từ chối đổi mã: ${res.status} ${String(body.error)}`);
        return null;
      }
      // Token nhận thẳng từ Google qua TLS nên không cần kiểm chữ ký (OpenID Connect Core 3.1.3.7), nhưng phải kiểm nội dung
      const claims = claimsSchema.parse(JSON.parse(Buffer.from(String(body.id_token).split('.')[1] ?? '', 'base64url').toString()));
      if (!ISSUERS.includes(claims.iss) || claims.aud !== this.clientId || claims.nonce !== attempt.nonce || claims.exp * 1000 <= Date.now()) {
        this.log.warn('ID token không dành cho lần đăng nhập này');
        return null;
      }
      const name = [...(claims.name ?? '').replaceAll('\0', '').trim()].slice(0, 80).join('').trim();
      return { googleId: claims.sub, displayName: name || 'Học sinh' };
    } catch (e) {
      this.log.warn(`Không xác nhận được với Google: ${e instanceof Error ? e.name : 'lỗi lạ'}`);
      return null;
    }
  }

  /** Địa chỉ đầy đủ của một trang SimBook; `ve` lạ thì về trang chủ */
  page(ve: string): string {
    return this.webOrigin + this.pathOf(ve);
  }

  failed(why: 'huy' | 'google', ve = '/'): string {
    return `${this.webOrigin}/dang-nhap?${new URLSearchParams({ loi: why, ve: this.pathOf(ve) })}`;
  }

  private pathOf(ve: unknown): string {
    // cookie có giới hạn 4 KB
    if (typeof ve !== 'string' || ve.length > 1000 || !URL.canParse(ve, this.webOrigin)) return '/';
    const url = new URL(ve, this.webOrigin);
    return url.origin === this.webOrigin && !url.pathname.startsWith('//') ? url.pathname + url.search : '/';
  }
}
