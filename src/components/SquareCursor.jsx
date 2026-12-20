/**
 * Componente inline para el cuadrado final sólido (■).
 * Usa la utilidad editorial square-cursor (display: inline-block, line-height 1).
 */
export function SquareCursor({ className = '' }) {
  return (
    <span
      className={`square-cursor inline-block ${className}`}
      aria-hidden="true"
    >
      ■
    </span>
  )
}
