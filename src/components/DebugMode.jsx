import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bug, X } from 'lucide-react'
import { EVENTS, emit } from '../lib/events'
import { useAchievements } from '../context/AchievementsContext'
import { useWindowEvent } from '../hooks/useWindowEvent'

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']

function describe(el) {
  const tag = el.tagName.toLowerCase()
  const id = el.id ? `#${el.id}` : ''
  const firstClass = (el.getAttribute('class') || '').trim().split(/\s+/)[0]
  return `${tag}${id}${firstClass && !id ? `.${firstClass}` : ''}`
}

/**
 * Easter egg: a mini "devtools inspector" over the whole site.
 * Toggle with the Konami code (↑↑↓↓←→←→BA), the terminal command `debug`,
 * or the command palette.
 */
export default function DebugMode() {
  const [on, setOn] = useState(false)
  const [target, setTarget] = useState(null) // { label, rect }
  const [stats, setStats] = useState({ fps: 0, elements: 0, vw: 0, vh: 0 })
  const progress = useRef(0)
  const { unlock } = useAchievements()

  useEffect(() => {
    emit(EVENTS.debugChanged, on)
    if (on) unlock('inspector')
  }, [on, unlock])

  useWindowEvent(EVENTS.toggleDebug, () => setOn((v) => !v))

  useWindowEvent('keydown', (e) => {
    if (e.target instanceof HTMLElement && e.target.matches('input, textarea')) return
    const key = e.key.toLowerCase()
    if (on && key === 'escape') {
      setOn(false)
      return
    }
    progress.current = key === KONAMI[progress.current] ? progress.current + 1 : key === KONAMI[0] ? 1 : 0
    if (progress.current === KONAMI.length) {
      progress.current = 0
      setOn((v) => !v)
    }
  })

  useEffect(() => {
    document.documentElement.classList.toggle('debug-mode', on)
    if (!on) {
      setTarget(null)
      return
    }

    const onMove = (e) => {
      const el = e.target
      if (!(el instanceof Element) || el.closest('[data-debug-ui]')) return
      const r = el.getBoundingClientRect()
      setTarget({ label: describe(el), rect: { x: r.left, y: r.top, w: r.width, h: r.height } })
    }
    const onLeave = () => setTarget(null)
    document.addEventListener('pointermove', onMove)
    document.addEventListener('scroll', onLeave, { passive: true })

    // FPS meter
    let frames = 0
    let last = performance.now()
    let raf
    const loop = (now) => {
      frames += 1
      if (now - last >= 1000) {
        setStats({
          fps: Math.round((frames * 1000) / (now - last)),
          elements: document.querySelectorAll('body *').length,
          vw: window.innerWidth,
          vh: window.innerHeight,
        })
        frames = 0
        last = now
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('scroll', onLeave)
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('debug-mode')
    }
  }, [on])

  return (
    <AnimatePresence>
      {on && (
        <motion.div data-debug-ui initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {target && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none fixed z-[90] border border-accent bg-accent/10"
                style={{ left: target.rect.x, top: target.rect.y, width: target.rect.w, height: target.rect.h }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none fixed z-[91] rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-white shadow-lg"
                style={{
                  left: Math.max(4, Math.min(target.rect.x, window.innerWidth - 220)),
                  top: target.rect.y > 24 ? target.rect.y - 22 : target.rect.y + target.rect.h + 4,
                }}
              >
                {target.label}{' '}
                <span className="opacity-75">
                  {Math.round(target.rect.w)}×{Math.round(target.rect.h)}
                </span>
              </div>
            </>
          )}

          <div
            role="status"
            className="fixed top-20 left-1/2 z-[92] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full border border-bug/40 bg-ink/90 py-1.5 pr-1.5 pl-4 font-mono text-[11px] text-fg shadow-xl backdrop-blur-md"
          >
            <Bug className="size-3.5 shrink-0 text-bug" aria-hidden="true" />
            <span className="font-medium text-bug">DEBUG MODE</span>
            <span className="hidden text-dim sm:inline">
              {stats.vw}×{stats.vh} · {stats.elements} elements ·{' '}
              <span className={stats.fps >= 50 ? 'text-ok' : 'text-amber-200'}>{stats.fps} fps</span>
            </span>
            <button
              type="button"
              onClick={() => setOn(false)}
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-dim transition-colors hover:text-fg"
            >
              <X className="size-3" aria-hidden="true" /> exit
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
