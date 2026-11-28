import { MotionConfig } from 'framer-motion'
import { BugHuntProvider } from './context/BugHuntContext'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import TestingInterest from './components/TestingInterest'
import Journey from './components/Journey'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CommandPalette from './components/CommandPalette'
import BugHuntHud from './components/bughunt/BugHuntHud'
import BugSmasher from './components/game/BugSmasher'
import DebugMode from './components/DebugMode'

export default function App() {
  return (
    // reducedMotion="user" disables movement animations for visitors who prefer reduced motion
    <MotionConfig reducedMotion="user">
      <BugHuntProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>
        <ScrollProgress />
        <Navbar />
        <main id="main">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <TestingInterest />
          <Journey />
          <Contact />
        </main>
        <Footer />
        <CommandPalette />
        <BugHuntHud />
        <BugSmasher />
        <DebugMode />
      </BugHuntProvider>
    </MotionConfig>
  )
}
