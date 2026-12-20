import { SquareCursor } from './SquareCursor'
import { FOCUS } from '../data/content'

export function Focus() {
  return (
    <section id="enfoque" className="relative z-10 py-24 px-6">
      <div className="max-w-[720px] mx-auto">
        <p className="text-xs uppercase tracking-[0.32em] text-text-secondary mb-6">
          {FOCUS.kicker}
        </p>
        <h2 className="text-heading-2 mb-8 leading-none">{FOCUS.title}</h2>
        <p className="text-text-secondary leading-relaxed text-sm md:text-base mb-10">
          {FOCUS.text}
        </p>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[1rem] font-medium text-text-main tracking-tight">
            {FOCUS.cta}
          </span>
          <SquareCursor className="ml-0.5" />
        </div>
      </div>
    </section>
  )
}
