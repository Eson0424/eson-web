import type { LoggerService } from '@nestjs/common'
import pino, { type DestinationStream, type Logger as PinoLogger } from 'pino'

/** 日志中永不输出的敏感字段（对象日志按路径脱敏） */
export const PINO_REDACT_PATHS = [
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'secret',
  'authorization',
  'cookie',
  '*.password',
  '*.passwordHash',
  '*.token',
  '*.accessToken',
  '*.refreshToken',
  '*.secret',
  '*.authorization',
  '*.cookie',
  'headers.authorization',
  'headers.cookie',
] as const

export interface CreatePinoLoggerOptions {
  level: string
  destination?: DestinationStream
}

export function createPinoLogger(options: CreatePinoLoggerOptions): PinoLogger {
  return pino(
    {
      level: options.level,
      base: { service: 'eson-web-backend' },
      // 输出可读级别标签（error / info ...）而不是 pino 默认的数字级别
      formatters: {
        level: (label) => ({ level: label }),
      },
      redact: {
        paths: [...PINO_REDACT_PATHS],
        censor: '[REDACTED]',
      },
    },
    options.destination,
  )
}

type PinoLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace'

/**
 * 把 Nest Logger 调用映射为 pino 结构化 JSON 输出。
 * 保留 Nest 的 `(message, stack?, context?)` / `(message, context?)` 约定。
 */
export class PinoLoggerService implements LoggerService {
  constructor(private readonly logger: PinoLogger) {}

  log(message: unknown, ...optionalParams: unknown[]): void {
    this.write('info', message, optionalParams)
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    this.write('error', message, optionalParams)
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    this.write('warn', message, optionalParams)
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    this.write('debug', message, optionalParams)
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.write('trace', message, optionalParams)
  }

  fatal(message: unknown, ...optionalParams: unknown[]): void {
    this.write('fatal', message, optionalParams)
  }

  private write(level: PinoLevel, message: unknown, optionalParams: unknown[]): void {
    const params = [...optionalParams]
    let context: string | undefined

    if (params.length > 0 && typeof params[params.length - 1] === 'string') {
      context = params.pop() as string
    }

    const stack = params.find((param): param is string => typeof param === 'string' && param.includes('\n'))

    if (message instanceof Error) {
      this.emit(
        level,
        {
          ...(context ? { context } : {}),
          err: {
            name: message.name,
            message: message.message,
            ...(message.stack ?? stack ? { stack: message.stack ?? stack } : {}),
          },
        },
        message.message,
      )

      return
    }

    if (typeof message === 'string') {
      this.emit(
        level,
        {
          ...(context ? { context } : {}),
          ...(stack ? { stack } : {}),
        },
        message,
      )

      return
    }

    if (message !== null && typeof message === 'object' && !Array.isArray(message)) {
      this.emit(
        level,
        { ...(context ? { context } : {}), ...(message as Record<string, unknown>) },
        context ?? 'log',
      )

      return
    }

    this.emit(level, { ...(context ? { context } : {}), value: message }, 'log')
  }

  private emit(level: PinoLevel, payload: Record<string, unknown>, message: string): void {
    this.logger[level](payload, message)
  }
}
