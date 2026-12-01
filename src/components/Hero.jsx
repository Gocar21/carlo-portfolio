import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, Download, GraduationCap, MapPin } from 'lucide-react'
import Container from './ui/Container'
import Magnetic from './ui/Magnetic'
import ScrambleText from './ui/ScrambleText'
import HeroOrbit from './HeroOrbit'
import HiddenBug from './bughunt/HiddenBug'
import { profile } from '../data/profile'
import { useIntro } from '../context/IntroContext'
import { useMediaQuery } from '../hooks/useMediaQuery'

const EASE = [0.22, 1, 0.36, 1]
const TAGS = ['Code', 'Test', 'Debug']

const fade = {
  hidden: { opacity: 0, y: 16, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' }, transition: { duration: 0.9, ease: EASE } },
}
// Headline lines slide up out of a mask
const rise = {
  hidden: { y: '108%' },
  show: { y: '0%', transition: { duration: 1.1, ease: EASE } },
}

/** "——— CODE / TEST / DEBUG" (each word decodes on hover), with a bug hiding after "Debug". */
function Tagline({ ready }) {
  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 1, delay: 1 }}
      className="flex items-center gap-3.5 font-mono text-[10px] tracking-[0.28em] text-fg/70 uppercase sm:text-[11px]"
    >
      <span aria-hidden="true" className="h-px w-10 bg-white/25 sm:w-20" />
      {TAGS.map((tag, i) => (
        <span key={tag} className="flex items-center gap-3.5">
          {i > 0 && (
            <span aria-hidden="true" className="text-dim">
              /
            </span>
          )}
          <ScrambleText text={tag} trigger="hover" />
        </span>
      ))}
      <HiddenBug id="hero" className="-my-1 -ml-1.5" />
    </motion.p>
  )
}

