import { motion } from 'framer-motion'
import { SquareCursor } from './SquareCursor'
import { BRAND, ABOUT, CONTACT_BLOCK, SOCIAL } from '../data/content'

export function ContactSection() {
  return (
    <section
      id="contacto"
      className="relative z-10 min-h-[85svh] flex items-center px-6 py-28 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1280px] mx-auto"
      >
        {/* Sobre mí */}
        <div className="mb-24 grid md:grid-cols-3 gap-12">
          {ABOUT.map((item) => (
            <div key={item.label} className="space-y-3">
              <span className="text-[12px] uppercase tracking-[0.025em] text-[#8052ff] block">
                {item.label}
              </span>
              <p className="text-body-light text-[#bdbdbd]">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        {/* Cierre de contacto */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div className="max-w-[600px]">
            <p className="text-nav-label text-[#ffb829] mb-4">
              {CONTACT_BLOCK.kicker}
            </p>
            <h2 className="text-heading-2 mb-6">
              {CONTACT_BLOCK.title}
              <SquareCursor className="ml-2" />
            </h2>
            <p className="text-body-light text-[#bdbdbd] mb-10 max-w-[480px]">
              {CONTACT_BLOCK.text}
            </p>
            <a
              href={CONTACT_BLOCK.ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-primary"
            >
              {CONTACT_BLOCK.cta}
              <span>→</span>
            </a>
          </div>

          <div className="flex flex-col lg:items-end text-[14px] text-[#9a9a9a] space-y-2">
            <a
              href={`mailto:${CONTACT_BLOCK.email}`}
              className="hover:text-[#ffb829] transition-colors"
            >
              {CONTACT_BLOCK.email}
            </a>
            <a
              href={CONTACT_BLOCK.phoneHref}
              className="hover:text-[#ffb829] transition-colors"
            >
              {CONTACT_BLOCK.phone}
            </a>
            <div className="flex gap-6 pt-3">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#9a9a9a] hover:text-[#ffffff] transition-colors"
                >
                  {s.text || s.label}
                </a>
              ))}
            </div>
            <p className="text-[12px] uppercase tracking-[0.025em] text-[#9a9a9a] pt-8">
              © 2026 {BRAND}. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  )
}