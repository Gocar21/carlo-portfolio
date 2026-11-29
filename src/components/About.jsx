import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import CodeCard from './CodeCard'
import ScrollText from './ui/ScrollText'
import CountUp from './ui/CountUp'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { technologyCount } from '../data/skills'

// Stats are derived from real data or plain facts, so they stay honest. Edit freely.
const stats = [
  { value: 'BSIT', label: 'Information Technology Student' },
  { value: `${technologyCount}`, label: 'Technologies Explored' },
  { value: `${projects.length}`, label: 'Academic & Personal Projects' },
  { value: '∞', label: 'Continuous Learning' },
]

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-24 md:py-32">
      <Container>
        <SectionHeading id="about-title" index="01" label="About me" title="A Little *About Me*" />

        <ScrollText
          text="I enjoy *building* software, and I'm just as curious about *testing* it: finding what breaks, understanding why, and making it *better.*"
          className="mb-16 max-w-5xl font-display text-[1.75rem] leading-[1.18] font-medium tracking-[-0.025em] text-fg sm:text-4xl md:mb-24 md:text-5xl lg:text-[3.5rem]"
        />

        <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <Reveal className="space-y-5 text-base leading-relaxed text-pretty text-muted sm:text-lg">
            <p>
              I'm an <span className="text-fg">Information Technology student at {profile.school}</span> who enjoys
              programming and exploring different technologies, from desktop applications to web development and
              databases.
            </p>
            <p>
              What keeps me curious is how software actually works. I like solving technical problems, tracing bugs
              back to their source, and debugging applications until they behave the way they should.
            </p>
            <p>
              That curiosity led me to software testing, and especially to{' '}
              <span className="text-fg">game beta testing</span>. I believe developing software is not only about
              making it work, but also making sure it works correctly.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="min-w-0">
            <CodeCard />
          </Reveal>
        </div>

        <Reveal delay={0.05} className="mt-16 md:mt-20">
          <ul className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line md:grid-cols-4">
            {stats.map((stat, i) => (
              <li
                key={stat.label}
                className={`group relative bg-surface/40 p-6 transition-colors duration-300 hover:bg-white/[0.04] sm:p-8 ${i % 2 === 0 ? 'border-r border-line' : ''} ${
                  i < 2 ? 'border-b border-line md:border-b-0' : ''
                } ${i === 1 ? 'md:border-r' : ''}`}
              >
                <p className="font-display text-4xl font-semibold tracking-tight text-fg tabular-nums sm:text-5xl">
                  <CountUp value={stat.value} />
                </p>
                <p className="mt-2 text-sm leading-snug text-muted">{stat.label}</p>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-accent to-accent/0 transition-all duration-500 group-hover:w-full"
                />
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  )
}
