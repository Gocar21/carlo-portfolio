import { motion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

/**
 * Fades, lifts and un-blurs its children into view once, on scroll. The filter
 * goes back to 'none' afterwards so it never affects fixed or blurred children.
 */
export default function Reveal({ as = 'div', delay = 0, y = 18, className, children, ...rest }) {
  const Component = motion[as] ?? motion.div
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Component>
  )
}
