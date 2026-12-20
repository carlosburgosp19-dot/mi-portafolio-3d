import { SERVICES } from '../data/content'

export function Services() {
  return (
    <section id="servicios" className="relative z-10 py-24 px-6 border-y border-border-fine/60">
      <div className="max-w-[1440px] mx-auto">
        <h2 className="text-heading-2 mb-12 leading-none">Servicios</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {SERVICES.map((service) => (
            <article
              key={service.title}
              className="p-6 border border-border-fine/40 rounded-lg hover:border-white/30 transition-colors"
            >
              <h3 className="text-sm font-semibold text-text-main mb-3 tracking-tight">
                {service.title}
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                {service.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
