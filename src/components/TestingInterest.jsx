import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Bug, Check, Gamepad2, LoaderCircle } from 'lucide-react'
import { EVENTS, emit } from '../lib/events'
import Container from './ui/Container'
import Reveal from './ui/Reveal'
import Button from './ui/Button'
import { useBugHunt } from '../context/BugHuntContext'

const testCases = [
  'Finding and identifying software bugs',
  'Testing application functionality',
  'Evaluating user experience',
  'Debugging and troubleshooting',
  'Exploring automation testing',
  'Participating in beta testing and game testing',
]

/** Decorative test runner: cases "pass" one by one once scrolled into view. */
function TestRunner() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const reduceMotion = useReducedMotion()
  const [passed, setPassed] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduceMotion) {
      setPassed(testCases.length)
      return
    }
    let n = 0
    const timer = setInterval(() => {
      n += 1
      setPassed(n)
      if (n >= testCases.length) clearInterval(timer)
    }, 420)
    return () => clearInterval(timer)
  }, [inView, reduceMotion])

  const done = passed >= testCases.length

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d10] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)]">
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="ml-2 font-mono text-[11px] text-dim">qa-interests.test.js</span>
        </div>
        <span className="font-mono text-[11px] text-dim">suite</span>
      </div>

      <ol className="divide-y divide-line">
        {testCases.map((name, i) => {
          const isPassed = i < passed
          const isRunning = i === passed && inView && !done
          return (
            <li key={name} className="flex items-center gap-4 px-5 py-3.5 sm:py-4">
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-md border transition-colors duration-300 ${
                  isPassed ? 'border-ok/30 bg-ok/10 text-ok' : 'border-line text-dim'
                }`}
              >
                {isPassed ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : isRunning ? (
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <span className="size-1 rounded-full bg-current" />
                )}
              </span>
              <span className="hidden w-11 shrink-0 font-mono text-[11px] text-dim sm:inline">
                TC-{String(i + 1).padStart(2, '0')}
              </span>
              <span className={`flex-1 text-sm transition-colors sm:text-[15px] ${isPassed ? 'text-fg' : 'text-muted'}`}>
                {name}
              </span>
              <span
                className={`font-mono text-[11px] transition-opacity duration-300 ${
                  isPassed ? 'text-ok opacity-100' : 'opacity-0'
                }`}
              >
                PASS
              </span>
            </li>
          )
        })}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-black/30 px-5 py-3.5 font-mono text-xs">
        <span className="text-muted">
          <span className="text-ok">{passed} passed</span>, <span className="text-bug/80">0 failed</span>
        </span>
        <motion.span
          className="text-dim"
          animate={{ opacity: done ? 1 : 0.4 }}
          transition={{ duration: 0.4 }}
        >
          {done ? 'ready for beta ✓' : 'running…'}
        </motion.span>
      </div>
    </div>
  )
}

/** Invitation to the Bug Hunt game. */
function BugHuntCallout() {
  const { active, found, total, complete, start } = useBugHunt()
  return (
    <div className="mt-10 flex flex-col gap-4 rounded-xl border border-bug/20 bg-bug/[0.04] p-5">
      <div className="flex gap-3">
        <Bug className="mt-0.5 size-5 shrink-0 text-bug" aria-hidden="true" />
        <div>
          <p className="font-medium text-fg">Think you'd make a good tester?</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {total} tiny bugs are hiding around this site. Can you find them all?
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button variant="secondary" onClick={start}>
          {complete ? 'All squashed ✓' : active ? `${found.length}/${total} found` : 'Start the bug hunt'}
        </Button>
        <Button onClick={() => emit(EVENTS.openGame)}>
          <Gamepad2 className="size-4" aria-hidden="true" />
          Play Bug Smasher
        </Button>
      </div>
    </div>
  )
}

export default function TestingInterest() {
  return (
    <section
      id="testing"
      aria-labelledby="testing-title"
      className="relative overflow-hidden border-y border-line bg-surface/40 py-24 md:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="bg-dots absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]" />
        <div className="absolute top-1/2 -right-40 size-[480px] -translate-y-1/2 rounded-full bg-bug/[0.06] blur-[120px]" />
      </div>

      <Container className="relative grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <Reveal>
            <p className="mb-4 font-mono text-xs tracking-wide text-bug/90">
              <span className="text-dim">{'// 04'}</span> <span aria-hidden="true">—</span> quality assurance
            </p>
            <h2
              id="testing-title"
              className="font-display text-3xl font-semibold tracking-tight text-balance text-fg sm:text-4xl md:text-[2.75rem] md:leading-[1.1]"
            >
              Beyond Development: I Love{' '}
              <span className="underline decoration-bug/70 decoration-wavy decoration-[1.5px] underline-offset-[6px]">
                Finding Bugs.
              </span>
            </h2>
          </Reveal>

          <Reveal delay={0.08} className="mt-6 space-y-4 text-base leading-relaxed text-pretty text-muted sm:text-lg">
            <p>
              Building something is only half of the work. I'm just as interested in what happens after: checking
              that features behave as expected, catching the edge cases nobody thought of, and noticing the small
              details that make an app frustrating or enjoyable to use.
            </p>
            <p>
              That's what draws me to software quality assurance, and especially to game and beta testing, where
              careful testing and clear bug reports directly shape the final experience.
            </p>
          </Reveal>

          <Reveal delay={0.14}>
            <blockquote className="mt-10 border-l-2 border-accent pl-5">
              <p className="font-display text-xl leading-snug font-medium text-fg sm:text-2xl">
                “Great software isn't just built. It's tested, improved, and refined.”
              </p>
            </blockquote>
          </Reveal>

          <Reveal delay={0.18}>
            <BugHuntCallout />
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <TestRunner />
        </Reveal>
      </Container>
    </section>
  )
}
