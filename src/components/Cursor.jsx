import { useEffect, useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionValue, useSpring } from 'framer-motion'
import { useFancyPointer } from '../hooks/useMediaQuery'

// How fast the little satellite circles the ring (degrees per second)
const ORBIT_SPEED = { default: 150, link: 420, pressed: 760 }

const SIZES = { default: 34, link: 60, view: 92, drag: 84, bug: 46, text: 0, lens: 0 }
const BUBBLES = new Set(['view', 'drag'])
const NO_DOT = new Set(['view', 'drag', 'text', 'lens'])

/**
 * Custom cursor: a precise dot plus a trailing ring that reacts to what's underneath.
 * Elements can opt in with data-cursor="view|bug" and data-cursor-label="Open".
 * Mouse/trackpad only; disabled for reduced motion.
 */
export default function Cursor() {
  const enabled = useFancyPointer()
  const [variant, setVariant] = useState('default')
  const [label, setLabel] = useState('')
  const [visible, setVisible] = useState(false)
  const [pressed, setPressed] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 380, damping: 32, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 380, damping: 32, mass: 0.6 })

  // A small teal satellite orbits the ring: faster over links, fastest while pressing
  const orbit = useMotionValue(0)
  const orbitSpeed = useRef(ORBIT_SPEED.default)
  const orbitTarget = pressed ? ORBIT_SPEED.pressed : variant === 'link' ? ORBIT_SPEED.link : ORBIT_SPEED.default
  useAnimationFrame((_, delta) => {
    if (!enabled) return
    orbitSpeed.current += (orbitTarget - orbitSpeed.current) * 0.08
    orbit.set((orbit.get() + (orbitSpeed.current * delta) / 1000) % 360)
  })

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('custom-cursor')

    const last = { x: -1, y: -1 }

    const evaluate = (target) => {
      const el = target instanceof Element ? target : null
      const custom = el?.closest('[data-cursor]')
      if (custom) {
        setVariant(custom.getAttribute('data-cursor'))
        setLabel(custom.getAttribute('data-cursor-label') || '')
      } else if (el?.closest('input, textarea, [contenteditable="true"]')) {
        setVariant('text')
      } else if (el?.closest('a, button, [role="button"], [role="option"], label, select')) {
        setVariant('link')
      } else {
        setVariant('default')
      }
    }

    const onMove = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      last.x = e.clientX
      last.y = e.clientY
      setVisible(true)
      evaluate(e.target)
    }
    // Content moves under a still pointer while scrolling, so re-check what's beneath it
    const onScroll = () => {
      if (last.x >= 0) evaluate(document.elementFromPoint(last.x, last.y))
    }
    const onLeave = () => setVisible(false)
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    root.addEventListener('mouseleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      root.classList.remove('custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      root.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const size = SIZES[variant] ?? SIZES.default
  const bubble = BUBBLES.has(variant)
  const ringStyle =
    bubble
      ? 'bg-accent text-ink'
      : variant === 'bug'
        ? 'border-2 border-bug bg-bug/10'
        : 'border border-white/70 mix-blend-difference'

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[300]">
      <motion.div className="fixed top-0 left-0" style={{ x: ringX, y: ringY }}>
        <motion.div
          className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${ringStyle}`}
          animate={{ width: size, height: size, opacity: visible && size > 0 ? 1 : 0, scale: pressed ? 0.85 : 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        >
          {bubble && (
            <span className="text-[11px] font-medium tracking-[0.12em] uppercase">
              {label || (variant === 'drag' ? 'Drag' : 'View')}
            </span>
          )}
          {(variant === 'default' || variant === 'link') && (
            <motion.span className="absolute inset-0" style={{ rotate: orbit }}>
              <span className="absolute -top-[3px] left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-accent shadow-[0_0_8px_rgb(45_212_191/0.9)]" />
            </motion.span>
          )}
        </motion.div>
      </motion.div>
      <motion.div className="fixed top-0 left-0" style={{ x, y }}>
        <div
          className={`absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white mix-blend-difference transition-opacity duration-200 ${
            visible && !NO_DOT.has(variant) ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </motion.div>
    </div>
  )
}
