import { useRef } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import HiddenBug from './bughunt/HiddenBug'
import { journey } from '../data/journey'

export default function Journey() {
  const listRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative py-24 md:py-32">
      <Container className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            id="journey-title"
            index="05"
            label="experience"
            title="My Learning Journey"
            description="No job titles here yet. Just the path I've taken as an IT student, one technology and one project at a time."
          />
        </div>

        <ol ref={listRef} className="relative">
          {/* Track + scroll-linked progress line */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[11px] w-px bg-line" />
          <motion.span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-gradient-to-b from-accent to-accent/30"
            style={{ scaleY: reduceMotion ? 1 : scrollYProgress }}
          />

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

              <div className="group rounded-xl border border-transparent p-0 transition-colors sm:-m-4 sm:p-4 sm:hover:border-line sm:hover:bg-white/[0.02]">
                <p className="mb-2 flex items-center gap-3 font-mono text-[11px] tracking-wide text-dim uppercase">
                  Stage {String(i + 1).padStart(2, '0')}
                  {step.period && <span>· {step.period}</span>}
                  {step.current && (
                    <span className="rounded border border-accent/30 bg-accent/10 px-1.5 py-0.5 text-accent normal-case">
                      ongoing
                    </span>
                  )}
                  {step.bug && <HiddenBug id={step.bug} />}
                </p>
                <h3 className="font-display text-lg font-medium text-fg sm:text-xl">{step.title}</h3>
                <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-muted">{step.description}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Related technologies">
                  {step.tags.map((tag) => (
                    <li key={tag} className="rounded bg-white/[0.05] px-2 py-1 font-mono text-[11px] text-muted">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  )
}
