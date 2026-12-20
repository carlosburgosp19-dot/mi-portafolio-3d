import { motion } from 'framer-motion'
import { SquareCursor } from './SquareCursor'
import { ABOUT, CONTACT_BLOCK, SOCIAL } from '../data/content'

export function ContactSection() {
  return (
    <section
      id="contacto"
      className="relative z-10 min-h-[100svh] flex flex-col px-6 pt-24 pb-32 border-t border-border-fine/60"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="max-w-[1000px] mx-auto"
      >
        {/* Sobre mí */}
        <div className="mb-20 grid md:grid-cols-3 gap-6">
          {ABOUT.map((item) => (
            <motion.div
              key={item.label}
              whileInView={{ x: [20, 0], opacity: [0, 1] }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ ease: [0.22, 1, 0.36, 1] }}
              className="p-6 border border-border-fine/40 rounded-2xl bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.04)] transition-colors"
            >
              <span className="text-[10px] uppercase tracking-widest text-text-secondary block mb-2">
                {item.label}
              </span>
              <p className="text-sm text-text-main leading-relaxed">
                {item.text}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Cierre de contacto */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 border-t border-border-fine/60 pt-16">
          <div className="lg:w-1/2">
            <p className="text-xs uppercase tracking-[0.32em] text-text-secondary mb-4">
              {CONTACT_BLOCK.kicker}
            </p>
            <h2 className="text-heading-2 mb-6 leading-none">
              {CONTACT_BLOCK.title}
              <SquareCursor className="ml-1" />
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed mb-8 max-w-lg">
              {CONTACT_BLOCK.text}
            </p>
            <a
              href={CONTACT_BLOCK.ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-text-main border border-border-fine px-5 py-2 rounded-sm hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              {CONTACT_BLOCK.cta}
              <span>→</span>
            </a>
          </div>
          <div className="lg:w-1/2 flex flex-col items-end lg:text-right text-sm text-text-secondary/70">
            <a
              href={`mailto:${CONTACT_BLOCK.email}`}
              className="underline underline-offset-2 hover:text-text-main transition-colors mb-2 block"
            >
              {CONTACT_BLOCK.email}
            </a>
            <a
              href={CONTACT_BLOCK.phoneHref}
              className="underline underline-offset-2 hover:text-text-main transition-colors mb-2 block"
            >
              {CONTACT_BLOCK.phone}
            </a>
            <div className="flex gap-4 mt-4">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-secondary/60 hover:text-text-main transition-colors"
                >
                  {s.text || s.label}
                </a>
              ))}
            </div>
            <p className="text-[10px] uppercase tracking-widest text-text-secondary/40 mt-8">
              © 2026 TU MARCA. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
