import { Transform, Type } from 'class-transformer'
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'
import {
  KNOWLEDGE_KINDS,
  KNOWLEDGE_STATUSES,
  KNOWLEDGE_VISIBILITIES,
  type KnowledgeKind,
  type KnowledgeStatus,
  type KnowledgeVisibility,
} from '../knowledge-content.service.js'

const LOCALES = ['zh-CN', 'en-US'] as const

export class KnowledgeContentQueryDto {
  @IsOptional()
  @IsIn(KNOWLEDGE_KINDS)
  kind?: KnowledgeKind

  @IsOptional()
  @IsIn(LOCALES)
  locale?: (typeof LOCALES)[number]

  @IsOptional()
  @IsIn(KNOWLEDGE_STATUSES)
  status?: KnowledgeStatus

  @IsOptional()
  @IsIn(KNOWLEDGE_VISIBILITIES)
  visibility?: KnowledgeVisibility

  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 50
}
