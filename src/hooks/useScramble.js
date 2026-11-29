import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

/**
 * "Decodes" text from random characters, left to right.
 * Returns [currentText, run]. Does nothing for reduced motion.
 */
export function useScramble(text, { duration = 600, chars = LETTERS } = {}) {
  const reduce = useReducedMotion()
  const [output, setOutput] = useState(text)
  const raf = useRef(0)

  useEffect(() => setOutput(text), [text])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const run = useCallback(() => {
    if (reduce) return
    cancelAnimationFrame(raf.current)
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min(Math.max((now - start) / duration, 0), 1)
      const settled = Math.floor(progress * text.length)
      let next = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        next += i < settled || ch === ' ' ? ch : chars[(Math.random() * chars.length) | 0]
      }
      setOutput(next)
      if (progress < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }, [text, duration, chars, reduce])

  return [output, run]
}
