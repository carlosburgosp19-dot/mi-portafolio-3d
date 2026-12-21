import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import { SmoothScrollProvider } from './hooks/useSmoothScroll.jsx'
import { FilmGrain } from './components/FilmGrain'
import { ChromaticVignette } from './components/Vignette'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { AdnSection } from './components/AdnSection'
import { OpticTransition } from './components/OpticTransition'
import { ServicesSection } from './components/ServicesSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ContactSection } from './components/ContactSection'
import { ErrorBoundary } from './components/ErrorBoundary'

// La escena 3D (Three.js) se descarga aparte para que el texto cargue antes
const CrystalScene = lazy(() =>
  import('./components/CrystalScene').then((m) => ({ default: m.CrystalScene })),
)

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <SmoothScrollProvider>
      {/* Atmósfera global */}
      <ChromaticVignette />
      <FilmGrain />

      {/* Navegación */}
      <Navbar />

      <main className="relative z-10 min-h-[100svh] bg-transparent">
        <Hero />
        <ErrorBoundary>
          <Suspense fallback={null}>
            <CrystalScene />
          </Suspense>
        </ErrorBoundary>
        <AdnSection />
        <OpticTransition />
        <ServicesSection />
        <ProjectsSection />
        <ContactSection />
      </main>
    </SmoothScrollProvider>
    </MotionConfig>
  )
}