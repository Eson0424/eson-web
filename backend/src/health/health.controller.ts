import { Controller, Get } from '@nestjs/common'
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AppError, ERROR_CODES } from '../common/errors/app-error.js'
import { PrismaService } from '../prisma/prisma.service.js'

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Service health check（含数据库连通性）' })
  @ApiOkResponse({ description: 'Service and database are reachable' })
  async check() {
    const database = await this.prisma.checkConnection()

    if (!database.ok) {
      // 失败走统一错误 envelope：HTTP 503 + success:false + 稳定错误码，不伪造 success:true
      throw new AppError(ERROR_CODES.SERVICE_UNAVAILABLE, 'Service unavailable', 503, [
        { dependency: 'database', status: 'down' },
      ])
    }

    return {
      success: true,
      data: {
        status: 'ok',
        process: 'up',
        database: 'up',
        timestamp: new Date().toISOString(),
      },
      meta: null,
    }
  }
}
