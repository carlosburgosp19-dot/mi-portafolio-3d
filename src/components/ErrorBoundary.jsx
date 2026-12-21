import React from 'react'

/**
 * ErrorBoundary simple: si un hijo lanza (ej. WebGL fallido en CrystalScene),
 * registra el error en consola y renderiza un fallback visual 3D hecho en CSS puro
 * para que el resto del portafolio siga visible y nunca quede en negro.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, info: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('CrystalScene error:', error, errorInfo)
    this.setState({ info: errorInfo })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="fixed inset-0 z-[1] pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          {/* Fallback 3D en CSS puro: cubos translúcidos biselados */}
          <div
            className="absolute inset-0 w-[200vw] h-[200vw] -translate-x-1/2 -translate-y-1/2"
            style={{
              perspective: '1200px',
              transformStyle: 'preserve-3d',
            }}
          >
            {['cian', 'magenta', 'ambar'].map((color, i) => (
              <div
                key={color}
                className="absolute top-1/2 left-1/2 w-32 h-32 -translate-x-1/2 -translate-y-1/2"
                style={{
                  transformStyle: 'preserve-3d',
                  animation: `float${i + 1} 6s ease-in-out infinite`,
                  transform: `rotateX(${20 + i * 10}deg) rotateY(${30 + i * 15}deg) rotateZ(${10 + i * 20}deg)`,
                }}
              >
                <div
                  className="absolute inset-0 border border-white/20 rounded-lg"
                  style={{
                    background:
                      color === 'cian'
                        ? 'linear-gradient(135deg, rgba(86,182,255,0.25), rgba(86,182,255,0.05))'
                        : color === 'magenta'
                        ? 'linear-gradient(135deg, rgba(255,79,154,0.25), rgba(255,79,154,0.05))'
                        : 'linear-gradient(135deg, rgba(255,186,107,0.25), rgba(255,186,107,0.05))',
                    backdropFilter: 'blur(8px)',
                    transform: 'translateZ(-60px)',
                    borderRadius: '12px',
                    boxShadow:
                      color === 'cian'
                        ? '0 0 40px rgba(86,182,255,0.15)'
                        : color === 'magenta'
                        ? '0 0 40px rgba(255,79,154,0.15)'
                        : '0 0 40px rgba(255,186,107,0.15)',
                  }}
                />
              </div>
            ))}
          </div>
          <style>
            {`
              @keyframes float1 {
                0%, 100% { transform: translate(-50%, -50%) rotateX(20deg) rotateY(30deg) rotateZ(10deg); }
                50% { transform: translate(-50%, -40%) rotateX(20deg) rotateY(30deg) rotateZ(10deg); }
              }
              @keyframes float2 {
                0%, 100% { transform: translate(-50%, -50%) rotateX(30deg) rotateY(45deg) rotateZ(30deg); }
                50% { transform: translate(-50%, -45%) rotateX(30deg) rotateY(45deg) rotateZ(30deg); }
              }
              @keyframes float3 {
                0%, 100% { transform: translate(-50%, -50%) rotateX(10deg) rotateY(50deg) rotateZ(50deg); }
                50% { transform: translate(-50%, -55%) rotateX(10deg) rotateY(50deg) rotateZ(50deg); }
              }
            `}
          </style>
        </div>
      )
    }

    return this.props.children
  }
}
