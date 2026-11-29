import { useEffect } from 'react'
import { sfx } from '../lib/sound'

const INTERACTIVE = 'a, button, [role="button"], [role="option"], [role="switch"], summary'

/** Site-wide UI sounds: a soft tick on hover, a click on press. Silent unless sound is on. */
export default function SoundEffects() {
  useEffect(() => {
    let current = null
    let lastAt = 0
    const find = (target) => (target instanceof Element ? target.closest(INTERACTIVE) : null)

    const onOver = (e) => {
      if (e.pointerType !== 'mouse') return
      const el = find(e.target)
      if (!el || el === current) return
      current = el
      const now = performance.now()
      if (now - lastAt < 45) return
      lastAt = now
      sfx.hover()
    }
    const onOut = (e) => {
      const el = find(e.target)
      if (el && !el.contains(e.relatedTarget)) current = null
    }
    const onDown = (e) => find(e.target) && sfx.click()

    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerout', onOut)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerout', onOut)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return null
}
