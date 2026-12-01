import { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import { Asterisk } from 'lucide-react'
import { skillGroups } from '../data/skills'

const FOCUS = ['Software Development', 'Quality Assurance', 'Game Testing', 'Automation', 'Debugging', 'UI/UX Evaluation']
const TECH = skillGroups.filter((g) => g.id !== 'interests').flatMap((g) => g.items)

const wrap = (min, max, v) => {
  const range = max - min
  return ((((v - min) % range) + range) % range) + min
}

/**
 * An endless row that drifts on its own, speeds up and skews with scroll speed,
 * and reverses when you scroll back up. Hover to pause.
 */
function VelocityRow({ children, baseVelocity, skew = true }) {
  const reduce = useReducedMotion()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 })
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false })
  const skewX = useTransform(smoothVelocity, [-2500, 0, 2500], [6, 0, -6])
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`)
  const direction = useRef(1)
  const hovered = useRef(false)
  const rowRef = useRef(null)
  const inView = useInView(rowRef)

  useAnimationFrame((_, delta) => {
    if (reduce || hovered.current || !inView) return
    let moveBy = direction.current * baseVelocity * (delta / 1000)
    if (velocityFactor.get() < 0) direction.current = -1
    else if (velocityFactor.get() > 0) direction.current = 1
    moveBy += direction.current * moveBy * velocityFactor.get()
    baseX.set(baseX.get() + moveBy)
  })

  return (
    <div
      ref={rowRef}
      className="overflow-hidden"
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
    >
      <motion.div className="flex w-max" style={{ x, skewX: skew && !reduce ? skewX : 0 }}>
        {children}
        {children}
      </motion.div>
    </div>
  )
}

export default function Marquee() {
  return (
    <div aria-hidden="true" className="relative border-y border-line bg-surface/30 py-7 select-none md:py-9">
      <VelocityRow baseVelocity={-2.2}>
        <div className="flex shrink-0 items-center">
          {FOCUS.map((item, i) => (
            <span key={item} className="flex items-center">
              <span
                className={`px-6 font-display text-4xl font-semibold tracking-[-0.03em] whitespace-nowrap transition-colors duration-300 md:px-10 md:text-6xl lg:text-7xl ${
                  i % 2 ? 'text-stroke text-transparent hover:text-accent/80' : 'text-fg hover:text-accent'
                }`}
              >
                {item}
              </span>
              <Asterisk className={`size-7 shrink-0 md:size-10 ${i % 2 ? 'text-warm' : 'text-accent'}`} strokeWidth={2.5} />
            </span>
          ))}
        </div>
      </VelocityRow>

      <div className="mt-4 md:mt-6">
        <VelocityRow baseVelocity={2.8} skew={false}>
          <div className="flex shrink-0 items-center">
            {TECH.map((tech) => (
              <span key={tech} className="flex items-center">
                <span className="px-5 font-mono text-xs tracking-[0.22em] whitespace-nowrap text-dim uppercase md:px-7 md:text-sm">
                  {tech}
                </span>
                <span className="text-accent/50">/</span>
              </span>
            ))}
          </div>
        </VelocityRow>
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent md:w-40" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink to-transparent md:w-40" />
    </div>
  )
}
