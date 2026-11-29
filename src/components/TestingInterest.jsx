import { motion } from 'framer-motion'
import { ArrowDown, Bug } from 'lucide-react'
import Container from './ui/Container'
import Reveal from './ui/Reveal'
import SplitText from './ui/SplitText'
import { Eyebrow, SectionNumber } from './ui/SectionHeading'
import TestRunner from './TestRunner'

/** Points testers-at-heart to the Playground section. */
function PlaygroundLink() {
  return (
    <a
      href="#playground"
      className="group mt-10 flex items-center justify-between gap-4 rounded-xl border border-bug/20 bg-bug/[0.04] p-5 transition-colors hover:border-bug/40 hover:bg-bug/[0.07]"
    >
      <span className="flex gap-3">
        <Bug className="mt-0.5 size-5 shrink-0 text-bug" aria-hidden="true" />
        <span>
          <span className="block font-medium text-fg">Think you'd make a good tester?</span>
          <span className="mt-1 block text-sm leading-relaxed text-muted">
            Hunt for hidden bugs and play Bug Smasher in the Playground.
          </span>
        </span>
      </span>
      <ArrowDown className="size-5 shrink-0 text-bug transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
    </a>
  )
}

export default function TestingInterest() {
  return (
    <section
      id="testing"
      aria-labelledby="testing-title"
      className="relative overflow-hidden border-y border-line bg-surface/40 py-24 md:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="bg-dots absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]" />
        <div className="absolute top-1/2 -right-40 size-[480px] -translate-y-1/2 rounded-full bg-bug/[0.06] blur-[120px]" />
      </div>

      <Container className="relative grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <motion.div
            className="relative isolate"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
          >
            <SectionNumber index="04" className="-top-16 -left-4 text-[9rem] sm:text-[12rem] md:-top-24 md:text-[15rem]" />
            <Eyebrow label="Quality assurance" index="04" tone="text-bug" className="mb-6" />
            <h2
              id="testing-title"
              className="font-display text-[2.4rem] leading-[1.05] font-bold tracking-[-0.035em] text-balance text-fg sm:text-5xl md:text-[3.5rem]"
            >
              <SplitText text="Beyond Development: I Love" />{' '}
              <motion.span
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.9, delay: 0.35 } } }}
                className="text-gradient-bug underline decoration-bug/70 decoration-wavy decoration-[1.5px] underline-offset-[8px]"
              >
                Finding Bugs.
              </motion.span>
            </h2>
          </motion.div>

          <Reveal delay={0.08} className="mt-6 space-y-4 text-base leading-relaxed text-pretty text-muted sm:text-lg">
            <p>
              Building something is only half of the work. I'm just as interested in what happens after: checking
              that features behave as expected, catching the edge cases nobody thought of, and noticing the small
              details that make an app frustrating or enjoyable to use.
            </p>
            <p>
              That's what draws me to software quality assurance, and especially to game and beta testing, where
              careful testing and clear bug reports directly shape the final experience.
            </p>
          </Reveal>

          <Reveal delay={0.14}>
            <blockquote className="mt-10 border-l-2 border-accent pl-5">
              <p className="font-display text-xl leading-snug font-medium text-fg sm:text-2xl">
                “Great software isn't just built. It's tested, improved, and refined.”
              </p>
              <svg viewBox="0 0 240 14" className="mt-3 h-3.5 w-56 text-accent" fill="none" aria-hidden="true">
                <motion.path
                  d="M2 9 C 40 3, 80 3, 118 7 S 190 12, 238 4"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </blockquote>
          </Reveal>

          <Reveal delay={0.18}>
            <PlaygroundLink />
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <TestRunner />
        </Reveal>
      </Container>
    </section>
  )
}
