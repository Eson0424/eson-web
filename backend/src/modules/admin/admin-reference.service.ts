import { Injectable } from '@nestjs/common'
import { DEFAULT_LOCALE } from '../../common/constants/locale.js'
import { PrismaService } from '../../prisma/prisma.service.js'

/** Category / Tag 引用选项（Admin 只读）；响应结构与旧 Controller 内联实现保持一致。 */
export interface AdminReferenceOption {
  id: string
  slug: string
  name: string
  translationStatus: {
    'zh-CN': boolean
    'en-US': boolean
  }
}

interface ReferenceEntity {
  id: string
  slug: string
  translations: Array<{ locale: string; name: string }>
}

/**
 * Admin 只读引用数据服务（categories / tags）。
 *
 * Prisma 访问收敛在 Service，Controller 只负责 HTTP 与 guard（AGENTS「Controller 保持薄」）。
 * 数据仍来自旧 PostgreSQL taxonomy 表；Public 内容已改由 Knowledge Base 快照提供。
 */
@Injectable()
export class AdminReferenceService {
  constructor(private readonly prisma: PrismaService) {}

  async listCategories(): Promise<AdminReferenceOption[]> {
    const categories = await this.prisma.category.findMany({
      include: { translations: true },
      orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }],
    })

    return categories.map((category) => this.toOption(category))
  }

  async listTags(): Promise<AdminReferenceOption[]> {
    const tags = await this.prisma.tag.findMany({
      include: { translations: true },
      orderBy: { slug: 'asc' },
    })

    return tags.map((tag) => this.toOption(tag))
  }

  private toOption(entity: ReferenceEntity): AdminReferenceOption {
    const locales = entity.translations.map((translation) => translation.locale)
    const preferred =
      entity.translations.find((translation) => translation.locale === DEFAULT_LOCALE) ??
      entity.translations[0]

    return {
      id: entity.id,
      slug: entity.slug,
      name: preferred?.name ?? entity.slug,
      translationStatus: {
        'zh-CN': locales.includes('zh-CN'),
        'en-US': locales.includes('en-US'),
      },
    }
  }
}
