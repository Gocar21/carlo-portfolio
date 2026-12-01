import { useEffect } from 'react'
import { useAchievements } from '../../context/AchievementsContext'
import { useIntro } from '../../context/IntroContext'
import { EVENTS } from '../../lib/events'

// Sections a visitor needs to see for the "Explorer" achievement
const EXPLORE_IDS = ['home', 'about', 'skills', 'projects', 'testing', 'playground', 'journey', 'contact']
const AWAY_TITLE = '🐛 Come back! The bugs are escaping…'
const BUG_ICON =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0a0a0a"/><text x="32" y="44" text-anchor="middle" font-size="34">🐛</text></svg>',
  )

/** Site-wide achievement triggers plus a couple of small easter eggs. Renders nothing. */
export default function AchievementWatchers() {
  const { unlock } = useAchievements()
  const { done } = useIntro()

  // "Hello, World" once the visitor scrolls past the hero; "Night Owl" for late-night visitors
  useEffect(() => {
    if (!done) return
    const timers = []
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.6) return
      window.removeEventListener('scroll', onScroll)
      timers.push(setTimeout(() => unlock('hello'), 600))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    if (new Date().getHours() < 5) timers.push(setTimeout(() => unlock('night-owl'), 20000))
    return () => {
      window.removeEventListener('scroll', onScroll)
      timers.forEach(clearTimeout)
    }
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
    const observeAll = () =>
      EXPLORE_IDS.forEach((id) => {
        const el = document.getElementById(id)
        if (el) observer.observe(el)
      })
    observeAll()
    window.addEventListener(EVENTS.sectionsReady, observeAll)
    return () => {
      observer.disconnect()
      window.removeEventListener(EVENTS.sectionsReady, observeAll)
    }
  }, [unlock])

  // Easter egg: the browser tab calls you back when you switch away
  useEffect(() => {
    const original = document.title
    const icon = document.querySelector('link[rel="icon"]')
    const originalIcon = icon?.getAttribute('href')
    const onVisibility = () => {
      document.title = document.hidden ? AWAY_TITLE : original
      if (icon) icon.setAttribute('href', document.hidden ? BUG_ICON : originalIcon)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      document.title = original
      if (icon && originalIcon) icon.setAttribute('href', originalIcon)
    }
  }, [])

  // Easter egg: a hello for developers who open the console
  useEffect(() => {
    console.log(
      '%c CV %c Hey there, fellow developer!',
      'background:#2dd4bf;color:#06090b;font-weight:700;padding:3px 8px;border-radius:4px',
      'color:#ededed;font-weight:600;padding:3px 6px',
    )
    console.log(
      '%cPoking around under the hood? Try the Konami code (↑↑↓↓←→←→BA), or type "help" in the Playground terminal.',
      'color:#a1a1aa',
    )
  }, [])

  return null
}
