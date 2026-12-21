import { motion } from 'framer-motion'
import { PROJECTS, TECHNOLOGIES, CAPABILITIES } from '../data/content'
import { SquareCursor } from './SquareCursor'

export function ProjectsSection() {
  return (
    <section
      id="proyectos"
      className="relative z-10 min-h-[100svh] flex flex-col px-6 pt-16 pb-32 border-t border-white/10 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-14">
          <div className="lg:w-1/2">
            <h2 className="text-heading-2 mb-3 leading-none">
              Un proceso poco convencional genera resultados distintos{' '}
              <SquareCursor className="ml-1" />
            </h2>
          </div>
        </div>

        {/* Lista vertical de proyectos */}
        <div className="space-y-0">
          {PROJECTS.map((project) => (
            <motion.div
              key={project.title}
              whileHover={{ x: 8 }}
              transition={{ duration: 0.2 }}
              className="border-b border-white/10 pb-10 pt-8 last:border-0 last:pb-0 group"
            >
              <div className="flex flex-col md:flex-row md:items-baseline gap-4 mb-3">
                <h3 className="text-base font-semibold text-text-main group-hover:text-text-main transition-colors tracking-tight">
                  {project.title}
                </h3>
                <span className="text-[10px] uppercase tracking-widest text-text-secondary/60 ml-auto md:ml-0">
                  {project.role}
                </span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed max-w-md">
                {project.description}
              </p>
              <p className="text-[10px] uppercase tracking-widest text-text-secondary/40 mt-2">
                {project.stack}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Franja tecnologías / capacidades estilo logo wall */}
        <div className="mt-20 border-t border-white/10 pt-12">
          <p className="text-[10px] uppercase tracking-widest text-text-secondary mb-10">
            Tecnologías · Capacidades
          </p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-60 grayscale">
            {[...TECHNOLOGIES, ...CAPABILITIES].map((item) => (
              <span
                key={item}
                className="text-xs text-text-main/60 hover:text-text-main transition-colors"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
