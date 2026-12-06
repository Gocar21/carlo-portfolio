import { ArrowUpRight } from 'lucide-react'
import HiddenBug from '../bughunt/HiddenBug'
import Reveal from '../ui/Reveal'
import ProjectCover from './ProjectCover'
import { StatusTag } from './ProjectCard'

/** One compact project row: small preview on the left, the essentials on the right. */
function MoreCard({ project, onOpen }) {
  return (
    <div className="group relative h-full">
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-haspopup="dialog"
        aria-label={`Open project details: ${project.fullTitle ?? project.title}`}
        data-cursor="view"
        data-cursor-label="Open"
        className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/70 text-left transition-[border-color,background-color] duration-300 hover:border-white/15 hover:bg-surface sm:flex-row"
      >
        <span className="relative block shrink-0 overflow-hidden border-b border-line sm:w-[42%] sm:border-r sm:border-b-0">
          <ProjectCover project={project} className="sm:absolute sm:inset-0 sm:aspect-auto" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col p-5 sm:min-h-[13.5rem]">
          <StatusTag project={project} />
          <span className="mt-3 block font-display text-lg font-semibold tracking-tight text-fg">{project.title}</span>
          <span className="mt-0.5 block text-xs text-dim">{project.subtitle}</span>
          <span className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{project.description}</span>
          <span className="mt-auto flex items-center gap-1.5 pt-4 text-[13px] font-medium text-fg/80 transition-colors group-hover:text-accent">
            View project
            <ArrowUpRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </span>
      </button>
      {project.bug && (
        <span className="absolute top-3 right-3">
          <HiddenBug id={project.bug} />
        </span>
      )}
    </div>
  )
}

/**
 * The projects that aren't on the main stage, kept short and scannable.
 * Phones: a sideways row where the next card peeks in. Larger screens: two columns.
 */
export default function MoreWork({ items, onOpen, isPhone }) {
  if (!items.length) return null
  return (
    <div>
      <h3 className="label-caps mb-6 flex items-center gap-4 text-fg/70">
        More projects
        <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
        <span className="font-mono tracking-[0.12em] text-dim">{String(items.length).padStart(2, '0')}</span>
      </h3>
      {isPhone ? (
        <ul className="peek-row -mx-5 flex gap-4 overflow-x-auto px-5 pb-2" aria-label="More projects">
          {items.map((project) => (
            <li key={project.id} className="w-[84%] shrink-0">
              <MoreCard project={project} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {items.map((project, i) => (
            <li key={project.id}>
              <Reveal className="h-full" delay={(i % 2) * 0.08}>
                <MoreCard project={project} onOpen={onOpen} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
