import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, ArrowUpRight, Search } from 'lucide-react'
import { EVENTS, emit } from '../lib/events'
import { isMac } from './CommandPalette'
import Container from './ui/Container'
import Button from './ui/Button'
import Magnetic from './ui/Magnetic'
import { navItems } from '../data/navigation'
import { profile } from '../data/profile'
import { useActiveSection } from '../hooks/useActiveSection'
import { useScramble } from '../hooks/useScramble'

const sectionIds = navItems.map((item) => item.id)

/** Desktop nav link whose label decodes like a terminal on hover. */
function NavLink({ item, isActive }) {
  const [output, scramble] = useScramble(item.label, { duration: 420 })
  return (
    <li className={item.wideOnly ? 'hidden xl:block' : undefined}>
      <a
        href={`#${item.id}`}
        onMouseEnter={scramble}
        aria-current={isActive ? 'true' : undefined}
        className={`relative block rounded-full px-3.5 py-1.5 text-sm transition-colors ${
          isActive ? 'text-fg' : 'text-muted hover:text-fg'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="nav-indicator"
            className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.07]"
            transition={{ type: 'spring', bounce: 0.18, duration: 0.5 }}
          />
        )}
        <span className="relative inline-block whitespace-nowrap">
          <span className="invisible">{item.label}</span>
          <span aria-hidden="true" className="absolute inset-0">
            {output}
          </span>
          <span className="sr-only">{item.label}</span>
        </span>
      </a>
    </li>
  )
}

export default function Navbar() {
  const active = useActiveSection(sectionIds)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)

  // Solid background once scrolled; tuck the header away while scrolling down, bring it back on scroll up.
  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY
      setScrolled(y > 12)
      if (y < 320 || delta < -6) setHidden(false)
      else if (delta > 6) setHidden(true)
      lastY = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile menu: lock page scroll, close on Escape or when resizing to desktop.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const desktop = window.matchMedia('(min-width: 768px)')
    const onResize = () => desktop.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onResize)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onResize)
      document.body.style.overflow = ''
    }
  }, [open])

  const solid = scrolled || open

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          solid ? 'border-line bg-ink/75 backdrop-blur-xl' : 'border-transparent bg-transparent'
        } ${hidden && !open ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <Container className="flex h-16 items-center justify-between gap-6">
          <a
            href="#home"
            onClick={() => setOpen(false)}
            className="group flex items-center gap-3 rounded-md"
            aria-label={`${profile.name}, back to top`}
          >
            <span className="grid size-9 place-items-center rounded-lg border border-line bg-white/[0.03] font-display text-sm font-bold tracking-tight text-fg transition-colors group-hover:border-accent/60">
              {profile.initials}
            </span>
            <span className="hidden font-mono text-xs text-dim lg:inline">carlo.dev</span>
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1 rounded-full border border-line bg-white/[0.02] p-1">
              {navItems.map((item) => (
                <NavLink key={item.id} item={item} isActive={active === item.id} />
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => emit(EVENTS.openPalette)}
              aria-label="Open command palette"
              className="grid size-10 place-items-center rounded-lg border border-line bg-white/[0.03] text-muted transition-colors hover:bg-white/[0.07] hover:text-fg md:hidden lg:flex lg:h-9 lg:w-auto lg:gap-2 lg:px-3"
            >
              <Search className="size-4" aria-hidden="true" />
              <kbd className="hidden font-mono text-[11px] text-dim lg:inline">{isMac ? '⌘' : 'Ctrl'} K</kbd>
            </button>
            <div className="hidden md:block">
              <Magnetic>
                <Button href="#contact" size="sm">
                  Let's Talk
                  <ArrowUpRight
                    className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Button>
              </Magnetic>
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="grid size-10 place-items-center rounded-lg border border-line bg-white/[0.03] text-fg transition-colors hover:bg-white/[0.07] md:hidden"
            >
              {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </Container>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            data-lenis-prevent
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-ink/95 backdrop-blur-xl md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Container as="nav" aria-label="Mobile" className="flex min-h-full flex-col py-8">
              <motion.ul
                className="flex flex-col"
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } } }}
              >
                {navItems.map((item, i) => (
                  <motion.li
                    key={item.id}
                    variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                    className="border-b border-line"
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={() => setOpen(false)}
                      aria-current={active === item.id ? 'true' : undefined}
                      className={`flex items-center justify-between py-4 font-display text-2xl font-medium ${
                        active === item.id ? 'text-fg' : 'text-muted'
                      }`}
                    >
                      {item.label}
                      <span className="font-mono text-xs text-dim">0{i + 1}</span>
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
              <div className="mt-auto pt-10">
                <Button href="#contact" size="lg" className="w-full" onClick={() => setOpen(false)}>
                  Let's Talk
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Button>
                <p className="mt-4 text-center font-mono text-xs text-dim">{profile.location}</p>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
