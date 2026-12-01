import { useId, useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useVelocity,
} from 'framer-motion'
import { ArrowDownRight } from 'lucide-react'

/**
 * A round call-to-action with text circling around an arrow. It turns slowly,
 * speeds up on hover and while the page scrolls.
 */
export default function RotatingBadge({ text, label, onClick, className = '' }) {
  const id = `badge${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const reduce = useReducedMotion()
  const rotate = useMotionValue(0)
  const speed = useRef(14) // degrees per second
  const hovered = useRef(false)
  const ref = useRef(null)
  const inView = useInView(ref)
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return
    const target = (hovered.current ? 80 : 14) + Math.min(220, Math.abs(velocity.get()) * 0.06)
    speed.current += (target - speed.current) * 0.06
    rotate.set((rotate.get() + (speed.current * delta) / 1000) % 360)
  })

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      className={`group relative grid size-36 shrink-0 place-items-center rounded-full ${className}`}
    >
      <motion.svg viewBox="0 0 160 160" className="absolute inset-0 size-full" style={{ rotate }} aria-hidden="true">
        <defs>
          <path id={id} d="M80,80 m-63,0 a63,63 0 1,1 126,0 a63,63 0 1,1 -126,0" />
        </defs>
        <circle cx="80" cy="80" r="78" fill="none" stroke="rgb(255 255 255 / 0.08)" />
        <text className="fill-fg/75 font-mono text-[10px] font-medium tracking-[0.3em] uppercase" textLength="392" lengthAdjust="spacing">
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </motion.svg>
      <span className="sr-only">{label}</span>
      <span className="relative grid size-16 place-items-center rounded-full bg-accent text-ink shadow-[0_0_44px_-6px_rgb(45_212_191/0.8)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110">
        <ArrowDownRight className="size-6 transition-transform duration-500 group-hover:-rotate-45" aria-hidden="true" />
      </span>
    </button>
  )
}
