import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module.js'
import { KnowledgeContentController } from './knowledge-content.controller.js'
import { KnowledgeContentService } from './knowledge-content.service.js'

@Module({
  imports: [AuthModule],
  controllers: [KnowledgeContentController],
  providers: [KnowledgeContentService],
  exports: [KnowledgeContentService],
})
export class KnowledgeContentModule {}
