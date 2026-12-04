import { Module } from '@nestjs/common'
import { LabController } from './lab.controller.js'
import { LabService } from './lab.service.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [LabController],
  providers: [LabService],
})
export class LabModule {}
