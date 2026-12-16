import { Injectable } from '@nestjs/common'
import type { SupportedLocale } from '../../common/constants/locale.js'
import { KnowledgeContentService } from '../knowledge-content/knowledge-content.service.js'

/**
 * Category 与 Tag 的 Public 读取（docs/API.md §14、§15）。
 * 数据源与 Public 内容一致：均由 Knowledge Base 生成快照派生，
 * 因此返回的 slug 可直接用于 /work、/lab、/writing 的 category / tag 过滤。
 */
@Injectable()
export class TaxonomyService {
  constructor(private readonly content: KnowledgeContentService) {}

  listCategories(locale: SupportedLocale) {
    return this.content.publicCategories(locale)
  }

  listTags(locale: SupportedLocale) {
    return this.content.publicTags(locale)
  }
}
