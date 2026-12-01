import { useEffect, useState } from 'react'
import Marquee from './components/Marquee'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import BuildBreak from './components/BuildBreak'
import TestingInterest from './components/TestingInterest'
import Playground from './components/Playground'
import Journey from './components/Journey'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CommandPalette from './components/CommandPalette'
import BugHuntHud from './components/bughunt/BugHuntHud'
import BugSmasher from './components/game/BugSmasher'
import DebugMode from './components/DebugMode'
import TrophyCase from './components/achievements/TrophyCase'
import { EVENTS, emit } from './lib/events'

/*
 * Everything below the hero. It's a separate download so the first screen can
 * appear before the rest of the page has loaded (it follows a moment later).
 */

const SECTIONS = [Marquee, About, Skills, Projects, BuildBreak, TestingInterest, Playground, Journey, Contact]

/**
 * The sections after the hero, inside <main>. They mount one after another,
 * a frame apart, so a slower phone never has to build the whole page in one
 * long block (it stays responsive while the page fills in).
 */
export function MainSections() {
  const [count, setCount] = useState(2)
  const done = count >= SECTIONS.length

  useEffect(() => {
    // Let section trackers know new sections exist
    emit(EVENTS.sectionsReady)
    if (done) return
    let timer = 0
    const raf = requestAnimationFrame(() => {
      timer = setTimeout(() => setCount((c) => c + 1), 0)
    })
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [count, done])

  // Honour a link straight to a section (e.g. /#projects) once everything is in place
  useEffect(() => {
    if (!done) return
    const id = window.location.hash.slice(1)
    if (!id) return
    // Give the freshly added sections a moment to settle, then jump there
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 400)
    return () => clearTimeout(timer)
  }, [done])

  return SECTIONS.slice(0, count).map((Section, i) => <Section key={i} />)
}

/** Footer plus the overlays that open on demand (palette, game, debug mode, trophies). */
export function PageEnd() {
  return (
    <>
      <Footer />
      <CommandPalette />
      <BugHuntHud />
      <BugSmasher />
      <DebugMode />
      <TrophyCase />
    </>
  )
}
