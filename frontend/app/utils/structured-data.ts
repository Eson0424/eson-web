export interface PersonSchemaInput {
  name: string
  jobTitle: string
  url: string
  description?: string
  email?: string
}

export interface CollectionItemSchemaInput {
  name: string
  url: string
}

export interface CreativeWorkSchemaInput {
  type?: 'CreativeWork' | 'Article' | 'SoftwareApplication'
  name: string
  description: string
  url: string
  inLanguage: string
  siteUrl: string
  image?: string
  datePublished?: string
  keywords?: string[]
  section?: string
}

function absoluteUrl(siteUrl: string, path: string): string {
  return new URL(path, siteUrl).toString()
}

/**
 * JSON-LD 序列化：内容里的 `</script>` 会提前闭合内联 script，
 * 因此把 `<` 转成等价的 Unicode 转义（JSON 语义不变）。
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function createPersonSchema(input: PersonSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': absoluteUrl(input.url, '/#person'),
    name: input.name,
    jobTitle: input.jobTitle,
    url: input.url,
    ...(input.description ? { description: input.description } : {}),
    ...(input.email ? { email: input.email.replace(/^mailto:/i, '') } : {}),
  }
}

export function createWebsiteSchema(input: {
  name: string
  url: string
  description: string
  inLanguage: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: input.name,
    url: input.url,
    description: input.description,
    inLanguage: input.inLanguage,
    publisher: { '@id': absoluteUrl(input.url, '/#person') },
  }
}

export function createBreadcrumbSchema(
  siteUrl: string,
  items: Array<{ name: string; path: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(siteUrl, item.path),
    })),
  }
}

export function createCollectionPageSchema(input: {
  name: string
  description: string
  url: string
  inLanguage: string
  items: CollectionItemSchemaInput[]
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: input.items.length,
      itemListElement: input.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  }
}

export function createCreativeWorkSchema(input: CreativeWorkSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': input.type ?? 'CreativeWork',
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage,
    creator: { '@id': absoluteUrl(input.siteUrl, '/#person') },
    author: { '@id': absoluteUrl(input.siteUrl, '/#person') },
    ...(input.image ? { image: [input.image] } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.keywords?.length ? { keywords: input.keywords } : {}),
    ...(input.section ? { articleSection: input.section } : {}),
  }
}
