import { Module } from '@nestjs/common'
import { WorkController } from './work.controller.js'
import { WorkService } from './work.service.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [WorkController],
  providers: [WorkService],
})
export class WorkModule {}
