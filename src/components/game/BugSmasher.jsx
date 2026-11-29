import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BadgeCheck, Bug, Play, RotateCcw, Timer, Trophy, X } from 'lucide-react'
import { EVENTS, emit } from '../../lib/events'
import { useAchievements } from '../../context/AchievementsContext'
import { sfx } from '../../lib/sound'
import { useWindowEvent } from '../../hooks/useWindowEvent'

/**
 * Bug Smasher: a 30-second QA arcade game.
 * Squash bugs before they escape to production, but don't squash the features!
 */

const ROUND_SECONDS = 30
const BEST_KEY = 'carlo-portfolio:bugsmasher-best'

const KINDS = {
  bug: { points: 1, speed: [11, 17] },
  critical: { points: 3, speed: [22, 30] },
  feature: { points: -2, speed: [8, 12] },
}

const RANKS = [
  [45, 'Bug Whisperer'],
  [30, 'Lead QA Engineer'],
  [18, 'QA Engineer'],
  [8, 'Junior Tester'],
  [0, 'Intern Tester'],
]
const rankFor = (score) => RANKS.find(([min]) => score >= min)[1]

let uid = 0

function spawn(elapsed) {
  const roll = Math.random()
  const criticalChance = Math.min(0.12 + elapsed / 90, 0.38)
  const kind = roll < 0.15 ? 'feature' : roll < 0.15 + criticalChance ? 'critical' : 'bug'
  const edge = Math.floor(Math.random() * 4)
  const along = Math.random() * 100
  const [x, y] = [
    [along, -6],
    [106, along],
    [along, 106],
    [-6, along],
  ][edge]
  // Head roughly toward the middle of the arena
  const tx = 20 + Math.random() * 60
  const ty = 20 + Math.random() * 60
  const [min, max] = KINDS[kind].speed
  return {
    id: ++uid,
    kind,
    x,
    y,
    angle: Math.atan2(ty - y, tx - x),
    heading: 0,
    speed: min + Math.random() * (max - min),
    wobble: Math.random() * Math.PI * 2,
  }
}

export function readBestScore() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

