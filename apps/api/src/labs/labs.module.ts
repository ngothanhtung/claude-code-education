import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabProgress } from './lab-progress.entity.js';
import { LabsController } from './labs.controller.js';
import { LabsService } from './labs.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([LabProgress])],
  controllers: [LabsController],
  providers: [LabsService],
})
export class LabsModule {}
