import { type AccountDto, type LogDetailDto, type LogEntry, logEntrySchema, logIdSchema, type LogPageDto, logQuerySchema } from '@simbook/types';
import { Body, Controller, Get, Header, HttpCode, Param, Put, Query, UseGuards } from '@nestjs/common';
import { Me, SignedInGuard } from '../account/session.js';
import { LogService } from './log.service.js';

/** Nhật ký của chính người đang đăng nhập. Cố ý không có thao tác sửa hay xóa (BR-006.3). */
@Controller('log')
@UseGuards(SignedInGuard)
export class LogController {
  constructor(private readonly svc: LogService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Me() me: AccountDto, @Query({ schema: logQuerySchema }) query: { before?: string }): Promise<LogPageDto> {
    return this.svc.list(me.id, query.before);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  get(@Me() me: AccountDto, @Param('id', { schema: logIdSchema }) id: string): Promise<LogDetailDto> {
    return this.svc.get(me.id, id);
  }

  @Put(':id')
  @HttpCode(204)
  add(@Me() me: AccountDto, @Param('id', { schema: logIdSchema }) id: string, @Body({ schema: logEntrySchema }) body: LogEntry): Promise<void> {
    return this.svc.add(me.id, id, body);
  }
}
