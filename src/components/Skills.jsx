import { Suspense, lazy, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, Network } from 'lucide-react'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import Spotlight from './ui/Spotlight'
import HiddenBug from './bughunt/HiddenBug'

// The map is optional, so it's only downloaded when someone switches to it
const SkillMap = lazy(() => import('./SkillMap'))
import { skillGroups } from '../data/skills'

const VIEWS = [
  { id: 'cards', label: 'Overview', icon: LayoutGrid },
  { id: 'map', label: 'Skill map', icon: Network },
]

function SkillCard({ group }) {
  const Icon = group.icon
  return (
    <Spotlight
      as="article"
      className={`h-full rounded-2xl border p-6 transition-colors duration-300 sm:p-7 ${
        group.highlight
          ? 'border-accent/25 bg-accent/[0.05] hover:border-accent/45'
          : 'border-line bg-surface/50 hover:border-white/15'
      }`}
    >
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={`grid size-9 place-items-center rounded-lg border ${
              group.highlight ? 'border-accent/30 text-accent' : 'border-line text-muted'
            }`}
          >
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <h3 className="font-display text-lg font-medium text-fg">{group.title}</h3>
        </div>
        <span className="font-mono text-xs text-dim">{String(group.items.length).padStart(2, '0')}</span>
      </header>
      <ul className="flex flex-wrap gap-2">
        {group.items.map((skill) => (
          <li
            key={skill}
            className="rounded-md border border-line bg-white/[0.03] px-3 py-1.5 text-sm text-fg/85 transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:text-white"
          >
            {skill}
          </li>
        ))}
      </ul>
    </Spotlight>
  )
}

function SkillCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {skillGroups.map((group, i) => (
        <Reveal
          key={group.id}
          delay={(i % 3) * 0.06}
          className={`${group.wide ? 'lg:col-span-2' : ''} ${group.highlight ? 'md:col-span-2 lg:col-span-1' : ''}`}
        >
          <SkillCard group={group} />
        </Reveal>
      ))}
    </div>
  )
}

export default function Skills() {
  const [view, setView] = useState('cards')

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-24 md:py-32">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-8">
          <SectionHeading
            id="skills-title"
            index="02"
            label="Toolkit"
            title="Technologies I *Work With*"
            description={
              <>
                The languages, tools, and areas I've been learning and using in my academic and personal projects.
                <HiddenBug id="skills" className="ml-1.5" />
              </>
            }
          />

          {/* The map needs room, so the switch only appears on tablet and up */}
          <div
            role="group"
            aria-label="Skills view"
            className="mb-12 hidden gap-1 rounded-full border border-line bg-white/[0.02] p-1 md:mb-16 md:flex"
          >
            {VIEWS.map((v) => {
              const isActive = view === v.id
              const Icon = v.icon
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setView(v.id)}
                  aria-pressed={isActive}
                  className={`relative inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition-colors ${
                    isActive ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="skills-view"
                      className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.07]"
                      transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
                    />
                  )}
                  <Icon className="relative size-4" aria-hidden="true" />
                  <span className="relative">{v.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {view === 'map' ? (
              <>
                <div className="hidden md:block">
                  <Suspense fallback={<div className="h-[34rem] rounded-2xl border border-line bg-surface/40" />}>
                    <SkillMap />
                  </Suspense>
                </div>
                <div className="md:hidden">
                  <SkillCards />
                </div>
              </>
            ) : (
              <SkillCards />
            )}
          </motion.div>
        </AnimatePresence>
      </Container>
    </section>
  )
}
