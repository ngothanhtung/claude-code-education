import type { LogDetailDto, LogEntry as Entry, LogItemDto, LogPageDto } from '@simbook/types';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LogEntry } from './log-entry.entity.js';

const PAGE = 50;

/** Các cột của từng loại có đủ nhờ ràng buộc log_entries_shape */
function item(e: LogEntry): LogItemDto {
  const { id, subject, exam, revision } = e;
  const common = { id, subject, exam, revision, doneAt: e.doneAt.toISOString() };
  if (e.kind === 'luyen-de') return { ...common, kind: e.kind, question: e.question!, result: e.result! };
  return { ...common, kind: e.kind, startedAt: e.startedAt!.toISOString(), score: e.score!, maxScore: e.maxScore!, essays: e.essays! };
}

@Injectable()
export class LogService {
  constructor(@InjectRepository(LogEntry) private readonly rows: Repository<LogEntry>) {}

  async add(accountId: string, id: string, { account, ...entry }: Entry): Promise<void> {
    if (account !== accountId) throw new ConflictException('Bài này do tài khoản khác làm');
    // đồng hồ máy học sinh chạy nhanh: lùi về giờ máy chủ, giữ nguyên thời gian làm bài thi
    const ahead = Math.max(0, Date.parse(entry.doneAt) - Date.now());
    const at = (iso: string) => new Date(Date.parse(iso) - ahead);
    await this.rows.createQueryBuilder().insert().values({
      ...entry, accountId, id, doneAt: at(entry.doneAt), startedAt: entry.kind === 'thi-thu' ? at(entry.startedAt) : null,
    }).orIgnore().execute();
  }

  /** `since`: chỉ lấy mục làm từ lúc này (giáo viên xem học sinh) */
  async list(accountId: string, before?: string, since?: Date): Promise<LogPageDto> {
    const q = this.rows.createQueryBuilder('e').where('e.account_id = :accountId', { accountId })
      .orderBy('e.doneAt', 'DESC').addOrderBy('e.id', 'DESC').take(PAGE + 1);
    if (since) q.andWhere('e.done_at >= :since', { since });
    if (before) {
      q.andWhere('(e.done_at, e.id) < (SELECT b.done_at, b.id FROM log_entries b WHERE b.account_id = :accountId AND b.id = :before)', { before });
    }
    const rows = await q.getMany();
    const entries = rows.slice(0, PAGE).map(item);
    return { entries, next: rows.length > PAGE ? entries[PAGE - 1].id : null };
  }

  /** Mục của người khác báo y như mục không tồn tại */
  async get(accountId: string, id: string, since?: Date): Promise<LogDetailDto> {
    const row = await this.rows.findOneBy({ accountId, id });
    if (!row || (since && row.doneAt < since)) throw new NotFoundException('Không tìm thấy mục nhật ký');
    return { ...item(row), ...(row.kind === 'luyen-de' ? { answers: row.answers! } : { questions: row.questions! }) } as LogDetailDto;
  }
}
