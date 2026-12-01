import { useEffect, useState } from 'react'
import { EVENTS } from '../lib/events'

/**
 * Returns the id of the section currently in the middle of the viewport.
 * Used to drive the animated navigation indicator.
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  const key = ids.join('|')

  useEffect(() => {
    const sectionIds = key.split('|')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    // Sections below the hero load a moment later, so look again when they arrive
    const observeAll = () =>
      sectionIds.forEach((id) => {
        const el = document.getElementById(id)
        if (el) observer.observe(el)
      })
    observeAll()
    window.addEventListener(EVENTS.sectionsReady, observeAll)

    // The last section may never reach the middle of the screen,
    // so mark it active once the page is scrolled to the bottom.
    const onScroll = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) setActive(sectionIds[sectionIds.length - 1])
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener(EVENTS.sectionsReady, observeAll)
      window.removeEventListener('scroll', onScroll)
    }
  }, [key])

  return active
}
