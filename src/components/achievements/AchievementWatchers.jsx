import { useEffect } from 'react'
import { useAchievements } from '../../context/AchievementsContext'
import { useIntro } from '../../context/IntroContext'

// Sections a visitor needs to see for the "Explorer" achievement
const EXPLORE_IDS = ['home', 'about', 'skills', 'projects', 'testing', 'playground', 'journey', 'contact']
const AWAY_TITLE = '🐛 Come back! The bugs are escaping…'

/** Site-wide achievement triggers plus a couple of small easter eggs. Renders nothing. */
export default function AchievementWatchers() {
  const { unlock } = useAchievements()
  const { done } = useIntro()

  // "Hello, World" shortly after the intro; "Night Owl" for late-night visitors
  useEffect(() => {
    if (!done) return
    const timers = [setTimeout(() => unlock('hello'), 2600)]
    if (new Date().getHours() < 5) timers.push(setTimeout(() => unlock('night-owl'), 9000))
    return () => timers.forEach(clearTimeout)
  }, [done, unlock])

  // "Explorer": every major section has passed through the middle of the screen
  useEffect(() => {
    const seen = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => entry.isIntersecting && seen.add(entry.target.id))
        if (EXPLORE_IDS.every((id) => seen.has(id))) {
          unlock('explorer')
          observer.disconnect()
        }
      },
      { rootMargin: '-35% 0px -35% 0px' },
    )
    EXPLORE_IDS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [unlock])

  // Easter egg: the browser tab calls you back when you switch away
  useEffect(() => {
    const original = document.title
    const onVisibility = () => {
      document.title = document.hidden ? AWAY_TITLE : original
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      document.title = original
    }
  }, [])

  // Easter egg: a hello for developers who open the console
  useEffect(() => {
    console.log(
      '%c CV %c Hey there, fellow developer!',
      'background:#4d8dff;color:#fff;font-weight:700;padding:3px 8px;border-radius:4px',
      'color:#ededed;font-weight:600;padding:3px 6px',
    )
    console.log(
      '%cPoking around under the hood? Try the Konami code (↑↑↓↓←→←→BA), or type "help" in the Playground terminal.',
      'color:#a1a1aa',
    )
  }, [])

  return null
}
