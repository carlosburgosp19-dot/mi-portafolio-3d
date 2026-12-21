import { useState, useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HERO } from '../data/content'

export function Hero() {
  const [wordIndex, setWordIndex] = useState(0)

  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO.rotatingWords.length)
    }, 2800)
    return () => clearInterval(timer)
  }, [reduced])

  const currentWord = HERO.rotatingWords[wordIndex]

  return (
    <section
      id="inicio"
      className="relative z-10 min-h-[100svh] flex flex-col px-6 pt-20 pb-24 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 grid lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7">
          <p className="text-xs uppercase tracking-[0.32em] text-text-secondary mb-6">
            {HERO.kicker}
          </p>
          <h1 className="text-heading-1 mb-4 leading-none">
            {HERO.titleLine1}
            <br />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
              className="block text-text-main"
              initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              key={currentWord}
            >
              {currentWord}
            </motion.span>
            </AnimatePresence>
          </h1>
        </div>
        <div className="lg:col-span-5 flex flex-col justify-end lg:justify-start text-right lg:text-left">
          <p className="text-sm text-text-secondary leading-relaxed max-w-lg">
            {HERO.valueProposition}
          </p>
        </div>
      </motion.div>
    </section>
  )
}