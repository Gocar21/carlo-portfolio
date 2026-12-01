import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import HiddenBug from './bughunt/HiddenBug'
import { profile } from '../data/profile'

const tone = {
  kw: 'text-accent',
  key: 'text-fg/80',
  str: 'text-emerald-300/85',
  p: 'text-dim',
  fg: 'text-fg',
}

// The facts about me, written as a small JavaScript object
const LINES = [
  [['const', 'kw'], [' carlo', 'fg'], [' = {', 'p']],
  [['  degree', 'key'], [': ', 'p'], [`'${profile.degree}'`, 'str'], [',', 'p']],
  [['  school', 'key'], [': ', 'p'], [`'${profile.school}'`, 'str'], [',', 'p']],
  [['  location', 'key'], [': ', 'p'], [`'${profile.location}'`, 'str'], [',', 'p']],
  [
    ['  focus', 'key'],
    [': [', 'p'],
    ...profile.focus.flatMap((f, i) => [
      [`'${f}'`, 'str'],
      [i < profile.focus.length - 1 ? ', ' : '', 'p'],
    ]),
    ['],', 'p'],
  ],
  [['  learning', 'key'], [': ', 'p'], ['true', 'kw'], [',', 'p']],
  [['}', 'p']],
]
const TOTAL = LINES.flat().reduce((sum, [text]) => sum + text.length, 0)

/** Editor-style card that types itself out the first time it scrolls into view. */
export default function CodeCard() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduce = useReducedMotion()
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setTyped(TOTAL)
      return
    }
    let raf
    let last = performance.now()
    let count = 0
    const tick = (now) => {
      count = Math.min(TOTAL, count + ((now - last) / 1000) * 150) // ~150 characters per second
      last = now
      setTyped(Math.floor(count))
      if (count < TOTAL) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduce])

  // Walk the tokens, spending the typed-character budget
  let budget = typed
  let caretPlaced = false
  const done = typed >= TOTAL

  return (
    <div ref={ref} className="glow-card overflow-hidden rounded-2xl border border-line bg-[#0b1013]/90 font-mono text-[12.5px] shadow-[0_30px_70px_-35px_rgb(0_0_0/0.9)]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]/70" />
        <span className="size-2.5 rounded-full bg-[#febc2e]/70" />
        <span className="size-2.5 rounded-full bg-[#28c840]/70" />
        <span className="ml-3 rounded-md border border-line bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-muted">carlo.js</span>
        <span className="ml-auto text-[10px] text-dim">{done ? 'saved' : 'typing…'}</span>
      </div>

      {/* Full text for screen readers; the typed version is visual only */}
      <p className="sr-only">
        {profile.degree} student at {profile.school}, based in {profile.location}. Focus: {profile.focus.join(', ')}.
      </p>

      <ol aria-hidden="true" className="px-4 py-4 leading-[1.85]">
        {LINES.map((tokens, li) => {
          const isLast = li === LINES.length - 1
          return (
            <li key={li} className="flex gap-4">
              <span className="w-4 shrink-0 text-right text-white/15 select-none">{li + 1}</span>
              <span className="min-w-0 flex-1 break-words whitespace-pre-wrap">
                {tokens.map(([text, kind], ti) => {
                  const shown = text.slice(0, Math.max(0, budget))
                  budget -= text.length
                  const showCaret = !caretPlaced && budget < 0
                  if (showCaret) caretPlaced = true
                  return (
                    <span key={ti} className={tone[kind]}>
                      {shown}
                      {showCaret && <span className="caret" />}
                    </span>
                  )
                })}
              </span>
            </li>
          )
        })}
      </ol>
      <span className="absolute right-3 bottom-3">
        <HiddenBug id="about" />
      </span>
    </div>
  )
}
