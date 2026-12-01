import { useEffect } from 'react'

// Elements with looping decorative animations
const SELECTOR = '.border-beam, .text-sheen, .glitch, .crawl, .badge-sway, .badge-scan, .bug-idle, [data-pause-offscreen]'

/**
 * Pauses looping CSS (and SVG) animations while their element is off screen,
 * so the browser isn't animating things nobody can see. Keeps scrolling smooth
 * on slower phones. Renders nothing; see the [data-offscreen] rule in index.css.
 */
export default function OffscreenPauser() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute('data-offscreen', !isIntersecting)
          target.querySelectorAll('svg').forEach((svg) => (isIntersecting ? svg.unpauseAnimations?.() : svg.pauseAnimations?.()))
        }
      },
      { rootMargin: '100px' },
    )

    // Animated elements come and go (view switches, dialogs), so look again now and then
    let timer = 0
    const scan = () => {
      timer = 0
      document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el))
    }
    const scheduleScan = () => {
      if (!timer) timer = window.setTimeout(scan, 300)
    }
    scan()
    const mo = new MutationObserver(scheduleScan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
      clearTimeout(timer)
    }
  }, [])

  return null
}
