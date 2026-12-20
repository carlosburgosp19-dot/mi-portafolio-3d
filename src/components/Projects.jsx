import { PROJECTS } from '../data/content'

export function Projects() {
  return (
    <section id="proyectos" className="relative z-10 py-24 px-6 border-y border-border-fine/60">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-14 gap-4">
          <h2 className="text-heading-2 leading-none">Proyectos</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="group relative p-6 border border-border-fine/40 rounded-lg hover:border-white/30 transition-colors"
            >
              <div className="aspect-[4/5] mb-4 rounded-lg bg-[linear-gradient(135deg,#1a1a1e_0%,#0a0a0c_100%)] border border-border-fine/60 flex items-center justify-center overflow-hidden">
                <span className="text-[10px] uppercase tracking-widest text-text-secondary/50 rotate-[-12deg]">
                  {project.category}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-text-main mb-2 tracking-tight group-hover:text-text-main transition-colors">
                {project.title}
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                {project.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
