/**
 * Capa overlay fija con grano/ruido cinematográfico muy sutil.
 * pointer-events-native: no interfiere con la interacción.
 * Opacidad ~0.04 sobre toda la pantalla.
 */
export function FilmGrain() {
  return (
    <svg
      className="hidden md:block fixed inset-0 w-full h-full pointer-events-none opacity-4 z-[3] mix-blend-overlay"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="film-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.7"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0"
          />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter="url(#film-grain)" />
    </svg>
  )
}
