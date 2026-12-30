import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AccountModule } from './account/account.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { ClassesModule } from './classes/classes.module.js';
import { validateEnv } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { LabsModule } from './labs/labs.module.js';
import { LogModule } from './log/log.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }), DatabaseModule, CatalogModule, LabsModule, AccountModule, LogModule, ClassesModule, HealthModule],
})
export class AppModule {}
