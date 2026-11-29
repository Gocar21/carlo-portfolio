import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import ProjectCard from './projects/ProjectCard'
import ProjectModal from './projects/ProjectModal'
import ProjectIndex from './projects/ProjectIndex'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useAchievements } from '../context/AchievementsContext'

const OPENED_KEY = 'carlo-portfolio:opened-projects'
import { projects } from '../data/projects'
import { EVENTS } from '../lib/events'
import { useWindowEvent } from '../hooks/useWindowEvent'

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'built', label: 'Built', test: (p) => !p.isProposal },
  { id: 'proposals', label: 'Proposals', test: (p) => p.isProposal },
]

export default function Projects() {
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const { unlock } = useAchievements()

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
    <section id="projects" aria-labelledby="projects-title" className="relative py-24 md:py-32">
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
            <ProjectIndex items={visible} onOpen={setSelected} />
          </Reveal>
        ) : (
          <motion.ul layout className="grid gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((project) => (
                <motion.li
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Reveal className="h-full">
                    <ProjectCard project={project} index={projects.indexOf(project)} onOpen={setSelected} />
                  </Reveal>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </Container>

      <AnimatePresence>{selected && <ProjectModal key={selected.id} project={selected} onClose={close} />}</AnimatePresence>
    </section>
  )
}
