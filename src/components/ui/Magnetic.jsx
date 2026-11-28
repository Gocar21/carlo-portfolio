import { useRef } from 'react'
import { motion, useSpring } from 'framer-motion'
import { useFancyPointer } from '../../hooks/useMediaQuery'

/** Gently pulls its child toward the pointer, like a magnet. Mouse/trackpad only. */
export default function Magnetic({ children, strength = 0.3, className = '' }) {
  const ref = useRef(null)
  const enabled = useFancyPointer()
  const spring = { stiffness: 220, damping: 16, mass: 0.4 }
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)

  const handleMove = (e) => {
    if (!enabled || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  )
}
