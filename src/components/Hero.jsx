import { useState, useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HERO, CONTACT_BLOCK } from '../data/content'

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
      className="relative z-10 min-h-[100svh] flex items-center px-6 pt-28 pb-24 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-12 items-center"
      >
        <div className="lg:col-span-6">
          <h1 className="text-display mb-10">
            {HERO.titleLine1}
            <br />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                className="block text-[#ffffff]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                key={currentWord}
              >
                {currentWord}
              </motion.span>
            </AnimatePresence>
          </h1>

          <p className="text-nav-label text-[#ffb829] mb-4">
            {HERO.kicker}
          </p>
          <p className="text-body-light text-[#ffffff] max-w-[480px] mb-10">
            {HERO.valueProposition}
          </p>

          <a
            href={CONTACT_BLOCK.ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="pill-primary"
          >
            {CONTACT_BLOCK.cta}
          </a>
        </div>
        <div className="lg:col-span-6 hidden lg:block" />
      </motion.div>
    </section>
  )
}