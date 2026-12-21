import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useSectionProgress } from '../hooks/useSectionProgress'

/**
 * CrystalScene — escena 3D óptica/prisma con Three.js vanilla (sin R3F).
 * Canvas fixed, trasparente, detrás de la tipografía (z-[1]).
 * Coreografía sincronizada con las alturas REALES de las secciones.
 *
 * Fases (basadas en progress global 0-1 a través de las secciones rastreadas):
 *   Fase 1 (0.00 - 0.25): Hero      — bloque en L, lado derecho, rotación lenta
 *   Fase 2 (0.25 - 0.45): ADN       — desmontaje en hélice centro-derecha
 *   Fase 3 (0.45 - 0.62): Transición— zoom al borde biselado + flare cromático breve
 *   Fase 4 (0.62 - 1.00): Servicios — 1 cubo iridiscente centro-inferior, los demás se alejan
 */
export function CrystalScene({
  className = '',
  sectionIds = ['inicio', 'enfoque', 'manifiesto', 'servicios'],
}) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const rafRef = useRef(null)
  const groupRef = useRef(null)
  const cubesRef = useRef([])
  const materialsRef = useRef([])
  const geoRef = useRef(null)

  const mouseRef = useRef({ x: 0, y: 0 })
  const targetMouseRef = useRef({ x: 0, y: 0 })
  const isMobileRef = useRef(window.innerWidth < 768)
  const isFinePointerRef = useRef(window.matchMedia('(pointer: fine)').matches)
  const prefersReducedRef = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const visibilityRef = useRef(!document.hidden)

  const { progress } = useSectionProgress(sectionIds)

  /* --------------------------------------------------------------
     Curva de flare elegante y breve (~0.8s de recorrido)
  -------------------------------------------------------------- */
  const flareIntensity = (() => {
    if (progress < 0.45 || progress > 0.62) return 0
    const p = (progress - 0.45) / 0.17
    return Math.pow(Math.sin(p * Math.PI), 3)
  })()

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    /* ----------------------------------------------------------
       Fallback si WebGL no está disponible (lanza para que ErrorBoundary
       renderice el fallback CSS 3D puro)
    ---------------------------------------------------------- */
    let webglAvailable = true
    try {
      // eslint-disable-next-line no-unused-expressions
      new THREE.WebGLRenderer({ canvas, alpha: true })
    } catch {
      webglAvailable = false
    }

    if (!webglAvailable) {
      console.info(
        'CrystalScene mode:',
        'css-fallback',
        'dims:',
        container.clientWidth,
        'x',
        container.clientHeight,
      )
      throw new Error('WebGL no disponible en este navegador')
    }

    let renderer
    let scene
    let camera
    let pmremGenerator
    let envRenderTarget
    let roomEnvironment

    try {
      /* ----------------------------------------------------------
         1. Escena / Cámara / Renderer
      ---------------------------------------------------------- */
      scene = new THREE.Scene()

      const width = container.clientWidth || window.innerWidth
      const height = container.clientHeight || window.innerHeight
      const aspect = width / height || 1

      camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 100)
      camera.position.set(0, 0, 7.5)
      camera.lookAt(0, 0, 0)

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'default',
      })
      renderer.setSize(width, height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.25
      renderer.setClearColor(0x0a0a0c, 0)

      // Asegurar que el DOM del renderer tenga dimensiones y visibilidad reales
      const dom = renderer.domElement
      dom.style.display = 'block'
      dom.style.width = '100%'
      dom.style.height = '100%'

      // Adjuntar el DOM del renderer al contenedor React
      container.appendChild(dom)

      // Manejo de contexto WebGL perdido
      canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault()
        cancelAnimationFrame(rafRef.current)
      })
      canvas.addEventListener('webglcontextrestored', () => {
        rafRef.current = requestAnimationFrame(animate)
      })

      /* ----------------------------------------------------------
         2. Entorno de estudio (PMREM + RoomEnvironment)
         try/catch independiente: si falla, seguimos con luces sólidas
      ---------------------------------------------------------- */
      try {
        pmremGenerator = new THREE.PMREMGenerator(renderer)
        pmremGenerator.compileEquirectangularShader()

        roomEnvironment = new RoomEnvironment() // sin argumentos
        envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04)
        scene.environment = envRenderTarget.texture
        scene.environmentIntensity = 1.8
      } catch (envErr) {
        console.warn(
          'Entorno PMREM no disponible, usando luces sólidas:',
          envErr,
        )
      }

      /* ----------------------------------------------------------
         3. Material óptico (sin transmission alta para no desaparecer)
      ---------------------------------------------------------- */
      const createMaterial = () => {
        const m = new THREE.MeshPhysicalMaterial({
          color: '#1b2235',
          transparent: true,
          opacity: isMobileRef.current ? 0.45 : 0.48,
          metalness: 0.25,
          roughness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          iridescence: 1.0,
          iridescenceIOR: 1.4,
          envMap: scene.environment,
          envMapIntensity: 1.8,
          emissive: '#0c1528',
          emissiveIntensity: 0.35,
          depthWrite: false,
          side: THREE.DoubleSide,
        })

        // No usar dispersion (propiedad experimental que puede romper el material)
        return m
      }

      /* ----------------------------------------------------------
         4. Geometría y 4 cubos biselados + bordes EdgesGeometry
      ---------------------------------------------------------- */
      const radius = isMobileRef.current ? 0.05 : 0.11
      const detail = isMobileRef.current ? 6 : 8
      const geometry = new RoundedBoxGeometry(1.25, 1.25, 1.25, detail, radius)
      geoRef.current = geometry

      const edgesGeo = new THREE.EdgesGeometry(geometry, 15)

      const group = new THREE.Group()
      scene.add(group)
      groupRef.current = group

      // Posición del grupo: lado derecho en desktop, centro-inferior en móvil
      const groupX = isMobileRef.current ? 0 : 1.9
      const groupY = isMobileRef.current ? -0.3 : 0.1
      const groupZ = isMobileRef.current ? -1.5 : 0
      const groupScale = isMobileRef.current ? 0.7 : 1
      group.position.set(groupX, groupY, groupZ)
      group.scale.set(groupScale, groupScale, groupScale)

      const borderColors = [0x38bdf8, 0xf43f5e, 0xfbbf24] // cian, magenta, ámbar

      for (let i = 0; i < 4; i++) {
        const material = createMaterial()
        materialsRef.push(material)

        const mesh = new THREE.Mesh(geometry, material)
        mesh.castShadow = true
        mesh.receiveShadow = true

        const borderColor = borderColors[i % borderColors.length]
        const borderMat = new THREE.LineBasicMaterial({
          color: borderColor,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
        })
        const edges = new THREE.LineSegments(edgesGeo, borderMat)
        edges.scale.set(1.02, 1.02, 1.02)
        edges.renderOrder = 1
        mesh.add(edges)

        group.add(mesh)
        cubesRef.push(mesh)
      }

      /* ----------------------------------------------------------
         5. Iluminación coloreada intensa + ambiental
      ---------------------------------------------------------- */
      const ambient = new THREE.AmbientLight(0xffffff, 0.35)
      scene.add(ambient)

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.5)
      dirLight.position.set(2, 5, 3)
      scene.add(dirLight)

      const lightCyan = new THREE.PointLight(0x38bdf8, 3.0, 20)
      lightCyan.position.set(-4, 2, 3)
      scene.add(lightCyan)

      const lightMagenta = new THREE.PointLight(0xf43f5e, 3.0, 20)
      lightMagenta.position.set(4, -2, 3)
      scene.add(lightMagenta)

      const lightAmber = new THREE.PointLight(0xfbbf24, 3.0, 20)
      lightAmber.position.set(0, 4, -4)
      scene.add(lightAmber)

      /* ----------------------------------------------------------
         6. Parallax de mouse (solo puntero fino)
      ---------------------------------------------------------- */
      const onMouseMove = (event) => {
        if (!isFinePointerRef.current || prefersReducedRef.current) return
        const nx = (event.clientX / window.innerWidth) * 2 - 1
        const ny = (event.clientY / window.innerHeight) * 2 - 1
        targetMouseRef.current = { x: nx, y: ny }
      }
      window.addEventListener('mousemove', onMouseMove, { passive: true })

      /* ----------------------------------------------------------
         7. Resize
      ---------------------------------------------------------- */
      const onResize = () => {
        const w = container.clientWidth || window.innerWidth
        const h = container.clientHeight || window.innerHeight
        if (!w || !h) return
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        isMobileRef.current = w < 768
      }
      window.addEventListener('resize', onResize)

      /* ----------------------------------------------------------
         8. Pausa por pestaña oculta
      ---------------------------------------------------------- */
      const onVisibilityChange = () => {
        visibilityRef.current = !document.hidden
      }
      document.addEventListener('visibilitychange', onVisibilityChange)

      /* ----------------------------------------------------------
         9. Bucle de render con coreografía por fase
      ---------------------------------------------------------- */
      const animate = () => {
        if (!visibilityRef.current) {
          rafRef.current = requestAnimationFrame(animate)
          return
        }
        rafRef.current = requestAnimationFrame(animate)

        // Progreso protegido contra NaN y división por 0
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        )
        const targetProgress = Math.min(
          1,
          Math.max(0, window.scrollY / maxScroll),
        )
        const t = targetProgress
        const s = isMobileRef.current ? 0.65 : 1

        mouseRef.current.x +=
          (targetMouseRef.current.x - mouseRef.current.x) * 0.1
        mouseRef.current.y +=
          (targetMouseRef.current.y - mouseRef.current.y) * 0.1

        const reduced = prefersReducedRef.current
        const time = reduced ? 0 : Date.now()

        /* -------- Fase 1: 0.00 - 0.25 (Hero) — bloque en L, lado derecho -------- */
        if (t <= 0.25) {
          const floatY = Math.sin(time * 0.0015) * 0.08 * s
          const slowRot = time * 0.0004

          const phase1 = [
            { x: 2.4, y: 0.7, z: -0.6 },
            { x: 2.4, y: -0.1, z: -0.6 },
            { x: 2.4, y: -0.1, z: 0.6 },
            { x: 3.2, y: -0.1, z: 0.6 },
          ]

          cubesRef.forEach((mesh, i) => {
            const pos = phase1[i]
            mesh.position.set(
              reduced ? pos.x * s : pos.x * s + Math.cos(slowRot + i) * 0.04,
              reduced ? pos.y * s : pos.y * s + floatY,
              reduced ? pos.z * s : pos.z * s + Math.sin(slowRot + i) * 0.04,
            )
            if (!reduced) {
              mesh.rotation.set(
                slowRot + i * 0.5,
                slowRot * 0.6 + i * 0.4,
                slowRot * 0.4 + i * 0.6,
              )
            }
            mesh.scale.set(s, s, s)
          })

          camera.position.lerp(new THREE.Vector3(3, 1.5, 5), 0.05)
          camera.lookAt(2.8, 0, 0)
        }

        /* -------- Fase 2: 0.25 - 0.45 (ADN) — desmontaje hélice -------- */
        else if (t <= 0.45) {
          const helix = [
            { x: 1.2, y: 1.0, z: -1.2 },
            { x: -1.0, y: 0.4, z: 0.0 },
            { x: 0.6, y: -0.8, z: 1.2 },
            { x: -1.4, y: -0.2, z: -0.8 },
          ]
          const start = [
            { x: 2.4, y: 0.7, z: -0.6 },
            { x: 2.4, y: -0.1, z: -0.6 },
            { x: 2.4, y: -0.1, z: 0.6 },
            { x: 3.2, y: -0.1, z: 0.6 },
          ]

          cubesRef.forEach((mesh, i) => {
            const sp = start[i]
            const hp = helix[i]
            const p = (t - 0.25) / 0.20
            const ease = 1 - Math.pow(1 - p, 3)
            mesh.position.set(
              THREE.MathUtils.lerp(sp.x * s, hp.x * s, ease),
              THREE.MathUtils.lerp(sp.y * s, hp.y * s, ease),
              THREE.MathUtils.lerp(sp.z * s, hp.z * s, ease),
            )
            if (!reduced) {
              mesh.rotation.set(
                mesh.rotation.x + 0.015,
                mesh.rotation.y + 0.02,
                mesh.rotation.z + 0.01,
              )
            }
            mesh.scale.set(s, s, s)
          })

          camera.position.lerp(new THREE.Vector3(0.5, 0.5, 5.5), 0.05)
          camera.lookAt(0.5, 0, 0)
        }

        /* -------- Fase 3: 0.45 - 0.62 (Transición óptica) -------- */
        else if (t <= 0.62) {
          const targetCam = new THREE.Vector3(2.2, 0.2, 2.6)
          camera.position.lerp(targetCam, 0.06)
          camera.lookAt(2.4, 0, 0.2)
          camera.fov = THREE.MathUtils.lerp(camera.fov, 22, 0.05)
          camera.updateProjectionMatrix()

          const slowRot = time * 0.0006
          cubesRef.forEach((mesh, i) => {
            if (!reduced) {
              mesh.rotation.set(
                slowRot + i * 0.7,
                slowRot * 0.8 + i * 0.5,
                slowRot * 0.6 + i * 0.3,
              )
            }
            mesh.scale.set(s, s, s)
          })
        }

        /* -------- Fase 4: 0.62 - 1.00 (Servicios) — 1 cubo centro-inferior -------- */
        else {
          const p = (t - 0.62) / 0.38

          camera.position.lerp(new THREE.Vector3(0, 1, 6), 0.05)
          camera.lookAt(0, -1, 0)
          camera.fov = THREE.MathUtils.lerp(camera.fov, 45, 0.05)
          camera.updateProjectionMatrix()

          const slowRot = time * 0.0005

          cubesRef.forEach((mesh, i) => {
            if (i === 0) {
              mesh.position.set(
                THREE.MathUtils.lerp(mesh.position.x, 0, 0.05),
                THREE.MathUtils.lerp(mesh.position.y, -1.4 * s, 0.05),
                THREE.MathUtils.lerp(mesh.position.z, 0, 0.05),
              )
              if (!reduced) {
                mesh.rotation.set(slowRot, slowRot * 0.7, slowRot * 0.5)
              }
              mesh.scale.set(s, s, s)
            } else {
              mesh.position.set(
                mesh.position.x + (i - 1) * 0.05 * p,
                mesh.position.y - 0.03 * p,
                mesh.position.z - 1.2 * p,
              )
              const scaleTo = THREE.MathUtils.lerp(mesh.scale.x, 0.3, 0.05)
              mesh.scale.set(scaleTo, scaleTo, scaleTo)
              mesh.material.opacity = THREE.MathUtils.lerp(
                mesh.material.opacity,
                0,
                0.06,
              )
            }
          })
        }

        /* -------- Parallax global del grupo -------- */
        if (isFinePointerRef.current && !reduced && groupRef.current) {
          groupRef.current.rotation.y +=
            (mouseRef.current.x * 0.04 - groupRef.current.rotation.y) * 0.1
          groupRef.current.rotation.x +=
            (-mouseRef.current.y * 0.04 - groupRef.current.rotation.x) * 0.1
        }

        /* -------- Variable CSS para flare -------- */
        document.documentElement.style.setProperty(
          '--flare-intensity',
          flareIntensity.toFixed(3),
        )

        renderer.render(scene, camera)
      }

      rafRef.current = requestAnimationFrame(animate)

      console.info(
        'CrystalScene mode:',
        'webgl',
        'dims:',
        width,
        'x',
        height,
        'contextLost:',
        contextLost(renderer),
      )
    } catch (initErr) {
      console.error('CrystalScene init error:', initErr)
      throw initErr
    }

    /* ----------------------------------------------------------
       Helper: saber si el contexto WebGL se perdió
    ---------------------------------------------------------- */
    function contextLost(r) {
      try {
        return r && r.getContext && r.getContext('webgl')
          ? r.getContext('webgl').isContextLost()
          : false
      } catch {
        return false
      }
    }

    /* ----------------------------------------------------------
       10. Cleanup
    ---------------------------------------------------------- */
    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      canvas.removeEventListener('webglcontextlost', () => {})
      canvas.removeEventListener('webglcontextrestored', () => {})

      cubesRef.forEach((mesh) => {
        group.remove(mesh)
        if (mesh.material) mesh.material.dispose()
      })
      cubesRef.length = 0
      materialsRef.length = 0

      if (geoRef.current) geoRef.current.dispose()
      if (envRenderTarget) envRenderTarget.dispose()
      if (pmremGenerator) pmremGenerator.dispose()
      if (roomEnvironment && typeof roomEnvironment.dispose === 'function') {
        roomEnvironment.dispose()
      }
      if (renderer) {
        renderer.dispose()
        if (
          renderer.renderLists &&
          typeof renderer.renderLists.dispose === 'function'
        ) {
          renderer.renderLists.dispose()
        }
      }

      // Remover el DOM del renderer del contenedor
      if (container && renderer && renderer.domElement) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [sectionIds, progress, flareIntensity])

  return (
    <section className={`relative z-10 w-full overflow-hidden ${className}`}>
      <div
        ref={containerRef}
        className="fixed inset-0 w-screen h-screen pointer-events-none"
        style={{ zIndex: 0 }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block pointer-events-none"
          style={{ display: 'block', width: '100%', height: '100%' }}
          aria-hidden="true"
        />
      </div>
    </section>
  )
}
