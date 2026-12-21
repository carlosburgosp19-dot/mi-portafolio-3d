import { motion } from 'framer-motion'
import { SquareCursor } from './SquareCursor'
import { MANIFIESTO } from '../data/content'

export function OpticTransition() {
  return (
    <section
      id="manifiesto"
      className="relative z-10 min-h-[100svh] flex flex-col px-6 pt-24 pb-32 overflow-hidden scroll-mt-24"
    >
      {/* Overlay de flare reactivo a --flare-intensity (escrito por CrystalScene) */}
      <div
        className="fixed inset-0 z-[2] pointer-events-none transition-opacity duration-700"
        style={{
          opacity: '1',
          background: `radial-gradient(600px 600px at 50% 50%, rgba(56, 189, 248, calc(var(--flare-intensity, 0) * 0.35)), rgba(255, 255, 255, calc(var(--flare-intensity, 0) * 0.15)), transparent 70%)`,
          mixBlendMode: 'screen',
        }}
        aria-hidden="true"
      />
      {/* Aberración cromática sutil vinculada al flare */}
      <div
        className="fixed inset-0 z-[2] pointer-events-none transition-opacity duration-700"
        style={{
          opacity: '1',
          background: `linear-gradient(135deg, rgba(244, 63, 94, calc(var(--flare-intensity, 0) * 0.08)) 0%, rgba(56, 189, 248, calc(var(--flare-intensity, 0) * 0.08)) 100%)`,
          mixBlendMode: 'overlay',
        }}
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 relative z-10 max-w-5xl"
      >
        <div className="lg:col-span-7">
          <p className="text-xs uppercase tracking-[0.32em] text-text-secondary mb-6">
            {MANIFIESTO.kicker}
          </p>
          <h2
            className="text-[clamp(2.4rem,5.8vw,5.4rem)] leading-[1.04] font-semibold leading-none tracking-tight text-text-main mb-6"
          >
            {MANIFIESTO.title}
            <SquareCursor className="ml-1" />
          </h2>
          <p className="text-sm text-text-secondary/80 mb-10 font-light tracking-widest uppercase max-w-lg">
            {MANIFIESTO.note}
          </p>
        </div>
      </motion.div>
    </section>
  )
}
