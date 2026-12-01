import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

function Word({ children, progress, range, accent, reduce }) {
  // Unlit words stay readable: at least 3:1 contrast for large text
  const opacity = useTransform(progress, range, [accent ? 0.5 : 0.4, 1])
  return (
    <>
      <motion.span className={accent ? 'text-accent' : undefined} style={{ opacity: reduce ? 1 : opacity }}>
        {children}
      </motion.span>{' '}
    </>
  )
}

/**
 * A statement that lights up word by word as it scrolls through the viewport.
 * Wrap words in *asterisks* to highlight them in the accent color.
 */
export default function ScrollText({ text, className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] })
  const words = text.split(' ')

  return (
    <p ref={ref} className={className}>
      {words.map((raw, i) => {
        const match = raw.match(/^\*(.+)\*([.,!?:;]*)$/)
        const start = i / words.length
        return (
          <Word
            key={i}
            progress={scrollYProgress}
            range={[start, start + 1 / words.length]}
            accent={Boolean(match)}
            reduce={reduce}
          >
            {match ? (
              <>
                {match[1]}
                <span className="text-fg">{match[2]}</span>
              </>
            ) : (
              raw
            )}
          </Word>
        )
      })}
    </p>
  )
}
