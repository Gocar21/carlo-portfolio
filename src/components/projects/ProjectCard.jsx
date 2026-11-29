import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import HiddenBug from '../bughunt/HiddenBug'
import { buttonClasses } from '../ui/Button'
import SocialIcon from '../ui/SocialIcon'
import ProjectCover from './ProjectCover'

export function StatusTag({ project }) {
  return (
    <span
      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] ${
        project.isProposal ? 'border-amber-300/25 bg-amber-300/[0.06] text-amber-200/90' : 'border-line text-muted'
      }`}
    >
      {project.status}
    </span>
  )
}

export function TechList({ tech }) {
  if (!tech.length) return <p className="font-mono text-xs text-dim">Tech stack to be finalized</p>
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies used">
      {tech.map((t) => (
        <li key={t} className="rounded bg-white/[0.05] px-2 py-1 font-mono text-[11px] text-muted">
          {t}
        </li>
      ))}
    </ul>
  )
}

export function CodeButton({ project, size = 'sm' }) {
  if (!project.hasCode) return null
  const { code } = project.links
  const label = (
    <>
      <SocialIcon id="github" className="size-3.5" />
      View Code
    </>
  )
  if (!code) {
    return (
      <span
        className={buttonClasses({ variant: 'ghost', size })}
        aria-disabled="true"
        title="Repository link coming soon"
      >
        {label}
        <span className="sr-only">(link coming soon)</span>
      </span>
    )
  }
  return (
    <a href={code} target="_blank" rel="noreferrer" className={buttonClasses({ variant: 'ghost', size })}>
      {label}
    </a>
  )
}

const TILT = 5 // max degrees

export default function ProjectCard({ project, index, total, onOpen }) {
  const reduceMotion = useReducedMotion()
  const spring = { stiffness: 220, damping: 22 }
  const rotateX = useSpring(0, spring)
  const rotateY = useSpring(0, spring)

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    e.currentTarget.style.setProperty('--mx', `${x}px`)
    e.currentTarget.style.setProperty('--my', `${y}px`)
    if (reduceMotion || e.pointerType !== 'mouse') return
    rotateY.set((x / rect.width - 0.5) * TILT * 2)
    rotateX.set(-(y / rect.height - 0.5) * TILT * 2)
  }
  const handleLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.article
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="spotlight glow-card group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/70 transition-colors duration-300 hover:border-white/15"
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
    >
      {/* Browser-style top bar with the project counter */}
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3">
        <span className="font-mono text-[10px] tracking-[0.2em] text-dim uppercase">
          <span className="text-accent">{String(index + 1).padStart(2, '0')}</span>
          {total ? ` / ${String(total).padStart(2, '0')}` : ''}
        </span>
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full"
          style={{ background: project.accent, boxShadow: `0 0 10px ${project.accent}` }}
        />
      </div>
      <div className="relative border-b border-line">
        <ProjectCover project={project} />
        {project.bug && (
          <span className="absolute right-3 bottom-3">
            <HiddenBug id={project.bug} />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="mb-4 flex items-center gap-2">
          <StatusTag project={project} />
          <span className="truncate text-xs text-dim">{project.subtitle}</span>
        </div>
        <h3 className="font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">{project.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-pretty text-muted">{project.description}</p>

        <div className="mt-5">
          <TechList tech={project.tech} />
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-7">
          <button
            type="button"
            onClick={() => onOpen(project)}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
            aria-haspopup="dialog"
          >
            View Project
            <ArrowUpRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
          <CodeButton project={project} />
        </div>
      </div>
    </motion.article>
  )
}
