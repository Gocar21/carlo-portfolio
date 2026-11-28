import { motion } from 'framer-motion'
import { profile } from '../data/profile'
import Terminal from './Terminal'

const EASE = [0.22, 1, 0.36, 1]

function ProfileFrame() {
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-surface">
      {profile.photo ? (
        <img
          src={profile.photo}
          alt={`Portrait of ${profile.name}`}
          className="size-full object-cover"
          width="480"
          height="600"
          fetchPriority="high"
        />
      ) : (
        // Placeholder: set `photo` in src/data/profile.js to replace it
        <div className="relative size-full">
          <div className="bg-dots absolute inset-0 opacity-60" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgb(77_141_255/0.18),transparent_60%)]" />
          <div className="absolute inset-0 flex -translate-y-10 flex-col items-center justify-center">
            <span
              className="font-display text-[7rem] leading-none font-bold tracking-tighter text-transparent select-none sm:text-[8.5rem]"
              style={{ WebkitTextStroke: '1.5px rgb(255 255 255 / 0.22)' }}
            >
              {profile.initials}
            </span>
            <span className="mt-3 font-mono text-[10px] tracking-wider text-dim uppercase">photo placeholder</span>
          </div>
        </div>
      )}

      <div className="absolute top-3 right-3 rounded-lg border border-white/10 bg-ink/70 px-3 py-2 text-right backdrop-blur-md">
        <p className="text-xs font-medium text-fg">BS Information Technology</p>
        <p className="mt-0.5 font-mono text-[10px] text-muted">{profile.school}</p>
      </div>
    </div>
  )
}

export default function HeroVisual({ ready = true }) {
  return (
    <motion.div
      className="relative mx-auto w-full min-w-0 max-w-[26rem] sm:max-w-md lg:mr-0 lg:max-w-[29rem]"
      initial={{ opacity: 0, y: 40 }}
      animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 1.1, delay: 0.45, ease: EASE }}
    >
      <div aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[2rem] bg-accent/[0.06] blur-3xl" />
      <motion.div
        className="ml-auto w-[72%] overflow-hidden rounded-2xl"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={ready ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{ duration: 1.2, delay: 0.5, ease: [0.76, 0, 0.24, 1] }}
      >
        <ProfileFrame />
      </motion.div>
      <div className="relative -mt-36 w-[94%] sm:-mt-40">
        <Terminal ready={ready} />
      </div>
    </motion.div>
  )
}
