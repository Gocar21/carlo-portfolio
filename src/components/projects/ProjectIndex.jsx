import { useEffect, useRef, useState } from 'react'
import { motion, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import ProjectCover from './ProjectCover'
import { StatusTag } from './ProjectCard'
import HiddenBug from '../bughunt/HiddenBug'
import { projects } from '../../data/projects'

/**
 * Desktop "work index": large editorial rows. Hovering a row shows a floating
 * preview of the project that follows the cursor.
 */
export default function ProjectIndex({ items, onOpen, onHoverChange }) {
  const listRef = useRef(null)
  const [hovered, setHovered] = useState(null)
  const hoveredProject = items.find((p) => p.id === hovered) ?? null

  // Let the section glow in the hovered project's color
  useEffect(() => {
    onHoverChange?.(hoveredProject)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hovered])
  const spring = { stiffness: 260, damping: 28, mass: 0.6 }
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)

  const handleMove = (e) => {
    const r = listRef.current.getBoundingClientRect()
    x.set(e.clientX - r.left)
    y.set(e.clientY - r.top)
  }

  // Keyboard focus: park the preview beside the focused row
  const handleFocus = (e, id) => {
    const list = listRef.current.getBoundingClientRect()
    const row = e.currentTarget.getBoundingClientRect()
    x.set(list.width * 0.62)
    y.set(row.top - list.top + row.height / 2)
    setHovered(id)
  }

  return (
    <div ref={listRef} className="relative" onPointerMove={handleMove} onPointerLeave={() => setHovered(null)}>
      <ul className="border-t border-line">
        {items.map((p) => {
          const index = projects.indexOf(p)
          const isHovered = hovered === p.id
          const dimmed = hovered && !isHovered
          return (
            <li key={p.id} className="relative border-b border-line" onPointerEnter={() => setHovered(p.id)}>
              <button
                type="button"
                onClick={() => onOpen(p)}
                onFocus={(e) => handleFocus(e, p.id)}
                onBlur={() => setHovered(null)}
                aria-haspopup="dialog"
                aria-label={`Open project: ${p.fullTitle ?? p.title} (${p.status})`}
                data-cursor="view"
                data-cursor-label="Open"
                className="absolute inset-0 z-0 w-full focus-visible:outline-offset-[-2px]"
              />
              {/* Hover sweep */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 origin-bottom bg-white/[0.025] transition-transform duration-500 ease-out ${
                  isHovered ? 'scale-y-100' : 'scale-y-0'
                }`}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none relative grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-6 py-10 transition-opacity duration-300 ${
                  dimmed ? 'opacity-30' : 'opacity-100'
                }`}
              >
                <span className="pl-2 font-mono text-xs text-dim">{String(index + 1).padStart(2, '0')}</span>
                <div className={`transition-transform duration-500 ease-out ${isHovered ? 'translate-x-4' : ''}`}>
                  <h3 className="font-display text-4xl font-semibold tracking-[-0.035em] text-fg xl:text-5xl">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted">{p.subtitle}</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex max-w-xs flex-wrap justify-end gap-1.5">
                    <StatusTag project={p} />
                    {p.tech.slice(0, 2).map((t) => (
                      <span key={t} className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-muted">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span
                    className={`grid size-14 place-items-center rounded-full border transition-all duration-500 ${
                      isHovered ? 'rotate-45 text-ink' : 'border-line text-muted'
                    }`}
                    style={isHovered ? { backgroundColor: p.accent, borderColor: p.accent } : undefined}
                  >
                    <ArrowUpRight className="size-5" />
                  </span>
                </div>
              </div>
              {p.bug && (
                <span className="absolute bottom-3 left-2 z-10">
                  <HiddenBug id={p.bug} />
                </span>
              )}
            </li>
          )
        })}
      </ul>

      {/* Floating preview that follows the cursor */}
      <motion.div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-20" style={{ x, y }}>
        <motion.div
          className="w-[22rem] overflow-hidden rounded-xl border bg-surface transition-[border-color,box-shadow] duration-500"
          style={{
            x: '-50%',
            y: '-50%',
            borderColor: hoveredProject ? `${hoveredProject.accent}66` : 'rgb(255 255 255 / 0.1)',
            boxShadow: `0 40px 80px -20px rgb(0 0 0 / 0.9), 0 0 60px -10px ${hoveredProject ? `${hoveredProject.accent}55` : 'transparent'}`,
          }}
          initial={false}
          animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.6, rotate: hovered ? -3 : -10 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        >
          <div className="relative aspect-[16/10]">
            {items.map((p) => (
              <div
                key={p.id}
                className="absolute inset-0 transition-opacity duration-300"
                style={{ opacity: hovered === p.id ? 1 : 0 }}
              >
                <ProjectCover project={p} />
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
