import { createHash, randomBytes } from 'node:crypto';
import { ACCOUNT_LIMITS, type AccountDto, type Login, type Register } from '@simbook/types';
import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Account } from './account.entity.js';
import type { GoogleUser } from './google.js';
import { LockedException, LoginLimiter } from './login-limiter.js';
import { checkPassword, hashPassword } from './password.js';
import { Session } from './session.entity.js';

const hashToken = (token: string) => createHash('sha256').update(token).digest('base64url');
const dto = (a: Pick<Account, 'id' | 'displayName' | 'tempPasswordUntil'>): AccountDto =>
  ({ id: a.id, displayName: a.displayName, ...(a.tempPasswordUntil ? { mustChangePassword: true } : {}) });
const IDLE = `now() - interval '${ACCOUNT_LIMITS.idleDays} days'`;

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account) private readonly accounts: Repository<Account>,
    @InjectRepository(Session) private readonly sessions: Repository<Session>,
    private readonly limiter: LoginLimiter,
  ) {}

  async register({ displayName, username, password }: Register): Promise<AccountDto> {
    const passwordHash = await hashPassword(password);
    // Khóa duy nhất quyết định, nên hai đăng ký cùng lúc cũng chỉ một bên thành công
    const { raw } = await this.accounts.createQueryBuilder().insert()
      .values({ displayName, username, passwordHash }).orIgnore().returning('id').execute();
    if (!raw[0]) throw new ConflictException('Tên đăng nhập đã có người dùng');
    return { id: raw[0].id, displayName };
  }

  async login({ username, password }: Login): Promise<AccountDto> {
    const lock = await this.limiter.take(username);
    const found = await this.accounts.findOne({
      where: { username }, select: { id: true, displayName: true, passwordHash: true, tempPasswordUntil: true },
    });
    if (!(await checkPassword(password, found?.passwordHash ?? undefined)) || !found) {
      if (lock) throw new LockedException(lock);
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng');
    }
    await this.limiter.clear(username);
    if (found.tempPasswordUntil && found.tempPasswordUntil.getTime() <= Date.now()) {
      throw new ForbiddenException('Mật khẩu tạm đã hết hạn, cần đặt lại lần nữa');
    }
    return dto(found);
  }

  /** Tài khoản của người dùng Google; lần đầu thì tạo. Họ tên giữ như lần đầu (SRS-37) */
  async enterGoogle({ googleId, displayName }: GoogleUser): Promise<AccountDto> {
    // Khóa duy nhất quyết định, nên hai lần đầu cùng lúc cũng chỉ tạo một tài khoản
    await this.accounts.createQueryBuilder().insert().values({ googleId, displayName }).orIgnore().execute();
    return dto(await this.accounts.findOneByOrFail({ googleId }));
  }

  /** Mở phiên mới, trả về mã để đặt vào cookie; dọn luôn phiên đã hết hạn của tài khoản */
  async open(accountId: string): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await this.sessions.createQueryBuilder().delete().where(`account_id = :accountId AND last_seen_at <= ${IDLE}`, { accountId }).execute();
    await this.sessions.insert({ tokenHash: hashToken(token), accountId });
    return token;
  }

  async close(token: string): Promise<void> {
    await this.sessions.delete({ tokenHash: hashToken(token) });
  }

  /** Tài khoản của phiên còn hạn; ghi lại mốc hoạt động, tối đa mỗi giờ một lần */
  async find(token: string): Promise<AccountDto | null> {
    const tokenHash = hashToken(token);
    const session = await this.sessions.createQueryBuilder('s').innerJoinAndSelect('s.account', 'a')
      .where(`s.token_hash = :tokenHash AND s.last_seen_at > ${IDLE}`, { tokenHash }).getOne();
    if (!session) return null;
    if (Date.now() - session.lastSeenAt.getTime() > 3_600_000) {
      await this.sessions.update({ tokenHash }, { lastSeenAt: () => 'now()' });
    }
    return dto(session.account);
  }

  /** Thay mật khẩu tạm bằng mật khẩu mới; chỉ giữ phiên đang dùng */
  async replaceTempPassword(id: string, token: string, password: string): Promise<AccountDto> {
    const account = await this.accounts.findOneOrFail({ where: { id }, select: { id: true, displayName: true, passwordHash: true, tempPasswordUntil: true } });
    if (!account.tempPasswordUntil) throw new ForbiddenException('Chỉ đổi được khi đang dùng mật khẩu tạm');
    if (await checkPassword(password, account.passwordHash!)) throw new BadRequestException('Mật khẩu mới phải khác mật khẩu tạm');
    const passwordHash = await hashPassword(password);
    await this.accounts.manager.transaction(async (tx) => {
      // So cả mật khẩu cũ: nếu vừa được đặt lại lần nữa thì không ghi đè mật khẩu tạm mới
      const { affected } = await tx.update(Account, { id, passwordHash: account.passwordHash! }, { passwordHash, tempPasswordUntil: null });
      if (!affected) throw new ConflictException('Mật khẩu vừa được đặt lại, hãy đăng nhập lại');
      await tx.delete(Session, { accountId: id, tokenHash: Not(hashToken(token)) });
    });
    return dto({ ...account, tempPasswordUntil: null });
  }
}
