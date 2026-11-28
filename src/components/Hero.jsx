import { useRef } from 'react'
import { motion } from 'framer-motion'
import HiddenBug from './bughunt/HiddenBug'
import { ArrowRight, MapPin } from 'lucide-react'
import Container from './ui/Container'
import Button from './ui/Button'
import HeroVisual from './HeroVisual'
import { profile } from '../data/profile'
import { useTypewriter } from '../hooks/useTypewriter'

const SUBTITLE = 'Building, Testing, and Exploring Digital Experiences.'
const EASE = [0.22, 1, 0.36, 1]

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

export default function Hero() {
  const { output, done } = useTypewriter(SUBTITLE, { delay: 700 })
  const glowRef = useRef(null)

  // Light up the grid around the mouse pointer
  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !glowRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    glowRef.current.style.setProperty('--hx', `${e.clientX - rect.left}px`)
    glowRef.current.style.setProperty('--hy', `${e.clientY - rect.top}px`)
  }

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      onPointerMove={handlePointerMove}
      className="group/hero relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 md:pt-32"
    >
      {/* Background: grid + cursor glow + soft light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black_20%,transparent_75%)]" />
        <div
          ref={glowRef}
          className="bg-grid-accent absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/hero:opacity-100"
        />
        <div className="absolute -top-48 left-1/2 h-[520px] w-[900px] max-w-[160vw] -translate-x-1/2 rounded-full bg-accent/[0.13] blur-[130px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
      </div>

      <Container className="relative grid grid-cols-1 items-center gap-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
        <motion.div
          className="min-w-0"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } } }}
        >
          {profile.status && (
            <motion.p
              variants={item}
              className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.03] py-1.5 pr-3.5 pl-3 text-xs text-muted"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-ok" />
              </span>
              {profile.status}
            </motion.p>
          )}

          <motion.h1
            id="hero-title"
            variants={item}
            className="font-display text-5xl leading-[1.02] font-semibold tracking-tight text-fg sm:text-6xl lg:text-7xl"
          >
            Hi, I'm{' '}
            <span className="bg-gradient-to-r from-white via-white to-accent bg-clip-text text-transparent">
              {profile.firstName}.
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="relative mt-5 max-w-xl font-display text-xl leading-snug font-medium text-fg/85 sm:text-2xl"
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

          <motion.div variants={item} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href="#projects" size="lg">
              Explore My Projects
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Button>
            <Button href="#contact" size="lg" variant="secondary">
              Contact Me
            </Button>
          </motion.div>

          <motion.p variants={item} className="mt-9 flex items-center gap-2 font-mono text-xs text-dim">
            <MapPin className="size-3.5" aria-hidden="true" />
            Based in {profile.location}
            <HiddenBug id="hero" className="ml-1" />
          </motion.p>
        </motion.div>

        <HeroVisual />
      </Container>

      <a
        href="#about"
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] tracking-widest text-dim uppercase transition-colors hover:text-muted md:flex"
      >
        Scroll
        <span className="relative h-9 w-px overflow-hidden bg-line">
          <motion.span
            className="absolute inset-x-0 top-0 h-3 bg-accent"
            animate={{ y: [-12, 36] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </a>
    </section>
  )
}
