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
      className={`inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.025em] uppercase text-[#9a9a9a] hover:text-[#ffffff] transition-colors cursor-pointer bg-transparent border-0 p-1 ${className}`}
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
              enabled ? 'bg-[#8052ff]' : 'bg-[#9a9a9a]'
            }`}
            style={
              enabled
                ? { animation: `eqBar 0.9s ease-in-out ${idx * 0.16}s infinite` }
                : { transform: 'scaleY(0.35)' }
            }
          />
        ))}
      </span>
      <span className="hidden sm:inline">{enabled ? 'SONIDO' : 'AUDIO'}</span>
    </button>
  )
}