import { useEffect, useRef } from 'react'
import { useActiveSection } from '../hooks/useActiveSection'
import { useFancyPointer } from '../hooks/useMediaQuery'

// Each section gets its own pair of ambient light colors; they cross-fade as you scroll.
const SECTION_COLORS = {
  home: ['#4d8dff', '#7c5cff'],
  about: ['#4d8dff', '#22d3ee'],
  skills: ['#22d3ee', '#4d8dff'],
  projects: ['#f59e0b', '#4d8dff'],
  'two-sides': ['#f87171', '#fb7185'],
  testing: ['#f87171', '#4d8dff'],
  playground: ['#fcd34d', '#7c5cff'],
  journey: ['#4d8dff', '#7c5cff'],
  contact: ['#4d8dff', '#22d3ee'],
}
const IDS = Object.keys(SECTION_COLORS)

/** Fixed background layer: section-tinted aurora plus a soft light that follows the cursor. */
export default function AmbientBackground() {
  const active = useActiveSection(IDS)
  const [a, b] = SECTION_COLORS[active] ?? SECTION_COLORS.home
  const fancy = useFancyPointer()
  const glowRef = useRef(null)

  useEffect(() => {
    if (!fancy) return
    let raf = 0
    let x = -2000
    let y = -2000
    const onMove = (e) => {
      x = e.clientX
      y = e.clientY
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        if (glowRef.current) glowRef.current.style.transform = `translate3d(${x - 350}px, ${y - 350}px, 0)`
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [fancy])

  return (
    <div
      aria-hidden="true"
      className="aurora pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ '--aurora-a': a, '--aurora-b': b }}
    >
      <div className="aurora-blob aurora-blob-a" />
      <div className="aurora-blob aurora-blob-b" />
      {fancy && (
        <div
          ref={glowRef}
          className="absolute top-0 left-0 size-[700px] rounded-full bg-[radial-gradient(circle,rgb(77_141_255/0.075),transparent_60%)]"
          style={{ transform: 'translate3d(-2000px, -2000px, 0)' }}
        />
      )}
    </div>
  )
}
