import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Bug, Code, Copy, Gamepad2, Trophy, CornerDownLeft, ExternalLink, FolderOpen, Search, Terminal } from 'lucide-react'
import { navItems } from '../data/navigation'
import { projects } from '../data/projects'
import { contact, socials } from '../data/profile'
import { useBugHunt } from '../context/BugHuntContext'
import { useAchievements } from '../context/AchievementsContext'
import { EVENTS, emit, scrollToSection } from '../lib/events'
import { useWindowEvent } from '../hooks/useWindowEvent'

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/** Ctrl/⌘ + K quick launcher for navigation and actions. */
export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [toast, setToast] = useState('')
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const restoreFocus = useRef(null)
  const bugHunt = useBugHunt()
  const { unlock, count: achievementCount, total: achievementTotal } = useAchievements()

  const show = () => {
    restoreFocus.current = document.activeElement
    setQuery('')
    setIndex(0)
    setOpen(true)
    unlock('power-user')
  }
  const hide = () => {
    setOpen(false)
    restoreFocus.current?.focus?.({ preventScroll: true })
  }

  useWindowEvent('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      if (open) hide()
      else show()
    }
  })
  useWindowEvent(EVENTS.openPalette, show)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const items = useMemo(
    () =>
      [
        ...navItems.map((n) => ({
          id: `nav-${n.id}`,
          group: 'Navigate',
          label: `Go to ${n.label}`,
          icon: ArrowRight,
          run: () => scrollToSection(n.id),
        })),
        ...projects.map((p) => ({
          id: `project-${p.id}`,
          group: 'Projects',
          label: p.title,
          hint: p.status,
          icon: FolderOpen,
          run: () => emit(EVENTS.openProject, p.id),
        })),
        {
          id: 'terminal',
          group: 'Actions',
          label: 'Use the interactive terminal',
          icon: Terminal,
          run: () => {
            scrollToSection('playground')
            setTimeout(() => emit(EVENTS.focusTerminal), 900)
          },
        },
        {
          id: 'bughunt',
          group: 'Actions',
          label: bugHunt.active ? 'Show bug hunt progress' : 'Start the bug hunt',
          hint: `${bugHunt.found.length}/${bugHunt.total}`,
          icon: Bug,
          run: bugHunt.start,
        },
        {
          id: 'game',
          group: 'Actions',
          label: 'Play Bug Smasher',
          hint: 'game',
          icon: Gamepad2,
          run: () => emit(EVENTS.openGame),
        },
        {
          id: 'achievements',
          group: 'Actions',
          label: 'View achievements',
          hint: `${achievementCount}/${achievementTotal}`,
          icon: Trophy,
          run: () => emit(EVENTS.openAchievements),
        },
        {
          id: 'debug',
          group: 'Actions',
          label: 'Toggle debug mode',
          hint: '↑↑↓↓←→←→BA',
          icon: Code,
          run: () => emit(EVENTS.toggleDebug),
        },
        contact.email && {
          id: 'copy-email',
          group: 'Actions',
          label: 'Copy email address',
          icon: Copy,
          run: async () => {
            try {
              await navigator.clipboard.writeText(contact.email)
              setToast('Email copied to clipboard')
            } catch {
              setToast(contact.email)
            }
          },
        },
        ...socials
          .filter((s) => s.url)
          .map((s) => ({
            id: `social-${s.id}`,
            group: 'Links',
            label: `Open ${s.label}`,
            icon: ExternalLink,
            run: () => window.open(s.url, '_blank', 'noopener,noreferrer'),
          })),
      ].filter(Boolean),
    [bugHunt.active, bugHunt.found.length, bugHunt.total, bugHunt.start, achievementCount, achievementTotal],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => `${item.label} ${item.group} ${item.hint ?? ''}`.toLowerCase().includes(q))
  }, [items, query])

  const safeIndex = Math.min(index, Math.max(filtered.length - 1, 0))

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${safeIndex}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [safeIndex])

  const choose = (item) => {
    if (!item) return
    setOpen(false)
    item.run()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndex((safeIndex + 1) % Math.max(filtered.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((safeIndex - 1 + filtered.length) % Math.max(filtered.length, 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(filtered[safeIndex])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      hide()
    } else if (e.key === 'Tab') {
      e.preventDefault() // keep focus in the palette
    }
  }

  let lastGroup = null

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onAnimationStart={() => inputRef.current?.focus()}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={hide} aria-hidden="true" />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)]"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <Search className="size-4 shrink-0 text-dim" aria-hidden="true" />
                <input
                  ref={inputRef}
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setIndex(0)
                  }}
                  onKeyDown={onKeyDown}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-list"
                  aria-activedescendant={filtered[safeIndex] ? `palette-${filtered[safeIndex].id}` : undefined}
                  aria-autocomplete="list"
                  placeholder="Search sections, projects, actions…"
                  className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-fg outline-none placeholder:text-dim sm:text-sm"
                />
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-dim">esc</kbd>
              </div>

              <ul ref={listRef} data-lenis-prevent id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
                {filtered.length === 0 && (
                  <li className="px-3 py-8 text-center text-sm text-dim">No results for “{query}”</li>
                )}
                {filtered.map((item, i) => {
                  const showGroup = item.group !== lastGroup
                  lastGroup = item.group
                  const Icon = item.icon
                  const selected = i === safeIndex
                  return (
                    <li key={item.id} role="presentation">
                      {showGroup && (
                        <p className="px-3 pt-3 pb-1.5 font-mono text-[10px] tracking-wider text-dim uppercase">
                          {item.group}
                        </p>
                      )}
                      <div
                        id={`palette-${item.id}`}
                        role="option"
                        aria-selected={selected}
                        data-index={i}
                        onMouseMove={() => setIndex(i)}
                        onClick={() => choose(item)}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                          selected ? 'bg-white/[0.07] text-fg' : 'text-muted'
                        }`}
                      >
                        <Icon className={`size-4 shrink-0 ${selected ? 'text-accent' : 'text-dim'}`} aria-hidden="true" />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.hint && <span className="font-mono text-[11px] text-dim">{item.hint}</span>}
                        {selected && <CornerDownLeft className="size-3.5 text-dim" aria-hidden="true" />}
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[10px] text-dim">
                <span>↑↓ navigate</span>
                <span>↵ select</span>
                <span className="ml-auto">{isMac ? '⌘' : 'Ctrl'} K to toggle</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            className="fixed bottom-6 left-1/2 z-[80] rounded-lg border border-white/10 bg-surface px-4 py-2.5 text-sm text-fg shadow-xl"
            initial={{ opacity: 0, y: 10, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 10, x: '-50%' }}
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  )
}
