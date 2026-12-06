import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Info, X } from 'lucide-react'
import { buttonClasses } from '../ui/Button'
import ProjectCover from './ProjectCover'
import { Highlights, StageSteps, StatusTag, TechList, CodeButton } from './ProjectCard'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { previewCaption } from '../../data/projects'

const pad = (n) => String(n).padStart(2, '0')
const EASE = [0.22, 1, 0.36, 1]

const sections = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
}
const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
}

function SectionTitle({ children }) {
  return (
    <h4 className="label-caps mb-5 flex items-center gap-4 text-fg/70">
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
    </h4>
  )
}

/**
 * Case-study panel: slides in from the right on larger screens (a bottom sheet
 * on phones). Previous/next buttons and the arrow keys move between projects.
 * Accessible dialog: focus is trapped, Esc closes, focus returns afterwards.
 * Rendered inside <AnimatePresence>.
 */
export default function ProjectModal({ project, projects, onNavigate, onClose }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const isSheet = !useMediaQuery('(min-width: 640px)')
  const count = projects.length
  const index = projects.indexOf(project)
  const prev = projects[(index - 1 + count) % count]
  const next = projects[(index + 1) % count]
  const nav = useRef({ prev, next, onNavigate })
  nav.current = { prev, next, onNavigate }

  useEffect(() => {
    const previouslyFocused = document.activeElement
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'

    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && !e.target.closest?.('input, textarea')) nav.current.onNavigate(nav.current.next)
      if (e.key === 'ArrowLeft' && !e.target.closest?.('input, textarea')) nav.current.onNavigate(nav.current.prev)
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

  // Start each project at the top
  useEffect(() => {
    dialogRef.current?.scrollTo({ top: 0 })
  }, [project.id])

  const titleId = 'project-dialog-title'
  const hidden = isSheet ? { y: '100%' } : { x: '100%' }

  return (
    <motion.div
      className="fixed inset-0 z-[60]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.12 } }}
      transition={{ duration: 0.25 }}
    >
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="absolute inset-x-0 bottom-0 max-h-[94svh] overflow-y-auto overscroll-contain rounded-t-3xl border-t border-white/10 bg-surface shadow-[0_-30px_80px_-20px_rgb(0_0_0/0.8)] sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[min(46rem,94vw)] sm:rounded-none sm:rounded-l-3xl sm:border-t-0 sm:border-l"
        initial={hidden}
        animate={{ x: 0, y: 0 }}
        exit={{ ...hidden, transition: { duration: 0.4, ease: [0.55, 0, 0.9, 0.4] } }}
        transition={{ type: 'spring', stiffness: 240, damping: 32 }}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/[0.07] bg-surface/85 px-6 py-4 backdrop-blur-xl sm:px-10">
          <p className="label-caps text-fg/70">
            Project{' '}
            <span className="font-mono tracking-[0.12em] text-accent">{pad(index + 1)}</span>
            <span className="font-mono tracking-[0.12em] text-dim"> / {pad(count)}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate(prev)}
              aria-label={`Previous project: ${prev.title}`}
              className="grid size-9 place-items-center rounded-full border border-white/12 text-muted transition-colors hover:border-white/25 hover:text-fg"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate(next)}
              aria-label={`Next project: ${next.title}`}
              className="grid size-9 place-items-center rounded-full border border-white/12 text-muted transition-colors hover:border-white/25 hover:text-fg"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-white/10" />
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="grid size-9 place-items-center rounded-full border border-white/12 text-fg transition-colors hover:border-white/25 hover:bg-white/[0.05]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.article key={project.id} variants={sections} initial="hidden" animate="show" exit="exit">
            {/* Preview */}
            <motion.div variants={rise} className="px-6 pt-7 sm:px-10 sm:pt-9">
              <div
                className="overflow-hidden rounded-2xl border bg-surface-2 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)]"
                style={{ borderColor: `${project.accent}4d`, boxShadow: `0 0 70px -30px ${project.accent}` }}
              >
                <div className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-3">
                  <span className="flex gap-1.5" aria-hidden="true">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="size-2 rounded-full bg-white/15" />
                    ))}
                  </span>
                  <span className="font-display text-sm font-semibold text-fg">{project.title}</span>
                </div>
                <ProjectCover project={project} />
              </div>
              <p className="mt-3 font-mono text-[10px] tracking-[0.18em] text-dim uppercase">
                {previewCaption(project)}
              </p>
            </motion.div>

            <div className="px-6 pt-8 pb-10 sm:px-10 sm:pb-12">
              <motion.div variants={rise} className="flex flex-wrap items-center gap-3">
                <StatusTag project={project} />
                <span className="text-sm text-dim">{project.subtitle}</span>
              </motion.div>
              <motion.h3
                variants={rise}
                id={titleId}
                className="mt-4 font-display text-[2rem] leading-[1.06] font-bold tracking-[-0.035em] text-balance text-fg sm:text-[2.6rem]"
              >
                {project.fullTitle ?? project.title}
              </motion.h3>
              <motion.p variants={rise} className="mt-5 text-[17px] leading-relaxed font-light text-pretty text-muted">
                {project.description}
              </motion.p>

              <motion.div variants={rise} className="mt-7">
                <StageSteps project={project} />
              </motion.div>

              {project.highlights && (
                <motion.div variants={rise} className="mt-7">
                  <Highlights project={project} />
                </motion.div>
              )}

              {project.isProposal && (
                <motion.p
                  variants={rise}
                  className="mt-6 flex gap-2.5 rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-4 text-sm text-amber-100/80"
                >
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  This is a project proposal / concept. The features below are planned, not a finished application.
                </motion.p>
              )}

              <motion.section variants={rise} className="mt-11">
                <SectionTitle>{project.featuresLabel ?? 'Features'}</SectionTitle>
                <ol className="grid gap-x-8 sm:grid-cols-2">
                  {project.features.map((feature, i) => (
                    <li key={feature} className="flex gap-4 border-b border-white/[0.06] py-3.5">
                      <span className="pt-0.5 font-mono text-[11px] text-accent">{pad(i + 1)}</span>
                      <span className="text-[15px] leading-snug text-fg/90">{feature}</span>
                    </li>
                  ))}
                </ol>
              </motion.section>

              <motion.section variants={rise} className="mt-11">
                <SectionTitle>Technologies</SectionTitle>
                <TechList tech={project.tech} />
              </motion.section>

              <motion.div variants={rise} className="mt-11 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-6">
                {project.links.live ? (
                  <a href={project.links.live} target="_blank" rel="noreferrer" className={buttonClasses({ size: 'sm' })}>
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
              </motion.div>

              {/* Up next */}
              <motion.button
                variants={rise}
                type="button"
                onClick={() => onNavigate(next)}
                className="group mt-10 flex w-full items-center justify-between gap-6 rounded-2xl border border-white/[0.08] p-5 text-left transition-colors hover:border-accent/40 hover:bg-white/[0.02] sm:p-6"
              >
                <span className="min-w-0">
                  <span className="label-caps block text-dim">Next project</span>
                  <span className="mt-2 block truncate font-display text-xl font-semibold tracking-[-0.02em] text-fg sm:text-2xl">
                    {next.title}
                  </span>
                </span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full border border-accent/60 text-accent transition-[background-color,color] duration-300 group-hover:bg-accent group-hover:text-ink">
                  <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
                </span>
              </motion.button>
            </div>
          </motion.article>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
