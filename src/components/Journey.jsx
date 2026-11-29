import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import HiddenBug from './bughunt/HiddenBug'
import { journey } from '../data/journey'
import { useMediaQuery } from '../hooks/useMediaQuery'

const HEADING = {
  id: 'journey-title',
  index: '06',
  label: 'Experience',
  title: 'My Learning *Journey*',
  description: "No job titles here yet. Just the path I've taken as an IT student, one technology and one project at a time.",
}

const pad = (n) => String(n).padStart(2, '0')

function StageMeta({ step, i }) {
  return (
    <p className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-wide text-dim uppercase">
      Stage {pad(i + 1)}
      {step.period && <span>· {step.period}</span>}
      {step.current && (
        <span className="rounded border border-accent/30 bg-accent/10 px-1.5 py-0.5 text-accent normal-case">ongoing</span>
      )}
      {step.bug && <HiddenBug id={step.bug} />}
    </p>
  )
}

function Tags({ tags }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Related technologies">
      {tags.map((tag) => (
        <li key={tag} className="rounded bg-white/[0.05] px-2 py-1 font-mono text-[11px] text-muted">
          {tag}
        </li>
      ))}
    </ul>
  )
}

/** A stage marker on the rail; it lights up when the traveling light reaches it. */
function StageNode({ fill, railW, start, current = false, dashed = false }) {
  const lit = useTransform(fill, (v) => (railW > 0 && v * railW >= start - 2 ? 1 : 0))
  const borderColor = useTransform(lit, (on) => (on || current ? '#2dd4bf' : 'rgba(255,255,255,0.3)'))
  const boxShadow = useTransform(lit, (on) => (on ? '0 0 14px 2px rgba(45,212,191,0.55)' : '0 0 0 0 rgba(45,212,191,0)'))
  return (
    <motion.span
      aria-hidden="true"
      className={`absolute -top-[1.85rem] left-0 size-3 rounded-full border-2 bg-ink transition-[border-color,box-shadow] duration-500 ${
        dashed ? 'border-dashed' : ''
      }`}
      style={{ borderColor, boxShadow }}
    />
  )
}

/* ---------- Desktop: pinned, horizontally scrolling track ---------- */

