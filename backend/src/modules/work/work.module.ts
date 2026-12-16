import { Module } from '@nestjs/common'
import { WorkController } from './work.controller.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [WorkController],
})
export class WorkModule {}
