import { useEffect, useRef } from 'react'
import { useInView } from 'framer-motion'
import { useScramble } from '../../hooks/useScramble'

/**
 * Text that decodes from random characters when it scrolls into view
 * (trigger="view") or when hovered (trigger="hover"). Width is reserved
 * by an invisible copy so nothing around it jumps.
 */
export default function ScrambleText({ text, trigger = 'view', duration, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const [output, run] = useScramble(text, { duration })

  useEffect(() => {
    if (trigger === 'view' && inView) run()
  }, [trigger, inView, run])

  return (
    <span
      ref={ref}
      onMouseEnter={trigger === 'hover' ? run : undefined}
      className={`relative inline-block whitespace-nowrap ${className}`}
    >
      <span className="invisible">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">
        {output}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
