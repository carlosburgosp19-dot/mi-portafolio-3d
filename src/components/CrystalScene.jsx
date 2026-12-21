import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const L_POS = [[-0.62, 0.62, -0.22], [-0.62, -0.62, -0.22], [0.62, -0.62, -0.22], [0.62, -0.62, 1.02]]
const H_POS = [[1.25, 1.05, -0.65], [-1.12, 0.42, 0.3], [0.72, -0.88, 0.98], [-1.32, -0.32, -0.62]]
const D_POS = [[0, 0, 0], [3.9, -1.9, -3.4], [-4.1, -1.3, -3.8], [3.1, 2.3, -4.2]]
const CORES = [0x09273f, 0x330d20, 0x332108, 0x1a1842]
const PAL = [
  [0x38bdf8, 0xa78bfa, 0xfbbf24],
  [0xf43f5e, 0x38bdf8, 0xfbbf24],
  [0xfbbf24, 0xf43f5e, 0x38bdf8],
  [0x818cf8, 0x38bdf8, 0xf43f5e],
]

const VERT = `varying vec3 vN, vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
gl_Position = projectionMatrix * mv; }`

const FRAG = `uniform float uOpacity; uniform vec3 uA, uB, uC; varying vec3 vN, vV;
void main(){ vec3 n = normalize(vN), v = normalize(vV);
float rim = max(1.0 - clamp(abs(dot(n,v)),0.0,1.0), 0.0001);
float f = pow(rim,2.4), s = pow(rim,5.5);
vec3 p = mix(mix(uA,uB,clamp(n.x*0.5+0.5,0.0,1.0)), uC, clamp(n.y*0.5+0.5,0.0,1.0)*0.5);
gl_FragColor = vec4(p*(f*0.85)+vec3(0.86,0.92,1.0)*(s*1.05), clamp((f*0.55+s*0.7)*uOpacity,0.0,1.0)); }`

