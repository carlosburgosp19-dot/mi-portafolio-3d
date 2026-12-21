/** Navega a una sección con Lenis o, si no está activo, con scroll nativo. */
export function scrollToSection(id) {
  const element = id === '#' ? null : document.querySelector(id)
  if (id !== '#' && !element) return
  if (window.__lenis) {
    window.__lenis.scrollTo(element ?? 0, { offset: -24, force: true })
  } else if (element) {
    element.scrollIntoView({ block: 'start' })
  } else {
    window.scrollTo({ top: 0 })
  }
  history.replaceState(null, '', id)
}
