export default defineNuxtPlugin((nuxtApp) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let revealObserver: IntersectionObserver | null = null
  let countObserver: IntersectionObserver | null = null
  let mutationObserver: MutationObserver | null = null
  let scanFrame = 0
  let appMounted = false

  const reveal = (element: HTMLElement) => {
    const delay = Number(element.dataset.revealDelay ?? 0)
    window.setTimeout(() => {
      element.classList.remove('reveal-pending')
      element.classList.add('is-visible')
    }, delay)
  }

  const animateCount = (element: HTMLElement) => {
    if (element.dataset.counted === 'true') return

    element.dataset.counted = 'true'
    const target = Number(element.dataset.count)
    if (!Number.isFinite(target)) return

    if (reducedMotion) {
      element.textContent = `${target}${element.dataset.countSuffix ?? ''}`
      return
    }

    const suffix = element.dataset.countSuffix ?? ''
    const duration = 1200
    const startedAt = performance.now()

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      element.textContent = `${Math.round(target * eased)}${suffix}`

      if (progress < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  }

  const observe = () => {
    const revealElements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const countElements = document.querySelectorAll<HTMLElement>('[data-count]')

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      revealElements.forEach((element) => element.classList.add('is-visible'))
      countElements.forEach(animateCount)
      return
    }

    revealObserver ??= new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          reveal(entry.target as HTMLElement)
          revealObserver?.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    countObserver ??= new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          animateCount(entry.target as HTMLElement)
          countObserver?.unobserve(entry.target)
        })
      },
      { threshold: 0.4 },
    )

    revealElements.forEach((element) => {
      if (element.classList.contains('is-visible')) return

      const bounds = element.getBoundingClientRect()

      if (bounds.top < window.innerHeight * 0.94) {
        reveal(element)
        return
      }

      element.classList.add('reveal-pending')
      revealObserver?.observe(element)
    })

    countElements.forEach((element) => {
      if (element.dataset.counted === 'true') return

      const bounds = element.getBoundingClientRect()

      if (bounds.top < window.innerHeight && bounds.bottom > 0) {
        animateCount(element)
        return
      }

      countObserver?.observe(element)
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
      revealObserver?.disconnect()
      countObserver?.disconnect()
      mutationObserver?.disconnect()
      cancelAnimationFrame(scanFrame)
    },
    { once: true },
  )
})
