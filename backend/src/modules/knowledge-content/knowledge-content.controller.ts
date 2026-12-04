import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AdminRoleGuard, JwtAuthGuard } from '../auth/jwt-auth.guard.js'
import { LocaleQueryDto } from '../../common/dto/locale-query.dto.js'
import { resolveLocale } from '../../common/constants/locale.js'
import { KnowledgeContentQueryDto } from './dto/knowledge-content-query.dto.js'
import { KnowledgeContentService } from './knowledge-content.service.js'

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin/knowledge-content')
@UseGuards(JwtAuthGuard, AdminRoleGuard)
export class KnowledgeContentController {
  constructor(private readonly content: KnowledgeContentService) {}

  @Get('meta')
  @ApiOperation({ summary: 'Knowledge Base generated content metadata' })
  meta() {
    return this.content.getMeta()
  }

  @Get('items')
  @ApiOperation({ summary: 'Read-only Knowledge Base content records' })
  list(@Query() query: KnowledgeContentQueryDto) {
    return this.content.listAdmin(query)
  }

  @Get('items/:kind/:id')
  @ApiOperation({ summary: 'Read-only Knowledge Base content detail' })
  detail(
    @Param('kind') kind: string,
    @Param('id') id: string,
    @Query() query: LocaleQueryDto,
  ) {
    return this.content.getAdminItem(kind, id, query.locale ? resolveLocale(query.locale) : undefined)
  }
}
