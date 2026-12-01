import { useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import { Bug } from 'lucide-react'
import Container from './ui/Container'
import { useFancyPointer } from '../hooks/useMediaQuery'
import { useAchievements } from '../context/AchievementsContext'

const LENS_RADIUS = 150

/** The giant two-line statement. Both layers use identical type so they line up exactly. */
function Statement({ verb, tone }) {
  const solid = tone === 'build' ? 'text-fg' : 'text-ink'
  const outline = tone === 'build' ? 'text-stroke' : 'text-stroke-ink'
  return (
    <p className="font-display text-[15vw] leading-[0.86] font-bold tracking-[-0.055em] uppercase sm:text-[13vw] lg:text-[10.5rem]">
      <span className={`block ${solid} ${tone === 'build' ? 'glitch' : ''}`}>I {verb}</span>
      <span className={`block text-transparent ${outline}`}>Software.</span>
    </p>
  )
}

/**
 * Interlude between Projects and QA: "I BUILD SOFTWARE." — and under a red lens
 * that follows the cursor, "I BREAK SOFTWARE." On touch screens the lens drifts
 * by itself and a tap reveals the whole layer.
 */
export default function BuildBreak() {
  const areaRef = useRef(null)
  const fine = useFancyPointer()
  const reduce = useReducedMotion()
  const { unlock } = useAchievements()
  const inView = useInView(areaRef, { margin: '-15% 0px' })
  const [revealed, setRevealed] = useState(false)

  const targetX = useMotionValue(-400)
  const targetY = useMotionValue(-400)
  const x = useSpring(targetX, { stiffness: 260, damping: 28 })
  const y = useSpring(targetY, { stiffness: 260, damping: 28 })
  const radius = useSpring(0, { stiffness: 170, damping: 22 })
  const clipPath = useMotionTemplate`circle(${radius}px at ${x}px ${y}px)`

  const place = (e) => {
    const r = areaRef.current.getBoundingClientRect()
    targetX.set(e.clientX - r.left)
    targetY.set(e.clientY - r.top)
  }

  const handleEnter = (e) => {
    if (!fine) return
    place(e)
    x.jump(targetX.get())
    y.jump(targetY.get())
    radius.set(LENS_RADIUS)
    unlock('two-sides')
  }
  const handleMove = (e) => fine && place(e)
  const handleLeave = () => fine && radius.set(0)

  // Touch screens: let the lens wander so people discover the hidden layer
  useEffect(() => {
    if (fine || reduce || !inView || revealed) return
    const el = areaRef.current
    const w = el.offsetWidth
    const h = el.offsetHeight
    radius.set(Math.min(w * 0.3, 115))
    const ax = animate(targetX, [w * 0.15, w * 0.55, w * 0.85, w * 0.4, w * 0.15], {
      duration: 9,
      repeat: Infinity,
      ease: 'easeInOut',
    })
    const ay = animate(targetY, [h * 0.3, h * 0.72, h * 0.3, h * 0.7, h * 0.3], {
      duration: 9,
      repeat: Infinity,
      ease: 'easeInOut',
    })
    return () => {
      ax.stop()
      ay.stop()
    }
  }, [fine, reduce, inView, revealed, radius, targetX, targetY])

  // Tap (touch) toggles the whole hidden layer
  useEffect(() => {
    if (fine) return
    const el = areaRef.current
    if (revealed) {
      targetX.set(el.offsetWidth / 2)
      targetY.set(el.offsetHeight / 2)
      radius.set(Math.hypot(el.offsetWidth, el.offsetHeight))
    } else if (reduce) {
      radius.set(0)
    }
  }, [revealed, fine, reduce, radius, targetX, targetY])

  const handleTap = () => {
    if (fine) return
    setRevealed((v) => !v)
    unlock('two-sides')
  }

  return (
    <section id="two-sides" aria-labelledby="two-sides-title" className="relative overflow-hidden py-24 md:py-36">
      <h2 id="two-sides-title" className="sr-only">
        I build software, and I also break it, on purpose, to make it better.
      </h2>
      <Container>
        <p aria-hidden="true" className="label-caps mb-8 flex flex-wrap items-center gap-4 text-fg/80">
          Interlude
          <span className="h-px w-12 bg-white/20 sm:w-24" />
          <span className="font-mono tracking-[0.12em] text-bug normal-case">two sides of the same job</span>
        </p>

        <div
          ref={areaRef}
          aria-hidden="true"
          onPointerEnter={handleEnter}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
          onClick={handleTap}
          data-cursor={fine ? 'lens' : undefined}
          className="relative py-4 select-none"
        >
          <span className="absolute top-[4%] right-[2%] hidden font-mono text-xs text-ok/80 sm:block">build passing ✓</span>
          <span className="absolute right-[2%] bottom-[10%] hidden font-mono text-xs text-dim lg:block">v1.0 shipped</span>
          <Statement verb="build" tone="build" />

          {/* Hidden layer, revealed through the lens */}
          <motion.div className="absolute inset-0 bg-bug py-4" style={{ clipPath }}>
            <Statement verb="break" tone="break" />
            <span className="absolute top-[4%] right-[2%] hidden font-mono text-xs font-semibold text-ink sm:block">
              Uncaught TypeError ✕
            </span>
            <span className="absolute right-[2%] bottom-[10%] hidden font-mono text-xs font-semibold text-ink lg:block">
              {'// works on my machine'}
            </span>
            <span className="absolute top-[44%] right-[12%] font-mono text-xs font-semibold text-ink/80">NaN</span>
            <Bug className="absolute top-[14%] left-[40%] size-8 rotate-12 text-ink/80" />
            <Bug className="absolute right-[28%] bottom-[24%] size-6 -rotate-45 text-ink/70" />
            <Bug className="absolute top-[58%] left-[10%] size-5 rotate-[70deg] text-ink/70" />
          </motion.div>
        </div>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-md text-base leading-relaxed text-pretty text-muted sm:text-lg">
            Every feature I build, I also try to break. Finding the cracks before users do is how software gets
            better.
          </p>
          <p className="font-mono text-xs text-dim">
            {fine ? 'move your cursor over the text ↑' : 'tap the text to see the other side ↑'}
          </p>
        </div>
      </Container>
    </section>
  )
}
