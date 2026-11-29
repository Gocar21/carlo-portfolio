import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionTemplate, useScroll, useTransform } from 'framer-motion'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import ProjectCard from './projects/ProjectCard'
import ProjectModal from './projects/ProjectModal'
import ProjectIndex from './projects/ProjectIndex'
import { projects } from '../data/projects'
import { EVENTS } from '../lib/events'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useWindowEvent } from '../hooks/useWindowEvent'
import { useAchievements } from '../context/AchievementsContext'

const OPENED_KEY = 'carlo-portfolio:opened-projects'

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'built', label: 'Built', test: (p) => !p.isProposal },
  { id: 'proposals', label: 'Proposals', test: (p) => p.isProposal },
]

/* ---------- Phones: cards stack like a deck as you scroll ---------- */

function StackItem({ project, i, count, progress, onOpen }) {
  const isLast = i === count - 1
  const range = [i / count, (i + 1) / count]
  const scale = useTransform(progress, range, [1, isLast ? 1 : 0.9])
  const brightness = useTransform(progress, range, [1, isLast ? 1 : 0.5])
  const filter = useMotionTemplate`brightness(${brightness})`
  return (
    <li className="sticky mb-6 last:mb-0" style={{ top: `calc(5.5rem + ${i * 0.85}rem)` }}>
      {/* Solid backing so stacked cards don't show through each other */}
      <motion.div className="rounded-2xl bg-ink" style={{ scale, filter, transformOrigin: '50% 0%' }}>
        <ProjectCard project={project} index={projects.indexOf(project)} onOpen={onOpen} />
      </motion.div>
    </li>
  )
}

function CardStack({ items, onOpen }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <ul ref={ref} className="relative">
      {items.map((project, i) => (
        <StackItem
          key={project.id}
          project={project}
          i={i}
          count={items.length}
          progress={scrollYProgress}
          onOpen={onOpen}
        />
      ))}
    </ul>
  )
}

/* ---------- Tablets: two-column grid ---------- */

function CardGrid({ items, onOpen }) {
  return (
    <motion.ul layout className="grid gap-5 md:grid-cols-2">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((project) => (
          <motion.li
            key={project.id}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Reveal className="h-full">
              <ProjectCard project={project} index={projects.indexOf(project)} onOpen={onOpen} />
            </Reveal>
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}

export default function Projects() {
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const [tint, setTint] = useState(null) // accent color of the hovered project (desktop)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isPhone = useMediaQuery('(max-width: 767px)')
  const { unlock } = useAchievements()

  // "Case Closed" achievement once every project has been opened
  useEffect(() => {
    if (!selected) return
    try {
      const opened = new Set(JSON.parse(localStorage.getItem(OPENED_KEY) || '[]'))
      opened.add(selected.id)
      localStorage.setItem(OPENED_KEY, JSON.stringify([...opened]))
      if (projects.every((p) => opened.has(p.id))) unlock('case-closed')
    } catch {
      // Storage unavailable: skip the achievement
    }
  }, [selected, unlock])
  const close = useCallback(() => setSelected(null), [])

  // The terminal and command palette can open a project by id
  useWindowEvent(EVENTS.openProject, (e) => {
    const project = projects.find((p) => p.id === e.detail)
    if (project) setSelected(project)
  })

  const active = FILTERS.find((f) => f.id === filter)
  const visible = projects.filter(active.test)

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative isolate py-24 md:py-32">
      {/* Glow in the hovered project's color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          '--tint': tint ?? 'transparent',
          opacity: tint ? 1 : 0,
          transition: 'opacity 0.7s ease, --tint 0.7s ease',
          background:
            'radial-gradient(55% 45% at 50% 62%, color-mix(in srgb, var(--tint) 16%, transparent), transparent 72%)',
        }}
      />

      <Container>
        <SectionHeading
          id="projects-title"
          index="03"
          label="projects"
          title="Things I've Built"
          description="A mix of working applications and system proposals from my studies, each one a chance to learn something new."
        />

        <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Filter projects" className="flex gap-1 rounded-full border border-line bg-white/[0.02] p-1">
            {FILTERS.map((f) => {
              const isActive = f.id === filter
              const count = projects.filter(f.test).length
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={isActive}
                  className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${
                    isActive ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="project-filter"
                      className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.07]"
                      transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
                    />
                  )}
                  <span className="relative">
                    {f.label} <span className="font-mono text-[11px] text-dim">{count}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <p className="font-mono text-xs text-dim" aria-live="polite">
            showing {visible.length} of {projects.length}
          </p>
        </Reveal>

        {isDesktop ? (
          <Reveal>
            <ProjectIndex items={visible} onOpen={setSelected} onHoverChange={(p) => setTint(p?.accent ?? null)} />
          </Reveal>
        ) : isPhone ? (
          <CardStack key={filter} items={visible} onOpen={setSelected} />
        ) : (
          <CardGrid items={visible} onOpen={setSelected} />
        )}
      </Container>

      <AnimatePresence>{selected && <ProjectModal key={selected.id} project={selected} onClose={close} />}</AnimatePresence>
    </section>
  )
}
