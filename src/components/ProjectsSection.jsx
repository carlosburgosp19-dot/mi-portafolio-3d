import { motion } from 'framer-motion'
import { PROJECTS, TECHNOLOGIES, CAPABILITIES } from '../data/content'
import { SquareCursor } from './SquareCursor'

export function ProjectsSection() {
  return (
    <section
      id="proyectos"
      className="relative z-10 min-h-[100svh] flex items-center px-6 py-28 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
        className="w-full max-w-[1280px] mx-auto"
      >
        <div className="max-w-[780px] mb-20">
          <h2 className="text-heading-2">
            Un proceso poco convencional genera resultados distintos
            <SquareCursor className="ml-2" />
          </h2>
        </div>

        <div className="space-y-16">
          {PROJECTS.map((project) => (
            <motion.div
              key={project.title}
              whileHover={{ x: 6 }}
              transition={{ duration: 0.2 }}
              className="grid md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-5">
                <span className="text-[12px] uppercase tracking-[0.025em] text-[#8052ff] block mb-2">
                  {project.role}
                </span>
                <h3 className="text-[27px] font-normal leading-tight text-[#ffffff]">
                  {project.title}
                </h3>
              </div>
              <div className="md:col-span-7 space-y-2">
                <p className="text-body-light text-[#bdbdbd] max-w-[520px]">
                  {project.description}
                </p>
                <p className="text-[12px] uppercase tracking-[0.025em] text-[#ffb829]">
                  {project.stack}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-24">
          <p className="text-[12px] uppercase tracking-[0.025em] text-[#9a9a9a] mb-8">
            Tecnologías · Capacidades
          </p>
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            {[...TECHNOLOGIES, ...CAPABILITIES].map((item) => (
              <span
                key={item}
                className="text-[14px] font-semibold uppercase tracking-[0.025em] text-[#9a9a9a] hover:text-[#ffffff] transition-colors"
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