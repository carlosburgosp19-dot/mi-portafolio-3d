import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const L_SHAPE_OFFSETS = [
  [-0.62, 0.62, -0.22],
  [-0.62, -0.62, -0.22],
  [0.62, -0.62, -0.22],
  [0.62, -0.62, 1.02],
]

const HELIX_OFFSETS = [
  [1.25, 1.05, -0.65],
  [-1.12, 0.42, 0.3],
  [0.72, -0.88, 0.98],
  [-1.32, -0.32, -0.62],
]

const DISPERSE_OFFSETS = [
  [0, 0, 0],
  [3.9, -1.9, -3.4],
  [-4.1, -1.3, -3.8],
  [3.1, 2.3, -4.2],
]

const CORE_EMISSIVES = [0x09273f, 0x330d20, 0x332108, 0x1a1842]

const FRESNEL_PALETTES = [
  [0x38bdf8, 0xa78bfa, 0xfbbf24],
  [0xf43f5e, 0x38bdf8, 0xfbbf24],
  [0xfbbf24, 0xf43f5e, 0x38bdf8],
  [0x818cf8, 0x38bdf8, 0xf43f5e],
]

const FRESNEL_VERTEX = `
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const FRESNEL_FRAGMENT = `
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec3 n = normalize(vNormalView);
    vec3 v = normalize(vViewDir);
    float ndv = clamp(abs(dot(n, v)), 0.0, 1.0);
    float rimBase = max(1.0 - ndv, 0.0001);

    float fresnel = pow(rimBase, 2.1);
    float sharpRim = pow(rimBase, 4.8);

    float tx = clamp(n.x * 0.5 + 0.5, 0.0, 1.0);
    float ty = clamp(n.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 prism = mix(uColorA, uColorB, tx);
    prism = mix(prism, uColorC, ty * 0.5);

    vec3 glassHighlight = vec3(0.92, 0.96, 1.0);
    vec3 color = prism * (fresnel * 1.1) + glassHighlight * (sharpRim * 1.45);
    float alpha = clamp((fresnel * 0.72 + sharpRim * 0.85) * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`

function CssCrystalFallback({ className = '' }) {
  const cubes = [
    { x: '-45px', y: '-45px', z: '0px', border: 'rgba(186,230,253,0.68)', glow: 'rgba(56,189,248,0.28)' },
    { x: '-45px', y: '45px', z: '0px', border: 'rgba(254,205,211,0.64)', glow: 'rgba(244,63,94,0.24)' },
    { x: '45px', y: '45px', z: '0px', border: 'rgba(254,240,138,0.62)', glow: 'rgba(251,191,36,0.22)' },
    { x: '45px', y: '45px', z: '90px', border: 'rgba(199,210,254,0.68)', glow: 'rgba(129,140,248,0.28)' },
  ]
  const size = 82
  const half = size / 2
  const faces = [
    `translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ]

  return (
    <div
      className={`fixed inset-0 z-[1] w-screen h-screen pointer-events-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <style>{`
        @keyframes crystalFloatSpin {
          0% { transform: rotateX(-20deg) rotateY(-28deg) translateY(0px); }
          50% { transform: rotateX(-12deg) rotateY(152deg) translateY(-14px); }
          100% { transform: rotateX(-20deg) rotateY(332deg) translateY(0px); }
        }
      `}</style>
      <div
        className="absolute left-1/2 bottom-[14%] -translate-x-1/2 md:left-auto md:bottom-auto md:right-[14%] md:top-[42%] md:translate-x-0 md:-translate-y-1/2"
        style={{ perspective: '1100px' }}
      >
        <div
          style={{
            position: 'relative',
            width: `${size}px`,
            height: `${size}px`,
            transformStyle: 'preserve-3d',
            animation: 'crystalFloatSpin 22s linear infinite',
          }}
        >
          {cubes.map((cube, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                inset: 0,
                transformStyle: 'preserve-3d',
                transform: `translate3d(${cube.x}, ${cube.y}, ${cube.z})`,
              }}
            >
              {faces.map((transform, fIdx) => (
                <div
                  key={fIdx}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    transform,
                    borderRadius: '14px',
                    border: `2px solid ${cube.border}`,
                    background: `linear-gradient(135deg, rgba(255,255,255,0.22) 0%, ${cube.glow} 42%, rgba(14,22,38,0.62) 100%)`,
                    boxShadow: `inset 0 2px 6px rgba(255,255,255,0.28), inset 0 0 22px ${cube.glow}, 0 0 18px ${cube.glow}`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function CrystalScene({ className = '' }) {
  const containerRef = useRef(null)
  const rafRef = useRef(null)
  const cubesRef = useRef([])
  const outerMaterialsRef = useRef([])
  const backMaterialsRef = useRef([])
  const coreMaterialsRef = useRef([])
  const fresnelMaterialsRef = useRef([])
  const mouseRef = useRef({ x: 0, y: 0 })
  const targetMouseRef = useRef({ x: 0, y: 0 })
  const [useFallback, setUseFallback] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let disposed = false
    let renderer = null
    let scene = null
    let camera = null
    let pmremGenerator = null
    let envRenderTarget = null
    let roomEnvironment = null
    let group = null
    let outerGeometry = null
    let coreGeometry = null
    let dom = null

    let width = container.clientWidth || window.innerWidth
    let height = container.clientHeight || window.innerHeight
    let isFinePointer = window.matchMedia('(pointer: fine)').matches
    let prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let isVisible = !document.hidden
    let isContextLost = false

    const targetCamPos = new THREE.Vector3(0, 0, 7.2)
    const targetLookAt = new THREE.Vector3(0, 0, 0)
    const currentLookAt = new THREE.Vector3(0, 0, 0)
    const targetGroupPos = new THREE.Vector3(0, 0, 0)
    const targetMeshPos = new THREE.Vector3(0, 0, 0)
    const unitScaleVec = new THREE.Vector3(1, 1, 1)
    const targetScaleVec = new THREE.Vector3(1, 1, 1)
    const groupScaleVec = new THREE.Vector3(1, 1, 1)
    const startTime = performance.now()

    const applyLayerOpacity = (index, outerTarget, backTarget, coreTarget, fresnelTarget, alphaLerp) => {
      outerMaterialsRef.current[index].opacity = THREE.MathUtils.lerp(
        outerMaterialsRef.current[index].opacity,
        outerTarget,
        alphaLerp,
      )
      backMaterialsRef.current[index].opacity = THREE.MathUtils.lerp(
        backMaterialsRef.current[index].opacity,
        backTarget,
        alphaLerp,
      )
      coreMaterialsRef.current[index].opacity = THREE.MathUtils.lerp(
        coreMaterialsRef.current[index].opacity,
        coreTarget,
        alphaLerp,
      )
      fresnelMaterialsRef.current[index].uniforms.uOpacity.value = THREE.MathUtils.lerp(
        fresnelMaterialsRef.current[index].uniforms.uOpacity.value,
        fresnelTarget,
        alphaLerp,
      )
    }

    const animate = () => {
      if (disposed || isContextLost || !renderer || !scene || !camera || !group) return
      rafRef.current = requestAnimationFrame(animate)
      if (!isVisible) return

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      const t = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      const aspect = width / Math.max(1, height)
      const isCompact = aspect < 1.0 || width < 768

      const visibleHalfHeight = 7.2 * Math.tan(THREE.MathUtils.degToRad(40) / 2)
      const visibleHalfWidth = visibleHalfHeight * aspect
      const heroAnchorX = isCompact ? 0 : Math.min(2.15, visibleHalfWidth * 0.46)
      const heroAnchorY = isCompact ? -0.7 : 0
      const baseScale = isCompact
        ? Math.min(0.74, Math.max(0.48, visibleHalfWidth * 0.42))
        : Math.min(1.06, Math.max(0.78, visibleHalfWidth * 0.245))

      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * 0.08
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * 0.08

      const elapsed = prefersReduced ? 0 : (performance.now() - startTime) * 0.001
      const baseOuterOpacity = isCompact ? 0.38 : 0.44
      const baseBackOpacity = isCompact ? 0.18 : 0.22
      const baseCoreOpacity = isCompact ? 0.48 : 0.54
      const baseFresnelOpacity = 1.0

      let targetFov = 40
      let flareIntensity = 0

      if (t <= 0.25) {
        // Fase 1: Hero — bloque en L
        targetGroupPos.set(
          heroAnchorX,
          heroAnchorY + Math.sin(elapsed * 1.1) * 0.1,
          0,
        )
        targetCamPos.set(0, 0, 7.2)
        targetLookAt.set(0, 0, 0)
        targetFov = 40

        cubesRef.current.forEach((cubeUnit, i) => {
          const [ox, oy, oz] = L_SHAPE_OFFSETS[i]
          targetMeshPos.set(ox, oy, oz)
          cubeUnit.position.lerp(targetMeshPos, 0.08)
          cubeUnit.rotation.set(
            elapsed * 0.18 + i * 0.05,
            elapsed * 0.24 + i * 0.04,
            0,
          )
          cubeUnit.scale.lerp(unitScaleVec, 0.08)
          applyLayerOpacity(i, baseOuterOpacity, baseBackOpacity, baseCoreOpacity, baseFresnelOpacity, 0.08)
        })
      } else if (t <= 0.48) {
        // Fase 2: ADN — hélice desplegada
        const p = (t - 0.25) / 0.23
        const ease = 1 - Math.pow(1 - p, 3)

        targetGroupPos.set(heroAnchorX * (1 - 0.42 * ease), 0.05, 0)
        targetCamPos.set(0, 0.25, 7.6)
        targetLookAt.set(0, 0, 0)
        targetFov = 40

        cubesRef.current.forEach((cubeUnit, i) => {
          const [lx, ly, lz] = L_SHAPE_OFFSETS[i]
          const [hx, hy, hz] = HELIX_OFFSETS[i]
          targetMeshPos.set(
            THREE.MathUtils.lerp(lx, hx, ease),
            THREE.MathUtils.lerp(ly, hy, ease),
            THREE.MathUtils.lerp(lz, hz, ease),
          )
          cubeUnit.position.lerp(targetMeshPos, 0.09)
          cubeUnit.rotation.set(
            elapsed * 0.3 + i * 0.65,
            elapsed * 0.38 + i * 0.5,
            elapsed * 0.18 + i * 0.35,
          )
          cubeUnit.scale.lerp(unitScaleVec, 0.08)
          applyLayerOpacity(i, baseOuterOpacity, baseBackOpacity, baseCoreOpacity, baseFresnelOpacity, 0.08)
        })
      } else if (t <= 0.65) {
        // Fase 3: Transición óptica — zoom suave y flare breve
        const p = (t - 0.48) / 0.17
        flareIntensity = Math.pow(Math.sin(p * Math.PI), 3)

        targetGroupPos.set(heroAnchorX * 0.35, 0, 0)
        targetCamPos.set(heroAnchorX * 0.25, 0.15, 4.9)
        targetLookAt.set(heroAnchorX * 0.25, 0, 0)
        targetFov = 31

        cubesRef.current.forEach((cubeUnit, i) => {
          const [hx, hy, hz] = HELIX_OFFSETS[i]
          targetMeshPos.set(hx * 0.85, hy * 0.85, hz * 0.85)
          cubeUnit.position.lerp(targetMeshPos, 0.07)
          cubeUnit.rotation.set(
            elapsed * 0.42 + i * 0.7,
            elapsed * 0.52 + i * 0.55,
            elapsed * 0.22 + i * 0.4,
          )
          cubeUnit.scale.lerp(unitScaleVec, 0.08)
          applyLayerOpacity(i, baseOuterOpacity, baseBackOpacity, baseCoreOpacity, baseFresnelOpacity, 0.08)
        })
      } else {
        // Fase 4: Servicios y resto — 1 cubo principal, otros se alejan y vuelven si subes
        targetGroupPos.set(0, isCompact ? -0.9 : -0.45, 0)
        targetCamPos.set(0, 0.2, 7.0)
        targetLookAt.set(0, -0.25, 0)
        targetFov = 42

        cubesRef.current.forEach((cubeUnit, i) => {
          const [dx, dy, dz] = DISPERSE_OFFSETS[i]
          targetMeshPos.set(dx, dy, dz)
          cubeUnit.position.lerp(targetMeshPos, 0.06)

          const sTarget = i === 0 ? 1.15 : 0.35
          targetScaleVec.set(sTarget, sTarget, sTarget)
          cubeUnit.scale.lerp(targetScaleVec, 0.06)

          applyLayerOpacity(
            i,
            i === 0 ? baseOuterOpacity : 0,
            i === 0 ? baseBackOpacity : 0,
            i === 0 ? baseCoreOpacity : 0,
            i === 0 ? baseFresnelOpacity : 0,
            0.06,
          )

          cubeUnit.rotation.set(
            elapsed * 0.28 + i * 0.4,
            elapsed * 0.36 + i * 0.3,
            elapsed * 0.14,
          )
        })
      }

      group.position.lerp(targetGroupPos, 0.07)
      groupScaleVec.set(baseScale, baseScale, baseScale)
      group.scale.lerp(groupScaleVec, 0.08)

      const pointerRotY = isFinePointer && !prefersReduced ? mouseRef.