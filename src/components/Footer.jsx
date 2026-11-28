import { ArrowUp } from 'lucide-react'
import Container from './ui/Container'
import SocialIcon from './ui/SocialIcon'
import HiddenBug from './bughunt/HiddenBug'
import { navItems } from '../data/navigation'
import { profile, socials } from '../data/profile'

export default function Footer() {
  const year = new Date().getFullYear()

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
        </div>

        <nav aria-label="Footer">
          <h2 className="mb-4 font-mono text-xs tracking-wide text-dim uppercase">Navigate</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="text-sm text-muted transition-colors hover:text-fg">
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
        <a
          href="#home"
          className="group inline-flex items-center gap-2 font-mono text-xs text-dim transition-colors hover:text-fg"
        >
          Back to top
          <ArrowUp className="size-3.5 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </Container>
    </footer>
  )
}
