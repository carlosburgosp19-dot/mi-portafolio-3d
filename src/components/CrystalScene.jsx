import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const L_SHAPE_OFFSETS = [
  [-0.56, 0.56, -0.2],
  [-0.56, -0.56, -0.2],
  [0.56, -0.56, -0.2],
  [0.56, -0.56, 0.92],
]

const HELIX_OFFSETS = [
  [1.05, 0.95, -0.6],
  [-0.95, 0.35, 0.25],
  [0.6, -0.75, 0.85],
  [-1.15, -0.25, -0.55],
]

const DISPERSE_OFFSETS = [
  [0, 0, 0],
  [3.6, -1.8, -3.2],
  [-3.8, -1.2, -3.6],
  [2.8, 2.2, -4.0],
]

const BORDER_COLORS = [0x38bdf8, 0xf43f5e, 0xfbbf24, 0x818cf8]

function CssCrystalFallback({ className = '' }) {
  const cubes = [
    { x: '-38px', y: '-38px', z: '0px', border: 'rgba(56,189,248,0.75)', glow: 'rgba(56,189,248,0.22)' },
    { x: '-38px', y: '38px', z: '0px', border: 'rgba(244,63,94,0.72)', glow: 'rgba(244,63,94,0.20)' },
    { x: '38px', y: '38px', z: '0px', border: 'rgba(251,191,36,0.70)', glow: 'rgba(251,191,36,0.18)' },
    { x: '38px', y: '38px', z: '76px', border: 'rgba(129,140,248,0.75)', glow: 'rgba(129,140,248,0.22)' },
  ]
  const size = 68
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
                    borderRadius: '10px',
                    border: `1.5px solid ${cube.border}`,
                    background: `linear-gradient(135deg, ${cube.glow} 0%, rgba(16,24,40,0.48) 100%)`,
                    boxShadow: `inset 0 0 18px ${cube.glow}, 0 0 14px ${cube.glow}`,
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
  const materialsRef = useRef([])
  const edgeMaterialsRef = useRef([])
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
    let geometry = null
    let edgesGeo = null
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
    const startTime = performance.now()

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
      const heroAnchorX = isCompact ? 0 : Math.min(2.05, visibleHalfWidth * 0.44)
      const heroAnchorY = isCompact ? -0.7 : 0
      const baseScale = isCompact
        ? Math.min(0.62, Math.max(0.42, visibleHalfWidth * 0.36))
        : Math.min(0.92, Math.max(0.68, visibleHalfWidth * 0.21))

      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * 0.08
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * 0.08

      const elapsed = prefersReduced ? 0 : (performance.now() - startTime) * 0.001
      const baseBodyOpacity = isCompact ? 0.5 : 0.55
      const baseEdgeOpacity = 0.92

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

        cubesRef.current.forEach((mesh, i) => {
          const [ox, oy, oz] = L_SHAPE_OFFSETS[i]
          targetMeshPos.set(ox, oy, oz)
          mesh.position.lerp(targetMeshPos, 0.08)
          mesh.rotation.set(
            elapsed * 0.18 + i * 0.05,
            elapsed * 0.24 + i * 0.04,
            0,
          )
          mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.08)
          materialsRef.current[i].opacity = THREE.MathUtils.lerp(
            materialsRef.current[i].opacity,
            baseBodyOpacity,
            0.08,
          )
          edgeMaterialsRef.current[i].opacity = THREE.MathUtils.lerp(
            edgeMaterialsRef.current[i].opacity,
            baseEdgeOpacity,
            0.08,
          )
        })
      } else if (t <= 0.48) {
        // Fase 2: ADN — hélice desplegada
        const p = (t - 0.25) / 0.23
        const ease = 1 - Math.pow(1 - p, 3)

        targetGroupPos.set(heroAnchorX * (1 - 0.42 * ease), 0.05, 0)
        targetCamPos.set(0, 0.25, 7.6)
        targetLookAt.set(0, 0, 0)
        targetFov = 40

        cubesRef.current.forEach((mesh, i) => {
          const [lx, ly, lz] = L_SHAPE_OFFSETS[i]
          const [hx, hy, hz] = HELIX_OFFSETS[i]
          targetMeshPos.set(
            THREE.MathUtils.lerp(lx, hx, ease),
            THREE.MathUtils.lerp(ly, hy, ease),
            THREE.MathUtils.lerp(lz, hz, ease),
          )
          mesh.position.lerp(targetMeshPos, 0.09)
          mesh.rotation.set(
            elapsed * 0.3 + i * 0.65,
            elapsed * 0.38 + i * 0.5,
            elapsed * 0.18 + i * 0.35,
          )
          mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.08)
          materialsRef.current[i].opacity = THREE.MathUtils.lerp(
            materialsRef.current[i].opacity,
            baseBodyOpacity,
            0.08,
          )
          edgeMaterialsRef.current[i].opacity = THREE.MathUtils.lerp(
            edgeMaterialsRef.current[i].opacity,
            baseEdgeOpacity,
            0.08,
          )
        })
      } else if (t <= 0.65) {
        // Fase 3: Transición óptica — zoom suave y flare breve
        const p = (t - 0.48) / 0.17
        flareIntensity = Math.pow(Math.sin(p * Math.PI), 3)

        targetGroupPos.set(heroAnchorX * 0.35, 0, 0)
        targetCamPos.set(heroAnchorX * 0.25, 0.15, 4.9)
        targetLookAt.set(heroAnchorX * 0.25, 0, 0)
        targetFov = 31

        cubesRef.current.forEach((mesh, i) => {
          const [hx, hy, hz] = HELIX_OFFSETS[i]
          targetMeshPos.set(hx * 0.85, hy * 0.85, hz * 0.85)
          mesh.position.lerp(targetMeshPos, 0.07)
          mesh.rotation.set(
            elapsed * 0.42 + i * 0.7,
            elapsed * 0.52 + i * 0.55,
            elapsed * 0.22 + i * 0.4,
          )
          mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.08)
          materialsRef.current[i].opacity = THREE.MathUtils.lerp(
            materialsRef.current[i].opacity,
            baseBodyOpacity,
            0.08,
          )
          edgeMaterialsRef.current[i].opacity = THREE.MathUtils.lerp(
            edgeMaterialsRef.current[i].opacity,
            baseEdgeOpacity,
            0.08,
          )
        })
      } else {
        // Fase 4: Servicios y resto — 1 cubo principal, otros se alejan y vuelven si subes
        targetGroupPos.set(0, isCompact ? -0.9 : -0.45, 0)
        targetCamPos.set(0, 0.2, 7.0)
        targetLookAt.set(0, -0.25, 0)
        targetFov = 42

        cubesRef.current.forEach((mesh, i) => {
          const [dx, dy, dz] = DISPERSE_OFFSETS[i]
          targetMeshPos.set(dx, dy, dz)
          mesh.position.lerp(targetMeshPos, 0.06)

          const sTarget = i === 0 ? 1.15 : 0.35
          mesh.scale.lerp(new THREE.Vector3(sTarget, sTarget, sTarget), 0.06)

          const bodyTarget = i === 0 ? baseBodyOpacity : 0
          const edgeTarget = i === 0 ? baseEdgeOpacity : 0
          materialsRef.current[i].opacity = THREE.MathUtils.lerp(
            materialsRef.current[i].opacity,
            bodyTarget,
            0.06,
          )
          edgeMaterialsRef.current[i].opacity = THREE.MathUtils.lerp(
            edgeMaterialsRef.current[i].opacity,
            edgeTarget,
            0.06,
          )

          mesh.rotation.set(
            elapsed * 0.28 + i * 0.4,
            elapsed * 0.36 + i * 0.3,
            elapsed * 0.14,
          )
        })
      }

      group.position.lerp(targetGroupPos, 0.07)
      group.scale.lerp(new THREE.Vector3(baseScale, baseScale, baseScale), 0.08)

      const pointerRotY = isFinePointer && !prefersReduced ? mouseRef.current.x * 0.14 : 0
      const pointerRotX = isFinePointer && !prefersReduced ? mouseRef.current.y * 0.1 : 0
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, -0.42 + pointerRotY, 0.06)
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, 0.24 + pointerRotX, 0.06)

      camera.position.lerp(targetCamPos, 0.06)
      currentLookAt.lerp(targetLookAt, 0.06)
      camera.lookAt(currentLookAt)
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.06)
        camera.updateProjectionMatrix()
      }

      document.documentElement.style.setProperty(
        '--flare-intensity',
        flareIntensity.toFixed(3),
      )

      renderer.render(scene, camera)
    }

    const onMouseMove = (event) => {
      if (!isFinePointer || prefersReduced) return
      targetMouseRef.current.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      targetMouseRef.current.y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    }

    const onResize = () => {
      if (!container || !camera || !renderer) return
      width = container.clientWidth || window.innerWidth
      height = container.clientHeight || window.innerHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    }

    const onVisibilityChange = () => {
      isVisible = !document.hidden
    }

    const onContextLost = (event) => {
      event.preventDefault()
      isContextLost = true
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }

    const onContextRestored = () => {
      isContextLost = false
      if (!disposed) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    try {
      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.1, 100)
      camera.position.set(0, 0, 7.2)
      camera.lookAt(0, 0, 0)

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'default',
      })
      renderer.setSize(width, height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.3
      renderer.setClearColor(0x0a0a0c, 0)

      dom = renderer.domElement
      dom.style.display = 'block'
      dom.style.width = '100%'
      dom.style.height = '100%'
      dom.style.pointerEvents = 'none'
      dom.setAttribute('aria-hidden', 'true')
      container.appendChild(dom)

      dom.addEventListener('webglcontextlost', onContextLost)
      dom.addEventListener('webglcontextrestored', onContextRestored)

      try {
        pmremGenerator = new THREE.PMREMGenerator(renderer)
        roomEnvironment = new RoomEnvironment()
        envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04)
        scene.environment = envRenderTarget.texture
        if ('environmentIntensity' in scene) {
          scene.environmentIntensity = 1.6
        }
      } catch (envErr) {
        console.warn('CrystalScene: entorno PMREM omitido, usando luces directas.', envErr)
      }

      geometry = new RoundedBoxGeometry(1.05, 1.05, 1.05, 6, 0.11)
      edgesGeo = new THREE.EdgesGeometry(geometry, 15)

      group = new THREE.Group()
      group.rotation.set(0.24, -0.42, 0)
      scene.add(group)

      cubesRef.current = []
      materialsRef.current = []
      edgeMaterialsRef.current = []

      for (let i = 0; i < 4; i++) {
        const material = new THREE.MeshPhysicalMaterial({
          color: '#1b2842',
          transparent: true,
          opacity: 0.55,
          metalness: 0.3,
          roughness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          iridescence: 1.0,
          iridescenceIOR: 1.45,
          envMap: scene.environment || null,
          envMapIntensity: 1.8,
          emissive: '#0e1b33',
          emissiveIntensity: 0.45,
          depthWrite: false,
          side: THREE.DoubleSide,
        })

        const mesh = new THREE.Mesh(geometry, material)
        const [ox, oy, oz] = L_SHAPE_OFFSETS[i]
        mesh.position.set(ox, oy, oz)

        const borderMat = new THREE.LineBasicMaterial({
          color: BORDER_COLORS[i % BORDER_COLORS.length],
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
        })
        const edges = new THREE.LineSegments(edgesGeo, borderMat)
        edges.scale.set(1.015, 1.015, 1.015)
        edges.renderOrder = 1
        mesh.add(edges)

        group.add(mesh)
        cubesRef.current.push(mesh)
        materialsRef.current.push(material)
        edgeMaterialsRef.current.push(borderMat)
      }

      scene.add(new THREE.AmbientLight(0xffffff, 0.7))

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
      keyLight.position.set(3, 6, 5)
      scene.add(keyLight)

      const lightCyan = new THREE.PointLight(0x38bdf8, 35, 25, 1.5)
      lightCyan.position.set(-4, 2.5, 4)
      scene.add(lightCyan)

      const lightMagenta = new THREE.PointLight(0xf43f5e, 35, 25, 1.5)
      lightMagenta.position.set(5, -2.5, 4)
      scene.add(lightMagenta)

      const lightAmber = new THREE.PointLight(0xfbbf24, 30, 25, 1.5)
      lightAmber.position.set(0, 4.5, -3)
      scene.add(lightAmber)

      window.addEventListener('mousemove', onMouseMove, { passive: true })
      window.addEventListener('resize', onResize)
      document.addEventListener('visibilitychange', onVisibilityChange)

      const gl = renderer.getContext?.()
      console.info('CrystalScene mode: webgl', {
        width,
        height,
        contextLost: Boolean(gl?.isContextLost?.()),
      })

      rafRef.current = requestAnimationFrame(animate)
    } catch (initErr) {
      console.error('CrystalScene init error — activando fallback CSS:', initErr)
      setUseFallback(true)
    }

    return () => {
      disposed = true
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('visibilitychange', onVisibilityChange)

      if (dom) {
        dom.removeEventListener('webglcontextlost', onContextLost)
        dom.removeEventListener('webglcontextrestored', onContextRestored)
      }

      if (group) {
        cubesRef.current.forEach((mesh) => group.remove(mesh))
      }
      materialsRef.current.forEach((mat) => mat.dispose())
      edgeMaterialsRef.current.forEach((mat) => mat.dispose())
      cubesRef.current = []
      materialsRef.current = []
      edgeMaterialsRef.current = []

      if (edgesGeo) edgesGeo.dispose()
      if (geometry) geometry.dispose()
      if (envRenderTarget) envRenderTarget.dispose()
      if (pmremGenerator) pmremGenerator.dispose()
      if (roomEnvironment && typeof roomEnvironment.dispose === 'function') {
        roomEnvironment.dispose()
      }
      if (renderer) {
        renderer.dispose()
        renderer.renderLists?.dispose?.()
      }
      if (dom && dom.parentNode === container) {
        container.removeChild(dom)
      }
    }
  }, [])

  if (useFallback) {
    return <CssCrystalFallback className={className} />
  }

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-[1] w-screen h-screen pointer-events-none ${className}`}
      aria-hidden="true"
    />
  )
}