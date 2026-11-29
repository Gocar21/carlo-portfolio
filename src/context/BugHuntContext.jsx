import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAchievements } from './AchievementsContext'

/**
 * Bug Hunt: small bugs are hidden around the site (<HiddenBug id="..." />).
 * Each id below must be placed exactly once somewhere on the page.
 */
export const BUGS = [
  { id: 'hero', where: 'Hero section' },
  { id: 'about', where: 'About me' },
  { id: 'skills', where: 'Technologies' },
  { id: 'projects', where: 'Projects' },
  { id: 'journey', where: 'Learning Journey' },
  { id: 'footer', where: 'Footer' },
]

const STORAGE_KEY = 'carlo-portfolio:bughunt'

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    const found = Array.isArray(saved?.found) ? saved.found.filter((id) => BUGS.some((b) => b.id === id)) : []
    return { found, active: Boolean(saved?.active) }
  } catch {
    return { found: [], active: false }
  }
}

const BugHuntContext = createContext(null)

export function BugHuntProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [hudOpen, setHudOpen] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const previousCount = useRef(state.found.length)
  const { unlock } = useAchievements()

  useEffect(() => {
    if (state.found.length >= 1) unlock('first-bug')
    if (state.found.length === BUGS.length) unlock('exterminator')
  }, [state.found.length, unlock])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage unavailable (private mode etc.): the game still works for this visit.
    }
  }, [state])

  // Celebrate only when the last bug is squashed during this visit.
  useEffect(() => {
    const count = state.found.length
    if (previousCount.current < BUGS.length && count === BUGS.length) {
      setCelebrate(true)
      setHudOpen(true)
    }
    previousCount.current = count
  }, [state.found.length])

  const squash = useCallback((id) => {
    setState((s) => (s.found.includes(id) ? s : { found: [...s.found, id], active: true }))
  }, [])

  const start = useCallback(() => {
    setState((s) => ({ ...s, active: true }))
    setHudOpen(true)
  }, [])

  const hide = useCallback(() => {
    setState((s) => ({ ...s, active: false }))
    setHudOpen(false)
  }, [])

  const reset = useCallback(() => {
    setState({ found: [], active: true })
    setCelebrate(false)
    setHudOpen(true)
  }, [])

  const value = useMemo(
    () => ({
      bugs: BUGS,
      total: BUGS.length,
      found: state.found,
      active: state.active,
      complete: state.found.length === BUGS.length,
      isFound: (id) => state.found.includes(id),
      squash,
      start,
      hide,
      reset,
      hudOpen,
      setHudOpen,
      celebrate,
      dismissCelebrate: () => setCelebrate(false),
    }),
    [state, squash, start, hide, reset, hudOpen, celebrate],
  )

  return <BugHuntContext.Provider value={value}>{children}</BugHuntContext.Provider>
}

export function useBugHunt() {
  const ctx = useContext(BugHuntContext)
  if (!ctx) throw new Error('useBugHunt must be used inside <BugHuntProvider>')
  return ctx
}
