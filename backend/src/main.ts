import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import type { NextFunction, Request, Response } from 'express'
import helmet from 'helmet'
import { randomUUID } from 'node:crypto'
import { AppModule } from './app.module.js'
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js'
import { ResponseInterceptor } from './common/interceptors/response.interceptor.js'
import { PinoLoggerService, createPinoLogger } from './common/logging/pino-logger.service.js'
import { readEnv } from './config/env.js'
import { StorageService } from './modules/media/storage.service.js'

async function bootstrap(): Promise<void> {
  const env = readEnv()
  const pino = createPinoLogger({ level: env.logLevel })
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true })

  app.useLogger(new PinoLoggerService(pino))
  app.flushLogs()
  app.setGlobalPrefix('api/v1')

  /**
   * 信任 1 跳前置反向代理（Phase 5-F：Caddy → backend）。
   *
   * 生产拓扑里 backend 只从 Caddy 收到明文 HTTP，因此必须依赖 X-Forwarded-*：
   * - `@Ip()` / `req.ip` 取 XFF 中「由 Caddy 追加」的真实客户端 IP（联系表单 IP 哈希、
   *   5 req/hour 限流都依赖它；否则所有访客会共用 Caddy 容器 IP）
   * - 只信任 1 跳：客户端自己伪造的 X-Forwarded-For 条目不会被采信
   *
   * 生产 URL（canonical / og / JSON-LD / media）不依赖请求协议，
   * 由 NUXT_PUBLIC_SITE_URL 与 MEDIA_PUBLIC_BASE_URL 显式配置为 https。
   */
  app.set('trust proxy', 1)

  // 请求日志：只记录 method/path/status/duration/requestId/userId；不记录 query 或 header（避免 token/cookie 入日志）
  app.use((request: Request, response: Response, next: NextFunction) => {
    const incoming = request.headers['x-request-id']
    const requestId =
      typeof incoming === 'string' && /^[A-Za-z0-9._-]{1,100}$/.test(incoming)
        ? incoming
        : randomUUID()
    const startedAt = process.hrtime.bigint()

    response.setHeader('x-request-id', requestId)

    response.on('finish', () => {
      const authenticated = (request as Request & { user?: { id?: string } }).user
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6

      pino.info(
        {
          event: 'http.request',
          requestId,
          method: request.method,
          path: request.path,
          status: response.statusCode,
          durationMs: Math.round(durationMs * 1000) / 1000,
          ...(authenticated?.id ? { userId: authenticated.id } : {}),
        },
        'HTTP request',
      )
    })

    next()
  })

  app.use(helmet())
  /**
   * 本地媒体文件通过 `/media/<object-key>` 只读暴露（Phase 4-F.1）。
   * helmet 默认给所有响应加 `Cross-Origin-Resource-Policy: same-origin`，
   * 而 Public 站点与 backend 是不同端口（3000/3124 vs 3001），因此只对媒体文件放开。
   */
  app.use((request: Request, response: Response, next: NextFunction) => {
    if (request.path.startsWith('/media/')) {
      response.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
    }

    next()
  })

  const storage = app.get(StorageService, { strict: false })
  const localMediaRoot = storage.getLocalRoot()

  if (localMediaRoot) {
    // 本地 bucket 根：URL `/<object-key>` 直接映射到 <root>/<object-key>
    // （object key 以 `media/` 开头，因此公开 URL 是 /media/<yyyy>/<mm>/<uuid>.<ext>）
    app.useStaticAssets(localMediaRoot, {
      index: false,
      dotfiles: 'deny',
      immutable: true,
      maxAge: '365d',
    })
  }

  app.enableCors({
    // Refresh Token 通过 HttpOnly Cookie 传输，因此需要 credentials。
    origin: env.corsOrigin,
    credentials: true,
  })
  // 显式声明 JSON 请求体上限（与 docs/API.md 一致，避免默认 100kb 产生意外 413）
  app.useBodyParser('json', { limit: '1mb' })
  app.useBodyParser('urlencoded', { extended: true, limit: '1mb' })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  // 统一响应封装与统一错误格式（docs/API.md §5、§6）
  app.useGlobalInterceptors(new ResponseInterceptor())
  app.useGlobalFilters(new AllExceptionsFilter())

  /**
   * Swagger / OpenAPI 只在非生产环境暴露（Phase 5-C）。
   * 生产环境下 /api/docs 与 /api/docs-json 不再注册，避免匿名获取完整 API schema。
   * 依赖与文档装饰器保持不变，仅决定是否注册路由。
   */
  if (!env.isProduction) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Eson_web API')
      .setDescription('Eson_web REST API — public content, auth foundation and contact')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('health')
      .addTag('work')
      .addTag('lab')
      .addTag('writing')
      .addTag('experience')
      .addTag('taxonomy')
      .addTag('settings')
      .addTag('auth')
      .addTag('contact')
      .addTag('admin')
      .build()
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig))
  }

  // 让容器/进程管理器发出的 SIGTERM 触发 Nest 生命周期钩子
  // （PrismaService.onModuleDestroy → $disconnect），保证优雅停机。
  app.enableShutdownHooks()

  await app.listen(env.port)
}

await bootstrap()
