import Lenis from 'lenis'

/**
 * Inertia ("buttery") scrolling for mouse/trackpad users.
 * Skipped on touch devices (native scrolling is best there) and for
 * visitors who prefer reduced motion.
 */
let lenis = null

export const getLenis = () => lenis

// Lenis already honours `scroll-padding-top` (set on <html> in index.css) for the fixed header.
const HEADER_OFFSET = 0

export function initSmoothScroll() {
  if (typeof window === 'undefined' || lenis) return lenis
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const touch = window.matchMedia('(pointer: coarse)').matches
  if (reduce || touch) return null

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    wheelMultiplier: 1,
  })

  const raf = (time) => {
    lenis.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)

  // Pause page scrolling whenever something locks the body (modals, menus, intro)
  const syncLock = () => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start())
  new MutationObserver(syncLock).observe(document.body, { attributes: true, attributeFilter: ['style'] })
  syncLock()

  // Smooth in-page anchor links (#about, #contact, ...)
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return
    const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null
    if (!link) return
    const id = link.getAttribute('href').slice(1)
    const target = id && id !== 'main' ? document.getElementById(id) : null
    if (!target) return
    e.preventDefault()
    // Wait a frame so menus can close and unlock scrolling first
    requestAnimationFrame(() => lenis.scrollTo(target, { offset: HEADER_OFFSET, force: true }))
  })

  return lenis
}

export function smoothScrollTo(el) {
  if (!lenis) return false
  lenis.scrollTo(el, { offset: HEADER_OFFSET, force: true })
  return true
}

/** Scrolls to an absolute page position, smoothly where possible. */
export function smoothScrollToY(y) {
  if (lenis) {
    lenis.scrollTo(y, { force: true })
    return
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' })
}
