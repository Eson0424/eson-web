import { Module } from '@nestjs/common'
import { ExperienceController } from './experience.controller.js'
import { ExperienceService } from './experience.service.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [ExperienceController],
  providers: [ExperienceService],
})
export class ExperienceModule {}
