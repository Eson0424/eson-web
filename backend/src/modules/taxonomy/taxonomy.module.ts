import { Module } from '@nestjs/common'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'
import { TaxonomyController } from './taxonomy.controller.js'
import { TaxonomyService } from './taxonomy.service.js'

@Module({
  imports: [KnowledgeContentModule],
  controllers: [TaxonomyController],
  providers: [TaxonomyService],
})
export class TaxonomyModule {}
