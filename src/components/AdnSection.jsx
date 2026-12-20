import { motion } from 'framer-motion'
import { SquareCursor } from './SquareCursor'
import { ADN } from '../data/content'

export function AdnSection() {
  return (
    <section
      id="enfoque"
      className="relative z-10 min-h-[100svh] flex flex-col px-6 pt-24 pb-32"
    >
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="text-backdrop p-8 max-w-[900px] grid lg:grid-cols-12 gap-12 items-start"
      >
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.32em] text-text-secondary mb-4">
            {ADN.kicker}
          </p>
          <p className="text-[11px] uppercase tracking-widest text-text-secondary/70 mb-8 leading-relaxed">
            {ADN.microText}
          </p>
          <h2 className="text-heading-2 mb-3 leading-none">
            {ADN.title}
            <SquareCursor className="ml-1" />
          </h2>
        </div>
        <div className="lg:col-span-7 hidden lg:block">
          <div className="h-full flex items-center justify-center opacity-10">
            {/* Espacio reservado para los cubos 3D desmontados (CrystalScene) */}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
