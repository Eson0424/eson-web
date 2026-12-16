import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { readEnv } from '../../config/env.js'
import { UsersModule } from '../users/users.module.js'
import { AuthController } from './auth.controller.js'
import { AuthService } from './auth.service.js'
import { AdminRoleGuard, JwtAuthGuard } from './jwt-auth.guard.js'

@Module({
  imports: [JwtModule.register({ secret: readEnv().jwtSecret }), UsersModule],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, AdminRoleGuard],
  // JwtAuthGuard 依赖 UsersService：消费方模块实例化 guard 时必须能解析到它。
  exports: [JwtAuthGuard, AdminRoleGuard, JwtModule, UsersModule],
})
export class AuthModule {}
