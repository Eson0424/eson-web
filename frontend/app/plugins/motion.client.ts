export default defineNuxtPlugin((nuxtApp) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let observer: IntersectionObserver | null = null
  let mutationObserver: MutationObserver | null = null
  let scanFrame = 0
  let appMounted = false

  document.documentElement.classList.add('motion-ready')

  const reveal = (element: HTMLElement) => {
    const delay = Number(element.dataset.revealDelay ?? 0)
    window.setTimeout(() => {
      element.classList.remove('reveal-pending')
      element.classList.add('is-visible')
    }, delay)
  }

  const observe = () => {
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      document
        .querySelectorAll<HTMLElement>('[data-reveal]')
        .forEach((element) => element.classList.add('is-visible'))
      return
    }

    observer ??= new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          reveal(entry.target as HTMLElement)
          observer?.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
      if (element.classList.contains('is-visible')) return

      const bounds = element.getBoundingClientRect()
      const isInViewport = bounds.top < window.innerHeight * 0.94 && bounds.bottom > 0

      if (isInViewport) {
        reveal(element)
        return
      }

      element.classList.add('reveal-pending')
      observer?.observe(element)
    })
  }

  const scheduleScan = () => {
    if (!appMounted) return
    cancelAnimationFrame(scanFrame)
    scanFrame = requestAnimationFrame(observe)
  }

  nuxtApp.hook('page:finish', scheduleScan)
  nuxtApp.hook('app:suspense:resolve', () => {
    if (appMounted) return
    appMounted = true
    mutationObserver = new MutationObserver(scheduleScan)
    mutationObserver.observe(document.querySelector('#__nuxt') ?? document.body, {
      childList: true,
      subtree: true,
    })
    requestAnimationFrame(() => requestAnimationFrame(scheduleScan))
  })

  window.addEventListener(
    'pagehide',
    () => {
      observer?.disconnect()
      mutationObserver?.disconnect()
      cancelAnimationFrame(scanFrame)
    },
    { once: true },
  )
})
