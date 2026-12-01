import { useEffect, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'framer-motion'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { technologyCount } from '../data/skills'
import { BUGS } from '../context/BugHuntContext'
import { useIntro } from '../context/IntroContext'

const SEEN_KEY = 'carlo-portfolio:intro-seen'
const DURATION = 950
const RING_R = 64 // radius of the progress ring, in px
const RING_C = 2 * Math.PI * RING_R
const EASE = [0.76, 0, 0.24, 1]

// Boot log lines appear as the counter passes each threshold (numbers come from real data)
const BOOT_LOG = [
  [0, 'initializing portfolio'],
  [16, `loading ${projects.length} projects`],
  [34, `indexing ${technologyCount} technologies`],
  [52, 'running tests ... 3 passed'],
  [70, `hiding ${BUGS.length} bugs`],
  [88, 'ready.'],
]

function shouldShow() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    // Phones and tablets go straight to the content (faster first impression)
    if (!window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) return false
    return !sessionStorage.getItem(SEEN_KEY)
  } catch {
    return true
  }
}

const fmt = (v, pos, neg) => `${Math.abs(v).toFixed(1)}° ${v >= 0 ? pos : neg}`

/**
 * Intro: a teal → amber orbit ring fills up while the counter runs and a boot
 * log ticks by. Then the ring opens like an iris and the site appears through
 * it. Shown once per visit on computers; skipped on phones/tablets and for reduced
 * motion. Any click, key press or
 * scroll skips straight to the reveal.
 */