/** Long thin arrow used next to the main call to action. */
function LongArrow({ className = '' }) {
  return (
    <svg viewBox="0 0 48 12" fill="none" className={`h-3 w-12 ${className}`} aria-hidden="true">
      <path d="M0 6h46M41 1l5 5-5 5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Hero() {
  const { done: ready } = useIntro()
  const state = ready ? 'show' : 'hidden'
  const sectionRef = useRef(null)
  const reduce = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  // Scroll: the text lifts away faster than the orbit, which sinks and fades
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -140])
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0])
  const visualY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140])
  const visualOpacity = useTransform(scrollYProgress, [0.25, 0.95], [1, reduce ? 1 : 0.1])

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden lg:min-h-[100svh]"
    >
      {/* Soft light behind the orbit + fade into the next section */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[45%] right-[-12%] h-[75vh] w-[65vw] -translate-y-1/2 rounded-full bg-accent/[0.06] blur-[150px]" />
        <div className="absolute right-[8%] bottom-[8%] h-[40vh] w-[30vw] rounded-full bg-warm/[0.045] blur-[130px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
      </div>

      {/* Desktop: the orbit fills the right side of the screen */}
      {isDesktop && (
        <motion.div
          className="absolute inset-y-0 right-0 left-[44%] xl:left-[38%]"
          style={{ y: visualY, opacity: visualOpacity }}
        >
          <HeroOrbit ready={ready} scrollProgress={scrollYProgress} className="absolute inset-0" />
        </motion.div>
      )}

      <Container
        size="wide"
        className="pointer-events-none relative flex flex-col pt-28 pb-12 sm:pt-32 lg:min-h-[100svh] lg:justify-center lg:pt-24 lg:pb-28"
      >
        {isDesktop && (
          <div className="pointer-events-auto absolute top-24 right-5 sm:right-8 lg:right-12">
            <Tagline ready={ready} />
          </div>
        )}

        <motion.div
          className="pointer-events-auto relative z-10 max-w-[42rem] min-w-0 self-start"
          style={{ y: textY, opacity: textOpacity }}
          initial="hidden"
          animate={state}
          variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
        >
          {profile.status && (
            <motion.p variants={fade} className="mb-8 inline-flex items-center gap-2.5 text-[13px] text-fg/80 lg:hidden">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              {profile.status}
            </motion.p>
          )}

          <h1 id="hero-title" className="font-display font-bold text-fg">
            <motion.span
              variants={fade}
              className="label-caps mb-6 flex items-center gap-5 text-[11px] tracking-[0.2em] text-fg/90 sm:mb-7 sm:text-xs sm:tracking-[0.32em]"
            >
              Hello, I'm {profile.name}
              <motion.span
                aria-hidden="true"
                className="hidden h-px w-14 origin-left bg-white/30 sm:block sm:w-20"
                variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.2, ease: EASE, delay: 0.35 } } }}
              />
            </motion.span>
            <span className="sr-only">: </span>
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <motion.span
                variants={rise}
                className="block text-[2.3rem] leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-[2.85rem] xl:text-[3.75rem] 2xl:text-[4.25rem]"
              >
                Aspiring Developer
              </motion.span>
            </span>
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <motion.span
                variants={rise}
                className="text-sheen inline-block pr-[0.05em] text-[2.3rem] leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-[2.85rem] xl:text-[3.75rem] 2xl:text-[4.25rem]"
              >
                &amp; QA Enthusiast
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={fade}
            className="mt-7 max-w-[30rem] text-[17px] leading-[1.7] font-light text-pretty text-muted sm:text-lg lg:max-w-[26rem] xl:max-w-[30rem]"
          >
            <span className="text-fg/90">Building, testing, and exploring digital experiences.</span> I'm an IT student
            passionate about software development and quality assurance, turning ideas into working applications and
            finding ways to make software better.
          </motion.p>

          {/* The essentials, for anyone skimming */}
          <motion.ul variants={fade} aria-label="Quick facts" className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] text-fg/75">
            <li className="inline-flex items-center gap-2">
              <GraduationCap className="size-4 shrink-0 text-accent" aria-hidden="true" />
              BSIT student · {profile.school}
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
              {profile.location}
            </li>
          </motion.ul>

          <motion.div variants={fade} className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6">
            <a href="#projects" className="group inline-flex items-center gap-5">
              <Magnetic strength={0.4}>
                <span className="relative grid size-14 place-items-center rounded-full border border-accent/80 text-accent transition-[background-color,color,box-shadow] duration-300 group-hover:bg-accent group-hover:text-ink group-hover:shadow-[0_0_40px_-6px_rgb(45_212_191/0.75)]">
                  <ArrowDown className="size-5 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
                </span>
              </Magnetic>
              <span className="label-caps font-semibold text-fg">Explore my projects</span>
              <LongArrow className="hidden text-accent transition-transform duration-500 group-hover:translate-x-2 sm:block" />
            </a>
            <a
              href="#contact"
              className="label-caps bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 text-muted transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] hover:text-fg"
            >
              Contact me
            </a>
            {profile.resume && (
              <a
                href={profile.resume}
                download
                className="label-caps inline-flex items-center gap-2 bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 text-muted transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] hover:text-fg"
              >
                <Download className="size-3.5" aria-hidden="true" />
                Download CV
              </a>
            )}
          </motion.div>
        </motion.div>

        {/* Phones and tablets: the orbit sits below the text */}
        {!isDesktop && (
          <div className="pointer-events-auto relative -mx-5 mt-12 sm:-mx-8">
            <div className="absolute top-0 left-5 z-10 sm:left-8">
              <Tagline ready={ready} />
            </div>
            <HeroOrbit ready={ready} layout="stacked" className="relative h-[24rem] sm:h-[30rem]" />
          </div>
        )}
      </Container>

      {/* Scroll cue */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1, delay: 1.6 }}
        className="group absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 text-dim transition-colors hover:text-fg lg:flex"
      >
        <span aria-hidden="true" className="scroll-cue h-12 w-px bg-white/15" />
        <span aria-hidden="true" className="size-1 rounded-full bg-fg/80" />
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        <ArrowDown className="size-3.5 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
      </motion.a>
    </section>
  )
}
