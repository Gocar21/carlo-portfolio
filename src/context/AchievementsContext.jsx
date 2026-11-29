import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ACHIEVEMENTS, TOTAL_XP } from '../data/achievements'
import { EVENTS } from '../lib/events'
import { useWindowEvent } from '../hooks/useWindowEvent'

const STORAGE_KEY = 'carlo-portfolio:achievements'
const VALID_IDS = new Set(ACHIEVEMENTS.map((a) => a.id))

/** Saved progress: { [achievementId]: unlockedAtTimestamp } */
function loadUnlocked() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
    return Object.fromEntries(Object.entries(saved).filter(([id, at]) => VALID_IDS.has(id) && typeof at === 'number'))
  } catch {
    return {}
  }
}

const AchievementsContext = createContext(null)

export function AchievementsProvider({ children }) {
  const [unlocked, setUnlocked] = useState(loadUnlocked)
  const [queue, setQueue] = useState([]) // ids waiting to be shown as toasts
  const [caseOpen, setCaseOpen] = useState(false)
  const latest = useRef(unlocked) // synchronous copy, so rapid calls never double-unlock

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked))
    } catch {
      // Storage unavailable: achievements still work for this visit.
    }
  }, [unlocked])

  const unlock = useCallback((id) => {
    if (!VALID_IDS.has(id) || latest.current[id]) return
    latest.current = { ...latest.current, [id]: Date.now() }
    setUnlocked(latest.current)
    setQueue((q) => [...q, id])
  }, [])

  const dismiss = useCallback(() => setQueue((q) => q.slice(1)), [])

  const reset = useCallback(() => {
    latest.current = {}
    setUnlocked({})
    setQueue([])
  }, [])

  useWindowEvent(EVENTS.openAchievements, () => setCaseOpen(true))

  const value = useMemo(() => {
    const earned = ACHIEVEMENTS.filter((a) => unlocked[a.id])
    return {
      achievements: ACHIEVEMENTS,
      unlocked,
      count: earned.length,
      total: ACHIEVEMENTS.length,
      xp: earned.reduce((sum, a) => sum + a.points, 0),
      totalXp: TOTAL_XP,
      current: queue.length ? ACHIEVEMENTS.find((a) => a.id === queue[0]) : null,
      unlock,
      dismiss,
      reset,
      caseOpen,
      setCaseOpen,
    }
  }, [unlocked, queue, unlock, dismiss, reset, caseOpen])

  return <AchievementsContext.Provider value={value}>{children}</AchievementsContext.Provider>
}

export function useAchievements() {
  const ctx = useContext(AchievementsContext)
  if (!ctx) throw new Error('useAchievements must be used inside <AchievementsProvider>')
  return ctx
}
