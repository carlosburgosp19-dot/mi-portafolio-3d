import { useCallback, useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useLenis } from '../hooks/useSmoothScroll'
import { BRAND, NAV_LINKS, CONTACT } from '../data/content'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const lenis = useLenis()

  // Transparente → backdrop-blur sutil al hacer scroll (RAF-throttled)
  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8)
        ticking = false
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const goTo = useCallback(
    (href, event) => {
      if (event) event.preventDefault()
      setOpen(false)
      const target = href === '#' ? null : document.querySelector(href)
      if (lenis) {
        lenis.scrollTo(target ?? 0, { offset: -80, duration: 1.4 })
      } else if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [lenis],
  )

  const toggleMenu = () => {
    setOpen((prev) => {
      if (lenis) {
        if (prev) lenis.start()
        else lenis.stop()
      }
      return !prev
    })
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div
        className={`transition-colors duration-300 ease-out border-b ${
          scrolled
            ? 'border-border-fine/60 bg-[rgba(10,10,12,0.75)] backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-6 h-16 flex items-center justify-between">
          <button
            onClick={(e) => goTo('#', e)}
            className="flex items-center gap-2 p-2 hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50 rounded-sm"
            aria-label="Inicio"
          >
            <span className="text-[1.05rem] font-semibold text-text-main tracking-tight">
              {BRAND}
            </span>
          </button>

          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => goTo(link.href, e)}
                className="text-xs uppercase tracking-widest text-text-secondary hover:text-text-main transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50 rounded-sm"
              >
                {link.label}
              </a>
            ))}
            <a
              href={CONTACT.href}
              onClick={(e) => goTo(CONTACT.href, e)}
              className="text-xs uppercase tracking-[0.18em] text-text-main border border-border-fine px-4 py-1.5 rounded-sm transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              {CONTACT.label}
            </a>
          </div>

          <button
            onClick={toggleMenu}
            className="md:hidden p-2 text-text-main hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50 rounded-sm"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
          >
            {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-x-0 top-16 bottom-0 z-[40] bg-[rgba(10,10,12,0.94)] backdrop-blur-md border-b border-border-fine/40 flex flex-col items-center justify-center gap-10 text-xs uppercase tracking-widest text-text-secondary md:hidden"
          role="menu"
          aria-label="Navegación principal"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => goTo(link.href, e)}
              className="hover:text-text-main transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href={CONTACT.href}
            onClick={(e) => goTo(CONTACT.href, e)}
            className="border border-border-fine px-5 py-2 rounded-sm hover:bg-white/5 transition-colors"
          >
            {CONTACT.label}
          </a>
          <button
            onClick={toggleMenu}
            className="absolute top-4 right-6 p-2 text-text-main hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50 rounded-sm"
            aria-label="Cerrar menú"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </nav>
  )
}
