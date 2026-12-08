/**
 * Only expose an external project link when it is a valid HTTP(S) address and
 * does not point back to the page that is currently rendering.
 */
export function resolveExternalContentUrl(
  value: string | undefined,
  siteUrl: string,
  currentPath: string,
): string | undefined {
  if (!value?.trim()) return undefined

  try {
    const target = new URL(value, siteUrl)
    const current = new URL(currentPath, siteUrl)

    if (!['http:', 'https:'].includes(target.protocol)) return undefined

    const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/'

    if (normalizePath(target.pathname) === normalizePath(current.pathname)) {
      return undefined
    }

    return target.toString()
  } catch {
    return undefined
  }
}
