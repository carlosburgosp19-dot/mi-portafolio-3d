import { useEffect, useRef } from 'react'

const REGION_COLORS = [
  '#ffffff', '#e0e7ff', '#c4b5fd', '#8052ff', '#a855f7', '#e040fb',
  '#ffb829', '#f97316', '#15846e', '#34d399', '#38bdf8', '#6366f1',
]
const COLOR_COUNT = REGION_COLORS.length

// posX / posY / scale / fade ajustados para dejar cada texto 100% libre
// mode: 0 = Cerebro, 1 = Dispersión, 2 = Bombilla, 3 = Tierra, 4 = Prisma
const SECTION_CONFIG = [
  { id: 'inicio', posX: 0.72, posY: 0.50, fade: 1.0, mode: 0, rotY: -0.25, scale: 0.42 },
  { id: 'enfoque', posX: 0.25, posY: 0.50, fade: 0.95, mode: 0, rotY: 0.55, scale: 0.40 },
  { id: 'manifiesto', posX: 0.50, posY: 0.50, fade: 0.34, mode: 1, rotY: 0.0, scale: 0.52 },
  { id: 'servicios', posX: 0.50, posY: 0.44, fade: 0.48, mode: 2, rotY: 0.12, scale: 0.46 },
  { id: 'proyectos', posX: 0.76, posY: 0.50, fade: 0.52, mode: 3, rotY: 0.0, scale: 0.52 },
  { id: 'contacto', posX: 0.65, posY: 0.62, fade: 0.78, mode: 4, rotY: 0.18, scale: 0.24 },
]

const lerp = (a, b, t) => a + (b - a) * t

function generateBrain(count) {
  const pts = []
  const pickColor = (x, y) => {
    if (y > 0.12 && x > 0.05) return Math.random() < 0.65 ? 6 : 7
    if (x < -0.25 && y < 0.05) return Math.random() < 0.55 ? 1 : 2
    if (y < -0.22) return Math.random() < 0.6 ? 3 : 4
    if (x > 0.22 && y < 0.05) return Math.random() < 0.55 ? 5 : 4
    if (y > 0.05 && x < 0.05) return Math.random() < 0.5 ? 10 : 1
    return Math.random() < 0.5 ? 3 : 11
  }
  const add = (n, fn) => {
    for (let i = 0; i < n; i++) {
      const p = fn()
      pts.push({ x: p.x, y: p.y, z: p.z, c: pickColor(p.x, p.y) })
    }
  }
  add(Math.round(count * 0.78), () => {
    const theta = Math.random() * Math.PI * 2
    const outline = Math.random() < 0.78
    const radial = outline ? 0.87 + Math.random() * 0.13 : Math.pow(Math.random(), 0.52) * 0.87
    let x = Math.cos(theta) * 0.94
    let y = Math.sin(theta) * 0.66 - 0.1
    if (y > 0.2) y = 0.2 + (y - 0.2) * 0.28
    if (x < -0.5) x *= 0.92
    if (x > 0.25 && y > -0.25) x *= 1.03
    y -= Math.exp(-Math.pow((x + 0.08) / 0.24, 2)) * (y > 0.05 ? 0.09 : 0)
    const fold = 1 + 0.03 * Math.sin(theta * 10 + x * 3) * Math.cos(y * 7)
    x *= radial * fold
    y *= radial * fold
    const side = Math.random() < 0.5 ? -1 : 1
    const zShell = Math.sqrt(Math.max(0.04, 1 - (x * x) / 1.08 - (y * y) / 0.78))
    return { x, y, z: side * (0.1 + zShell * 0.42 * (0.5 + Math.random() * 0.5)) }
  })
  add(Math.round(count * 0.14), () => {
    const u = Math.random() * Math.PI * 2
    const v = Math.acos(2 * Math.random() - 1)
    const r = Math.random() < 0.82 ? 0.86 + Math.random() * 0.14 : Math.pow(Math.random(), 0.5) * 0.86
    const stripe = 1 + 0.035 * Math.sin(Math.sin(v) * 18)
    return {
      x: 0.45 + Math.sin(v) * Math.cos(u) * 0.29 * r * stripe,
      y: 0.3 + Math.sin(v) * Math.sin(u) * 0.19 * r * stripe,
      z: Math.cos(v) * 0.27 * r,
    }
  })
  add(count - pts.length, () => {
    const h = Math.random()
    const a = Math.random() * Math.PI * 2
    const rad = 0.095 - h * 0.025 + (h < 0.3 ? 0.022 : 0)
    return { x: 0.12 + h * 0.14 + Math.cos(a) * rad, y: 0.26 + h * 0.48, z: Math.sin(a) * rad }
  })
  return pts.slice(0, count)
}

