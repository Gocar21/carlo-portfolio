import { MotionConfig } from 'framer-motion'
import { IntroProvider } from './context/IntroContext'
import { AchievementsProvider } from './context/AchievementsContext'
import { BugHuntProvider } from './context/BugHuntContext'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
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
import AchievementToast from './components/achievements/AchievementToast'
import TrophyCase from './components/achievements/TrophyCase'
import AchievementWatchers from './components/achievements/AchievementWatchers'
import AmbientBackground from './components/AmbientBackground'
import SectionRail from './components/SectionRail'
import SoundEffects from './components/SoundEffects'
import GlowTracker from './components/GlowTracker'

export default function App() {
  return (
    // reducedMotion="user" disables movement animations for visitors who prefer reduced motion
    <MotionConfig reducedMotion="user">
      <IntroProvider>
        <AchievementsProvider>
          <BugHuntProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
            >
              Skip to content
            </a>
            <AmbientBackground />
            <Preloader />
            <ScrollProgress />
            <Navbar />
            <SectionRail />
            <main id="main">
              <Hero />
              <Marquee />
              <About />
              <Skills />
              <Projects />
              <BuildBreak />
              <TestingInterest />
              <Playground />
              <Journey />
              <Contact />
            </main>
            <Footer />

            {/* Overlays & systems */}
            <CommandPalette />
            <BugHuntHud />
            <BugSmasher />
            <DebugMode />
            <TrophyCase />
            <AchievementToast />
            <AchievementWatchers />
            <SoundEffects />
            <Cursor />
            <GlowTracker />
            {/* Film grain texture */}
            <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-[150] opacity-[0.045]" />
          </BugHuntProvider>
        </AchievementsProvider>
      </IntroProvider>
    </MotionConfig>
  )
}
