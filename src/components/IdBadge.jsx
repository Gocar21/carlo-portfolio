import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Check, RotateCw } from 'lucide-react'
import { profile } from '../data/profile'
import { useFancyPointer } from '../hooks/useMediaQuery'
import { useAchievements } from '../context/AchievementsContext'
import { smoothScrollTo } from '../lib/smoothScroll'
import { sfx } from '../lib/sound'

/*
 * A conference-style ID badge hanging from a lanyard.
 * Mouse users can drag and throw it (it swings back like a pendulum);
 * everyone can click/tap to flip it. A holographic sheen follows the pointer.
 */

const STRAP_TEXT = 'CARLO.DEV ✦ BUILD ✦ TEST ✦ BREAK ✦ FIX ✦ '
const ACCESS = ['Debugging sessions', 'Beta tests', 'Bug bashes', 'Code reviews']

// Decorative barcode, generated from the name so it never changes
const BARS = Array.from('CARLODELOSSANTOS').flatMap((ch) => {
  const c = ch.charCodeAt(0)
  return [1 + (c % 3), 1 + ((c >> 2) % 2)]
})

function Barcode() {
  return (
    <div className="flex h-7 items-stretch gap-[2px]" aria-hidden="true">
      {BARS.map((w, i) => (
        <span key={i} className="bg-fg/80" style={{ width: w }} />
      ))}
    </div>
  )
}

function Stamp() {
  return (
    <svg viewBox="0 0 100 100" className="size-16 shrink-0 -rotate-12 text-bug/75" aria-hidden="true">
      <defs>
        <path id="badge-stamp-ring" d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0" />
      </defs>
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text className="fill-current font-mono text-[9.5px] font-bold tracking-[0.12em]">
        <textPath href="#badge-stamp-ring">BUILD ★ TEST ★ BREAK ★ FIX ★</textPath>
      </text>
      <text x="50" y="57" textAnchor="middle" className="fill-current font-display text-[20px] font-bold">
        QA
      </text>
    </svg>
  )
}

function Sheen() {
  return (
    <>
      <div className="badge-holo pointer-events-none absolute inset-0 rounded-[inherit]" />
      <div className="badge-glare pointer-events-none absolute inset-0 rounded-[inherit]" />
    </>
  )
}

function Front({ hidden }) {
  return (
    <div
      aria-hidden={hidden}
      className="badge-face absolute inset-0 flex flex-col overflow-hidden rounded-[1.4rem] border border-white/12 bg-[#0b1114] p-4 sm:p-5"
    >
      <div className="badge-guilloche absolute inset-0" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-accent/25 to-transparent" />

      <span className="relative mx-auto mb-3 h-2 w-12 rounded-full bg-black/80 ring-1 ring-white/10" />
      <div className="relative flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-dim uppercase">
        <span className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md border border-white/15 font-display text-[10px] font-bold tracking-normal text-fg">
            {profile.initials}
          </span>
          Portfolio pass
        </span>
        <span>№ 001</span>
      </div>

      {/* Photo window with scanner corners */}
      <div className="relative mt-4 min-h-[6.5rem] flex-1 overflow-hidden rounded-xl border border-white/10 bg-black/40">
        {profile.photo ? (
          <img
            src={profile.photo}
            alt={`Photo of ${profile.name}`}
            className="size-full object-cover"
            draggable="false"
          />
        ) : (
          <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgb(45_212_191/0.2),transparent_65%)]">
            <span
              className="font-display text-6xl leading-none font-bold tracking-tighter text-transparent select-none"
              style={{ WebkitTextStroke: '1.2px rgb(255 255 255 / 0.3)' }}
            >
              {profile.initials}
            </span>
          </div>
        )}
        <span className="badge-scan pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-accent/20 to-transparent" />
        {['top-2 left-2 border-t border-l', 'top-2 right-2 border-t border-r', 'bottom-2 left-2 border-b border-l', 'bottom-2 right-2 border-b border-r'].map(
          (pos) => (
            <span key={pos} className={`absolute size-3 border-accent/70 ${pos}`} />
          ),
        )}
      </div>

      <p className="relative mt-4 font-display text-[1.55rem] leading-[0.95] font-bold tracking-[-0.03em] text-fg">
        Carlo V.
        <br />
        Delos Santos
      </p>
      <p className="relative mt-2 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">IT Student · Dev &amp; QA</p>
      <dl className="relative mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-[10px]">
        <dt className="text-dim">SCHOOL</dt>
        <dd className="truncate text-fg/85">{profile.school}</dd>
        <dt className="text-dim">BASED</dt>
        <dd className="truncate text-fg/85">{profile.location}</dd>
      </dl>

      <div className="relative mt-3 flex items-end justify-between">
        <div>
          <Barcode />
          <p className="mt-1 font-mono text-[7.5px] tracking-[0.28em] text-dim">*CARLO-DELOS-SANTOS*</p>
        </div>
        <Stamp />
      </div>
      <Sheen />
    </div>
  )
}

