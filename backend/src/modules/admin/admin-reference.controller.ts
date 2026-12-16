import { Controller, Get, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AdminRoleGuard, JwtAuthGuard } from '../auth/jwt-auth.guard.js'
import { AdminReferenceService } from './admin-reference.service.js'

/**
 * 只读引用数据（categories / tags）。
 * 只读：不提供 Category / Tag / Media 的写接口（属于后续阶段）。
 */
@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminRoleGuard)
export class AdminReferenceController {
  constructor(private readonly reference: AdminReferenceService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Admin category options（全部，含翻译状态）' })
  categories() {
    return this.reference.listCategories()
  }

  @Get('tags')
  @ApiOperation({ summary: 'Admin tag options（全部）' })
  tags() {
    return this.reference.listTags()
  }
}
