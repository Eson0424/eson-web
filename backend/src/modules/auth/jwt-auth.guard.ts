import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import type { Request } from 'express'
import { readEnv } from '../../config/env.js'
import { forbidden, unauthorized } from '../../common/errors/app-error.js'
import { UsersService } from '../users/users.service.js'

export interface AuthenticatedUser {
  id: string
  email?: string
  role: string
}

export interface RequestWithUser extends Request {
  user?: AuthenticatedUser
}

/** Access Token 必须通过 Authorization: Bearer 传输（AGENTS §24） */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly env = readEnv()

  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>()
    const header = request.headers.authorization

    if (!header?.startsWith('Bearer ')) {
      throw unauthorized()
    }

    let payload: { sub?: unknown; email?: unknown; role?: unknown }

    try {
      payload = await this.jwt.verifyAsync<{ sub?: unknown; email?: unknown; role?: unknown }>(
        header.slice('Bearer '.length),
        { secret: this.env.jwtSecret },
      )
    } catch {
      throw unauthorized()
    }

    // token claim 必须完整且角色显式存在：不再对缺失 role 的 token 默认授予 ADMIN。
    if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
      throw unauthorized()
    }

    if (typeof payload.role !== 'string' || payload.role.length === 0) {
      throw unauthorized()
    }

    // 以数据库用户状态与当前角色为准：停用账号或角色变更后旧 token 立即失效。
    const user = await this.users.findById(payload.sub)

    if (!user || !user.isActive || user.role !== payload.role) {
      throw unauthorized()
    }

    request.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    }

    return true
  }
}

/** 仅 ADMIN 可访问（V1 单一角色，docs/API.md §26） */
@Injectable()
export class AdminRoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithUser>()

    if (request.user?.role !== 'ADMIN') {
      throw forbidden()
    }

    return true
  }
}
