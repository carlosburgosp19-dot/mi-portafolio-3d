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
import { CrystalScene } from './components/CrystalScene'

export default function App() {
  return (
    <SmoothScrollProvider>
      {/* Atmósfera global */}
      <ChromaticVignette />
      <FilmGrain />

      {/* Navegación */}
      <Navbar />

      <main className="relative z-10 min-h-[100svh] bg-bg-main">
        <Hero />
        <CrystalScene
          className="h-[60svh] w-full"
          sectionIds={['inicio', 'enfoque', 'manifiesto', 'servicios']}
        />
        <AdnSection />
        <OpticTransition />
        <ServicesSection />
        <ProjectsSection />
        <ContactSection />
      </main>
    </SmoothScrollProvider>
  )
}
