import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { technologyCount } from '../data/skills'
import { BUGS } from '../context/BugHuntContext'
import { useIntro } from '../context/IntroContext'

const SEEN_KEY = 'carlo-portfolio:intro-seen'
const DURATION = 1700
const PANELS = 5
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
    return !sessionStorage.getItem(SEEN_KEY)
  } catch {
    return true
  }
}

const line = {
  hidden: { y: '110%' },
  show: (i) => ({ y: '0%', transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 + i * 0.08 } }),
}

/**
 * Intro: counts to 100 with a boot log, then five curtain panels lift away
 * one after another to reveal the site. Shown once per visit.
 */
export default function Preloader() {
  const { finish } = useIntro()
  const [phase, setPhase] = useState(() => (shouldShow() ? 'loading' : 'done')) // loading | exit | done
  const [count, setCount] = useState(0)
  const [fontsReady, setFontsReady] = useState(false)

  // Reveal the name only once the display font has loaded (avoids a flash of the fallback font)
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
    const tick = (now) => {
      const t = Math.min(Math.max((now - start) / DURATION, 0), 1)
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100))
      if (t < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        timer = setTimeout(() => {
          try {
            sessionStorage.setItem(SEEN_KEY, '1')
          } catch {
            // ignore
          }
          document.body.style.overflow = ''
          setPhase('exit')
          finish() // the hero starts animating while the curtains lift
        }, 250)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      document.body.style.overflow = ''
    }
  }, [phase, finish])

  // Remove the overlay once the last panel has lifted
  useEffect(() => {
    if (phase !== 'exit') return
    const timer = setTimeout(() => setPhase('done'), 950 + PANELS * 70)
    return () => clearTimeout(timer)
  }, [phase])

  if (phase === 'done') return null
  const exiting = phase === 'exit'

  return (
    <div aria-hidden="true" className="fixed inset-0 z-[200]">
      {/* Curtain panels */}
      {Array.from({ length: PANELS }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute inset-y-0 border-r border-white/[0.04] bg-ink"
          style={{ left: `${(i * 100) / PANELS}%`, width: `calc(${100 / PANELS}% + 1px)` }}
          initial={{ y: '0%' }}
          animate={{ y: exiting ? '-100%' : '0%' }}
          transition={{ duration: 0.85, ease: EASE, delay: exiting ? i * 0.07 : 0 }}
        />
      ))}

      {/* Content */}
      <motion.div
        className="absolute inset-0 flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8"
        animate={{ opacity: exiting ? 0 : 1, y: exiting ? -24 : 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className="flex items-center justify-between font-mono text-xs text-dim">
          <span className="grid size-9 place-items-center rounded-lg border border-line font-display text-sm font-bold text-fg">
            {profile.initials}
          </span>
          <span>Portfolio © {new Date().getFullYear()}</span>
        </div>

        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            {['Carlo V.', 'Delos Santos'].map((text, i) => (
              <span key={text} className="block overflow-hidden">
                <motion.span
                  className="block font-display text-5xl leading-[1] font-semibold tracking-[-0.04em] text-fg sm:text-7xl md:text-8xl"
                  variants={line}
                  initial="hidden"
                  animate={fontsReady ? 'show' : 'hidden'}
                  custom={i}
                >
                  {text}
                </motion.span>
              </span>
            ))}
            <p className="mt-5 font-mono text-xs text-dim">Building · Testing · Exploring</p>
          </div>

          {/* Boot log */}
          <ul className="min-h-[9rem] space-y-1 font-mono text-[11px] text-dim md:text-right">
            {BOOT_LOG.filter(([at]) => count >= at).map(([, text], i, shown) => (
              <li key={text} className={i === shown.length - 1 ? 'text-fg' : undefined}>
                <span className="text-accent">&gt;</span> {text}
                {text === 'ready.' ? <span className="ml-1 text-ok">✓</span> : null}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-end justify-between">
            <span className="font-mono text-xs text-dim">loading experience</span>
            <span className="font-display text-7xl leading-none font-semibold tracking-tight text-fg tabular-nums sm:text-9xl">
              {count}
              <span className="text-gradient">%</span>
            </span>
          </div>
          <div className="mt-5 h-px w-full bg-line">
            <div className="h-full origin-left bg-gradient-to-r from-accent to-warm" style={{ transform: `scaleX(${count / 100})` }} />
          </div>
        </div>
      </motion.div>
    </div>
  )
}
