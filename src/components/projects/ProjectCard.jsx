import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import HiddenBug from '../bughunt/HiddenBug'
import { buttonClasses } from '../ui/Button'
import SocialIcon from '../ui/SocialIcon'
import ProjectCover from './ProjectCover'
import { STAGES, projectStage } from '../../data/projects'

export function StatusTag({ project }) {
  const live = Boolean(project.links.live)
  return (
    <span className="flex shrink-0 items-center gap-2">
      <span
        className={`rounded-md border px-2 py-0.5 font-mono text-[11px] whitespace-nowrap ${
          project.isProposal ? 'border-amber-300/25 bg-amber-300/[0.06] text-amber-200/90' : 'border-line text-muted'
        }`}
      >
        {project.status}
      </span>
      {live && (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-ok/25 bg-ok/[0.06] px-2 py-0.5 font-mono text-[11px] whitespace-nowrap text-ok">
          <span aria-hidden="true" className="live-dot size-1.5 rounded-full bg-ok" />
          Live
        </span>
      )}
    </span>
  )
}

/** At-a-glance numbers for a project, as small tiles (big value, short label). */
export function Highlights({ project, compact = false }) {
  const items = project.highlights ?? []
  if (!items.length) return null
  return (
    <dl className={`grid gap-2 ${compact ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'}`}>
      {items.map((h) => (
        <div
          key={h.label}
          className={`flex flex-col-reverse justify-end rounded-xl border border-white/[0.07] bg-white/[0.025] ${compact ? 'px-3 py-2.5' : 'p-4'}`}
        >
          <dt className={`leading-snug text-muted ${compact ? 'mt-1 text-[11px]' : 'mt-1.5 text-[13px]'}`}>{h.label}</dt>
          <dd
            className={`font-display font-bold tracking-[-0.03em] tabular-nums ${compact ? 'text-xl' : 'text-[1.75rem] leading-none'}`}
            style={{ color: project.accent }}
          >
            {h.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Where the project is (Planned → Built → Live), shown as connected steps. */
export function StageSteps({ project }) {
  const current = projectStage(project)
  return (
    <ol className="flex items-center" aria-label="Project stage">
      {STAGES.map((stage, i) => {
        const done = i <= current
        return (
          <li key={stage} className="flex items-center" aria-current={i === current ? 'step' : undefined}>
            {i > 0 && (
              <span
                aria-hidden="true"
                className="mx-2 h-px w-8 sm:w-12"
                style={{ background: done ? project.accent : 'rgb(255 255 255 / 0.12)' }}
              />
            )}
            <span className={`flex items-center gap-2 text-[13px] ${done ? 'text-fg' : 'text-dim'}`}>
              <span
                aria-hidden="true"
                className="grid size-5 place-items-center rounded-full border text-[10px] font-semibold"
                style={
                  done
                    ? { background: project.accent, borderColor: project.accent, color: '#06090b' }
                    : { borderColor: 'rgb(255 255 255 / 0.18)' }
                }
              >
                {done ? '✓' : i + 1}
              </span>
              {stage}
              <span className="sr-only">{i === current ? '(current)' : done ? '(done)' : '(not yet)'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function TechList({ tech }) {
  if (!tech.length) return <p className="font-mono text-xs text-dim">Tech stack to be finalized</p>
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies used">
      {tech.map((t) => (
        <li key={t} className="rounded bg-white/[0.05] px-2 py-1 font-mono text-[11px] text-muted transition-[color,transform] duration-200 hover:-translate-y-0.5 hover:text-fg">
          {t}
        </li>
      ))}
    </ul>
  )
}

/** "View Code" link; appears once `links.code` is set for the project in src/data/projects.js. */
export function CodeButton({ project, size = 'sm' }) {
  const { code } = project.links
  if (!project.hasCode || !code) return null
  return (
    <a href={code} target="_blank" rel="noreferrer" className={buttonClasses({ variant: 'ghost', size })}>
      <SocialIcon id="github" className="size-3.5" />
      View Code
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

        {project.highlights && (
          <div className="mt-5">
            <Highlights project={project} compact />
          </div>
        )}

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