function Back({ hidden }) {
  return (
    <div
      aria-hidden={hidden}
      className="badge-face absolute inset-0 flex flex-col overflow-hidden rounded-[1.4rem] border border-white/12 bg-[#0b1114] p-4 sm:p-5"
      style={{ transform: 'rotateY(180deg)' }}
    >
      <div className="badge-guilloche absolute inset-0" />
      <span className="relative mx-auto mb-4 h-2 w-12 rounded-full bg-black/80 ring-1 ring-white/10" />
      <p className="relative font-mono text-[9px] tracking-[0.2em] text-dim uppercase">If found, please return to</p>
      <p className="relative mt-2 font-display text-[1.45rem] leading-tight font-bold tracking-[-0.02em] text-fg">
        {profile.name}
      </p>
      <p className="relative mt-1 text-xs text-muted">{profile.location}</p>

      <div className="relative mt-5 rounded-xl border border-white/10 bg-black/30 p-4">
        <p className="font-mono text-[9px] tracking-[0.2em] text-dim uppercase">This pass grants access to</p>
        <ul className="mt-2.5 space-y-1.5 text-[13px] text-fg/85">
          {ACCESS.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Check className="size-3.5 shrink-0 text-ok" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        tabIndex={hidden ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation()
          // Bring the contact form into view and put the cursor in the first field
          const form = document.getElementById('contact-form')
          if (!form) return
          if (!smoothScrollTo(form)) form.scrollIntoView({ behavior: 'smooth', block: 'center' })
          setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 750)
        }}
        className="relative mt-auto inline-flex items-center justify-between rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent-hover"
      >
        Say hi
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
      <p className="relative mt-3 flex justify-between font-mono text-[9px] tracking-[0.2em] text-dim uppercase">
        <span>Valid thru: ∞</span>
        <span>Stay curious</span>
      </p>
      <Sheen />
    </div>
  )
}

