import { motion } from 'framer-motion'
import { SquareCursor } from './SquareCursor'
import { ADN } from '../data/content'

export function AdnSection() {
  return (
    <section
      id="enfoque"
      className="relative z-10 min-h-[85svh] flex items-center px-6 py-28 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-12 items-center"
      >
        <div className="lg:col-span-5 hidden lg:block" />
        <div className="lg:col-span-7">
          <p className="text-nav-label text-[#ffb829] mb-4">
            {ADN.kicker}
          </p>
          <h2 className="text-heading-1 mb-6">
            {ADN.title}
            <SquareCursor className="ml-2" />
          </h2>
          <p className="text-body-light text-[#bdbdbd] max-w-[520px]">
            {ADN.microText}
          </p>
        </div>
      </motion.div>
    </section>
  )
}