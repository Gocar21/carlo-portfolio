import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import ProjectCard from './projects/ProjectCard'
import FeaturedWork from './projects/FeaturedWork'
import MoreWork from './projects/MoreWork'
import { featuredProjects, moreProjects, projects } from '../data/projects'
import { EVENTS } from '../lib/events'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useWindowEvent } from '../hooks/useWindowEvent'
import { useAchievements } from '../context/AchievementsContext'

const OPENED_KEY = 'carlo-portfolio:opened-projects'
// The case-study panel is downloaded the first time a project is opened
const ProjectModal = lazy(() => import('./projects/ProjectModal'))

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
        <ProjectCard project={project} index={i} total={count} onOpen={onOpen} />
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

/* ---------- Tablets (and reduced motion): two-column grid ---------- */

function CardGrid({ items, onOpen }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map((project, i) => (
        <li key={project.id}>
          <Reveal className="h-full" delay={(i % 2) * 0.08}>
            <ProjectCard project={project} index={i} total={items.length} onOpen={onOpen} />
          </Reveal>
        </li>
      ))}
    </ul>
  )
}

export default function Projects() {
  const [selected, setSelected] = useState(null)
  const [tint, setTint] = useState(null) // color of the project on stage (desktop)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isPhone = useMediaQuery('(max-width: 767px)')
  const reduce = useReducedMotion()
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
  const handleActive = useCallback((p) => setTint(p?.accent ?? null), [])

  // The terminal and command palette can open a project by id
  useWindowEvent(EVENTS.openProject, (e) => {
    const project = projects.find((p) => p.id === e.detail)
    if (project) setSelected(project)
  })

  const showcase = isDesktop && !reduce

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative isolate pt-24 md:pt-32">
      {/* Glow in the color of the project on stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          '--tint': tint ?? 'transparent',
          opacity: tint ? 1 : 0,
          transition: 'opacity 0.7s ease, --tint 0.9s ease',
          background:
            'radial-gradient(45% 35% at 70% 55%, color-mix(in srgb, var(--tint) 13%, transparent), transparent 72%)',
        }}
      />

      <Container size={showcase ? 'wide' : 'default'}>
        <SectionHeading
          id="projects-title"
          index="03"
          label="Selected work"
          title="Things I've *Built*"
          description="Live web apps people can use today, plus desktop software and system proposals from my studies. The main ones come first; the rest are just below."
          spacing={showcase ? 'mb-0' : 'mb-12 md:mb-16'}
        />
      </Container>

      {showcase ? (
        <FeaturedWork items={featuredProjects} onOpen={setSelected} onActiveChange={handleActive} />
      ) : (
        <Container className="pb-16 md:pb-20">
          {isPhone ? (
            <CardStack items={featuredProjects} onOpen={setSelected} />
          ) : (
            <CardGrid items={featuredProjects} onOpen={setSelected} />
          )}
        </Container>
      )}

      <Container size={showcase ? 'wide' : 'default'} className={`pb-24 md:pb-32 ${showcase ? 'pt-20' : ''}`}>
        <MoreWork items={moreProjects} onOpen={setSelected} isPhone={isPhone} />
      </Container>

      {/* Rendered at the top level of the page so it sits above the header and side rail */}
      {createPortal(
        <AnimatePresence>
          {selected && (
            <Suspense key="project-dialog" fallback={null}>
              <ProjectModal project={selected} projects={projects} onNavigate={setSelected} onClose={close} />
            </Suspense>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  )
}
