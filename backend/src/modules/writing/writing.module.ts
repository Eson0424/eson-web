import { Module } from '@nestjs/common'
import { WritingController } from './writing.controller.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [WritingController],
})
export class WritingModule {}
