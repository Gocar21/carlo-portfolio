import { useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Bug, Code, Command, Gamepad2, Play, Trophy } from 'lucide-react'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import Spotlight from './ui/Spotlight'
import Terminal from './Terminal'
import { readBestScore } from './game/BugSmasher'
import { isMac } from './CommandPalette'
import { useBugHunt } from '../context/BugHuntContext'
import { useAchievements } from '../context/AchievementsContext'
import { EVENTS, emit } from '../lib/events'
import { useWindowEvent } from '../hooks/useWindowEvent'

const tileButton =
  'relative mt-auto inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-4 text-sm font-medium text-fg transition-colors hover:border-white/20 hover:bg-white/[0.09]'

function Tile({ className = '', children }) {
  return (
    <Spotlight
      className={`flex h-full min-h-[14rem] flex-col overflow-hidden rounded-2xl border border-line bg-surface/50 p-6 transition-colors duration-300 hover:border-white/15 ${className}`}
    >
      {children}
    </Spotlight>
  )
}

function TileHeader({ icon: Icon, title, meta, iconClass = 'text-accent' }) {
  return (
    <div className="relative mb-3 flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2.5 font-display text-lg font-medium text-fg">
        <Icon className={`size-4.5 ${iconClass}`} aria-hidden="true" />
        {title}
      </h3>
      {meta && <span className="font-mono text-[11px] text-dim">{meta}</span>}
    </div>
  )
}

const CRAWLERS = [
  { top: '24%', duration: '9s', delay: '0s' },
  { top: '56%', duration: '12s', delay: '-5s' },
  { top: '80%', duration: '7.5s', delay: '-2s' },
]

function SmasherTile() {
  const [best, setBest] = useState(readBestScore)
  useWindowEvent(EVENTS.gameOver, (e) => setBest((b) => Math.max(b, e.detail?.score ?? 0)))
  return (
    <Tile className="@container border-bug/15 bg-gradient-to-br from-bug/[0.08] to-transparent">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {CRAWLERS.map((c) => (
          <Bug
            key={c.top}
            className="crawl absolute left-0 size-5 text-bug/35"
            style={{ top: c.top, animationDuration: c.duration, animationDelay: c.delay }}
          />
        ))}
      </div>
      <TileHeader icon={Gamepad2} title="Bug Smasher" meta={`best ${best}`} iconClass="text-bug" />
      <p className="relative text-sm leading-relaxed text-muted">
        A 30-second QA arcade game. Squash the bugs, spare the features.
      </p>
      <button type="button" onClick={() => emit(EVENTS.openGame)} className={`${tileButton} mt-6`}>
        <Play className="size-4 text-bug" aria-hidden="true" />
        Play now
      </button>
    </Tile>
  )
}