export default function Preloader() {
  const { finish } = useIntro()
  const [phase, setPhase] = useState(() => (shouldShow() ? 'loading' : 'done')) // loading | exit | done
  const [count, setCount] = useState(0)
  const [fontsReady, setFontsReady] = useState(false)

  // Iris: a hole in the overlay that grows from the ring to the corners of the screen
  const iris = useMotionValue(0)
  const irisEdge = useTransform(iris, (r) => r + 1.5)
  const mask = useMotionTemplate`radial-gradient(circle at 50% 50%, transparent ${iris}px, #000 ${irisEdge}px)`
  const ringScale = useTransform(iris, (r) => Math.max(1, r / RING_R))
  const ringOpacity = useTransform(iris, [RING_R, RING_R * 5], [1, 0])

  // Show the text only once the fonts have loaded (avoids a flash of the fallback font)
  useEffect(() => {
    let cancelled = false
    const fallback = setTimeout(() => setFontsReady(true), 700)
    document.fonts?.ready.then(() => !cancelled && setFontsReady(true))
    return () => {
      cancelled = true
      clearTimeout(fallback)
    }
  }, [])

  useEffect(() => {
    if (phase === 'done') {
      finish()
      return
    }
    if (phase !== 'loading') return
    document.body.style.overflow = 'hidden'
    const start = performance.now()
    let raf
    let timer
    let completed = false
    const complete = () => {
      if (completed) return
      completed = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      try {
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        // ignore
      }
      document.body.style.overflow = ''
      setCount(100)
      setPhase('exit')
      finish() // the hero starts animating while the iris opens
    }
    const tick = (now) => {
      const t = Math.min(Math.max((now - start) / DURATION, 0), 1)
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
      else timer = setTimeout(complete, 180)
    }
    raf = requestAnimationFrame(tick)
    // Visitors in a hurry can skip the rest
    // (a key press only skips; it shouldn't also scroll the page, e.g. Space)
    const onKey = (e) => {
      e.preventDefault()
      complete()
    }
    const skipEvents = ['pointerdown', 'wheel', 'touchmove']
    skipEvents.forEach((type) => window.addEventListener(type, complete, { passive: true }))
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      skipEvents.forEach((type) => window.removeEventListener(type, complete))
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [phase, finish])

  // Open the iris, then remove the overlay
  useEffect(() => {
    if (phase !== 'exit') return
    iris.set(RING_R - 3)
    const maxR = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 60
    const controls = animate(iris, maxR, {
      duration: 0.95,
      delay: 0.1,
      ease: EASE,
      onComplete: () => setPhase('done'),
    })
    return () => controls.stop()
  }, [phase, iris])

  if (phase === 'done') return null
  const exiting = phase === 'exit'
  const line = BOOT_LOG.filter(([at]) => count >= at).at(-1)?.[1]
  const angle = (count / 100) * Math.PI * 2 - Math.PI / 2
  const headX = 90 + RING_R * Math.cos(angle)
  const headY = 90 + RING_R * Math.sin(angle)
  const textFade = {
    initial: { opacity: 0 },
    animate: { opacity: fontsReady && !exiting ? 1 : 0 },
    transition: { duration: exiting ? 0.25 : 0.6 },
  }

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-[200] bg-ink"
      style={exiting ? { WebkitMaskImage: mask, maskImage: mask } : undefined}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgb(45_212_191/0.09),transparent_38%)]" />

      {/* Corners */}
      <motion.div
        {...textFade}
        className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-6 font-mono text-[11px] text-dim sm:px-10 sm:py-8"
      >
        <span className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-full border border-white/15 font-display text-[11px] font-bold text-fg">
            {profile.initials}
          </span>
          <span className="label-caps hidden text-fg/80 sm:inline">{profile.name}</span>
        </span>
        <span>Portfolio © {new Date().getFullYear()}</span>
      </motion.div>
      <motion.div
        {...textFade}
        className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-6 px-6 py-6 font-mono text-[10px] tracking-[0.2em] text-dim uppercase sm:px-10 sm:py-8"
      >
        <span>
          {profile.coordinates.label}
          <span className="hidden sm:inline">
            {' '}
            · {fmt(profile.coordinates.lat, 'N', 'S')} · {fmt(profile.coordinates.lon, 'E', 'W')}
          </span>
        </span>
        <span className="text-right">
          <span className="sm:hidden">Tap to skip</span>
          <span className="hidden sm:inline">Click or press any key to skip</span>
        </span>
      </motion.div>

      {/* Progress ring (it becomes the edge of the iris on exit) */}
      <motion.div
        className="absolute top-1/2 left-1/2 size-[180px] -translate-x-1/2 -translate-y-1/2"
        style={{ scale: ringScale, opacity: ringOpacity }}
      >
        <svg viewBox="0 0 180 180" className="size-full overflow-visible">
          <defs>
            <linearGradient id="intro-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2dd4bf" />
              <stop offset="1" stopColor="#f5a33b" />
            </linearGradient>
            <filter id="intro-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <circle cx="90" cy="90" r={RING_R} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="1" />
          <circle
            cx="90"
            cy="90"
            r={RING_R}
            fill="none"
            stroke="url(#intro-ring)"
            strokeWidth={exiting ? 1.5 : 2}
            strokeLinecap="round"
            strokeDasharray={RING_C}
            strokeDashoffset={RING_C * (1 - count / 100)}
            transform="rotate(-90 90 90)"
          />
          {!exiting && count > 0 && (
            <g>
              <circle cx={headX} cy={headY} r="7" fill="#5eead4" opacity="0.5" filter="url(#intro-glow)" />
              <circle cx={headX} cy={headY} r="2.6" fill="#ffffff" />
            </g>
          )}
        </svg>
      </motion.div>

      {/* Counter in the middle of the ring */}
      <motion.p
        {...textFade}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[2.6rem] leading-none font-bold tracking-[-0.04em] text-fg tabular-nums"
      >
        {count}
        <span className="text-gradient ml-0.5 align-top text-lg">%</span>
      </motion.p>

      {/* Boot log: one line at a time under the ring */}
      <motion.div
        {...textFade}
        className="absolute inset-x-0 top-[calc(50%+7rem)] flex flex-col items-center gap-3 text-center"
      >
        <p className="label-caps text-fg/75">
          <span className="sm:hidden">Build · Test · Break · Fix</span>
          <span className="hidden sm:inline">Building · Testing · Breaking · Fixing</span>
        </p>
        <div className="relative h-5 w-72 overflow-hidden font-mono text-[11px] text-dim">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={line}
              className="absolute inset-x-0"
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-accent">&gt;</span> {line}
              {line === 'ready.' && <span className="ml-1 text-ok">✓</span>}
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
