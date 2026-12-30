import type { AccountDto } from '@simbook/types';
import { ACCOUNT_LIMITS } from '@simbook/types';
import {
  createParamDecorator, ForbiddenException, Injectable, UnauthorizedException, UnsupportedMediaTypeException, type CanActivate, type ExecutionContext,
} from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { AccountService } from './account.service.js';

const COOKIE = 'simbook_session';
const PATTERN = new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]{43})(?:;|$)`);

export const cookieOptions = (req: Request): CookieOptions => ({
  httpOnly: true, sameSite: 'lax', secure: req.headers['x-forwarded-proto'] === 'https', path: '/api/v1',
});

export const tokenOf = (req: Request): string | null => PATTERN.exec(req.headers.cookie ?? '')?.[1] ?? null;
export const setToken = (req: Request, res: Response, token: string): void => {
  res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: ACCOUNT_LIMITS.idleDays * 24 * 3_600_000 });
};
export const clearToken = (req: Request, res: Response): void => {
  res.clearCookie(COOKIE, cookieOptions(req));
};

type WithAccount = Request & { account?: AccountDto };

/** Chỉ cho người đã đăng nhập và không còn dùng mật khẩu tạm; lấy tài khoản bằng `@Me()` */
@Injectable()
export class SignedInGuard implements CanActivate {
  protected readonly allowsTemp: boolean = false;

  constructor(private readonly accounts: AccountService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<WithAccount>();
    const token = tokenOf(req);
    const account = token && (await this.accounts.find(token));
    if (!account) throw new UnauthorizedException('Bạn cần đăng nhập');
    if (account.mustChangePassword && !this.allowsTemp) throw new ForbiddenException('Hãy đặt mật khẩu mới trước khi dùng tiếp');
    req.account = account;
    return true;
  }
}

/** Như trên, nhưng nhận cả người đang dùng mật khẩu tạm */
@Injectable()
export class SignedInWithTempGuard extends SignedInGuard {
  protected override readonly allowsTemp = true;
}
export const Me = createParamDecorator((_: unknown, ctx: ExecutionContext): AccountDto => ctx.switchToHttp().getRequest<WithAccount>().account!);

/** Trang web khác chỉ gửi thay người dùng được bằng biểu mẫu, không gửi được JSON (API không bật CORS) */
@Injectable()
export class JsonOnlyGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    if (!ctx.switchToHttp().getRequest<Request>().is('application/json')) throw new UnsupportedMediaTypeException('Chỉ nhận nội dung JSON');
    return true;
  }
}
