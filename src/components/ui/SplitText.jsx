import { motion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]
const wordVariants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 0.95, ease: EASE } },
}

/** Splits text into words; words wrapped in *asterisks* are marked for emphasis. */
function parse(text) {
  let on = false
  const words = text.split(' ').map((raw) => {
    let word = raw
    let em = on
    if (word.startsWith('*')) {
      word = word.slice(1)
      em = on = true
    }
    if (word.endsWith('*')) {
      word = word.slice(0, -1)
      em = true
      on = false
    }
    return { word, em }
  })
  // Spread one continuous gradient over each run of emphasized words
  for (let i = 0; i < words.length; ) {
    if (!words[i].em) {
      i++
      continue
    }
    let j = i
    while (j < words.length && words[j].em) j++
    const n = j - i
    for (let k = 0; k < n; k++) {
      words[i + k].emStyle = {
        backgroundSize: `${n * 100}% 100%`,
        backgroundPosition: `${n > 1 ? (k / (n - 1)) * 100 : 0}% 0`,
      }
    }
    i = j
  }
  return words
}

/**
 * Reveals text word by word, each word sliding up out of a mask.
 * By default it follows its parent's "hidden"/"show" variants; pass
 * `standalone` to trigger on scroll by itself. Words in *asterisks* get the
 * teal → amber gradient. With `letters`, each letter gets its own [data-prox]
 * span (for cursor-proximity effects). Screen readers get the plain text.
 */
export default function SplitText({
  text,
  className = '',
  wordClassName = '',
  emphasisClassName = 'text-gradient',
  stagger = 0.06,
  delay = 0,
  standalone = false,
  letters = false,
}) {
  const words = parse(text)
  const plain = words.map((w) => w.word).join(' ')
  const container = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }
  const trigger = standalone
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
    : {}

  return (
    <>
      <span className="sr-only">{plain}</span>
      <motion.span aria-hidden="true" className={className} variants={container} {...trigger}>
        {words.map(({ word, em, emStyle }, i) => (
          <span key={i}>
            <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top">
              <motion.span
                className={`inline-block ${wordClassName} ${em ? `${emphasisClassName} pr-[0.04em]` : ''}`}
                style={emStyle}
                variants={wordVariants}
              >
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
