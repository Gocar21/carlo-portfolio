import { motion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]
const wordVariants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 0.95, ease: EASE } },
}

/**
 * Reveals text word by word, each word sliding up out of a mask.
 * By default it follows its parent's "hidden"/"show" variants; pass
 * `standalone` to trigger on scroll by itself. With `letters`, each letter
 * gets its own [data-prox] span (used by the hero's cursor-proximity effect).
 * Screen readers get the plain text.
 */
export default function SplitText({
  text,
  className = '',
  wordClassName = '',
  stagger = 0.06,
  delay = 0,
  standalone = false,
  letters = false,
}) {
  const words = text.split(' ')
  const container = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }
  const trigger = standalone
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
    : {}

  return (
    <>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden="true" className={className} variants={container} {...trigger}>
        {words.map((word, i) => (
          <span key={i}>
            <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top">
              <motion.span className={`inline-block ${wordClassName}`} variants={wordVariants}>
                {letters
                  ? word.split('').map((ch, j) => (
                      <span key={j} data-prox="">
                        {ch}
                      </span>
                    ))
                  : word}
              </motion.span>
            </span>
            {i < words.length - 1 && ' '}
          </span>
        ))}
      </motion.span>
    </>
  )
}
