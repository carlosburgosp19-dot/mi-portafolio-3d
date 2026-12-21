import { useSoundEffects } from '../hooks/useSoundEffects'

export function SoundToggle({ className = '' }) {
  const { enabled, supported, toggle } = useSoundEffects()

  if (!supported) return null

  return (
    <button
      type="button"
      data-sound-toggle
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Desactivar sonido' : 'Activar sonido'}
      title={enabled ? 'Silenciar efectos' : 'Activar efectos de sonido'}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/30 text-[10px] font-medium tracking-[0.18em] uppercase text-white/75 hover:text-white transition-colors cursor-pointer ${className}`}
    >
      <style>{`
        @keyframes eqBar {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
      `}</style>
      <span className="inline-flex items-end gap-[2px] h-2.5" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <span
            key={idx}
            className={`w-[2px] h-full rounded-full origin-bottom transition-colors ${
              enabled ? 'bg-sky-300' : 'bg-white/40'
            }`}
            style={
              enabled
                ? {
                    animation: `eqBar 0.9s ease-in-out ${idx * 0.16}s infinite`,
                  }
                : { transform: 'scaleY(0.35)' }
            }
          />
        ))}
      </span>
      <span className="hidden sm:inline">{enabled ? 'SONIDO' : 'AUDIO'}</span>
    </button>
  )
}