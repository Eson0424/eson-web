import { describe, expect, it } from 'vitest'
import { PinoLoggerService, createPinoLogger } from './pino-logger.service.js'

function captureLogger() {
  const lines: string[] = []
  const logger = createPinoLogger({
    level: 'trace',
    destination: {
      write(line: string) {
        lines.push(line)
      },
    },
  })

  return { service: new PinoLoggerService(logger), lines }
}

describe('PinoLoggerService', () => {
  it('writes structured JSON and redacts sensitive paths', () => {
    const { service, lines } = captureLogger()

    service.log(
      { event: 'test', password: 'p@ss', nested: { token: 'abc', safe: 'ok' } },
      'AuthService',
    )

    const entry = JSON.parse(lines[0] ?? '{}') as Record<string, unknown>

    expect(entry).toMatchObject({
      service: 'eson-web-backend',
      context: 'AuthService',
      event: 'test',
      password: '[REDACTED]',
      nested: { token: '[REDACTED]', safe: 'ok' },
    })
    expect(lines[0]).not.toContain('p@ss')
    expect(lines[0]).not.toContain('abc')
  })

  it('maps Nest error(message, stack, context) without losing the stack', () => {
    const { service, lines } = captureLogger()

    service.error('boom', 'Error: boom\n    at test', 'ExceptionFilter')

    const entry = JSON.parse(lines[0] ?? '{}') as { level: string; context: string; msg: string; stack: string }

    expect(entry).toMatchObject({ level: 'error', context: 'ExceptionFilter', msg: 'boom' })
    expect(entry.stack).toContain('Error: boom')
  })
})
