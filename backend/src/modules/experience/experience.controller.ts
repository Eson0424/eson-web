import { Controller, Get, Headers, Query } from '@nestjs/common'
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { resolveLocale } from '../../common/constants/locale.js'
import { ExperienceQueryDto } from './dto/experience-query.dto.js'
import { KnowledgeContentService } from '../knowledge-content/knowledge-content.service.js'

@ApiTags('experience')
@Controller('experience')
export class ExperienceController {
  constructor(private readonly content: KnowledgeContentService) {}

  @Get()
  @ApiOperation({ summary: 'Public experience timeline' })
  @ApiOkResponse({ description: 'Paginated list of experience entries' })
  list(
    @Query() query: ExperienceQueryDto,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    return this.content.publicList(
      'experience',
      {
        page: query.page,
        pageSize: query.pageSize,
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        sort: 'sortOrder',
        order: 'asc',
      },
      resolveLocale(query.locale, acceptLanguage),
    )
  }
}
