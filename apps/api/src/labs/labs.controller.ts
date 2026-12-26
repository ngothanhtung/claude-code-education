import { experimentIdSchema, type LabProgress, type LabProgressDto, labProgressSchema } from '@simbook/types';
import { Body, Controller, Get, Header, HttpCode, Param, Put, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ensureLearner, learnerOf } from './learner.js';
import { LabsService } from './labs.service.js';

@Controller('labs/:experiment/progress')
export class LabsController {
  constructor(private readonly svc: LabsService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async load(@Param('experiment', { schema: experimentIdSchema }) experiment: string, @Req() req: Request): Promise<LabProgressDto> {
    const learner = learnerOf(req);
    return { progress: learner ? await this.svc.load(learner, experiment) : null };
  }

  @Put()
  @HttpCode(204)
  save(
    @Param('experiment', { schema: experimentIdSchema }) experiment: string,
    @Body({ schema: labProgressSchema }) body: LabProgress,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    return this.svc.save(ensureLearner(req, res), experiment, body);
  }
}