function HorizontalJourney() {
  const sectionRef = useRef(null)
  const containerRef = useRef(null)
  const trackRef = useRef(null)
  const [distance, setDistance] = useState(0)
  const [padLeft, setPadLeft] = useState(32)
  const [rail, setRail] = useState({ width: 0, starts: [] })

  // Measure how far the track must travel, and align it with the page grid
  useEffect(() => {
    const measure = () => {
      const c = containerRef.current
      if (c) setPadLeft(c.getBoundingClientRect().left + parseFloat(getComputedStyle(c).paddingLeft))
      const track = trackRef.current
      if (track) {
        setDistance(Math.max(0, track.offsetWidth - window.innerWidth))
        const items = [...track.children].filter((el) => el.tagName === 'LI')
        const origin = items[0]?.offsetLeft ?? 0
        setRail({ width: track.offsetWidth - origin, starts: items.map((el) => el.offsetLeft - origin) })
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, (v) => -v * distance)
  // Cards lean into the direction of travel while you scroll, then settle
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 40, stiffness: 300 })
  const skewX = useTransform(velocity, [-3000, 0, 3000], [5, 0, -5])
  // Big stage numbers drift a little against the cards for depth
  const numberX = useTransform(scrollYProgress, [0, 1], [24, -24])
  const fill = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 })
  const stage = useTransform(scrollYProgress, (v) => pad(Math.min(journey.length, Math.floor(v * journey.length) + 1)))
  const cometX = useTransform(fill, (v) => v * rail.width)

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-labelledby="journey-title"
      className="relative -scroll-mt-20"
      style={{ height: `calc(100vh + ${distance}px)` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <Container ref={containerRef} className="flex items-end justify-between gap-10">
          <SectionHeading {...HEADING} spacing="mb-10" />
          <p className="mb-12 shrink-0 font-mono text-sm text-dim" aria-hidden="true">
            <motion.span className="text-fg tabular-nums">{stage}</motion.span> / {pad(journey.length)}
          </p>
        </Container>

        <motion.ol
          ref={trackRef}
          style={{ x, skewX, paddingLeft: padLeft }}
          className="relative mt-8 flex w-max gap-6 pr-[24vw]"
        >
          {/* Rail with a fill that tracks progress */}
          <span aria-hidden="true" className="absolute -top-6 right-0 h-px bg-line" style={{ left: padLeft }} />
          <motion.span
            aria-hidden="true"
            className="absolute -top-6 right-0 h-px origin-left bg-gradient-to-r from-accent/40 to-accent"
            style={{ left: padLeft, scaleX: fill }}
          />
          {/* The traveling light */}
          <motion.span
            aria-hidden="true"
            className="absolute -top-6 z-10 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_4px_rgb(45_212_191/0.8)]"
            style={{ left: padLeft, x: cometX }}
          />

          {journey.map((step, i) => (
            <li key={step.title} className="relative w-[24rem] shrink-0 xl:w-[26rem]">
              <StageNode fill={fill} railW={rail.width} start={rail.starts[i] ?? Infinity} current={step.current} />
              <article
                className={`glow-card group flex h-[min(23rem,44vh)] flex-col rounded-2xl border p-8 transition-colors duration-300 ${
                  step.current
                    ? 'border-accent/40 bg-accent/[0.06]'
                    : 'border-line bg-surface/50 hover:border-white/15'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <StageMeta step={step} i={i} />
                  <motion.span
                    aria-hidden="true"
                    style={{ x: numberX }}
                    className="text-stroke-dim font-display text-6xl leading-none font-bold text-transparent transition-colors duration-500 group-hover:text-white/10"
                  >
                    {pad(i + 1)}
                  </motion.span>
                </div>
                <h3 className="mt-auto font-display text-2xl font-semibold tracking-tight text-fg">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{step.description}</p>
                <div className="mt-5">
                  <Tags tags={step.tags} />
                </div>
              </article>
            </li>
          ))}

          <li className="relative w-[24rem] shrink-0">
            <StageNode fill={fill} railW={rail.width} start={rail.starts[journey.length] ?? Infinity} current dashed />
            <a
              href="#contact"
              className="group flex h-[min(23rem,44vh)] flex-col justify-between rounded-2xl border border-dashed border-accent/40 p-8 transition-colors duration-300 hover:bg-accent/[0.06]"
            >
              <p className="font-mono text-[11px] tracking-wide text-accent uppercase">Next stage</p>
              <div>
                <p className="font-display text-4xl leading-tight font-semibold tracking-tight text-fg">
                  Your team,
                  <br />
                  maybe?
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">
                  Open to opportunities to learn, build, and test alongside a real team.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 font-medium text-accent">
                Let's talk
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </a>
          </li>
        </motion.ol>

        <Container className="mt-10">
          <p className="font-mono text-[11px] tracking-wide text-dim uppercase" aria-hidden="true">
            Keep scrolling to travel →
          </p>
        </Container>
      </div>
    </section>
  )
}

/* ---------- Phones, tablets and reduced motion: vertical timeline ---------- */

function VerticalJourney() {
  const listRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })
  const [lineHeight, setLineHeight] = useState(0)
  useEffect(() => {
    const el = listRef.current
    const ro = new ResizeObserver(() => setLineHeight(Math.max(0, el.offsetHeight - 16)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const cometY = useTransform(scrollYProgress, (v) => Math.min(1, Math.max(0, v)) * lineHeight)

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative py-24 md:py-32">
      <Container className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading {...HEADING} />
        </div>

        <ol ref={listRef} className="relative">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[11px] w-px bg-line" />
          <motion.span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-gradient-to-b from-accent to-accent/30"
            style={{ scaleY: reduceMotion ? 1 : scrollYProgress }}
          />
          {!reduceMotion && (
            <motion.span
              aria-hidden="true"
              className="absolute top-2 left-[11px] z-10 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_3px_rgb(45_212_191/0.8)]"
              style={{ y: cometY }}
            />
          )}

          {journey.map((step, i) => (
            <Reveal as="li" key={step.title} delay={0.04} className="relative pb-10 pl-12 last:pb-0 sm:pl-14">
              <span
                aria-hidden="true"
                className={`absolute top-1 left-0 grid size-[23px] place-items-center rounded-full border bg-ink ${
                  step.current ? 'border-accent' : 'border-white/15'
                }`}
              >
                <span className={`size-2 rounded-full ${step.current ? 'animate-pulse bg-accent' : 'bg-white/30'}`} />
              </span>
              <div className="glow-card rounded-xl border border-transparent transition-colors sm:-m-4 sm:p-4 sm:hover:border-line sm:hover:bg-white/[0.02]">
                <div className="mb-2">
                  <StageMeta step={step} i={i} />
                </div>
                <h3 className="font-display text-lg font-medium text-fg sm:text-xl">{step.title}</h3>
                <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-muted">{step.description}</p>
                <div className="mt-4">
                  <Tags tags={step.tags} />
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  )
}

export default function Journey() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const reduceMotion = useReducedMotion()
  return isDesktop && !reduceMotion ? <HorizontalJourney /> : <VerticalJourney />
}
