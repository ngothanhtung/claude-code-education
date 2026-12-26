import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { Grade } from './grade.entity.js';
import { Lesson } from './lesson.entity.js';
import { Subject } from './subject.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Grade, Subject, Lesson])],
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class CatalogModule {}
