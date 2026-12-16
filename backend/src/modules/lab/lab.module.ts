import { Module } from '@nestjs/common'
import { LabController } from './lab.controller.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [LabController],
})
export class LabModule {}