function HuntTile() {
  const { bugs, found, total, active, complete, start } = useBugHunt()
  return (
    <Tile>
      <TileHeader icon={Bug} title="Bug Hunt" meta={`${found.length}/${total} found`} iconClass="text-bug" />
      <p className="relative text-sm leading-relaxed text-muted">
        {total} tiny bugs are hiding across this site. Spot them and squash them.
      </p>
      <div className="relative mt-5 flex gap-1" aria-hidden="true">
        {bugs.map((b) => (
          <span
            key={b.id}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${found.includes(b.id) ? 'bg-ok' : 'bg-white/10'}`}
          />
        ))}
      </div>
      <button type="button" onClick={start} className={`${tileButton} mt-6`}>
        {complete ? 'All squashed ✓' : active ? 'Show tracker' : 'Start hunting'}
      </button>
    </Tile>
  )
}

const KONAMI_KEYS = ['↑', '↑', '↓', '↓', '←', '→', '←', '→', 'B', 'A']

function DebugTile() {
  const [on, setOn] = useState(false)
  useWindowEvent(EVENTS.debugChanged, (e) => setOn(Boolean(e.detail)))
  return (
    <Tile className="border-dashed border-bug/30">
      <TileHeader icon={Code} title="Debug Mode" meta={on ? 'on' : 'off'} iconClass="text-bug" />
      <p className="relative text-sm leading-relaxed text-muted">
        See the site the way a tester does: every element outlined, sizes on hover, live FPS.
      </p>
      <div className="relative mt-auto flex items-end justify-between gap-4 pt-6">
        <div className="flex flex-wrap gap-1" aria-label="Secret shortcut: the Konami code">
          {KONAMI_KEYS.map((k, i) => (
            <kbd
              key={i}
              className="grid h-6 min-w-6 place-items-center rounded border border-line bg-white/[0.04] px-1 font-mono text-[10px] text-dim"
            >
              {k}
            </kbd>
          ))}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Debug mode"
          onClick={() => emit(EVENTS.toggleDebug)}
          className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
            on ? 'border-bug/50 bg-bug/30' : 'border-line bg-white/[0.06]'
          }`}
        >
          <span
            className={`absolute top-1/2 left-1 size-5 -translate-y-1/2 rounded-full bg-fg shadow transition-transform duration-300 ${
              on ? 'translate-x-5' : ''
            }`}
          />
        </button>
      </div>
    </Tile>
  )
}

function AchievementsTile() {
  const { count, total, xp, setCaseOpen } = useAchievements()
  const R = 26
  const C = 2 * Math.PI * R
  return (
    <Tile className="bg-gradient-to-br from-amber-300/[0.07] to-transparent">
      <TileHeader icon={Trophy} title="Achievements" meta={`${xp} XP`} iconClass="text-amber-300" />
      <div className="relative flex items-center gap-4">
        <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="achievement-ring" x1="0" x2="1">
              <stop offset="0" stopColor="#f5a33b" />
              <stop offset="1" stopColor="#2dd4bf" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r={R} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="6" />
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke="url(#achievement-ring)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - count / total)}
            style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)' }}
          />
        </svg>
        <div>
          <p className="font-display text-2xl font-semibold text-fg">
            {count}
            <span className="text-dim">/{total}</span>
          </p>
          <p className="text-sm text-muted">unlocked so far</p>
        </div>
      </div>
      <button type="button" onClick={() => setCaseOpen(true)} className={`${tileButton} mt-6`}>
        Open trophy case
      </button>
    </Tile>
  )
}

function PaletteTile() {
  return (
    <Tile>
      <TileHeader icon={Command} title="Command Palette" />
      <p className="relative text-sm leading-relaxed text-muted">Jump anywhere, open projects, start games. Like a pro.</p>
      <div className="relative mt-auto flex items-center justify-between gap-4 pt-6">
        <div className="flex items-center gap-2" aria-hidden="true">
          <kbd className="grid h-11 min-w-14 place-items-center rounded-lg border border-white/15 border-b-4 bg-white/[0.05] px-3 font-mono text-sm text-fg">
            {isMac ? '⌘' : 'Ctrl'}
          </kbd>
          <span className="text-dim">+</span>
          <kbd className="grid h-11 min-w-11 place-items-center rounded-lg border border-white/15 border-b-4 bg-white/[0.05] font-mono text-sm text-fg">
            K
          </kbd>
        </div>
        <button type="button" onClick={() => emit(EVENTS.openPalette)} className={tileButton}>
          Open it
        </button>
      </div>
    </Tile>
  )
}

export default function Playground() {
  const gridRef = useRef(null)
  const inView = useInView(gridRef, { once: true, margin: '0px 0px -25% 0px' })

  return (
    <section id="playground" aria-labelledby="playground-title" className="relative py-24 md:py-32">
      <Container>
        <SectionHeading
          id="playground-title"
          index="05"
          label="Playground"
          title="Don't just read about it. *Try it.*"
          description="A few experiments I built into this site. Everything here is interactive, so go ahead and poke around."
        />

        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:auto-rows-[minmax(14rem,auto)] lg:grid-cols-6"
        >
          <Reveal className="border-beam rounded-2xl md:col-span-2 lg:col-span-4 lg:row-span-2">
            <Terminal ready={inView} className="h-full" logClassName="h-64 sm:h-72 lg:h-[19.5rem]" />
          </Reveal>
          <Reveal delay={0.05} className="lg:col-span-2">
            <SmasherTile />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-2">
            <HuntTile />
          </Reveal>
          <Reveal className="lg:col-span-2">
            <DebugTile />
          </Reveal>
          <Reveal delay={0.05} className="border-beam rounded-2xl lg:col-span-2">
            <AchievementsTile />
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-2 lg:col-span-2">
            <PaletteTile />
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
