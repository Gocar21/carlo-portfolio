import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bug, ChevronDown, Lightbulb, RotateCcw, Trophy, X } from 'lucide-react'
import { useBugHunt } from '../../context/BugHuntContext'

const PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2
  return { x: Math.cos(angle) * 90, y: Math.sin(angle) * 60 - 20, color: i % 3 === 0 ? '#4ade80' : i % 3 === 1 ? '#2dd4bf' : '#ededed' }
})

function Burst() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute top-6 left-1/2">
      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute size-1.5 rounded-full"
          style={{ background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.4 }}
          transition={{ duration: 1.1, ease: 'easeOut', delay: 0.05 }}
        />
      ))}
    </span>
  )
}

/** Floating tracker for the Bug Hunt game. */
export default function BugHuntHud() {
  const { bugs, found, total, active, complete, hudOpen, setHudOpen, hide, reset, celebrate, dismissCelebrate } =
    useBugHunt()
  const [showHint, setShowHint] = useState(false)
  const remaining = bugs.filter((b) => !found.includes(b.id))

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex w-[min(20rem,calc(100vw-2rem))] flex-col items-end"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          <p className="sr-only" aria-live="polite">
            {complete ? 'All bugs squashed!' : `${found.length} of ${total} bugs found`}
          </p>

          <AnimatePresence initial={false} mode="wait">
            {hudOpen ? (
              <motion.section
                key="panel"
                aria-label="Bug hunt"
                className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-surface/95 p-4 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)] backdrop-blur-xl"
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ duration: 0.22 }}
              >
                {celebrate && <Burst />}

                <header className="flex items-center gap-2.5">
                  <span
                    className={`grid size-8 place-items-center rounded-lg border ${
                      complete ? 'border-ok/30 bg-ok/10 text-ok' : 'border-bug/30 bg-bug/10 text-bug'
                    }`}
                  >
                    {complete ? <Trophy className="size-4" aria-hidden="true" /> : <Bug className="size-4" aria-hidden="true" />}
                  </span>
                  <div className="flex-1">
                    <h2 className="text-sm font-medium text-fg">Bug Hunt</h2>
                    <p className="font-mono text-[11px] text-dim">
                      {found.length}/{total} squashed
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHudOpen(false)
                      dismissCelebrate()
                    }}
                    aria-label="Minimize bug hunt"
                    className="grid size-8 place-items-center rounded-lg text-dim transition-colors hover:bg-white/5 hover:text-fg"
                  >
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={hide}
                    aria-label="Close bug hunt"
                    className="grid size-8 place-items-center rounded-lg text-dim transition-colors hover:bg-white/5 hover:text-fg"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </header>

                <div className="mt-4 flex gap-1" aria-hidden="true">
                  {bugs.map((b) => (
                    <span
                      key={b.id}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                        found.includes(b.id) ? 'bg-ok' : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>

                {complete ? (
                  <div className="mt-4">
                    <p className="text-sm leading-relaxed text-fg/90">
                      All {total} bugs squashed. Sharp eyes! That's exactly the mindset good QA needs.
                    </p>
                    <button
                      type="button"
                      onClick={reset}
                      className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-dim transition-colors hover:text-fg"
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" /> play again
                    </button>
                  </div>
                ) : (
                  <div className="mt-4">
                    <p className="text-sm leading-relaxed text-muted">
                      Tiny bugs are hiding across this page. Look closely and click them to squash.
                    </p>
                    <AnimatePresence initial={false}>
                      {showHint && (
                        <motion.ul
                          className="mt-3 space-y-1 overflow-hidden font-mono text-xs text-dim"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                        >
                          {remaining.map((b) => (
                            <li key={b.id}>
                              <span className="text-bug/80">●</span> somewhere in: {b.where}
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                    <div className="mt-3 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setShowHint((v) => !v)}
                        aria-expanded={showHint}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-dim transition-colors hover:text-fg"
                      >
                        <Lightbulb className="size-3.5" aria-hidden="true" /> {showHint ? 'hide hint' : 'need a hint?'}
                      </button>
                      {found.length > 0 && (
                        <button
                          type="button"
                          onClick={reset}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-dim transition-colors hover:text-fg"
                        >
                          <RotateCcw className="size-3.5" aria-hidden="true" /> reset
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.section>
            ) : (
              <motion.button
                key="pill"
                type="button"
                onClick={() => setHudOpen(true)}
                aria-label={`Bug hunt: ${found.length} of ${total} found. Open tracker`}
                className="flex h-11 items-center gap-2 rounded-full border border-white/10 bg-surface/95 pr-4 pl-3 font-mono text-xs text-fg shadow-[0_16px_40px_-16px_rgb(0_0_0/0.9)] backdrop-blur-xl transition-colors hover:border-white/20"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.18 }}
              >
                {complete ? (
                  <Trophy className="size-4 text-ok" aria-hidden="true" />
                ) : (
                  <Bug className="size-4 text-bug" aria-hidden="true" />
                )}
                {found.length}/{total}
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
