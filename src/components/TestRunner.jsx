import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Check, LoaderCircle, RotateCcw, RotateCw, X } from 'lucide-react'

const testCases = [
  'Finding and identifying software bugs',
  'Testing application functionality',
  'Evaluating user experience',
  'Debugging and troubleshooting',
  'Exploring automation testing',
  'Participating in beta testing and game testing',
]

const FLAKY = 3 // "Debugging and troubleshooting" fails once, then passes on retry

const STATUS = {
  pending: { box: 'border-line text-dim', label: '', labelClass: '' },
  running: { box: 'border-accent/40 text-accent', label: 'RUN', labelClass: 'text-accent' },
  fail: { box: 'border-bug/40 bg-bug/10 text-bug', label: 'FAIL', labelClass: 'text-bug' },
  retry: { box: 'border-amber-300/40 bg-amber-300/10 text-amber-300', label: 'RETRY', labelClass: 'text-amber-300' },
  pass: { box: 'border-ok/30 bg-ok/10 text-ok', label: 'PASS', labelClass: 'text-ok' },
}

function StatusIcon({ state }) {
  if (state === 'pass') return <Check className="size-3.5" aria-hidden="true" />
  if (state === 'fail') return <X className="size-3.5" aria-hidden="true" />
  if (state === 'retry') return <RotateCw className="size-3.5 animate-spin" aria-hidden="true" />
  if (state === 'running') return <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
  return <span className="size-1 rounded-full bg-current" />
}

/**
 * Test runner that tells a tiny QA story: every case passes, except one flaky
 * test that fails, gets retried, and then passes. "Run again" replays it.
 */
export default function TestRunner() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const reduceMotion = useReducedMotion()
  const [states, setStates] = useState(() => testCases.map(() => 'pending'))
  const [run, setRun] = useState(0)
  const [elapsed, setElapsed] = useState(null)

  useEffect(() => {
    if (!inView) return
    if (reduceMotion) {
      setStates(testCases.map(() => 'pass'))
      setElapsed('2.1')
      return
    }
    setStates(testCases.map(() => 'pending'))
    setElapsed(null)
    const timers = []
    const started = performance.now()
    const set = (i, state) => setStates((prev) => prev.map((v, j) => (j === i ? state : v)))
    let t = 250
    testCases.forEach((_, i) => {
      timers.push(setTimeout(() => set(i, 'running'), t))
      t += 360
      if (i === FLAKY) {
        timers.push(setTimeout(() => set(i, 'fail'), t))
        t += 700
        timers.push(setTimeout(() => set(i, 'retry'), t))
        t += 650
      }
      timers.push(setTimeout(() => set(i, 'pass'), t))
      t += 60
    })
    timers.push(setTimeout(() => setElapsed(((performance.now() - started) / 1000).toFixed(1)), t))
    return () => timers.forEach(clearTimeout)
  }, [inView, reduceMotion, run])

  const passed = states.filter((s) => s === 'pass').length
  const done = elapsed !== null

  return (
    <div
      ref={ref}
      className="glow-card overflow-hidden rounded-2xl border border-white/10 bg-[#0b1013] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="ml-2 font-mono text-[11px] text-dim">qa-interests.test.js</span>
        </div>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          disabled={!done}
          className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 font-mono text-[11px] text-dim transition-colors hover:border-white/20 hover:text-fg disabled:opacity-40"
        >
          <RotateCcw className="size-3" aria-hidden="true" /> run again
        </button>
      </div>

      {/* Progress */}
      <div className="h-0.5 bg-white/[0.04]" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-accent to-ok transition-[width] duration-300"
          style={{ width: `${(passed / testCases.length) * 100}%` }}
        />
      </div>

      <ol className="divide-y divide-line">
        {testCases.map((name, i) => {
          const state = states[i]
          const look = STATUS[state]
          return (
            <li
              key={`${name}-${run}`}
              className={`flex items-center gap-4 px-5 py-3.5 transition-colors sm:py-4 ${
                state === 'fail' ? 'shake bg-bug/[0.06]' : ''
              }`}
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-md border transition-colors duration-300 ${look.box}`}>
                <StatusIcon state={state} />
              </span>
              <span className="hidden w-11 shrink-0 font-mono text-[11px] text-dim sm:inline">
                TC-{String(i + 1).padStart(2, '0')}
              </span>
              <span className={`flex-1 text-sm transition-colors sm:text-[15px] ${state === 'pass' ? 'text-fg' : 'text-muted'}`}>
                {name}
                {i === FLAKY && (state === 'retry' || (state === 'pass' && done)) && (
                  <span className="ml-2 font-mono text-[10px] whitespace-nowrap text-amber-300/80">flaky · retried</span>
                )}
              </span>
              <span className={`w-10 text-right font-mono text-[11px] ${look.labelClass}`}>{look.label}</span>
            </li>
          )
        })}
      </ol>

      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-black/30 px-5 py-3.5 font-mono text-xs"
        aria-live="polite"
      >
        <span className="text-muted">
          <span className="text-ok">{passed} passed</span>
          {done && <span className="text-amber-300/80"> · 1 retried</span>}
          <span className="text-dim"> · 0 failed</span>
        </span>
        <motion.span className="text-dim" animate={{ opacity: done ? 1 : 0.5 }} transition={{ duration: 0.4 }}>
          {done ? `ready for beta ✓ ${elapsed}s` : 'running…'}
        </motion.span>
      </div>
    </div>
  )
}
