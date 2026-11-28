import { Asterisk } from 'lucide-react'

const ITEMS = ['Software Development', 'Quality Assurance', 'Game Testing', 'Automation', 'Debugging', 'UI/UX Evaluation']

/** Infinite ticker of focus areas. Hover to pause. */
export default function Marquee() {
  return (
    <div aria-hidden="true" className="group relative overflow-hidden border-y border-line bg-surface/30 py-7 select-none md:py-9">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {ITEMS.map((item, i) => (
              <span key={item} className="flex items-center">
                <span
                  className={`px-6 font-display text-4xl font-semibold tracking-[-0.03em] whitespace-nowrap md:px-10 md:text-6xl lg:text-7xl ${
                    i % 2 ? 'text-stroke text-transparent' : 'text-fg'
                  }`}
                >
                  {item}
                </span>
                <Asterisk className="size-7 shrink-0 text-accent md:size-10" strokeWidth={2.5} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent md:w-40" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink to-transparent md:w-40" />
    </div>
  )
}
