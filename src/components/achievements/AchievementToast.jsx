import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAchievements } from '../../context/AchievementsContext'
import { sfx } from '../../lib/sound'

/** Game-style "Achievement unlocked" pop-up. One at a time; click to open the trophy case. */
export default function AchievementToast() {
  const { current, dismiss, setCaseOpen } = useAchievements()
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!current || paused) return
    const timer = setTimeout(dismiss, 3600)
    return () => clearTimeout(timer)
  }, [current, paused, dismiss])

  useEffect(() => {
    if (current) sfx.chime()
  }, [current])

  const Icon = current?.icon

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[160] flex justify-center sm:inset-x-auto sm:top-20 sm:right-6 sm:bottom-auto sm:justify-end xl:right-20"
    >
      <AnimatePresence mode="wait">
        {current && (
          <motion.button
            key={current.id}
            type="button"
            onClick={() => {
              dismiss()
              setCaseOpen(true)
            }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="toast-shine pointer-events-auto relative flex w-full max-w-sm items-center gap-3.5 overflow-hidden rounded-2xl border border-white/10 bg-surface/95 p-3 pr-5 text-left shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)] backdrop-blur-xl"
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-accent text-ink shadow-[0_0_24px_-4px_rgb(252_211_77/0.55)]">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-mono text-[10px] tracking-[0.16em] text-amber-200/90 uppercase">
                Achievement unlocked · +{current.points} XP
              </span>
              <span className="block truncate font-display text-base font-semibold text-fg">{current.title}</span>
              <span className="block truncate text-xs text-muted">{current.description}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
