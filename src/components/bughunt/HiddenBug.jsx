import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bug } from 'lucide-react'
import { useBugHunt } from '../../context/BugHuntContext'
import { sfx } from '../../lib/sound'

/** A small, easy-to-miss bug. Clicking it "squashes" it for the Bug Hunt game. */
export default function HiddenBug({ id, className = '' }) {
  const { isFound, squash } = useBugHunt()
  const [justSquashed, setJustSquashed] = useState(false)
  const found = isFound(id)

  useEffect(() => {
    if (!justSquashed) return
    const timer = setTimeout(() => setJustSquashed(false), 1300)
    return () => clearTimeout(timer)
  }, [justSquashed])

  return (
    <span className={`relative inline-flex align-middle ${className}`}>
      <AnimatePresence initial={false}>
        {!found && (
          <motion.button
            key="bug"
            type="button"
            onClick={() => {
              squash(id)
              sfx.pop()
              setJustSquashed(true)
            }}
            aria-label="A bug is hiding here. Squash it!"
            data-cursor="bug"
            title="Wait… is that a bug?"
            className="bug-idle grid size-6 cursor-crosshair place-items-center rounded-md text-white/25 transition-colors hover:bg-bug/10 hover:text-bug focus-visible:text-bug"
            whileTap={{ scale: 0.7 }}
            exit={{ scale: 0, rotate: 140, opacity: 0, transition: { duration: 0.35 } }}
          >
            <Bug className="size-3.5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {justSquashed && (
          <motion.span
            key="squashed"
            className="pointer-events-none absolute bottom-full left-1/2 z-10 rounded bg-ok/15 px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-ok normal-case"
            initial={{ opacity: 0, y: 6, x: '-50%' }}
            animate={{ opacity: 1, y: -4, x: '-50%' }}
            exit={{ opacity: 0, y: -10, x: '-50%' }}
          >
            squashed!
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
