import { MotionConfig } from 'framer-motion'
import { BugHuntProvider } from './context/BugHuntContext'
import { IntroProvider } from './context/IntroContext'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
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
      <IntroProvider>
        <BugHuntProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-white"
          >
            Skip to content
          </a>
          <Preloader />
          <ScrollProgress />
          <Navbar />
          <main id="main">
            <Hero />
            <Marquee />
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
          <Cursor />
          {/* Film grain texture */}
          <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-[150] opacity-[0.045]" />
        </BugHuntProvider>
      </IntroProvider>
    </MotionConfig>
  )
}
