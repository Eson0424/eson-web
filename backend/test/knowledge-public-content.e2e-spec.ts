import { INestApplication, ValidationPipe } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { AppModule } from '../src/app.module.js'
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter.js'
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor.js'
import { PrismaService } from '../src/prisma/prisma.service.js'

const describeWithDatabase = process.env.DATABASE_URL ? describe : describe.skip

describeWithDatabase('Knowledge Base public content (e2e)', () => {
  let app: INestApplication
  let prisma: PrismaService
  const createdWorkIds: string[] = []

  const api = () => request(app.getHttpServer())

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()

    app = moduleRef.createNestApplication()
    app.setGlobalPrefix('api/v1')
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    )
    app.useGlobalInterceptors(new ResponseInterceptor())
    app.useGlobalFilters(new AllExceptionsFilter())
    await app.init()
    prisma = app.get(PrismaService)
  })

  afterAll(async () => {
    if (createdWorkIds.length > 0) {
      await prisma.work.deleteMany({ where: { id: { in: createdWorkIds } } })
    }
    await app?.close()
  })

  it('serves project and lab details from the Knowledge Base with no gallery payload', async () => {
    const work = await api().get('/api/v1/work/eson-web').expect(200)
    const lab = await api().get('/api/v1/lab/comfyui-aigc-workflow').expect(200)

    expect(work.body.data.title).toBe('Eson_web')
    expect(work.body.data.gallery).toEqual([])
    expect(JSON.stringify(work.body.data)).not.toContain('storageKey')
    expect(lab.body.data.title).toBe('ComfyUI / AIGC Workflow')
    expect(lab.body.data.gallery).toEqual([])
  })

  it('does not leak database-only work records into public content', async () => {
    const slug = `database-only-${Date.now().toString(36)}`
    const created = await prisma.work.create({
      data: {
        slug,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        translations: {
          create: [{ locale: 'zh-CN', title: 'Database only', summary: 'Not authoritative' }],
        },
      },
    })
    createdWorkIds.push(created.id)

    await api().get(`/api/v1/work/${slug}`).expect(404)
  })

  it('never adds gallery data to public list responses', async () => {
    const workList = await api().get('/api/v1/work?pageSize=100').expect(200)
    const labList = await api().get('/api/v1/lab?pageSize=100').expect(200)

    for (const item of workList.body.data as Array<Record<string, unknown>>) {
      expect(item.gallery).toBeUndefined()
      expect(item.media).toBeUndefined()
    }
    for (const item of labList.body.data as Array<Record<string, unknown>>) {
      expect(item.gallery).toBeUndefined()
      expect(item.media).toBeUndefined()
    }
  })
})
