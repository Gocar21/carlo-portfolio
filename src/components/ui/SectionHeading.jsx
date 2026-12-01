import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import SplitText from './SplitText'
import ScrambleText from './ScrambleText'

const EASE = [0.22, 1, 0.36, 1]
const SECTION_COUNT = 7
const fade = {
  hidden: { opacity: 0, y: 14, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transitionEnd: { filter: 'none' },
    transition: { duration: 0.8, ease: EASE },
  },
}

/** "ABOUT ME ——— 01 / 07": spaced caps label, a line that draws in, and the section number. */
export function Eyebrow({ label, index, tone = 'text-accent', className = '' }) {
  return (
    <motion.p variants={fade} className={`label-caps flex items-center gap-4 text-fg/80 ${className}`}>
      <ScrambleText text={label} duration={700} />
      <motion.span
        aria-hidden="true"
        className="h-px w-12 origin-left bg-white/20 sm:w-24"
        variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.1, ease: EASE, delay: 0.15 } } }}
      />
      {index && (
        <span className={`font-mono tracking-[0.12em] ${tone}`}>
          {index}
          <span className="text-dim"> / {String(SECTION_COUNT).padStart(2, '0')}</span>
        </span>
      )}
    </motion.p>
  )
}

/** A huge outlined section number that drifts behind the heading as you scroll. */
export function SectionNumber({ index, className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 70, reduce ? 0 : -70])
  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      style={{ y }}
      className={`text-stroke-faint pointer-events-none absolute -z-10 font-display leading-none font-bold tracking-[-0.06em] text-transparent select-none ${className}`}
    >
      {index}
    </motion.span>
  )
}

/**
 * Consistent section header: eyebrow, a word-by-word revealed title
 * (words in *asterisks* get the gradient), an optional intro, and the big
 * outlined section number behind it all.
 */
export default function SectionHeading({
  id,
  index,
  label,
  title,
  description,
  className = '',
  spacing = 'mb-12 md:mb-16',
}) {
  return (
    <motion.div
      className={`relative isolate max-w-3xl ${spacing} ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
    >
      {index && <SectionNumber index={index} className="-top-16 -left-4 text-[9rem] sm:text-[12rem] md:-top-24 md:text-[15rem]" />}
      <Eyebrow label={label} index={index} className="mb-6" />
      <h2
        id={id}
        className="font-display text-[2.4rem] leading-[1.05] font-bold tracking-[-0.035em] text-balance text-fg sm:text-5xl md:text-[3.5rem]"
      >
        {typeof title === 'string' ? <SplitText text={title} /> : title}
      </h2>
      {description && (
        <motion.p
          variants={fade}
          className="mt-6 max-w-2xl text-base leading-relaxed font-light text-pretty text-muted sm:text-lg"
        >
          {description}
        </motion.p>
      )}
    </motion.div>
  )
}
