import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

/** Counts a whole number up from 0 when it scrolls into view. Non-numbers render as-is. */
export default function CountUp({ value }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const numeric = /^\d+$/.test(value)
  const [display, setDisplay] = useState(numeric ? '0' : value)

  useEffect(() => {
    if (!numeric || !inView) return
    if (reduce) {
      setDisplay(value)
      return
    }
    const controls = animate(0, Number(value), {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(String(Math.round(v))),
    })
    return () => controls.stop()
  }, [inView, numeric, reduce, value])

  return <span ref={ref}>{display}</span>
}
