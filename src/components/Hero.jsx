import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, MapPin } from 'lucide-react'
import Container from './ui/Container'
import Button from './ui/Button'
import Magnetic from './ui/Magnetic'
import SplitText from './ui/SplitText'
import IdBadge from './IdBadge'
import HeroField from './HeroField'
import HiddenBug from './bughunt/HiddenBug'
import { profile } from '../data/profile'
import { useTypewriter } from '../hooks/useTypewriter'
import { useClock } from '../hooks/useClock'
import { useIntro } from '../context/IntroContext'
import { useProximityWeight } from '../hooks/useProximityWeight'

const SUBTITLE = 'Building, Testing, and Exploring Digital Experiences.'
const EASE = [0.22, 1, 0.36, 1]

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

const FOCUS = ['Development', 'Quality Assurance', 'Game Testing']

export default function Hero() {
  const { done: introDone } = useIntro()
  const time = useClock(profile.timeZone)
  const { output, done } = useTypewriter(SUBTITLE, { delay: 1100, enabled: introDone })
  const state = introDone ? 'show' : 'hidden'
  const sectionRef = useRef(null)
  const titleRef = useRef(null)
  const reduce = useReducedMotion()

  // Letters thin out as the cursor gets close (variable font weight)
  useProximityWeight(titleRef)

  // Scroll parallax: text drifts up and fades faster than the badge
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -160])
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0])
  const badgeY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 70])

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col overflow-hidden pt-24 pb-8 md:pt-28"
    >
      {/* Background: interactive dot field + soft light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <HeroField />
        <div className="absolute -top-56 left-1/2 h-[560px] w-[960px] max-w-[170vw] -translate-x-1/2 rounded-full bg-accent/[0.14] blur-[140px]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-ink" />
      </div>

      <Container className="relative flex flex-1 flex-col">
        {/* Meta row */}
        <motion.div
          initial="hidden"
          animate={state}
          variants={item}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 font-mono text-[11px] tracking-wide text-dim uppercase"
        >
          <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {profile.status && (
              <span className="inline-flex items-center gap-2.5 normal-case">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-ok" />
                </span>
                <span className="text-muted">{profile.status}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-3.5" aria-hidden="true" />
              Based in {profile.location}
            </span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="tabular-nums">{time} GMT+8</span>
            <HiddenBug id="hero" className="-my-1" />
          </span>
        </motion.div>

        <div className="grid flex-1 grid-cols-1 items-center gap-14 py-12 md:py-16 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10">
          <motion.div
            className="min-w-0"
            style={{ y: textY, opacity: textOpacity }}
            initial="hidden"
            animate={state}
            variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } }}
          >
            <h1
              ref={titleRef}
              id="hero-title"
              className="font-display text-[3.75rem] leading-[0.9] font-semibold tracking-[-0.05em] text-fg sm:text-8xl lg:text-[7rem] xl:text-[8rem]"
            >
              <SplitText text="Hi, I'm" className="block" letters />{' '}
              <SplitText
                text="Carlo."
                letters
                className="block"
                wordClassName="bg-gradient-to-r from-white via-white to-accent bg-clip-text pr-[0.06em] text-transparent"
              />
            </h1>

            <motion.p
              variants={item}
              className="relative mt-7 max-w-xl font-display text-xl leading-snug font-medium text-fg/85 sm:text-2xl"
            >
              <span className="sr-only">{SUBTITLE}</span>
              {/* Invisible copy reserves space so typing never shifts the layout */}
              <span aria-hidden="true" className="invisible">
                {SUBTITLE}
              </span>
              <span aria-hidden="true" className="absolute inset-0">
                {output}
                <span className={`caret ${done ? 'opacity-0 transition-opacity delay-[1500ms] duration-500' : ''}`} />
              </span>
            </motion.p>

            <motion.p variants={item} className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-muted sm:text-lg">
              I'm an IT student passionate about software development, quality assurance, and technology. I enjoy
              turning ideas into functional applications and finding ways to make software better.
            </motion.p>

            <motion.div variants={item} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Magnetic className="w-full sm:w-auto">
                <Button href="#projects" size="lg" className="w-full">
                  Explore My Projects
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Button>
              </Magnetic>
              <Magnetic className="w-full sm:w-auto">
                <Button href="#contact" size="lg" variant="secondary" className="w-full">
                  Contact Me
                </Button>
              </Magnetic>
            </motion.div>
          </motion.div>

          <motion.div className="relative min-w-0 lg:self-stretch" style={{ y: badgeY }}>
            <IdBadge ready={introDone} />
          </motion.div>
        </div>

        {/* Bottom row */}
        <motion.div
          initial="hidden"
          animate={state}
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 1.1, duration: 0.8 } } }}
          className="hidden items-center justify-between border-t border-line pt-5 font-mono text-[11px] tracking-wide text-dim uppercase md:flex"
        >
          <ul className="flex gap-8">
            {FOCUS.map((f, i) => (
              <li key={f}>
                <span className="text-white/25">({String(i + 1).padStart(2, '0')})</span> {f}
              </li>
            ))}
          </ul>
          <a href="#about" className="group inline-flex items-center gap-2 transition-colors hover:text-fg">
            Scroll to explore
            <ArrowDown className="size-3.5 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
          </a>
        </motion.div>
      </Container>
    </section>
  )
}
