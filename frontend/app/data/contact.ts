// Compatibility export. Edit ESON-Knowledge-Base/content instead.
import type { ContactFieldConfig } from '../types/contact'
import { WEBSITE_CONTENT } from './content.generated'

const ZH = WEBSITE_CONTENT['zh-CN'].contact

export const CONTACT_EMAIL =
  ZH.methods.channels.find((channel) => channel.id === 'email')?.value ?? ''
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`

/** Form constraints stay UI-side; business contact data comes from the generated snapshot. */
export const CONTACT_MESSAGE_MIN_LENGTH = 20
export const CONTACT_FIELDS: ContactFieldConfig[] = ZH.form.fields

export const CONTACT_CONTENT = {
  'zh-CN': WEBSITE_CONTENT['zh-CN'].contact,
  'en-US': WEBSITE_CONTENT['en-US'].contact,
}
