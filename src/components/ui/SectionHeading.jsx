import { motion } from 'framer-motion'
import SplitText from './SplitText'
import ScrambleText from './ScrambleText'

const EASE = [0.22, 1, 0.36, 1]
const fade = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

/**
 * Consistent section header: a "// 01 — label" eyebrow that decodes in,
 * a word-by-word revealed title, and an optional intro.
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
      className={`max-w-3xl ${spacing} ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
    >
      <motion.p variants={fade} className="mb-5 flex items-center gap-3 font-mono text-xs tracking-wide text-accent">
        <span className="text-dim">{`// ${index}`}</span>
        <span aria-hidden="true" className="h-px w-8 bg-accent/50" />
        <ScrambleText text={label} duration={700} />
      </motion.p>
      <h2
        id={id}
        className="font-display text-4xl leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-fg sm:text-5xl md:text-6xl"
      >
        {typeof title === 'string' ? <SplitText text={title} /> : title}
      </h2>
      {description && (
        <motion.p variants={fade} className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted sm:text-lg">
          {description}
        </motion.p>
      )}
    </motion.div>
  )
}
