import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { navItems } from '../data/navigation'
import { useActiveSection } from '../hooks/useActiveSection'
import { useIntro } from '../context/IntroContext'

const ids = navItems.map((item) => item.id)
const RING = 2 * Math.PI * 16

/** Wide screens: a slim section rail on the right plus a back-to-top button with a progress ring. */
export default function SectionRail() {
  const active = useActiveSection(ids)
  const { done } = useIntro()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 30, restDelta: 0.001 })
  const dashOffset = useTransform(progress, (v) => RING * (1 - v))

  return (
    <nav
      aria-hidden="true"
      className={`fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 transition-opacity duration-700 xl:flex ${
        done && active !== 'home' ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <ul className="flex flex-col items-end gap-1.5">
        {navItems.map((item) => {
          const isActive = active === item.id
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                tabIndex={-1}
                aria-label={item.label}
                aria-current={isActive ? 'true' : undefined}
                className="group flex items-center gap-3 py-1.5"
              >
                <span
                  className={`translate-x-2 font-mono text-[10px] tracking-[0.18em] uppercase opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 ${
                    isActive ? 'text-accent' : 'text-dim'
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`block h-[2px] rounded-full transition-all duration-500 ${
                    isActive ? 'w-8 bg-accent' : 'w-3 bg-white/25 group-hover:w-5 group-hover:bg-white/60'
                  }`}
                />
              </a>
            </li>
          )
        })}
      </ul>

      <a
        href="#home"
        aria-label="Back to top"
        tabIndex={-1}
        className="group relative grid size-11 place-items-center rounded-full text-muted transition-colors hover:text-fg"
      >
        <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
          <circle cx="18" cy="18" r="16" fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="1.5" />
          <motion.circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={RING}
            style={{ strokeDashoffset: dashOffset }}
          />
        </svg>
        <ArrowUp className="size-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
      </a>
    </nav>
  )
}