export default function IdBadge({ ready: readyProp, className = 'h-[34rem] sm:h-[37rem]' }) {
  const boxRef = useRef(null)
  const inView = useInView(boxRef, { once: true, amount: 0.35 })
  const ready = readyProp ?? inView // drops in when scrolled into view, unless told otherwise
  const canDrag = useFancyPointer() // mouse/trackpad users without reduced motion
  const reduce = useReducedMotion()
  const { unlock } = useAchievements()

  // The lanyard hangs from a hook at the top of the box
  const pivotY = 0
  const clipY = 84
  const strapRest = clipY - pivotY

  const restLength = useMotionValue(strapRest)
  useEffect(() => restLength.set(strapRest), [strapRest, restLength])

  // Offset of the clip point from its resting place (driven by drag + springs)
  const x = useMotionValue(reduce ? 0 : 90)
  const y = useMotionValue(reduce ? 0 : -strapRest + 26)
  const angle = useTransform([x, y, restLength], ([a, b, l]) => (-Math.atan2(a, b + l) * 180) / Math.PI)
  const strapLength = useTransform([x, y, restLength], ([a, b, l]) => Math.max(0, Math.hypot(a, b + l)))
  const swing = useSpring(angle, { stiffness: 170, damping: 11, mass: 0.8 })

  // Pointer tilt
  const tiltX = useSpring(0, { stiffness: 200, damping: 20 })
  const tiltY = useSpring(0, { stiffness: 200, damping: 20 })

  const [flipped, setFlipped] = useState(false)
  const [entered, setEntered] = useState(false)
  const [grabbing, setGrabbing] = useState(false)
  const dragged = useRef(false)

  // Entrance: the badge drops in and swings into place once the intro is done
  useEffect(() => {
    if (!ready || entered) return
    setEntered(true)
    if (reduce) return
    animate(x, 0, { type: 'spring', stiffness: 60, damping: 4.5, delay: 0.5 })
    animate(y, 0, { type: 'spring', stiffness: 140, damping: 11, delay: 0.5 })
  }, [ready, entered, reduce, x, y])

  const handleDragEnd = (_, info) => {
    setGrabbing(false)
    if (Math.hypot(info.offset.x, info.offset.y) > 60) unlock('lanyard')
    // Under-damped springs give a natural pendulum swing back to rest
    animate(x, 0, { type: 'spring', stiffness: 110, damping: 5.5, velocity: info.velocity.x })
    animate(y, 0, { type: 'spring', stiffness: 180, damping: 13, velocity: info.velocity.y })
  }

  const handleTilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    const s = e.currentTarget.style
    s.setProperty('--holo-x', `${px * 100}%`)
    s.setProperty('--holo-y', `${py * 100}%`)
    s.setProperty('--glare-x', `${px * 100}%`)
    s.setProperty('--glare-y', `${py * 100}%`)
    s.setProperty('--holo-opacity', '0.75')
    if (!canDrag) return
    tiltY.set((px - 0.5) * 18)
    tiltX.set(-(py - 0.5) * 18)
  }
  const resetTilt = (e) => {
    e.currentTarget.style.setProperty('--holo-opacity', '')
    tiltX.set(0)
    tiltY.set(0)
  }

  const toggleFlip = () => {
    sfx.whoosh()
    setFlipped((f) => !f)
  }

  return (
    <div ref={boxRef} className={`relative mx-auto w-full max-w-md ${className}`}>
      {/* Rail + hook the lanyard hangs from */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-1/2 h-px w-56 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      <span
        aria-hidden="true"
        className={`absolute left-1/2 z-20 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40 bg-ink transition-opacity duration-500 ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ top: pivotY }}
      />

      {/* Lanyard strap */}
      <motion.div
        aria-hidden="true"
        className={`lanyard absolute left-1/2 z-10 w-[22px] overflow-hidden transition-opacity duration-500 ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ top: pivotY, height: strapLength, rotate: angle, x: '-50%', transformOrigin: '50% 0%' }}
      >
        <span className="lanyard-text block pt-2">{STRAP_TEXT.repeat(6)}</span>
      </motion.div>

      {/* The badge */}
      <motion.figure
        aria-label={`${profile.name}'s ID badge`}
        className={`absolute left-1/2 z-10 m-0 transition-opacity duration-500 ${entered ? 'opacity-100' : 'opacity-0'}`}
        style={{ top: clipY, x, y }}
        drag={canDrag}
        dragMomentum={false}
        dragElastic={0.14}
        dragConstraints={{ left: -260, right: 260, top: -Math.max(strapRest - 40, 20), bottom: 170 }}
        onPointerDown={() => (dragged.current = false)}
        onDragStart={() => {
          dragged.current = true
          setGrabbing(true)
        }}
        onDragEnd={handleDragEnd}
        onClick={() => !dragged.current && toggleFlip()}
        data-cursor={canDrag ? 'drag' : undefined}
        data-cursor-label="Drag"
      >
        <motion.div style={{ rotate: swing, x: '-50%', transformOrigin: '50% 0%' }}>
          <div className={`badge-sway ${grabbing ? '[animation-play-state:paused]' : ''}`}>
            {/* Strap end + metal clip */}
            <div aria-hidden="true" className="relative z-10 flex flex-col items-center">
              <span className="lanyard h-3 w-[22px]" />
              <span className="-mt-px h-5 w-10 rounded-md bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-500 shadow-[0_2px_6px_rgb(0_0_0/0.6)] ring-1 ring-black/40" />
              <span className="-mt-0.5 h-3 w-2 rounded-b-sm bg-gradient-to-b from-zinc-400 to-zinc-600" />
            </div>

            <motion.div
              onPointerMove={handleTilt}
              onPointerLeave={resetTilt}
              className="relative -mt-2 h-[25rem] w-[16.5rem] sm:h-[28rem] sm:w-[18.5rem]"
              style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}
            >
              <motion.div
                className="relative size-full"
                style={{ transformStyle: 'preserve-3d', transformPerspective: 1200 }}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 110, damping: 15 }}
              >
                <Front hidden={flipped} />
                <Back hidden={!flipped} />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </motion.figure>

      <button
        type="button"
        onClick={toggleFlip}
        className={`absolute bottom-0 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 font-mono text-[11px] whitespace-nowrap text-dim transition-[color,opacity] duration-500 hover:text-fg ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <RotateCw className="size-3.5" aria-hidden="true" />
        {canDrag ? 'drag the badge · click to flip' : 'tap the badge to flip it'}
      </button>
    </div>
  )
}
