import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Container from '../ui/Container'
import HiddenBug from '../bughunt/HiddenBug'
import ProjectCover from './ProjectCover'
import { CodeButton, Highlights, StatusTag, TechList } from './ProjectCard'
import { smoothScrollToY } from '../../lib/smoothScroll'
import { previewCaption } from '../../data/projects'

const EASE = [0.22, 1, 0.36, 1]
const pad = (n) => String(n).padStart(2, '0')

const textVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
  exit: { opacity: 0, y: -18, transition: { duration: 0.25, ease: 'easeIn' } },
}
const textItem = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

/** Number that rolls up when it changes. */
function RollingNumber({ value }) {
  return (
    <span className="relative inline-flex overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {pad(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** One segment of the progress bar under the showcase; fills while its project is on stage. */
function Segment({ project, i, count, progress, active, onJump }) {
  const fill = useTransform(progress, [i / count, (i + 1) / count], [0, 1])
  return (
    <li>
      <button
        type="button"
        onClick={() => onJump(i)}
        aria-current={active ? 'true' : undefined}
        className="group flex items-center gap-3 py-2"
      >
        <span className="sr-only">Show project </span>
        <span className={`font-mono text-[11px] transition-colors ${active ? 'text-accent' : 'text-dim group-hover:text-fg'}`}>
          {pad(i + 1)}
        </span>
        <span className="relative h-px w-8 overflow-hidden bg-white/15 xl:w-10">
          <motion.span className="absolute inset-0 origin-left bg-accent" style={{ scaleX: fill }} />
        </span>
        <span className={`text-[12px] whitespace-nowrap transition-colors ${active ? 'text-fg' : 'text-dim group-hover:text-fg'}`}>
          {project.title}
        </span>
      </button>
    </li>
  )
}

/** The framed "browser" card on the right; covers wipe in as projects change. */
function ShowcaseCard({ items, active, onOpen }) {
  const project = items[active]
  const rotateX = useSpring(0, { stiffness: 160, damping: 20 })
  const rotateY = useSpring(0, { stiffness: 160, damping: 20 })

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 7)
    rotateX.set(-((e.clientY - r.top) / r.height - 0.5) * 7)
  }
  const reset = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <div className="relative min-w-0">
      {/* Glow in the project's color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-16 -z-10 transition-[background] duration-700"
        style={{ background: `radial-gradient(closest-side, ${project.accent}26, transparent)` }}
      />

      <motion.button
        type="button"
        onClick={() => onOpen(project)}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        aria-haspopup="dialog"
        aria-label={`Open project details: ${project.fullTitle ?? project.title}`}
        data-cursor="view"
        data-cursor-label="Open"
        style={{ rotateX, rotateY, transformPerspective: 1400, borderColor: `${project.accent}59` }}
        className="group relative block w-full overflow-hidden rounded-2xl border bg-surface text-left shadow-[0_50px_100px_-40px_rgb(0_0_0/0.9)] transition-[border-color] duration-700"
      >
        {/* Browser-style top bar */}
        <span className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
          <span className="flex items-center gap-3">
            <span className="flex gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((d) => (
                <span key={d} className="size-2 rounded-full bg-white/15" />
              ))}
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={project.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="font-display text-[15px] font-semibold tracking-[-0.01em] text-fg"
              >
                {project.title}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="flex items-center gap-6 text-[9px] font-medium tracking-[0.24em] text-fg/55 uppercase" aria-hidden="true">
            <span className="hidden xl:inline">Overview</span>
            <span className="hidden xl:inline">Features</span>
            <span className="hidden xl:inline">Stack</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" style={{ color: project.accent }} />
          </span>
        </span>

        {/* Covers: the active one wipes in, the others wait above/below */}
        <span className="relative block aspect-[16/10] overflow-hidden">
          {items.map((p, i) => (
            <motion.span
              key={p.id}
              className="absolute inset-0 block"
              initial={false}
              animate={
                i === active
                  ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }
                  : { clipPath: i < active ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)', scale: 1.06, opacity: 0.5 }
              }
              transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
            >
              <ProjectCover project={p} className="size-full" />
            </motion.span>
          ))}
        </span>
      </motion.button>

      {project.bug && (
        <span className="absolute right-3 bottom-12 z-10">
          <HiddenBug id={project.bug} />
        </span>
      )}

      <p className="mt-4 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] text-dim uppercase">
        <span>{previewCaption(project)}</span>
        <span className="hidden xl:inline">Click to open</span>
      </p>
    </div>
  )
}

/**
 * Desktop showcase: the section pins while you scroll and each project takes
 * the stage in turn, like a "featured work" slideshow driven by the scrollbar.
 */
