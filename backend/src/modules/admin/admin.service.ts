import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service.js'
import { KnowledgeContentService } from '../knowledge-content/knowledge-content.service.js'

/**
 * Admin 统计（Phase 4-A Dashboard 的最小必要接口）。
 *
 * 说明：docs/API.md 尚未定义 statistics endpoint；本阶段按 Phase 4-A 的要求
 * 增加最小实现，放在既有的 /api/v1/admin/* 命名空间下，并由 JWT + ADMIN guard 保护。
 * 所有数字都来自真实数据库查询，不做任何伪造或估算。
 */
@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly knowledge: KnowledgeContentService,
  ) {}

  async getStats() {
    const [unreadMessages, totalMessages, media] = await Promise.all([
      this.prisma.contactMessage.count({ where: { status: 'UNREAD' } }),
      this.prisma.contactMessage.count(),
      this.prisma.media.count(),
    ])
    const content = this.knowledge.getDashboardCounts()

    return {
      works: content.works,
      labs: content.labs,
      writings: content.writings,
      experiences: content.experiences,
      services: content.services,
      profile: content.profile,
      technology: content.technology,
      messages: { unread: unreadMessages, total: totalMessages },
      media: { total: media },
    }
  }
}
