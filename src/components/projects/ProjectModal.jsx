import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { X, Check, ExternalLink, Info } from 'lucide-react'
import { buttonClasses } from '../ui/Button'
import ProjectCover from './ProjectCover'
import { StatusTag, TechList, CodeButton } from './ProjectCard'

/** Accessible project details dialog. Rendered inside <AnimatePresence>. */
export default function ProjectModal({ project, onClose }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'

    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      // Keep keyboard focus inside the dialog
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll('a[href], button:not([disabled])')
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  const titleId = `project-${project.id}-title`

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="relative max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-white/10 bg-surface shadow-2xl sm:rounded-2xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-4 right-4 z-10 grid size-9 place-items-center rounded-lg border border-white/10 bg-ink/70 text-fg backdrop-blur transition-colors hover:bg-ink"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <div className="border-b border-line">
          <ProjectCover project={project} />
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <StatusTag project={project} />
            <span className="text-xs text-dim">{project.subtitle}</span>
          </div>
          <h3 id={titleId} className="font-display text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
            {project.fullTitle ?? project.title}
          </h3>
          <p className="mt-4 leading-relaxed text-muted">{project.description}</p>

          {project.isProposal && (
            <p className="mt-5 flex gap-2.5 rounded-lg border border-amber-300/20 bg-amber-300/[0.05] p-3.5 text-sm text-amber-100/80">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              This is a project proposal / concept. The features below are planned, not a finished application.
            </p>
          )}

          <h4 className="mt-8 mb-4 font-mono text-xs tracking-wide text-dim uppercase">
            {project.featuresLabel ?? 'Features'}
          </h4>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {project.features.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-[15px] text-fg/90">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>

          <h4 className="mt-8 mb-3 font-mono text-xs tracking-wide text-dim uppercase">Technologies</h4>
          <TechList tech={project.tech} />

          <div className="mt-9 flex flex-wrap items-center gap-2 border-t border-line pt-6">
            {project.links.live ? (
              <a
                href={project.links.live}
                target="_blank"
                rel="noreferrer"
                className={buttonClasses({ size: 'sm' })}
              >
                Open Live Project
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="font-mono text-xs text-dim">
                {project.isProposal ? 'Not yet built: proposal stage' : 'Live demo link coming soon'}
              </span>
            )}
            <span className="ml-auto">
              <CodeButton project={project} />
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
