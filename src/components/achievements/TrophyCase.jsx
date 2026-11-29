import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Lock, RotateCcw, Trophy, X } from 'lucide-react'
import { useAchievements } from '../../context/AchievementsContext'

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

/** Modal listing every achievement, unlocked or not. */
export default function TrophyCase() {
  const { achievements, unlocked, count, total, xp, totalXp, caseOpen, setCaseOpen, reset } = useAchievements()
  const [confirmReset, setConfirmReset] = useState(false)
  const closeRef = useRef(null)

  const close = useCallback(() => {
    setCaseOpen(false)
    setConfirmReset(false)
  }, [setCaseOpen])

  useEffect(() => {
    if (!caseOpen) return
    const previouslyFocused = document.activeElement
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [caseOpen, close])

  return (
    <AnimatePresence>
      {caseOpen && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={close} aria-hidden="true" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="trophy-title"
            data-lenis-prevent
            className="relative max-h-[90svh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-white/10 bg-surface shadow-2xl sm:rounded-2xl"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="sticky top-0 z-10 border-b border-line bg-surface/95 px-6 pt-6 pb-5 backdrop-blur-xl sm:px-8">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-accent text-ink">
                  <Trophy className="size-5" aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <h2 id="trophy-title" className="font-display text-2xl font-semibold tracking-tight text-fg">
                    Trophy Case
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-dim">
                    {count}/{total} unlocked · {xp}/{totalXp} XP
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close trophy case"
                  className="grid size-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:bg-white/5 hover:text-fg"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-accent transition-[width] duration-700"
                  style={{ width: `${(count / total) * 100}%` }}
                />
              </div>
            </div>

            <ul className="grid gap-2.5 p-6 sm:grid-cols-2 sm:p-8">
              {achievements.map((a) => {
                const at = unlocked[a.id]
                const Icon = a.icon
                return (
                  <li
                    key={a.id}
                    className={`flex items-center gap-3 rounded-xl border p-3 ${
                      at ? 'border-amber-300/20 bg-amber-300/[0.04]' : 'border-line bg-white/[0.02]'
                    }`}
                  >
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-lg ${
                        at ? 'bg-gradient-to-br from-amber-300 to-accent text-ink' : 'bg-white/[0.05] text-dim'
                      }`}
                    >
                      {at ? <Icon className="size-4.5" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm font-medium ${at ? 'text-fg' : 'text-muted'}`}>
                        {a.title}
                        <span className="sr-only">{at ? ' (unlocked)' : ' (locked)'}</span>
                      </span>
                      <span className="block text-xs text-dim">{a.description}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-dim">
                      {at ? dateFormat.format(at) : `${a.points} XP`}
                    </span>
                  </li>
                )
              })}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4 sm:px-8">
              <p className="text-xs text-dim">Progress is saved in this browser only.</p>
              {count > 0 && (
                <button
                  type="button"
                  onClick={() => (confirmReset ? (reset(), setConfirmReset(false)) : setConfirmReset(true))}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-dim transition-colors hover:text-bug"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  {confirmReset ? 'click again to reset everything' : 'reset progress'}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
