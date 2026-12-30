import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountController } from './account.controller.js';
import { Account } from './account.entity.js';
import { AccountService } from './account.service.js';
import { GOOGLE_ENDPOINTS, googleEndpoints, GoogleSignIn } from './google.js';
import { LoginAttempt } from './login-attempt.entity.js';
import { LoginLimiter } from './login-limiter.js';
import { Session } from './session.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Account, Session, LoginAttempt])],
  controllers: [AccountController],
  providers: [AccountService, LoginLimiter, GoogleSignIn, { provide: GOOGLE_ENDPOINTS, useValue: googleEndpoints }],
  exports: [AccountService],
})
export class AccountModule {}
