import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountModule } from '../account/account.module.js';
import { LogEntry } from './log-entry.entity.js';
import { LogController } from './log.controller.js';
import { LogService } from './log.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([LogEntry]), AccountModule],
  controllers: [LogController],
  providers: [LogService],
  exports: [LogService],
})
export class LogModule {}
