import { createContext, useContext, useEffect, useRef } from 'react'
import Lenis from 'lenis'

const LenisContext = createContext({ lenis: null })

/**
 * Función central de navegación por sección.
 * Intenta Lenis (window.__lenis) y hace fallback a scroll nativo.
 */
export function scrollToSection(id) {
  if (id === '#') {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { offset: -24 })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      history.replaceState(null, '', '#')
    }
    return
  }
  const element = document.querySelector(id)
  if (!element) return
  if (window.__lenis) {
    window.__lenis.scrollTo(element, { offset: -24 })
  } else {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', id)
  }
}

/**
 * Provider global de Lenis.
 * - Smooth scroll sincronizado con requestAnimationFrame.
 * - Respeta prefers-reduced-motion (sin interpolación si el usuario lo pide).
 * - Expone la instancia por contexto y en window.__lenis.
 */
export function SmoothScrollProvider({ children, ...lenisOptions }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
      ...lenisOptions,
    })

    lenisRef.current = lenis
    window.__lenis = lenis

    let rafId
    const loop = (time) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
      window.__lenis = null
    }
  }, [])

  return (
    <LenisContext.Provider value={{ lenis: lenisRef }}>
      {children}
    </LenisContext.Provider>
  )
}

/** Acceso global a la instancia de Lenis (ej. scrollTo programático). */
export function useLenis() {
  return useContext(LenisContext).lenis
}

/**
 * Hook autónomo: monta Lenis sin exponer contexto.
 * Útil si un subárbol necesita scroll suave sin el provider global.
 */
export function useSmoothScroll(options = {}) {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      ...options,
    })

    let rafId
    const loop = (time) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])
}
