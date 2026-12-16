import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module.js'
import { AdminController } from './admin.controller.js'
import { AdminService } from './admin.service.js'
import { AdminReferenceController } from './admin-reference.controller.js'
import { AdminReferenceService } from './admin-reference.service.js'
import { AdminContactController } from './contact/admin-contact.controller.js'
import { AdminContactService } from './contact/admin-contact.service.js'
import { KnowledgeContentModule } from '../knowledge-content/knowledge-content.module.js'

@Module({
  imports: [AuthModule, KnowledgeContentModule],
  controllers: [AdminController, AdminReferenceController, AdminContactController],
  providers: [AdminService, AdminReferenceService, AdminContactService],
})
export class AdminModule {}
