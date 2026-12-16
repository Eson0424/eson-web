import { ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common'
import { describe, expect, it, vi } from 'vitest'
import { AppError, ERROR_CODES } from '../errors/app-error.js'
import { AllExceptionsFilter } from './all-exceptions.filter.js'

function runFilter(exception: unknown) {
  const response = {
    statusCode: 0,
    body: null as Record<string, unknown> | null,
    status(code: number) {
      this.statusCode = code
      return this
    },
    json(body: Record<string, unknown>) {
      this.body = body
      return this
    },
  }
  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => ({ method: 'GET', url: '/api/v1/test' }),
    }),
  } as unknown as ArgumentsHost

  new AllExceptionsFilter().catch(exception, host)

  return response
}

describe('AllExceptionsFilter', () => {
  it('maps Prisma P2003 foreign-key conflicts to 409 CONFLICT', () => {
    const response = runFilter(Object.assign(new Error('fk'), { code: 'P2003' }))

    expect(response.statusCode).toBe(409)
    expect(response.body).toMatchObject({ success: false, error: { code: 'CONFLICT' } })
  })

  it('maps HTTP 413 payload-too-large to VALIDATION_ERROR instead of INTERNAL_ERROR', () => {
    const response = runFilter(
      new HttpException('Payload too large', HttpStatus.PAYLOAD_TOO_LARGE),
    )

    expect(response.statusCode).toBe(413)
    expect(response.body).toMatchObject({ success: false, error: { code: 'VALIDATION_ERROR' } })
  })

  it('maps HTTP 415 unsupported media type to VALIDATION_ERROR', () => {
    const response = runFilter(
      new HttpException('Unsupported media type', HttpStatus.UNSUPPORTED_MEDIA_TYPE),
    )

    expect(response.statusCode).toBe(415)
    expect(response.body).toMatchObject({ success: false, error: { code: 'VALIDATION_ERROR' } })
  })

  it('preserves AppError status, code and details', () => {
    const response = runFilter(
      new AppError(ERROR_CODES.SERVICE_UNAVAILABLE, 'Service unavailable', 503, [{ dependency: 'database' }]),
    )

    expect(response.statusCode).toBe(503)
    expect(response.body).toMatchObject({
      success: false,
      data: null,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Service unavailable',
        details: [{ dependency: 'database' }],
      },
      meta: null,
    })
  })

  it('logs 5xx exceptions without putting internals in the response', () => {
    const logSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)
    const response = runFilter(new Error('sensitive internal detail'))

    expect(response.statusCode).toBe(500)
    expect(response.body).toMatchObject({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } })
    expect(JSON.stringify(response.body)).not.toContain('sensitive internal detail')
    expect(logSpy).toHaveBeenCalled()
    logSpy.mockRestore()
  })
})
