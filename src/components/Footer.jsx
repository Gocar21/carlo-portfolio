import { useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp, Trophy } from 'lucide-react'
import Container from './ui/Container'
import SocialIcon from './ui/SocialIcon'
import HiddenBug from './bughunt/HiddenBug'
import { navItems } from '../data/navigation'
import { profile, socials } from '../data/profile'
import { useClock } from '../hooks/useClock'
import { useAchievements } from '../context/AchievementsContext'
import { useProximityWeight } from '../hooks/useProximityWeight'

const WORDMARK = 'Carlo.'
const underline =
  'bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size,color] duration-300 hover:bg-[length:100%_1px]'

export default function Footer() {
  const year = new Date().getFullYear()
  const time = useClock(profile.timeZone)
  const { count, total, setCaseOpen } = useAchievements()
  const markRef = useRef(null)
  // The giant letters get thinner as the cursor comes near (variable font weight)
  useProximityWeight(markRef, { base: 700, near: 220, radius: 340 })

  return (
    <footer className="border-t border-line">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_auto] md:gap-12">
        <div>
          <a href="#home" className="inline-flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg border border-line bg-white/[0.03] font-display text-sm font-bold text-fg">
              {profile.initials}
            </span>
            <span className="font-display text-base font-medium text-fg">{profile.name}</span>
          </a>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">Designed and developed with curiosity.</p>
          <button
            type="button"
            onClick={() => setCaseOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 font-mono text-xs text-dim transition-colors hover:border-amber-300/40 hover:text-fg"
          >
            <Trophy className="size-3.5 text-amber-300" aria-hidden="true" />
            Achievements {count}/{total}
          </button>
        </div>

        <nav aria-label="Footer">
          <h2 className="mb-4 font-mono text-xs tracking-wide text-dim uppercase">Navigate</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className={`text-sm text-muted hover:text-fg ${underline}`}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 font-mono text-xs tracking-wide text-dim uppercase">Elsewhere</h2>
          <ul className="flex gap-2">
            {socials.map((s) => (
              <li key={s.id}>
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="grid size-10 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-white/20 hover:text-fg"
                  >
                    <SocialIcon id={s.id} />
                  </a>
                ) : (
                  <span
                    title={`${s.label}: link coming soon`}
                    className="grid size-10 place-items-center rounded-lg border border-dashed border-line text-dim"
                  >
                    <SocialIcon id={s.id} />
                    <span className="sr-only">{s.label} (link coming soon)</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Container className="flex flex-col items-start justify-between gap-4 border-t border-line py-6 sm:flex-row sm:items-center">
        <p className="flex items-center gap-1 font-mono text-xs text-dim">
          © {year} {profile.name}. All rights reserved.
          <HiddenBug id="footer" />
        </p>
        <p className="font-mono text-xs text-dim">
          Local time in Bicol <span className="text-fg tabular-nums">{time}</span>
        </p>
        <a
          href="#home"
          className="group inline-flex items-center gap-2 font-mono text-xs text-dim transition-colors hover:text-fg"
        >
          Back to top
          <ArrowUp className="size-3.5 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </Container>

      {/* Signature wordmark: letters thin out near the cursor, lift and light up on hover */}
      <div aria-hidden="true" className="relative h-[19vw] overflow-hidden select-none">
        <motion.p
          ref={markRef}
          className="absolute inset-x-0 top-0 flex justify-center font-display text-[30vw] leading-[0.8] font-bold tracking-[-0.07em]"
          initial={{ y: '35%' }}
          whileInView={{ y: '0%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {WORDMARK.split('').map((ch, i) => (
            <span
              key={i}
              data-prox=""
              className={`inline-block bg-gradient-to-b bg-clip-text text-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[7%] ${
                ch === '.'
                  ? 'from-warm/80 via-warm/25 to-transparent'
                  : 'from-white/[0.16] via-white/[0.05] to-transparent hover:from-white/45 hover:via-accent/25'
              }`}
            >
              {ch}
            </span>
          ))}
        </motion.p>
      </div>
    </footer>
  )
}
