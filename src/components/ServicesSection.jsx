import { motion } from 'framer-motion'
import { SERVICES } from '../data/content'

export function ServicesSection() {
  return (
    <section
      id="servicios"
      className="relative z-10 min-h-[100svh] flex flex-col px-6 pt-24 pb-32 border-t border-border-fine/60"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="max-w-[1200px] mx-auto grid md:grid-cols-3 gap-12"
      >
        {SERVICES.map((service) => (
          <motion.div
            key={service.number}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative p-8 border-t border-border-fine rounded-2xl bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.05)] transition-colors duration-300"
          >
            <span className="text-[11px] uppercase tracking-widest text-text-secondary font-medium block mb-4">
              {service.number} / {service.title}
            </span>
            <p className="text-sm text-text-secondary leading-relaxed">
              {service.description}
            </p>
          </motion.div>
        ))}
      </motion.div>
      <div className="mt-16 max-w-[1200px] mx-auto text-center">
        <p className="text-[11px] uppercase tracking-widest text-text-secondary/40">
          Aire limpio para el cubo único flotante
        </p>
      </div>
    </section>
  )
}
