import { Suspense, lazy } from 'react'
import { MotionConfig } from 'framer-motion'
import { IntroProvider } from './context/IntroContext'
import { AchievementsProvider } from './context/AchievementsContext'
import { BugHuntProvider } from './context/BugHuntContext'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import AchievementToast from './components/achievements/AchievementToast'
import AchievementWatchers from './components/achievements/AchievementWatchers'
import AmbientBackground from './components/AmbientBackground'
import SectionRail from './components/SectionRail'
import SoundEffects from './components/SoundEffects'
import GlowTracker from './components/GlowTracker'
import OffscreenPauser from './components/OffscreenPauser'

// The rest of the page is a separate file that downloads alongside this one (see
// vite.config.js), so the hero can show up first.
const loadRest = () => import('./PageRest')
const MainSections = lazy(() => loadRest().then((m) => ({ default: m.MainSections })))
const PageEnd = lazy(() => loadRest().then((m) => ({ default: m.PageEnd })))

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
              <Suspense fallback={<div aria-hidden="true" className="min-h-screen" />}>
                <MainSections />
              </Suspense>
            </main>
            <Suspense fallback={null}>
              <PageEnd />
            </Suspense>

            {/* Systems */}
            <AchievementToast />
            <AchievementWatchers />
            <SoundEffects />
            <Cursor />
            <GlowTracker />
            <OffscreenPauser />
            {/* Film grain texture */}
            <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-[150] opacity-[0.045]" />
          </BugHuntProvider>
        </AchievementsProvider>
      </IntroProvider>
    </MotionConfig>
  )
}
