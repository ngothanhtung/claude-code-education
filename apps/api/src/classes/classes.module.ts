import { Module } from '@nestjs/common';
import { AccountModule } from '../account/account.module.js';
import { LogModule } from '../log/log.module.js';
import { ClassesController } from './classes.controller.js';
import { ClassesService } from './classes.service.js';

@Module({ imports: [AccountModule, LogModule], controllers: [ClassesController], providers: [ClassesService] })
export class ClassesModule {}
