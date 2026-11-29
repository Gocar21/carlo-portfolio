import { useEffect } from 'react'
import { useFancyPointer } from './useMediaQuery'

/**
 * Letters marked with [data-prox] inside `containerRef` change font weight based on
 * how close the cursor is (needs a variable font). Mouse users only.
 */
export function useProximityWeight(containerRef, { radius = 240, base = 600, near = 300 } = {}) {
  const fancy = useFancyPointer()

  useEffect(() => {
    const root = containerRef.current
    if (!fancy || !root) return
    const letters = [...root.querySelectorAll('[data-prox]')]
    const weights = letters.map(() => base)
    let px = -9999
    let py = -9999
    let raf = 0

    const step = () => {
      raf = 0
      // Read every position first, then write, to avoid layout thrashing
      const rects = letters.map((el) => el.getBoundingClientRect())
      let moving = false
      rects.forEach((r, i) => {
        const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py)
        const f = Math.max(0, 1 - d / radius)
        const target = base + (near - base) * f * f
        const next = weights[i] + (target - weights[i]) * 0.2
        if (Math.abs(next - target) > 0.5) moving = true
        if (Math.round(next) !== Math.round(weights[i])) letters[i].style.fontWeight = String(Math.round(next))
        weights[i] = next
      })
      if (moving) raf = requestAnimationFrame(step)
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(step)
    }
    const onMove = (e) => {
      px = e.clientX
      py = e.clientY
      schedule()
    }
    const onLeave = () => {
      px = -9999
      py = -9999
      schedule()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      cancelAnimationFrame(raf)
      letters.forEach((el) => (el.style.fontWeight = ''))
    }
  }, [fancy, containerRef, radius, base, near])
}
