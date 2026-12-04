import { Module } from '@nestjs/common'
import { WritingController } from './writing.controller.js'
import { WritingService } from './writing.service.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [WritingController],
  providers: [WritingService],
})
export class WritingModule {}