function CssFallback({ className = '' }) {
  const cubes = [[-45, -45, 0, '#38bdf8'], [-45, 45, 0, '#f43f5e'], [45, 45, 0, '#fbbf24'], [45, 45, 90, '#818cf8']]
  const faces = ['translateZ(41px)', 'rotateY(180deg) translateZ(41px)', 'rotateY(90deg) translateZ(41px)', 'rotateY(-90deg) translateZ(41px)', 'rotateX(90deg) translateZ(41px)', 'rotateX(-90deg) translateZ(41px)']
  return (
    <div className={`fixed inset-0 z-[1] w-screen h-screen pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      <style>{`@keyframes cSpin{0%{transform:rotateX(-20deg) rotateY(-28deg)}50%{transform:rotateX(-12deg) rotateY(152deg) translateY(-14px)}100%{transform:rotateX(-20deg) rotateY(332deg)}}`}</style>
      <div className="absolute left-1/2 bottom-[14%] -translate-x-1/2 md:left-auto md:bottom-auto md:right-[14%] md:top-[42%] md:translate-x-0 md:-translate-y-1/2" style={{ perspective: '1100px' }}>
        <div style={{ position: 'relative', width: 82, height: 82, transformStyle: 'preserve-3d', animation: 'cSpin 22s linear infinite' }}>
          {cubes.map(([x, y, z, c], i) => (
            <div key={i} style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translate3d(${x}px,${y}px,${z}px)` }}>
              {faces.map((tr, j) => (
                <div key={j} style={{ position: 'absolute', inset: 0, transform: tr, borderRadius: 14, border: `1.5px solid ${c}`, opacity: 0.3, background: 'linear-gradient(135deg,rgba(255,255,255,0.12),rgba(14,22,38,0.28))' }} />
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
  const matsRef = useRef({ outer: [], back: [], core: [], fresnel: [] })
  const mouseRef = useRef({ x: 0, y: 0 })
  const targetMouseRef = useRef({ x: 0, y: 0 })
  const [useFallback, setUseFallback] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let disposed = false, lost = false
    let renderer = null, scene = null, camera = null, group = null
    let pmrem = null, envRT = null, roomEnv = null, outerGeo = null, coreGeo = null, dom = null, ro = null
    let width = container.clientWidth || window.innerWidth
    let height = container.clientHeight || window.innerHeight
    let maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    let visible = !document.hidden, lastFrame = 0, lastFlare = -1

    const fine = window.matchMedia('(pointer: fine)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cores = navigator.hardwareConcurrency
    const mem = navigator.deviceMemory
    const saveData = Boolean(navigator.connection?.saveData)
    const ultraLow = reduced || saveData || (cores && cores <= 4) || (mem && mem <= 2)
    const lite = ultraLow || coarse || width < 768 || (mem && mem <= 4)
    const maxDpr = ultraLow ? 1 : lite ? 1.25 : 2
    const minFrameMs = ultraLow ? 33 : 15

    const tCam = new THREE.Vector3(0, 0, 7.2), tLook = new THREE.Vector3(), curLook = new THREE.Vector3()
    const tGroup = new THREE.Vector3(), tPos = new THREE.Vector3(), tScale = new THREE.Vector3(1, 1, 1)
    const unitV = new THREE.Vector3(1, 1, 1), gScaleV = new THREE.Vector3(1, 1, 1)
    const t0 = performance.now()
    const lerp = THREE.MathUtils.lerp

    const lerpOp = (i, o, b, c, f, k) => {
      const m = matsRef.current
      if (m.outer[i]) m.outer[i].opacity = lerp(m.outer[i].opacity, o, k)
      if (m.back[i]) m.back[i].opacity = lerp(m.back[i].opacity, b, k)
      if (m.core[i]) m.core[i].opacity = lerp(m.core[i].opacity, c, k)
      if (m.fresnel[i]) m.fresnel[i].uniforms.uOpacity.value = lerp(m.fresnel[i].uniforms.uOpacity.value, f, k)
      const cu = cubesRef.current[i]
      if (cu) cu.visible = Math.max(m.outer[i]?.opacity || 0, m.fresnel[i]?.uniforms.uOpacity.value || 0) > 0.008
    }

    const animate = (now = performance.now()) => {
      if (disposed || lost || !renderer || !scene || !camera || !group) return
      rafRef.current = requestAnimationFrame(animate)
      if (!visible) { lastFrame = 0; return }
      if (lastFrame && now - lastFrame < minFrameMs) return
      const dt = lastFrame ? Math.min(50, now - lastFrame) : 16.67
      lastFrame = now
      const ak = (k) => 1 - Math.pow(1 - k, dt / 16.67)

      const t = Math.min(1, Math.max(0, window.scrollY / maxS))
      const aspect = width / Math.max(1, height)
      const compact = aspect < 1 || width < 768
      const halfW = 7.2 * Math.tan(THREE.MathUtils.degToRad(20)) * aspect
      const ax = compact ? 0 : Math.min(2.15, halfW * 0.46)
      const ay = compact ? -0.7 : 0
      const baseS = compact ? Math.min(0.74, Math.max(0.48, halfW * 0.42)) : Math.min(1.06, Math.max(0.78, halfW * 0.245))

      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * ak(0.08)
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * ak(0.08)
      const el = reduced ? 0 : (now - t0) * 0.001

      const oOp = compact ? 0.12 : 0.16, bOp = compact ? 0.06 : 0.08
      const cOp = compact ? 0.10 : 0.14, fOp = compact ? 0.45 : 0.56
      let fov = 40, flare = 0

      if (t <= 0.25) {
        tGroup.set(ax, ay + Math.sin(el * 1.1) * 0.1, 0)
        tCam.set(0, 0, 7.2); tLook.set(0, 0, 0); fov = 40
        cubesRef.current.forEach((cu, i) => {
          tPos.set(...L_POS[i]); cu.position.lerp(tPos, ak(0.08))
          cu.rotation.set(el * 0.18 + i * 0.05, el * 0.24 + i * 0.04, 0)
          cu.scale.lerp(unitV, ak(0.08)); lerpOp(i, oOp, bOp, cOp, fOp, ak(0.08))
        })
      } else if (t <= 0.48) {
        const ease = 1 - Math.pow(1 - (t - 0.25) / 0.23, 3)
        tGroup.set(ax * (1 - 0.42 * ease), 0.05, 0)
        tCam.set(0, 0.25, 7.6); tLook.set(0, 0, 0); fov = 40
        cubesRef.current.forEach((cu, i) => {
          const [lx, ly, lz] = L_POS[i], [hx, hy, hz] = H_POS[i]
          tPos.set(lerp(lx, hx, ease), lerp(ly, hy, ease), lerp(lz, hz, ease))
          cu.position.lerp(tPos, ak(0.09))
          cu.rotation.set(el * 0.3 + i * 0.65, el * 0.38 + i * 0.5, el * 0.18 + i * 0.35)
          cu.scale.lerp(unitV, ak(0.08)); lerpOp(i, oOp * 0.75, bOp * 0.75, cOp * 0.75, fOp * 0.78, ak(0.08))
        })
      } else if (t <= 0.65) {
        flare = Math.pow(Math.sin(((t - 0.48) / 0.17) * Math.PI), 3)
        tGroup.set(ax * 0.35, 0, 0)
        tCam.set(ax * 0.25, 0.15, 4.9); tLook.set(ax * 0.25, 0, 0); fov = 31
        cubesRef.current.forEach((cu, i) => {
          const [hx, hy, hz] = H_POS[i]
          tPos.set(hx * 0.85, hy * 0.85, hz * 0.85); cu.position.lerp(tPos, ak(0.07))
          cu.rotation.set(el * 0.42 + i * 0.7, el * 0.52 + i * 0.55, el * 0.22 + i * 0.4)
          cu.scale.lerp(unitV, ak(0.08)); lerpOp(i, oOp * 0.85, bOp * 0.85, cOp * 0.85, fOp * 0.85, ak(0.08))
        })
      } else {
        tGroup.set(0, compact ? -0.9 : -0.45, 0)
        tCam.set(0, 0.2, 7.0); tLook.set(0, -0.25, 0); fov = 42
        cubesRef.current.forEach((cu, i) => {
          tPos.set(...D_POS[i]); cu.position.lerp(tPos, ak(0.06))
          const st = i === 0 ? 1.15 : 0.35; tScale.set(st, st, st); cu.scale.lerp(tScale, ak(0.06))
          lerpOp(i, i === 0 ? oOp * 0.78 : 0, i === 0 ? bOp * 0.78 : 0, i === 0 ? cOp * 0.78 : 0, i === 0 ? fOp * 0.78 : 0, ak(0.06))
          if (cu.visible) cu.rotation.set(el * 0.28 + i * 0.4, el * 0.36 + i * 0.3, el * 0.14)
        })
      }

      group.position.lerp(tGroup, ak(0.07))
      gScaleV.set(baseS, baseS, baseS); group.scale.lerp(gScaleV, ak(0.08))
      const pRotY = fine && !reduced ? mouseRef.current.x * 0.14 : 0
      const pRotX = fine && !reduced ? mouseRef.current.y * 0.1 : 0
      group.rotation.y = lerp(group.rotation.y, -0.42 + pRotY, ak(0.06))
      group.rotation.x = lerp(group.rotation.x, 0.24 + pRotX, ak(0.06))
      camera.position.lerp(tCam, ak(0.06)); curLook.lerp(tLook, ak(0.06)); camera.lookAt(curLook)
      if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = lerp(camera.fov, fov, ak(0.06)); camera.updateProjectionMatrix() }

      const fRound = Math.round(flare * 1000) / 1000
      if (fRound !== lastFlare) { lastFlare = fRound; document.documentElement.style.setProperty('--flare-intensity', fRound.toFixed(3)) }
      renderer.render(scene, camera)
    }

    const updateBounds = () => { maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight) }
    const onMove = (e) => {
      if (!fine || reduced) return
      targetMouseRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      targetMouseRef.current.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    }
    const onResize = () => {
      if (!camera || !renderer) return
      width = container.clientWidth || window.innerWidth
      height = container.clientHeight || window.innerHeight
      updateBounds()
      if (!width || !height) return
      camera.aspect = width / height; camera.updateProjectionMatrix()
      renderer.setSize(width, height); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
    }
    const onVis = () => { visible = !document.hidden; if (visible) lastFrame = 0 }
    const onLost = (e) => { e.preventDefault(); lost = true; if (rafRef.current) cancelAnimationFrame(rafRef.current) }
    const onRestored = () => { lost = false; lastFrame = 0; if (!disposed) rafRef.current = requestAnimationFrame(animate) }

    try {
      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.1, 100)
      camera.position.set(0, 0, 7.2); camera.lookAt(0, 0, 0)
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !ultraLow, powerPreference: lite ? 'low-power' : 'default' })
      renderer.setSize(width, height); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18
      renderer.setClearColor(0x0a0a0c, 0)
      dom = renderer.domElement
      Object.assign(dom.style, { display: 'block', width: '100%', height: '100%', pointerEvents: 'none' })
      dom.setAttribute('aria-hidden', 'true'); container.appendChild(dom)
      dom.addEventListener('webglcontextlost', onLost); dom.addEventListener('webglcontextrestored', onRestored)

      if (!lite) {
        try {
          pmrem = new THREE.PMREMGenerator(renderer); roomEnv = new RoomEnvironment()
          envRT = pmrem.fromScene(roomEnv, 0.04); scene.environment = envRT.texture
          if ('environmentIntensity' in scene) scene.environmentIntensity = 1.6
        } catch (err) { console.warn('CrystalScene: PMREM omitido', err) }
      }

      const env = scene.environment || null
      const pbr = (o) => new THREE.MeshPhysicalMaterial({ transparent: true, iridescence: 1, envMap: env, depthWrite: false, ...o })
      outerGeo = new RoundedBoxGeometry(1.18, 1.18, 1.18, lite ? 3 : 6, 0.19)
      if (!lite) coreGeo = new RoundedBoxGeometry(0.84, 0.84, 0.84, 4, 0.13)
      group = new THREE.Group(); group.rotation.set(0.24, -0.42, 0); scene.add(group)
      cubesRef.current = []; matsRef.current = { outer: [], back: [], core: [], fresnel: [] }

      for (let i = 0; i < 4; i++) {
        const cu = new THREE.Group(); cu.position.set(...L_POS[i])
        const outerM = lite
          ? new THREE.MeshStandardMaterial({ color: '#8aa2cc', transparent: true, opacity: 0.16, metalness: 0.35, roughness: 0.14, emissive: CORES[i], emissiveIntensity: 0.42, depthWrite: false })
          : pbr({ color: '#8aa2cc', opacity: 0.16, metalness: 0.08, roughness: 0.05, ior: 1.52, reflectivity: 0.9, clearcoat: 0.9, clearcoatRoughness: 0.04, iridescenceIOR: 1.48, iridescenceThicknessRange: [180, 580], envMapIntensity: 1.55, emissive: '#0a1222', emissiveIntensity: 0.1 })
        const [cA, cB, cC] = PAL[i]
        const fresM = new THREE.ShaderMaterial({ uniforms: { uOpacity: { value: 0.56 }, uA: { value: new THREE.Color(cA) }, uB: { value: new THREE.Color(cB) }, uC: { value: new THREE.Color(cC) } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
        if (!lite) {
          const backM = pbr({ color: '#1b2c4a', opacity: 0.08, metalness: 0.3, roughness: 0.14, iridescenceIOR: 1.45, iridescenceThicknessRange: [180, 560], envMapIntensity: 1.2, side: THREE.BackSide })
          const coreM = pbr({ color: '#0e1726', opacity: 0.14, metalness: 0.15, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.15, iridescence: 0.85, iridescenceIOR: 1.42, envMapIntensity: 1.1, emissive: CORES[i], emissiveIntensity: 0.38 })
          const m0 = new THREE.Mesh(outerGeo, backM); m0.renderOrder = 0
          const m1 = new THREE.Mesh(coreGeo, coreM); m1.renderOrder = 1
          cu.add(m0, m1); matsRef.current.back.push(backM); matsRef.current.core.push(coreM)
        }
        const m2 = new THREE.Mesh(outerGeo, outerM); m2.renderOrder = 2
        const m3 = new THREE.Mesh(outerGeo, fresM); m3.renderOrder = 3
        cu.add(m2, m3); group.add(cu)
        cubesRef.current.push(cu); matsRef.current.outer.push(outerM); matsRef.current.fresnel.push(fresM)
      }

      const addL = (l, x, y, z) => { l.position.set(x, y, z); scene.add(l) }
      if (lite) {
        scene.add(new THREE.AmbientLight(0xffffff, 0.85))
        addL(new THREE.DirectionalLight(0xffffff, 2.2), 3, 6, 5)
        addL(new THREE.DirectionalLight(0x38bdf8, 1.4), -4, 2, 3)
        addL(new THREE.DirectionalLight(0xf43f5e, 1.0), 4, -2, 2)
      } else {
        scene.add(new THREE.AmbientLight(0xffffff, 0.7))
        addL(new THREE.DirectionalLight(0xffffff, 2.4), 3, 6, 5)
        addL(new THREE.DirectionalLight(0xdbeafe, 1.5), -4, 2, -5)
        addL(new THREE.PointLight(0x38bdf8, 34, 26, 1.5), -4.2, 2.5, 4)
        addL(new THREE.PointLight(0xf43f5e, 30, 26, 1.5), 5, -2.5, 4)
        addL(new THREE.PointLight(0xfbbf24, 26, 26, 1.5), 0, 4.5, -3)
      }

      if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(updateBounds); ro.observe(document.body) }
      window.addEventListener('mousemove', onMove, { passive: true })
      window.addEventListener('resize', onResize)
      document.addEventListener('visibilitychange', onVis)
      console.info('CrystalScene mode: webgl', { tier: ultraLow ? 'ultra-low' : lite ? 'lite' : 'full', dpr: Math.min(window.devicePixelRatio || 1, maxDpr) })
      rafRef.current = requestAnimationFrame(animate)
    } catch (err) {
      console.error('CrystalScene init error — activando fallback CSS:', err)
      setUseFallback(true)
    }

    return () => {
      disposed = true; if (rafRef.current) cancelAnimationFrame(rafRef.current); ro?.disconnect()
      window.removeEventListener('resize', onResize); window.removeEventListener('mousemove', onMove)
      document.removeEventListener('visibilitychange', onVis)
      if (dom) { dom.removeEventListener('webglcontextlost', onLost); dom.removeEventListener('webglcontextrestored', onRestored) }
      document.documentElement.style.setProperty('--flare-intensity', '0')
      if (group) cubesRef.current.forEach((cu) => group.remove(cu))
      Object.values(matsRef.current).forEach((arr) => arr.forEach((m) => m?.dispose()))
      cubesRef.current = []; matsRef.current = { outer: [], back: [], core: [], fresnel: [] }
      coreGeo?.dispose(); outerGeo?.dispose(); envRT?.dispose(); pmrem?.dispose(); roomEnv?.dispose?.()
      renderer?.dispose(); renderer?.renderLists?.dispose?.()
      if (dom && dom.parentNode === container) container.removeChild(dom)
    }
  }, [])

  if (useFallback) return <CssFallback className={className} />
  return <div ref={containerRef} className={`fixed inset-0 z-[1] w-screen h-screen pointer-events-none ${className}`} aria-hidden="true" />
}