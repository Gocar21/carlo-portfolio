import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, ArrowUp, ArrowUpRight, Search } from 'lucide-react'
import { EVENTS, emit } from '../lib/events'
import { isMac } from './CommandPalette'
import Container from './ui/Container'
import Button from './ui/Button'
import Magnetic from './ui/Magnetic'
import { navItems } from '../data/navigation'
import { profile } from '../data/profile'
import { useActiveSection } from '../hooks/useActiveSection'
import { useScramble } from '../hooks/useScramble'
import { useSoundOn } from '../hooks/useSound'
import { setSound } from '../lib/sound'

const sectionIds = navItems.map((item) => item.id)

/** Desktop nav link whose label decodes like a terminal on hover; a teal dot marks the current section. */
function NavLink({ item, isActive }) {
  const [output, scramble] = useScramble(item.label, { duration: 420 })
  return (
    <li className={item.wideOnly ? 'hidden xl:block' : undefined}>
      <a
        href={`#${item.id}`}
        onMouseEnter={scramble}
        aria-current={isActive ? 'true' : undefined}
        className={`relative block px-3 py-2 text-[14px] transition-colors ${
          isActive ? 'text-fg' : 'text-muted hover:text-fg'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="nav-indicator"
            className="absolute inset-x-0 -bottom-0.5 mx-auto size-1 rounded-full bg-accent shadow-[0_0_10px_rgb(45_212_191/0.9)]"
            transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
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

/** Speaker toggle: animated equalizer bars while sound is on. */
function SoundToggle() {
  const on = useSoundOn()
  return (
    <button
      type="button"
      onClick={() => setSound(!on)}
      aria-pressed={on}
      aria-label={on ? 'Turn sound effects off' : 'Turn sound effects on'}
      title={on ? 'Sound: on' : 'Sound: off'}
      className="grid size-10 place-items-center rounded-full border border-white/12 text-muted transition-colors hover:border-white/25 hover:text-fg md:hidden lg:grid lg:size-9"
    >
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[2px] rounded-full ${on ? 'eq-bar bg-accent' : 'bg-current'}`}
            style={on ? { height: '100%', animationDelay: `${i * 0.15}s` } : { height: `${[35, 60, 45, 25][i]}%` }}
          />
        ))}
      </span>
    </button>
  )
}

export default function Navbar() {
  const active = useActiveSection(sectionIds)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)

  // Solid background once scrolled; tuck the header away while scrolling down, bring it back on scroll up.
  useEffect(() => {
    // Measure distance travelled since the scroll direction last changed. Smooth scrolling
    // moves only a few pixels per frame, so per-frame deltas alone aren't reliable.
    let lastY = window.scrollY
    let anchorY = lastY
    let direction = 0
    const onScroll = () => {
      const y = window.scrollY
      const step = y - lastY
      if (step !== 0) {
        const next = step > 0 ? 1 : -1
        if (next !== direction) {
          direction = next
          anchorY = lastY
        }
      }
      setScrolled(y > 12)
      if (y < 320) setHidden(false)
      else if (direction === -1 && anchorY - y > 10) setHidden(false)
      else if (direction === 1 && y - anchorY > 10) setHidden(true)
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

  const floating = scrolled && !open

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 px-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-3 ${
          hidden && !open ? '-translate-y-[120%]' : 'translate-y-0'
        }`}
      >
        {/* At the top it's a full-width transparent bar; once you scroll it detaches into a floating glass panel */}
        <div
          className={`mx-auto border transition-[max-width,margin,border-radius,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            floating
              ? 'mt-2 max-w-[86rem] rounded-2xl border-white/10 bg-ink/70 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl sm:mt-3'
              : open
                ? 'mt-0 max-w-full rounded-none border-transparent border-b-line bg-ink/95'
                : 'mt-0 max-w-full rounded-none border-transparent border-b-white/[0.06] bg-transparent'
          }`}
        >
        <Container size="wide" className="flex h-16 items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-6">
            <a
              href="#home"
              onClick={() => setOpen(false)}
              className="group flex min-w-0 items-center gap-3 rounded-md"
            >
              <span aria-hidden="true" className="logo-flip size-8 shrink-0">
                <span className="logo-flip-inner relative grid size-full">
                  <span className="logo-face absolute inset-0 grid place-items-center rounded-full border border-white/15 font-display text-[11px] font-bold tracking-tight text-fg">
                    {profile.initials}
                  </span>
                  <span className="logo-face logo-face-back absolute inset-0 grid place-items-center rounded-full bg-accent text-ink">
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </span>
                </span>
              </span>
              <span className="truncate font-display text-[12px] font-semibold tracking-[0.3em] text-fg uppercase md:hidden xl:inline">
                <span className="sm:hidden">{profile.firstName}</span>
                <span className="hidden sm:inline">Carlo Delos Santos</span>
              </span>
              {/* At tablet widths only the monogram shows, so name the link for screen readers */}
              <span className="sr-only hidden md:inline xl:hidden">{profile.name}</span>
              <span className="sr-only">, back to top</span>
            </a>

            <span aria-hidden="true" className="hidden h-6 w-px bg-white/15 xl:block" />

            <nav aria-label="Primary" className="hidden md:block">
              <ul className="flex items-center">
                {navItems.map((item) => (
                  <NavLink key={item.id} item={item} isActive={active === item.id} />
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {profile.status && (
              <span className="mr-3 hidden items-center gap-2.5 text-[13px] whitespace-nowrap text-fg/80 min-[1360px]:flex">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                {profile.status}
              </span>
            )}
            <SoundToggle />
            <button
              type="button"
              onClick={() => emit(EVENTS.openPalette)}
              className="grid size-10 place-items-center rounded-full border border-white/12 text-muted transition-colors hover:border-white/25 hover:text-fg md:hidden lg:flex lg:h-9 lg:w-auto lg:gap-2 lg:px-3.5"
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="sr-only">Open command palette</span>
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
              className="grid size-10 place-items-center rounded-full border border-white/12 text-fg transition-colors hover:border-white/25 md:hidden"
            >
              {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </Container>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            data-lenis-prevent
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-ink/95 backdrop-blur-xl md:hidden"
            // Opens as a circle growing out of the menu button
            initial={{ clipPath: 'circle(0% at 92% 0%)' }}
            animate={{ clipPath: 'circle(150% at 92% 0%)' }}
            exit={{ clipPath: 'circle(0% at 92% 0%)' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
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
                      className={`flex items-center justify-between py-4 font-display text-[1.7rem] font-semibold tracking-[-0.02em] ${
                        active === item.id ? 'text-fg' : 'text-muted'
                      }`}
                    >
                      {item.label}
                      <span className={`font-mono text-xs ${active === item.id ? "text-accent" : "text-dim"}`}>0{i + 1}</span>
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
              <div className="mt-auto pt-10">
                <Button href="#contact" size="lg" className="w-full" onClick={() => setOpen(false)}>
                  Let's Talk
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Button>
                <p className="mt-5 flex items-center justify-center gap-2.5 text-[13px] text-fg/75">
                  {profile.status && <span className="size-2 rounded-full bg-accent shadow-[0_0_10px_rgb(45_212_191/0.9)]" />}
                  {profile.status ? `${profile.status} · ${profile.location}` : profile.location}
                </p>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
