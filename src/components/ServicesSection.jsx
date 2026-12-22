import { motion } from 'framer-motion'
import { SERVICES } from '../data/content'

export function ServicesSection() {
  return (
    <section
      id="servicios"
      className="relative z-10 min-h-[80svh] flex items-center px-6 py-28 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1280px] mx-auto grid md:grid-cols-3 gap-12"
      >
        {SERVICES.map((service) => (
          <motion.div
            key={service.number}
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="space-y-4"
          >
            <span className="text-[12px] font-semibold uppercase tracking-[0.025em] text-[#8052ff] block">
              {service.number} / {service.title}
            </span>
            <p className="text-body-light text-[#bdbdbd]">
              {service.description}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}