function generateScatter(count) {
  return Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 4.2,
    y: (Math.random() - 0.5) * 2.6,
    z: (Math.random() - 0.5) * 2.2,
    c: Math.floor(Math.random() * COLOR_COUNT),
  }))
}

function generateLightbulb(count) {
  const pts = []
  const bulbCount = Math.round(count * 0.78)
  const baseCount = count - bulbCount
  for (let i = 0; i < bulbCount; i++) {
    const t = Math.random()
    const angle = Math.random() * Math.PI * 2
    let r, y
    if (t < 0.72) {
      const phi = (t / 0.72) * Math.PI * 0.78
      r = Math.sin(phi) * 0.64
      y = -0.34 - Math.cos(phi) * 0.62
    } else {
      const nt = (t - 0.72) / 0.28
      r = lerp(0.41, 0.24, nt)
      y = lerp(0.14, 0.56, nt)
    }
    const shell = Math.random() < 0.85 ? 0.92 + Math.random() * 0.08 : Math.pow(Math.random(), 0.5) * 0.92
    const c = y < -0.35 ? (Math.random() < 0.6 ? 1 : 0) : y < 0.1 ? (Math.random() < 0.5 ? 2 : 3) : Math.random() < 0.55 ? 4 : 6
    pts.push({ x: Math.cos(angle) * r * shell, y, z: Math.sin(angle) * r * shell, c })
  }
  for (let i = 0; i < baseCount; i++) {
    const h = i / Math.max(1, baseCount)
    const angle = Math.random() * Math.PI * 2
    const groove = 1 + 0.08 * Math.sin(h * Math.PI * 7)
    const r = (h > 0.8 ? lerp(0.22, 0.08, (h - 0.8) / 0.2) : 0.23) * groove
    pts.push({ x: Math.cos(angle) * r, y: 0.58 + h * 0.34, z: Math.sin(angle) * r, c: Math.random() < 0.6 ? 6 : 7 })
  }
  return pts.slice(0, count)
}

function isLand(lat, lon) {
  if (lat < -68) return 'ice'
  if (lat > 62 && lon > -62 && lon < -18) return 'ice'
  if (lat > 52 && lat < 71 && lon > -162 && lon < -62) return 'land'
  if (lat > 30 && lat <= 52 && lon > -125 && lon < -68) return 'land'
  if (lat > 14 && lat <= 30 && lon > -114 && lon < -84) return 'land'
  if (lat > 8 && lat <= 16 && lon > -86 && lon < -76) return 'land'
  if (lat > -8 && lat <= 11 && lon > -79 && lon < -36) return 'land'
  if (lat > -26 && lat <= -8 && lon > -76 && lon < -38) return 'land'
  if (lat > -55 && lat <= -26 && lon > -74 && lon < -55 - (Math.abs(lat) - 26) * 0.36) return 'land'
  if (lat > 36 && lat < 70 && lon > -10 && lon < 38 && !(lat > 54 && lat < 60 && lon > 8 && lon < 20)) return 'land'
  if (lat > 12 && lat <= 36 && lon > -17 && lon < 48) return 'land'
  if (lat > -8 && lat <= 12 && lon > 9 && lon < 50) return 'land'
  if (lat > -35 && lat <= -8 && lon > 14 && lon < 38) return 'land'
  if (lat > 42 && lat < 73 && lon >= 38 && lon < 168) return 'land'
  if (lat > 20 && lat <= 42 && lon > 42 && lon < 126) return 'land'
  if (lat > 8 && lat <= 22 && lon > 72 && lon < 107) return 'land'
  if (lat > 28 && lat < 46 && lon >= 126 && lon < 146) return 'land'
  if (lat > -39 && lat < -12 && lon > 113 && lon < 153) return 'land'
  return 'ocean'
}

