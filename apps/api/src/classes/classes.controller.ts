import {
  type AccountDto, classCodeSchema, type ClassDetailDto, classIdSchema, type ClassPreviewDto, type JoinClass, joinClassSchema, type JoinResultDto,
  type LogDetailDto, logIdSchema, type LogPageDto, logQuerySchema, type MyClassesDto, type NewClass, newClassSchema, type TaughtClassDto, type TempPasswordDto,
} from '@simbook/types';
import {
  Body, Controller, Delete, ForbiddenException, Get, Header, HttpCode, Injectable, Param, Post, Query, UseGuards, type CanActivate, type ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';
import { JsonOnlyGuard, Me, SignedInGuard } from '../account/session.js';
import { ClassesService } from './classes.service.js';

/** Đặt sau SignedInGuard. Hỏi lại cơ sở dữ liệu mỗi lần nên thu hồi quyền có hiệu lực ngay */
@Injectable()
export class TeacherGuard implements CanActivate {
  constructor(private readonly classes: ClassesService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const { account } = ctx.switchToHttp().getRequest<Request & { account: AccountDto }>();
    if (!(await this.classes.isTeacher(account.id))) throw new ForbiddenException('Chỉ dành cho giáo viên');
    return true;
  }
}

const Id = () => Param('id', { schema: classIdSchema });
const Student = () => Param('student', { schema: classIdSchema });

@Controller('classes')
@UseGuards(SignedInGuard)
export class ClassesController {
  constructor(private readonly svc: ClassesService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  mine(@Me() me: AccountDto): Promise<MyClassesDto> {
    return this.svc.mine(me.id);
  }

  // ---------- học sinh ----------
  @Get('by-code/:code')
  @Header('Cache-Control', 'no-store')
  preview(@Me() me: AccountDto, @Param('code', { schema: classCodeSchema }) code: string): Promise<ClassPreviewDto> {
    return this.svc.preview(me.id, code);
  }

  @Post('join')
  @HttpCode(200)
  @UseGuards(JsonOnlyGuard)
  join(@Me() me: AccountDto, @Body({ schema: joinClassSchema }) body: JoinClass): Promise<JoinResultDto> {
    return this.svc.join(me.id, body.code);
  }

  @Delete(':id/membership')
  @HttpCode(204)
  leave(@Me() me: AccountDto, @Id() id: string): Promise<void> {
    return this.svc.leave(me.id, id);
  }

  // ---------- giáo viên ----------
  @Post()
  @UseGuards(JsonOnlyGuard, TeacherGuard)
  create(@Me() me: AccountDto, @Body({ schema: newClassSchema }) body: NewClass): Promise<TaughtClassDto> {
    return this.svc.create(me.id, body.name);
  }

  @Get(':id')
  @UseGuards(TeacherGuard)
  @Header('Cache-Control', 'no-store')
  detail(@Me() me: AccountDto, @Id() id: string): Promise<ClassDetailDto> {
    return this.svc.detail(me.id, id);
  }

  @Delete(':id/students/:student')
  @HttpCode(204)
  @UseGuards(TeacherGuard)
  remove(@Me() me: AccountDto, @Id() id: string, @Student() student: string): Promise<void> {
    return this.svc.removeStudent(me.id, id, student);
  }

  @Post(':id/students/:student/password')
  @HttpCode(200)
  @UseGuards(JsonOnlyGuard, TeacherGuard)
  @Header('Cache-Control', 'no-store')
  resetPassword(@Me() me: AccountDto, @Id() id: string, @Student() student: string): Promise<TempPasswordDto> {
    return this.svc.resetStudentPassword(me.id, id, student);
  }

  @Get(':id/students/:student/log')
  @UseGuards(TeacherGuard)
  @Header('Cache-Control', 'no-store')
  log(@Me() me: AccountDto, @Id() id: string, @Student() student: string, @Query({ schema: logQuerySchema }) query: { before?: string }): Promise<LogPageDto> {
    return this.svc.studentLog(me.id, id, student, query.before);
  }

  @Get(':id/students/:student/log/:entry')
  @UseGuards(TeacherGuard)
  @Header('Cache-Control', 'no-store')
  entry(@Me() me: AccountDto, @Id() id: string, @Student() student: string, @Param('entry', { schema: logIdSchema }) entry: string): Promise<LogDetailDto> {
    return this.svc.studentEntry(me.id, id, student, entry);
  }
}
