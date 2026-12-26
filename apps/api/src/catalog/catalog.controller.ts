import type { GradeDto, LessonDetailDto, SubjectDetailDto } from '@simbook/types';
import { Controller, Get, Param } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';

@Controller()
export class CatalogController {
  constructor(private readonly svc: CatalogService) {}

  @Get('grades')
  grades(): Promise<GradeDto[]> {
    return this.svc.listGrades();
  }

  @Get('grades/:no/subjects/:slug')
  subject(@Param('no') no: string, @Param('slug') slug: string): Promise<SubjectDetailDto> {
    return this.svc.getSubject(no, slug);
  }

  @Get('lessons/:slug')
  lesson(@Param('slug') slug: string): Promise<LessonDetailDto> {
    return this.svc.getLesson(slug);
  }
}
