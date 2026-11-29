import { useEffect } from 'react'
import { useFancyPointer } from '../hooks/useMediaQuery'

/**
 * Feeds the pointer position to every on-screen `.glow-card`, so card borders
 * light up as the cursor passes near them (even across neighbouring cards).
 * One listener for the whole page; mouse/trackpad users only.
 */
export default function GlowTracker() {
  const fancy = useFancyPointer()

  useEffect(() => {
    if (!fancy) return
    const visible = new Set()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target)
          else visible.delete(entry.target)
        }
      },
      { rootMargin: '120px' },
    )

    // Cards mount and unmount over time (view toggles, dialogs), so look for new ones now and then
    let scanTimer = 0
    const scan = () => {
      scanTimer = 0
      document.querySelectorAll('.glow-card').forEach((el) => io.observe(el))
    }
    const scheduleScan = () => {
      if (!scanTimer) scanTimer = window.setTimeout(scan, 250)
    }
    scan()
    const mo = new MutationObserver(scheduleScan)
    mo.observe(document.body, { childList: true, subtree: true })

    let raf = 0
    let x = -9999
    let y = -9999
    const update = () => {
      raf = 0
      // Read all positions first, then write
      const cards = [...visible]
      const rects = cards.map((el) => el.getBoundingClientRect())
      cards.forEach((el, i) => {
        el.style.setProperty('--gx', `${x - rects[i].left}px`)
        el.style.setProperty('--gy', `${y - rects[i].top}px`)
      })
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onMove = (e) => {
      x = e.clientX
      y = e.clientY
      schedule()
    }
    const onLeave = () => {
      x = -9999
      y = -9999
      schedule()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      io.disconnect()
      mo.disconnect()
      clearTimeout(scanTimer)
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', schedule)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [fancy])

  return null
}
