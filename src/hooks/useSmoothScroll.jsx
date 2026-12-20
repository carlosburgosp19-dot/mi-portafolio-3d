import { createContext, useContext, useEffect, useRef } from 'react'
import Lenis from 'lenis'

const LenisContext = createContext({ lenis: null })

/**
 * Provider global de Lenis.
 * - Smooth scroll sincronizado con requestAnimationFrame.
 * - Respeta prefers-reduced-motion (sin interpolación si el usuario lo pide).
 * - Expone la instancia por contexto para scrollTo programático.
 */
export function SmoothScrollProvider({ children, ...lenisOptions }) {
  const lenisRef = useRef(null)

  // eslint-disable-next-line react-hooks/exhaustive-deps — lenisOptions es estable tras el montaje; volver a ejecutar el efecto reiniciaría Lenis.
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
  // eslint-disable-next-line react-hooks/exhaustive-deps — options es estable tras el montaje; volver a ejecutar el efecto reiniciaría Lenis.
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
