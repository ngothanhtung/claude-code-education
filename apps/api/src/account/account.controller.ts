import { type AccountDto, type Login, loginSchema, type NewPassword, newPasswordSchema, type Register, registerSchema, type SessionDto, type SignInOptionsDto } from '@simbook/types';
import { Body, Controller, Get, Header, HttpCode, NotFoundException, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { CALLBACK, GoogleSignIn } from './google.js';
import { LockedException } from './login-limiter.js';
import { AccountService } from './account.service.js';
import { clearToken, cookieOptions, JsonOnlyGuard, Me, setToken, SignedInWithTempGuard, tokenOf } from './session.js';

const ATTEMPT = 'simbook_google';
const attemptOptions = (req: Request): CookieOptions => ({ ...cookieOptions(req), path: CALLBACK });

@Controller('account')
export class AccountController {
  constructor(private readonly svc: AccountService, private readonly google: GoogleSignIn) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async me(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<SessionDto> {
    const token = tokenOf(req);
    const account = token ? await this.svc.find(token) : null;
    // Gia hạn cookie cùng với phiên ở máy chủ
    if (token && account) setToken(req, res, token);
    return { account };
  }

  @Post('register')
  @UseGuards(JsonOnlyGuard)
  @Header('Cache-Control', 'no-store')
  async register(@Body({ schema: registerSchema }) body: Register, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<SessionDto> {
    return this.enter(await this.svc.register(body), req, res);
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(JsonOnlyGuard)
  @Header('Cache-Control', 'no-store')
  async login(@Body({ schema: loginSchema }) body: Login, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<SessionDto> {
    try {
      return await this.enter(await this.svc.login(body), req, res);
    } catch (e) {
      if (e instanceof LockedException) res.setHeader('Retry-After', e.retryAfter);
      throw e;
    }
  }

  @Post('password')
  @HttpCode(200)
  @UseGuards(JsonOnlyGuard, SignedInWithTempGuard)
  @Header('Cache-Control', 'no-store')
  async password(@Me() me: AccountDto, @Body({ schema: newPasswordSchema }) body: NewPassword, @Req() req: Request): Promise<SessionDto> {
    return { account: await this.svc.replaceTempPassword(me.id, tokenOf(req)!, body.password) };
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(JsonOnlyGuard)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const token = tokenOf(req);
    if (token) await this.svc.close(token);
    clearToken(req, res);
  }

  /** Các cách đăng nhập đang bật */
  @Get('options')
  @Header('Cache-Control', 'no-store')
  options(): SignInOptionsDto {
    return { google: this.google.enabled };
  }

  /** Sang trang chọn tài khoản của Google */
  @Get('google')
  @Header('Cache-Control', 'no-store')
  startGoogle(@Query('ve') ve: unknown, @Req() req: Request, @Res() res: Response): void {
    if (!this.google.enabled) throw new NotFoundException('Chưa bật đăng nhập bằng Google');
    const { url, attempt } = this.google.begin(ve);
    res.cookie(ATTEMPT, attempt, { ...attemptOptions(req), maxAge: 10 * 60_000 });
    res.redirect(url);
  }

  /** Google trả người dùng về đây; mọi trường hợp đều kết thúc ở một trang của SimBook */
  @Get('google/callback')
  @Header('Cache-Control', 'no-store')
  async finishGoogle(@Query() query: Record<string, unknown>, @Req() req: Request, @Res() res: Response): Promise<void> {
    const raw = new RegExp(`(?:^|;\\s*)${ATTEMPT}=([A-Za-z0-9_-]+)(?:;|$)`).exec(req.headers.cookie ?? '')?.[1];
    res.clearCookie(ATTEMPT, attemptOptions(req));
    const attempt = this.google.readAttempt(raw);
    // state phải khớp cookie: trang khác không đưa được người dùng vào tài khoản của kẻ gian
    if (!this.google.enabled || !attempt || query.state !== attempt.state) return res.redirect(this.google.failed('google', attempt?.ve));
    if (query.error === 'access_denied') return res.redirect(this.google.failed('huy', attempt.ve));
    const user = typeof query.code === 'string' && query.code ? await this.google.identify(query.code, attempt) : null;
    if (!user) return res.redirect(this.google.failed('google', attempt.ve));
    await this.enter(await this.svc.enterGoogle(user), req, res);
    res.redirect(this.google.page(attempt.ve));
  }

  /** Bỏ phiên cũ của trình duyệt này (nếu có) rồi mở phiên mới */
  private async enter(account: AccountDto, req: Request, res: Response): Promise<SessionDto> {
    const old = tokenOf(req);
    if (old) await this.svc.close(old);
    setToken(req, res, await this.svc.open(account.id));
    return { account };
  }
}
