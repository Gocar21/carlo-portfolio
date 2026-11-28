import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile } from '../data/profile'
import { useIntro } from '../context/IntroContext'

const SEEN_KEY = 'carlo-portfolio:intro-seen'
const DURATION = 1500
const EASE = [0.76, 0, 0.24, 1]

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

/** Intro curtain: counts to 100, then wipes upward to reveal the site. Shown once per visit. */
export default function Preloader() {
  const { finish } = useIntro()
  const [visible, setVisible] = useState(shouldShow)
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
    if (!visible) {
      finish()
      return
    }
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
          setVisible(false)
          finish()
        }, 250)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      document.body.style.overflow = ''
    }
    // Runs once on mount by design
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          aria-hidden="true"
          className="fixed inset-0 z-[200] flex flex-col justify-between bg-ink px-6 py-6 sm:px-10 sm:py-8"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.95, ease: EASE }}
        >
          <div className="flex items-center justify-between font-mono text-xs text-dim">
            <span className="grid size-9 place-items-center rounded-lg border border-line font-display text-sm font-bold text-fg">
              {profile.initials}
            </span>
            <span>Portfolio © {new Date().getFullYear()}</span>
          </div>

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

          <div>
            <div className="flex items-end justify-between">
              <span className="font-mono text-xs text-dim">loading experience</span>
              <span className="font-display text-7xl leading-none font-semibold tracking-tight text-fg tabular-nums sm:text-9xl">
                {count}
                <span className="text-accent">%</span>
              </span>
            </div>
            <div className="mt-5 h-px w-full bg-line">
              <div className="h-full origin-left bg-accent" style={{ transform: `scaleX(${count / 100})` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
