import { motion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

/** Fades and lifts its children into view once, on scroll. */
export default function Reveal({ as = 'div', delay = 0, y = 18, className, children, ...rest }) {
  const Component = motion[as] ?? motion.div
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Component>
  )
}
