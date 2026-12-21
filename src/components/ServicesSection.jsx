import { motion } from 'framer-motion'
import { SERVICES } from '../data/content'

export function ServicesSection() {
  return (
    <section
      id="servicios"
      className="relative z-10 min-h-[100svh] flex flex-col px-6 pt-24 pb-16 border-t border-white/10 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 grid md:grid-cols-3 gap-12"
      >
        {SERVICES.map((service) => (
          <motion.div
            key={service.number}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative p-8 border-t border-white/10 rounded-2xl transition-colors duration-300"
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
    </section>
  )
}
