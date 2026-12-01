import { smoothScrollTo } from './smoothScroll'

/**
 * Tiny window-event bus so loosely related components (terminal, command
 * palette, project grid) can talk without prop drilling.
 */
export const EVENTS = {
  openProject: 'portfolio:open-project', // detail: project id
  openPalette: 'portfolio:open-palette',
  focusTerminal: 'portfolio:focus-terminal',
  openGame: 'portfolio:open-game',
  toggleDebug: 'portfolio:toggle-debug',
  openAchievements: 'portfolio:open-achievements',
  debugChanged: 'portfolio:debug-changed', // detail: boolean
  gameOver: 'portfolio:game-over', // detail: { score }
  sectionsReady: 'portfolio:sections-ready', // the sections below the hero have mounted
}

export function emit(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }))
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Brings the contact form into view and puts the cursor in its first field. */
export function focusContactForm() {
  const form = document.getElementById('contact-form')
  if (!form) return
  if (!smoothScrollTo(form)) form.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' })
  setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 750)
}

/** Smooth-scrolls to a section by id. Returns false if it doesn't exist. */
export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return false
  if (!smoothScrollTo(el)) {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }
  return true
}