function generateEarth(count) {
  const pts = []
  const R = 0.92
  const cosT = Math.cos(0.24)
  const sinT = Math.sin(0.24)
  const rows = 46
  for (let rIdx = 0; rIdx < rows; rIdx++) {
    const lat = -82 + (rIdx / (rows - 1)) * 164
    const cols = Math.max(8, Math.round(Math.cos((lat * Math.PI) / 180) * 102))
    for (let cIdx = 0; cIdx < cols; cIdx++) {
      const lon = -180 + (cIdx / cols) * 360
      const region = isLand(lat, lon)
      if (region === 'ocean' && Math.random() > 0.04) continue
      const phi = ((90 - lat) * Math.PI) / 180
      const theta = ((lon + 115) * Math.PI) / 180
      const rx = -R * Math.sin(phi) * Math.cos(theta)
      const ry = R * Math.cos(phi)
      const rz = R * Math.sin(phi) * Math.sin(theta)
      let c = 10
      if (region === 'ice') c = 0
      else if (region === 'ocean') c = 11
      else if (lon < -30) c = lat > 12 ? 6 : 8
      else if (lat > 35 && lon < 40) c = 3
      else if (lat < 35 && lon < 50) c = 6
      else c = Math.random() < 0.5 ? 5 : 9
      pts.push({ x: rx * cosT - ry * sinT, y: rx * sinT + ry * cosT, z: rz, c })
    }
  }
  if (pts.length > count) {
    const step = pts.length / count
    return Array.from({ length: count }, (_, i) => pts[Math.floor(i * step)])
  }
  while (pts.length < count) {
    const src = pts[Math.floor(Math.random() * pts.length)]
    pts.push({ x: src.x + (Math.random() - 0.5) * 0.02, y: src.y + (Math.random() - 0.5) * 0.02, z: src.z + (Math.random() - 0.5) * 0.02, c: src.c })
  }
  return pts
}

function generatePrism(count) {
  return Array.from({ length: count }, (_, i) => {
    const half = i % 2 === 0 ? -1 : 1
    const u = Math.random()
    const v = Math.random() * u
    const y = lerp(-0.78, 0.78, u)
    const x = half * (0.04 + v * 0.72)
    const z = (Math.random() - 0.5) * 0.28 * (1 - Math.abs(y) * 0.5)
    return { x, y, z, c: half < 0 ? (y > 0 ? 6 : 7) : y > 0 ? 3 : 10 }
  })
}

// 1 cos + 1 sin por triángulo (3x más rápido en móvil y PC)
const S3_HALF = 0.8660254
function traceTriangle(ctx, x, y, size, angle) {
  const ca = Math.cos(angle) * size
  const sa = Math.sin(angle) * size
  const hCa = ca * 0.5
  const hSa = sa * 0.5
  const sCa = ca * S3_HALF
  const sSa = sa * S3_HALF
  ctx.moveTo(x + sa, y - ca)
  ctx.lineTo(x + sCa - hSa, y + sSa + hCa)
  ctx.lineTo(x - sCa - hSa, y - sSa + hCa)
  ctx.closePath()
}

