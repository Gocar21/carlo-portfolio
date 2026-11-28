import { motion, useScroll, useSpring } from 'framer-motion'

/** Thin accent bar at the very top showing how far down the page you are. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-accent/60 via-accent to-accent-hover"
      style={{ scaleX }}
    />
  )
}
