import { useEffect, useState, useRef, useCallback } from 'react'

/**
 * Calcula el progreso global (0 - 1) y la sección activa basándose en las
 * alturas reales (getBoundingClientRect) de las secciones pasadas.
 * Se actualiza con requestAnimationFrame y listener pasivo de scroll.
 */
export function useSectionProgress(sectionIds) {
  const [state, setState] = useState({ progress: 0, activeIndex: 0 })
  const rafRef = useRef(null)

  const update = useCallback(() => {
    if (!sectionIds || !sectionIds.length) return

    const scrollY = window.scrollY
    const vh = window.innerHeight

    const firstEl = document.getElementById(sectionIds[0])
    const lastEl = document.getElementById(sectionIds[sectionIds.length - 1])
    if (!firstEl || !lastEl) return

    const docTop = firstEl.getBoundingClientRect().top + scrollY
    const docBottom = lastEl.getBoundingClientRect().bottom + scrollY
    const total = docBottom - docTop

    let progress = 0
    if (total > 0) {
      progress = Math.min(Math.max((scrollY - docTop) / total, 0), 1)
    }

    // Sección activa: la que tiene mayor solapamiento con el viewport
    let bestIdx = 0
    let bestOverlap = -1
    sectionIds.forEach((id, i) => {
      const el = document.getElementById(id)
      if (!el) return
      const r = el.getBoundingClientRect()
      const overlap = Math.min(r.bottom, vh) - Math.max(r.top, 0)
      if (overlap > bestOverlap) {
        bestOverlap = overlap
        bestIdx = i
      }
    })

    setState({ progress, activeIndex: bestIdx })
  }, [sectionIds])

  useEffect(() => {
    // Programar la primera actualización fuera del síncrono del efecto para
    // evitar setState sincronizado dentro del effect (cascada de renders).
    rafRef.current = requestAnimationFrame(update)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      cancelAnimationFrame(rafRef.current)
    }
  }, [update])

  return state
}
