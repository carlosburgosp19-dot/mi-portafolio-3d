/**
 * Sutil viñeta cromática radial en las esquinas (azul/violeta/ámbar),
 * muy difuminada, opacidad máxima 0.12, fija detrás del contenido.
 */
export function ChromaticVignette() {
  const background =
    'radial-gradient(ellipse at top left, var(--vignette-blue) 0%, transparent 55%), ' +
    'radial-gradient(ellipse at top right, var(--vignette-purple) 0%, transparent 55%), ' +
    'radial-gradient(ellipse at bottom left, var(--vignette-amber) 0%, transparent 55%), ' +
    'radial-gradient(ellipse at bottom right, var(--vignette-purple) 0%, transparent 55%)'

  return (
    <div className="fixed inset-0 -z-10 z-[55] pointer-events-none" aria-hidden="true">
      <div
        className="absolute inset-0 w-[220vw] h-[220vw] -translate-x-1/2 -translate-y-1/2"
        style={{ background }}
      />
    </div>
  )
}
