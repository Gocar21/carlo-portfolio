import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Types `text` out one character at a time. Shows it instantly for reduced motion. */
export function useTypewriter(text, { speed = 36, delay = 600, enabled = true } = {}) {
  const reduceMotion = useReducedMotion()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!enabled) return
    if (reduceMotion) {
      setCount(text.length)
      return
    }
    setCount(0)
    let interval
    const start = setTimeout(() => {
      let i = 0
      interval = setInterval(() => {
        i += 1
        setCount(i)
        if (i >= text.length) clearInterval(interval)
      }, speed)
    }, delay)

    return () => {
      clearTimeout(start)
      clearInterval(interval)
    }
  }, [text, speed, delay, reduceMotion, enabled])

  return { output: text.slice(0, count), done: count >= text.length }
}
