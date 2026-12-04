import { setHeader } from 'h3'
import { CONTENT_GENERATED_META } from '../../app/data/content.generated'

export default defineEventHandler((event) => {
  setHeader(event, 'cache-control', 'no-store')
  return CONTENT_GENERATED_META
})
