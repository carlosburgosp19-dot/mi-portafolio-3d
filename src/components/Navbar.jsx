import { useCallback, useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BRAND, NAV_LINKS, CONTACT } from '../data/content'
import { scrollToSection } from '../lib/scroll'
import { SoundToggle } from './SoundToggle'

export function Navbar() {
  const [open, setOpen] = useState(false)

  const goTo = useCallback((href) => {
    setOpen(false)
    document.documentElement.style.overflow = ''
    window.__lenis?.start()
    scrollToSection(href)
  }, [])

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 768px)')
    const close = () => setOpen(false)
    const onKey = (e) => e.key === 'Escape' && close()
    document.documentElement.style.overflow = 'hidden'
    window.__lenis?.stop()
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', close)
    return () => {
      document.documentElement.style.overflow = ''
      window.__lenis?.start()
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', close)
    }
  }, [open])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-[#000000] via-[#000000]/80 to-transparent">
      <div className="mx-auto max-w-[1280px] px-6 h-20 flex items-center justify-between">
        {/* Logo geomÃ©trico triangular */}
        <button
          onClick={() => goTo('#')}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity focus-visible:outline-none"
          aria-label="Inicio"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8052ff" />
                <stop offset="100%" stopColor="#15846e" />
              </linearGradient>
            </defs>
            <polygon points="12,2 22,20 2,20" fill="url(#logoGrad)" />
          </svg>
          <span className="text-[14px] font-semibold tracking-[0.025em] uppercase text-[#ffffff]">
            {BRAND}
          </span>
        </button>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault()
                  goTo(link.href)
                }}
                className="text-nav-label text-[#9a9a9a] hover:text-[#ffffff] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <SoundToggle />

          <a
            href={CONTACT.href}
            onClick={(e) => {
              e.preventDefault()
              goTo(CONTACT.href)
            }}
            className="hidden md:inline-flex pill-primary"
          >
            {CONTACT.label}
          </a>

          <button
            onClick={() => setOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#ffffff] hover:opacity-70 transition-opacity"
            aria-label={open ? 'Cerrar menÃº' : 'Abrir menÃº'}
            aria-expanded={open}
          >
            {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-x-0 top-20 bottom-0 z-[40] bg-[#000000] flex flex-col items-center justify-center gap-10 md:hidden"
          aria-label="NavegaciÃ³n principal"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault()
                goTo(link.href)
              }}
              className="text-nav-label text-[#9a9a9a] hover:text-[#ffffff] transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href={CONTACT.href}
            onClick={(e) => {
              e.preventDefault()
              goTo(CONTACT.href)
            }}
            className="pill-primary"
          >
            {CONTACT.label}
          </a>
        </div>
      )}
    </nav>
  )
}