export default function BugSmasher() {
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState('ready') // ready | playing | over
  const [, setFrame] = useState(0)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS)
  const [best, setBest] = useState(readBestScore)
  const { unlock } = useAchievements()
  const [result, setResult] = useState(null)
  const [effects, setEffects] = useState([])

  const entities = useRef([])
  const stats = useRef({ squashed: 0, escaped: 0, features: 0 })
  const scoreRef = useRef(0)
  const startTime = useRef(0)
  const aspect = useRef(1.6)
  const arenaRef = useRef(null)
  const closeRef = useRef(null)
  const restoreFocus = useRef(null)

  useWindowEvent(EVENTS.openGame, () => {
    restoreFocus.current = document.activeElement
    setPhase('ready')
    setOpen(true)
  })

  const close = useCallback(() => {
    setOpen(false)
    setPhase('ready')
    entities.current = []
    restoreFocus.current?.focus?.({ preventScroll: true })
  }, [])

  // Esc to close, lock page scroll while open
  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, close])

  // Track arena proportions so bugs move at the same speed in both directions
  useEffect(() => {
    if (!open || !arenaRef.current) return
    const el = arenaRef.current
    const observer = new ResizeObserver(() => {
      aspect.current = el.clientWidth / Math.max(el.clientHeight, 1)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [open])

  const start = () => {
    entities.current = []
    stats.current = { squashed: 0, escaped: 0, features: 0 }
    scoreRef.current = 0
    setScore(0)
    setEffects([])
    setResult(null)
    setTimeLeft(ROUND_SECONDS)
    startTime.current = performance.now()
    setPhase('playing')
  }

  // Game loop
  useEffect(() => {
    if (phase !== 'playing') return
    let raf
    let last = performance.now()
    let spawnTimer = 0

    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const elapsed = (now - startTime.current) / 1000
      const remaining = ROUND_SECONDS - elapsed

      if (remaining <= 0) {
        const final = scoreRef.current
        const previousBest = readBestScore()
        const isBest = final > previousBest
        if (isBest) {
          try {
            localStorage.setItem(BEST_KEY, String(final))
          } catch {
            // ignore
          }
          setBest(final)
        }
        entities.current = []
        unlock('arcade')
        if (final >= 30) unlock('lead-qa')
        emit(EVENTS.gameOver, { score: final })
        setResult({ score: final, rank: rankFor(final), isBest, ...stats.current })
        setPhase('over')
        return
      }

      spawnTimer += dt * 1000
      const interval = Math.max(320, 820 - elapsed * 16)
      if (spawnTimer >= interval && entities.current.length < 14) {
        spawnTimer = 0
        entities.current.push(spawn(elapsed))
      }

      entities.current = entities.current.filter((en) => {
        en.wobble += dt * 6
        en.heading = en.angle + Math.sin(en.wobble) * 0.35
        en.x += Math.cos(en.heading) * en.speed * dt
        en.y += Math.sin(en.heading) * en.speed * dt * aspect.current
        const out = en.x < -10 || en.x > 110 || en.y < -10 || en.y > 110
        if (out && en.kind !== 'feature') stats.current.escaped += 1
        return !out
      })

      setTimeLeft(Math.ceil(remaining))
      setFrame((f) => f + 1)
      raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [phase, unlock])

  const squash = (en, e) => {
    e.preventDefault()
    if (phase !== 'playing') return
    entities.current = entities.current.filter((x) => x.id !== en.id)
    const points = KINDS[en.kind].points
    scoreRef.current = Math.max(0, scoreRef.current + points)
    setScore(scoreRef.current)
    if (en.kind === 'feature') {
      stats.current.features += 1
      sfx.error()
    } else {
      stats.current.squashed += 1
      sfx.pop()
    }

    const effect = {
      id: ++uid,
      x: en.x,
      y: en.y,
      good: points > 0,
      text: en.kind === 'feature' ? '−2 that was a feature!' : `+${points}`,
    }
    setEffects((list) => [...list, effect])
    setTimeout(() => setEffects((list) => list.filter((f) => f.id !== effect.id)), 750)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={close} aria-hidden="true" />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="game-title"
            data-lenis-prevent
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-[0_40px_100px_-30px_rgb(0_0_0/0.95)]"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header / HUD */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-4 py-3 sm:px-5">
              <div className="mr-auto">
                <h2 id="game-title" className="font-display text-lg font-semibold text-fg">
                  Bug Smasher
                </h2>
                <p className="font-mono text-[10px] text-dim">qa-arcade v1.0</p>
              </div>
              <dl className="flex items-center gap-4 font-mono text-xs">
                <div className="flex items-center gap-1.5">
                  <dt className="text-dim">score</dt>
                  <dd className="min-w-[2ch] text-base text-fg tabular-nums">{score}</dd>
                </div>
                <div className="flex items-center gap-1.5">
                  <dt>
                    <Timer className="size-3.5 text-dim" aria-label="time left" />
                  </dt>
                  <dd className={`tabular-nums ${timeLeft <= 5 && phase === 'playing' ? 'text-bug' : 'text-fg'}`}>
                    {timeLeft}s
                  </dd>
                </div>
                <div className="hidden items-center gap-1.5 sm:flex">
                  <dt className="text-dim">best</dt>
                  <dd className="text-fg tabular-nums">{best}</dd>
                </div>
              </dl>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close game"
                className="grid size-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:bg-white/5 hover:text-fg"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Arena */}
            <div
              ref={arenaRef}
              className="relative h-[min(62svh,460px)] cursor-crosshair touch-none overflow-hidden bg-[#0b0b0e] select-none"
            >
              <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-50" />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 flex h-7 items-center justify-center border-t border-dashed border-bug/20 bg-bug/[0.04] font-mono text-[10px] tracking-widest text-bug/60 uppercase"
              >
                production
              </div>

              {phase === 'playing' &&
                entities.current.map((en) => (
                  <button
                    key={en.id}
                    type="button"
                    tabIndex={-1}
                    aria-label={en.kind === 'feature' ? 'Feature' : 'Bug'}
                    onPointerDown={(e) => squash(en, e)}
                    className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                    style={{ left: `${en.x}%`, top: `${en.y}%` }}
                  >
                    {en.kind === 'feature' ? (
                      <BadgeCheck className="size-6 text-ok drop-shadow-[0_0_8px_rgb(74_222_128/0.5)]" aria-hidden="true" />
                    ) : (
                      <Bug
                        aria-hidden="true"
                        className={
                          en.kind === 'critical'
                            ? 'size-6 text-bug drop-shadow-[0_0_10px_rgb(248_113_113/0.7)]'
                            : 'size-6 text-fg/85'
                        }
                        style={{ transform: `rotate(${(en.heading * 180) / Math.PI + 90}deg)` }}
                      />
                    )}
                  </button>
                ))}

              {effects.map((fx) => (
                <motion.span
                  key={fx.id}
                  aria-hidden="true"
                  className={`pointer-events-none absolute font-mono text-xs font-medium whitespace-nowrap ${
                    fx.good ? 'text-ok' : 'text-bug'
                  }`}
                  style={{ left: `${fx.x}%`, top: `${fx.y}%` }}
                  initial={{ opacity: 1, y: 0, x: '-50%', scale: 0.9 }}
                  animate={{ opacity: 0, y: -28, x: '-50%', scale: 1.1 }}
                  transition={{ duration: 0.75 }}
                >
                  {fx.text}
                </motion.span>
              ))}

              <AnimatePresence>
                {phase !== 'playing' && (
                  <motion.div
                    key={phase}
                    className="absolute inset-0 grid place-items-center overflow-y-auto bg-[#0b0b0e]/80 p-5 backdrop-blur-[2px]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {phase === 'ready' ? (
                      <div className="max-w-sm text-center">
                        <p className="font-display text-2xl font-semibold text-fg">Squash the bugs before they ship.</p>
                        <p className="mt-2 text-sm text-muted">
                          {ROUND_SECONDS} seconds. Tap or click to squash. Anything that crawls off-screen escapes to
                          production.
                        </p>
                        <ul className="mt-5 grid gap-2 text-left text-sm">
                          <li className="flex items-center gap-3 rounded-lg border border-line bg-white/[0.03] px-3 py-2">
                            <Bug className="size-5 text-fg/85" aria-hidden="true" />
                            <span className="flex-1 text-muted">Bug</span>
                            <span className="font-mono text-ok">+1</span>
                          </li>
                          <li className="flex items-center gap-3 rounded-lg border border-line bg-white/[0.03] px-3 py-2">
                            <Bug className="size-5 text-bug" aria-hidden="true" />
                            <span className="flex-1 text-muted">Critical bug (fast!)</span>
                            <span className="font-mono text-ok">+3</span>
                          </li>
                          <li className="flex items-center gap-3 rounded-lg border border-line bg-white/[0.03] px-3 py-2">
                            <BadgeCheck className="size-5 text-ok" aria-hidden="true" />
                            <span className="flex-1 text-muted">Feature: don't squash it</span>
                            <span className="font-mono text-bug">−2</span>
                          </li>
                        </ul>
                        <button
                          type="button"
                          onClick={start}
                          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                        >
                          <Play className="size-4" aria-hidden="true" /> Start testing
                        </button>
                      </div>
                    ) : (
                      result && (
                        <div className="max-w-sm text-center" role="status">
                          <p className="font-mono text-xs tracking-widest text-dim uppercase">Time's up</p>
                          <p className="mt-2 font-display text-6xl font-semibold text-fg tabular-nums">{result.score}</p>
                          <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-sm text-accent">
                            <Trophy className="size-4" aria-hidden="true" /> {result.rank}
                          </p>
                          {result.isBest && result.score > 0 && (
                            <p className="mt-3 font-mono text-xs text-ok">New personal best!</p>
                          )}
                          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
                            {[
                              ['squashed', result.squashed, 'text-fg'],
                              ['escaped', result.escaped, 'text-bug'],
                              ['features hit', result.features, 'text-amber-200'],
                            ].map(([label, value, cls]) => (
                              <div
                                key={label}
                                className="flex flex-col-reverse rounded-lg border border-line bg-white/[0.03] p-2.5"
                              >
                                <dt className="mt-0.5 font-mono text-[10px] text-dim">{label}</dt>
                                <dd className={`font-display text-xl ${cls}`}>{value}</dd>
                              </div>
                            ))}
                          </dl>
                          <div className="mt-6 flex justify-center gap-2">
                            <button
                              type="button"
                              onClick={start}
                              className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                            >
                              <RotateCcw className="size-4" aria-hidden="true" /> Play again
                            </button>
                            <button
                              type="button"
                              onClick={close}
                              className="inline-flex h-11 items-center rounded-lg border border-line px-5 text-sm text-fg transition-colors hover:bg-white/5"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      )
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