export default function FeaturedWork({ items, onOpen, onActiveChange }) {
  const ref = useRef(null)
  const count = items.length
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  const inView = useInView(ref, { amount: 0.3 })

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(count - 1, Math.max(0, Math.floor(v * count)))
    setActive((current) => (current === next ? current : next))
  })

  useEffect(() => {
    onActiveChange?.(inView ? items[active] : null)
  }, [inView, active, items, onActiveChange])

  // On the way in, the stage grows from a rounded card into a full-screen panel
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const insetY = useTransform(enter, [0, 1], [9, 0])
  const insetX = useTransform(enter, [0, 1], [5, 0])
  const radius = useTransform(enter, [0, 1], [40, 0])
  const panelClip = useMotionTemplate`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`
  const contentScale = useTransform(enter, [0, 1], [0.92, 1])
  const contentOpacity = useTransform(enter, [0.15, 0.85], [0, 1])

  const jump = (i) => {
    const el = ref.current
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    smoothScrollToY(top + span * ((i + 0.5) / count))
  }

  const project = items[active]

  return (
    <div ref={ref} className="relative" style={{ height: `${count * 70 + 15}vh` }}>
      <div className="sticky top-0 isolate flex h-[100svh] flex-col justify-center overflow-hidden">
        {/* Stage panel */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 -z-10 border-y border-white/[0.06] bg-[#080d10]"
          style={{ clipPath: panelClip }}
        >
          <div className="bg-dots absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div
            className="absolute inset-0 transition-[background] duration-700"
            style={{ background: `radial-gradient(50% 45% at 72% 52%, ${project.accent}14, transparent 70%)` }}
          />
        </motion.div>

        <motion.div style={{ scale: contentScale, opacity: contentOpacity }}>
        <Container size="wide" className="grid grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] items-center gap-14 pt-10 xl:gap-24">
          <div className="min-w-0">
            <p className="label-caps mb-9 flex items-center gap-4 text-fg/80">
              Featured work
              <span aria-hidden="true" className="h-px w-14 bg-white/20 xl:w-24" />
              <span className="font-mono tracking-[0.12em] text-accent">
                <RollingNumber value={active + 1} />
                <span className="text-dim"> / {pad(count)}</span>
              </span>
            </p>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.id}
                variants={textVariants}
                initial="hidden"
                animate="show"
                exit="exit"
                className="min-h-[26rem]"
              >
                <motion.div variants={textItem} className="mb-5 flex flex-wrap items-center gap-3">
                  <StatusTag project={project} />
                  <span className="text-sm text-dim">{project.subtitle}</span>
                </motion.div>
                <motion.h3
                  variants={textItem}
                  className={`font-display leading-[1.02] font-bold tracking-[-0.04em] text-balance text-fg ${
                    project.title.length > 18 ? 'text-[2.6rem] xl:text-[3.4rem]' : 'text-[3.25rem] xl:text-[4.25rem]'
                  }`}
                >
                  {project.title}
                </motion.h3>
                <motion.p variants={textItem} className="mt-6 max-w-md text-lg leading-relaxed font-light text-pretty text-muted">
                  {project.description}
                </motion.p>
                {project.highlights && (
                  <motion.div variants={textItem} className="mt-6 max-w-md">
                    <Highlights project={project} compact />
                  </motion.div>
                )}
                <motion.div variants={textItem} className="mt-6">
                  <TechList tech={project.tech} />
                </motion.div>
                <motion.div variants={textItem} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <button
                    type="button"
                    onClick={() => onOpen(project)}
                    aria-haspopup="dialog"
                    className="group inline-flex items-center gap-4"
                  >
                    <span className="grid size-12 place-items-center rounded-full border border-accent/70 text-accent transition-[background-color,color,box-shadow] duration-300 group-hover:bg-accent group-hover:text-ink group-hover:shadow-[0_0_34px_-6px_rgb(45_212_191/0.75)]">
                      <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
                    </span>
                    <span className="label-caps font-semibold text-fg">View project</span>
                  </button>
                  <CodeButton project={project} />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          <ShowcaseCard items={items} active={active} onOpen={onOpen} />
        </Container>
        </motion.div>

        <Container size="wide" className="absolute inset-x-0 bottom-8">
          <ol className="flex flex-wrap items-center gap-x-7 gap-y-1" aria-label="Projects">
            {items.map((p, i) => (
              <Segment
                key={p.id}
                project={p}
                i={i}
                count={count}
                progress={progress}
                active={i === active}
                onJump={jump}
              />
            ))}
          </ol>
        </Container>
      </div>
    </div>
  )
}