export function CrystalScene() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const lowEnd = isTouch || (navigator.hardwareConcurrency || 4) <= 4
    let rafId = null
    let hidden = document.hidden
    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.25 : 1.5)

    const setSize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    setSize()

    const isMobile = width < 768
    const count = isMobile ? 700 : lowEnd ? 1200 : 1800
    const ambientCount = isMobile ? 28 : 65

    const shapes = [
      generateBrain(count),
      generateScatter(count),
      generateLightbulb(count),
      generateEarth(count),
      generatePrism(count),
    ]

    const particles = Array.from({ length: count }, (_, i) => ({
      x: shapes[0][i].x,
      y: shapes[0][i].y,
      z: shapes[0][i].z,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      size: (isMobile ? 1.65 : 1.35) + Math.random() * 1.75,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.012,
      phase: Math.random() * Math.PI * 2,
    }))

    const ambient = Array.from({ length: ambientCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0001,
      vy: (Math.random() - 0.5) * 0.0001,
      size: 2.2 + Math.random() * 3.2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.006,
      c: i % COLOR_COUNT,
    }))

    const backBuckets = Array.from({ length: COLOR_COUNT }, () => [])
    const frontBuckets = Array.from({ length: COLOR_COUNT }, () => [])
    const popBucket = []
    const ambientBuckets = Array.from({ length: COLOR_COUNT }, () => [])

    // Detectar sección solo al hacer scroll/resize (cero layout thrashing por frame)
    let activeConfig = SECTION_CONFIG[0]
    let scrollTicking = false
    const updateActiveSection = () => {
      scrollTicking = false
      const midY = height * 0.5
      let best = SECTION_CONFIG[0]
      let bestDist = Infinity
      for (let i = 0; i < SECTION_CONFIG.length; i++) {
        const cfg = SECTION_CONFIG[i]
        const el = document.getElementById(cfg.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        const dist = Math.abs(rect.top + rect.height * 0.5 - midY)
        if (dist < bestDist) {
          bestDist = dist
          best = cfg
        }
      }
      activeConfig = best
    }
    const onScroll = () => {
      if (!scrollTicking) {
        scrollTicking = true
        requestAnimationFrame(updateActiveSection)
      }
    }
    updateActiveSection()

    let t = 0
    let curPosX = 0.72
    let curPosY = 0.5
    let curFade = 1.0
    let curRotY = -0.25
    let curScale = 0.42
    const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, active: false }

    const onMove = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.nx = (e.clientX / Math.max(1, width)) * 2 - 1
      mouse.ny = (e.clientY / Math.max(1, height)) * 2 - 1
      mouse.active = true
    }
    const onLeave = () => {
      mouse.active = false
      mouse.x = -9999
      mouse.y = -9999
    }
    const onResize = () => {
      setSize()
      updateActiveSection()
    }
    const onVisibility = () => {
      hidden = document.hidden
      if (!hidden && !reduced && !rafId) rafId = requestAnimationFrame(render)
    }

    const render = () => {
      rafId = null
      if (hidden) return

      ctx.clearRect(0, 0, width, height)
      if (!reduced) t += 0.0028

      const active = activeConfig
      const targetShape = shapes[active.mode]
      const compact = width < 768

      curPosX = lerp(curPosX, compact ? 0.5 : active.posX, 0.07)
      curPosY = lerp(curPosY, compact ? 0.68 : active.posY, 0.07)
      curFade = lerp(curFade, compact ? Math.min(active.fade, 0.42) : active.fade, 0.07)
      curRotY = lerp(curRotY, active.rotY, 0.06)
      curScale = lerp(curScale, compact ? Math.min(active.scale, 0.46) : active.scale, 0.06)

      const targetCx = width * curPosX
      const cy = height * curPosY
      const scale = Math.min(width, height) * curScale

      const rotY = curRotY + Math.sin(t * 0.7) * 0.06 + (isTouch ? 0 : mouse.nx * 0.2)
      const rotX = 0.06 + Math.sin(t * 0.5) * 0.04 + (isTouch ? 0 : mouse.ny * 0.12)
      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)

      const repulseRadius = isTouch ? 0 : 115
      const repulseRadiusSq = repulseRadius * repulseRadius

      for (let c = 0; c < COLOR_COUNT; c++) {
        backBuckets[c].length = 0
        frontBuckets[c].length = 0
        ambientBuckets[c].length = 0
      }
      popBucket.length = 0

      for (let i = 0; i < ambientCount; i++) {
        const a = ambient[i]
        if (!reduced) {
          a.x = (a.x + a.vx + 1) % 1
          a.y = (a.y + a.vy + 1) % 1
          a.angle += a.spin
        }
        ambientBuckets[a.c].push(a.x * width, a.y * height, a.size, a.angle)
      }

      const step = active.mode === 1 ? 3 : 1
      for (let i = 0; i < count; i += step) {
        const p = particles[i]
        const tgt = targetShape[i]

        p.x += (tgt.x - p.x) * 0.08
        p.y += (tgt.y - p.y) * 0.08
        p.z += (tgt.z - p.z) * 0.08

        const x0 = p.x
        const y0 = p.y
        const z0 = p.z

        const x1 = x0 * cosY - z0 * sinY
        const z1 = x0 * sinY + z0 * cosY
        const y2 = y0 * cosX - z1 * sinX
        const z2 = y0 * sinX + z1 * cosX

        const depth = 2.6 / (2.6 + z2)
        const baseX = targetCx + x1 * scale * depth
        const baseY = cy + y2 * scale * depth

        let popFactor = 0
        if (!isTouch && mouse.active && !reduced) {
          const dx = baseX + p.ox - mouse.x
          const dy = baseY + p.oy - mouse.y
          const distSq = dx * dx + dy * dy
          if (distSq < repulseRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq)
            popFactor = 1 - dist / repulseRadius
            const force = popFactor * 2.0
            p.vx += (dx / dist) * force
            p.vy += (dy / dist) * force
          }
        }

        if (!isTouch) {
          p.vx += -p.ox * 0.06
          p.vy += -p.oy * 0.06
          p.vx *= 0.84
          p.vy *= 0.84
          p.ox += p.vx
          p.oy += p.vy
        }

        if (!reduced) p.angle += p.spin

        const sx = baseX + p.ox
        const sy = baseY + p.oy
        const sz = p.size * depth * (1 + popFactor * 1.65)

        if (popFactor > 0.32) popBucket.push(sx, sy, sz, p.angle)
        else (z2 > 0 ? backBuckets[tgt.c] : frontBuckets[tgt.c]).push(sx, sy, sz, p.angle)
      }

      ctx.lineWidth = 1.05
      const drawBuckets = (buckets, alpha) => {
        ctx.globalAlpha = alpha
        for (let c = 0; c < COLOR_COUNT; c++) {
          const list = buckets[c]
          if (!list.length) continue
          ctx.strokeStyle = REGION_COLORS[c]
          ctx.beginPath()
          for (let j = 0; j < list.length; j += 4) {
            traceTriangle(ctx, list[j], list[j + 1], list[j + 2], list[j + 3])
          }
          ctx.stroke()
        }
      }

      drawBuckets(ambientBuckets, 0.16)
      drawBuckets(backBuckets, Math.max(0.08, 0.3 * curFade))
      drawBuckets(frontBuckets, Math.max(0.14, 0.92 * curFade))

      if (popBucket.length) {
        ctx.globalAlpha = Math.min(1, 0.95 * curFade + 0.1)
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.25
        ctx.beginPath()
        for (let j = 0; j < popBucket.length; j += 4) {
          traceTriangle(ctx, popBucket[j], popBucket[j + 1], popBucket[j + 2], popBucket[j + 3])
        }
        ctx.stroke()
      }

      ctx.globalAlpha = 1
      if (!reduced) rafId = requestAnimationFrame(render)
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    if (!isTouch) {
      window.addEventListener('mousemove', onMove, { passive: true })
      window.addEventListener('mouseleave', onLeave)
    }
    document.addEventListener('visibilitychange', onVisibility)
    rafId = requestAnimationFrame(render)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[1] pointer-events-none"
      aria-hidden="true"
    />
  )
}


