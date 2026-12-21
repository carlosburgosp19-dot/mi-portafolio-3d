import { useCallback, useEffect, useRef, useState } from 'react'

function getScrollPhase() {
  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight,
  )
  const t = Math.min(1, Math.max(0, window.scrollY / maxScroll))
  if (t <= 0.25) return 0
  if (t <= 0.48) return 1
  if (t <= 0.65) return 2
  return 3
}

export function useSoundEffects() {
  const [enabled, setEnabled] = useState(false)
  const [supported] = useState(() =>
    typeof window !== 'undefined' &&
    Boolean(window.AudioContext || window.webkitAudioContext),
  )

  const enabledRef = useRef(false)
  const ctxRef = useRef(null)
  const masterGainRef = useRef(null)
  const noiseBufferRef = useRef(null)
  const ambientRef = useRef(null)

  const lastHoverElRef = useRef(null)
  const lastHoverTimeRef = useRef(0)
  const lastPhaseRef = useRef(0)
  const lastPhaseTimeRef = useRef(0)

  const ensureContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current

    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null

    const ctx = new AudioCtx()
    const masterGain = ctx.createGain()
    masterGain.gain.value = 0.85
    masterGain.connect(ctx.destination)

    // Buffer corto de ruido blanco reutilizable para textura de cristal
    const sampleCount = ctx.sampleRate
    const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1
    }

    ctxRef.current = ctx
    masterGainRef.current = masterGain
    noiseBufferRef.current = noiseBuffer
    return ctx
  }, [])

  const stopAmbient = useCallback(() => {
    const ambient = ambientRef.current
    const ctx = ctxRef.current
    if (!ambient || !ctx) return
    ambientRef.current = null

    try {
      const now = ctx.currentTime
      ambient.gain.gain.cancelScheduledValues(now)
      ambient.gain.gain.setValueAtTime(
        Math.max(ambient.gain.gain.value, 0.0001),
        now,
      )
      ambient.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)

      setTimeout(() => {
        ambient.oscillators.forEach((osc) => {
          try {
            osc.stop()
            osc.disconnect()
          } catch {
            // ya detenido
          }
        })
        ambient.filter.disconnect()
        ambient.gain.disconnect()
      }, 420)
    } catch {
      // contexto cerrado
    }
  }, [])

  const startAmbient = useCallback(
    (ctx) => {
      if (ambientRef.current || !masterGainRef.current) return
      const now = ctx.currentTime

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.022, now + 1.4)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(260, now)
      filter.Q.setValueAtTime(1.2, now)

      // Modulación lenta para que el fondo respire sin cansar el oído
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.type = 'sine'
      lfo.frequency.setValueAtTime(0.08, now)
      lfoGain.gain.setValueAtTime(85, now)
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)

      // Acorde suave D2 / A2 / D4
      const osc1 = ctx.createOscillator()
      osc1.type = 'sine'
      osc1.frequency.setValueAtTime(73.42, now)

      const osc2 = ctx.createOscillator()
      osc2.type = 'sine'
      osc2.frequency.setValueAtTime(110.0, now)

      const osc3 = ctx.createOscillator()
      const osc3Gain = ctx.createGain()
      osc3.type = 'triangle'
      osc3.frequency.setValueAtTime(293.66, now)
      osc3Gain.gain.setValueAtTime(0.18, now)

      osc1.connect(filter)
      osc2.connect(filter)
      osc3.connect(osc3Gain)
      osc3Gain.connect(filter)
      filter.connect(gain)
      gain.connect(masterGainRef.current)

      osc1.start(now)
      osc2.start(now)
      osc3.start(now)
      lfo.start(now)

      ambientRef.current = {
        gain,
        filter,
        oscillators: [osc1, osc2, osc3, lfo],
      }
    },
    [],
  )

  const playHover = useCallback(() => {
    if (!enabledRef.current || !ctxRef.current || !masterGainRef.current) return
    const ctx = ctxRef.current
    if (ctx.state !== 'running') return

    const nowMs = performance.now()
    if (nowMs - lastHoverTimeRef.current < 70) return
    lastHoverTimeRef.current = nowMs

    const now = ctx.currentTime
    const freq = 1480 + Math.random() * 240

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.045)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.024, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)

    osc.connect(gain)
    gain.connect(masterGainRef.current)
    osc.start(now)
    osc.stop(now + 0.065)
    osc.onended = () => {
      osc.disconnect()
      gain.disconnect()
    }
  }, [])

  const playClick = useCallback(() => {
    if (!enabledRef.current || !ctxRef.current || !masterGainRef.current) return
    const ctx = ctxRef.current
    if (ctx.state !== 'running') return

    const now = ctx.currentTime

    // Tono principal cristalino
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1046.5, now)
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.075)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095)

    osc.connect(gain)
    gain.connect(masterGainRef.current)
    osc.start(now)
    osc.stop(now + 0.11)
    osc.onended = () => {
      osc.disconnect()
      gain.disconnect()
    }

    // Micro-golpe de aire agudo
    if (noiseBufferRef.current) {
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBufferRef.current
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(3200, now)
      filter.Q.setValueAtTime(2.5, now)

      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.0001, now)
      nGain.gain.exponentialRampToValueAtTime(0.03, now + 0.003)
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025)

      noise.connect(filter)
      filter.connect(nGain)
      nGain.connect(masterGainRef.current)
      noise.start(now)
      noise.stop(now + 0.03)
      noise.onended = () => {
        noise.disconnect()
        filter.disconnect()
        nGain.disconnect()
      }
    }
  }, [])

  const playChimeOn = useCallback((ctx) => {
    if (!masterGainRef.current) return
    const now = ctx.currentTime
    const notes = [587.33, 880, 1174.66] // D5 - A5 - D6

    notes.forEach((freq, i) => {
      const start = now + i * 0.055
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)

      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.045 / (i * 0.35 + 1), start + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42)

      osc.connect(gain)
      gain.connect(masterGainRef.current)
      osc.start(start)
      osc.stop(start + 0.46)
      osc.onended = () => {
        osc.disconnect()
        gain.disconnect()
      }
    })
  }, [])

  const playPhaseShift = useCallback((phase) => {
    if (!enabledRef.current || !ctxRef.current || !masterGainRef.current) return
    const ctx = ctxRef.current
    if (ctx.state !== 'running') return

    const nowMs = performance.now()
    if (nowMs - lastPhaseTimeRef.current < 900) return
    lastPhaseTimeRef.current = nowMs

    const now = ctx.currentTime
    const baseFreqs = [392.0, 440.0, 523.25, 587.33]
    const root = baseFreqs[phase % baseFreqs.length]

    // Dos armónicos tipo cristal que se desvanecen suave
    ;[root, root * 1.5].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.5)

      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.032 : 0.018, now + 0.08)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62)

      osc.connect(gain)
      gain.connect(masterGainRef.current)
      osc.start(now)
      osc.stop(now + 0.68)
      osc.onended = () => {
        osc.disconnect()
        gain.disconnect()
      }
    })

    // Roce de aire filtrado en el cambio de escena
    if (noiseBufferRef.current) {
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBufferRef.current
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(420, now)
      filter.frequency.exponentialRampToValueAtTime(1400, now + 0.35)
      filter.Q.setValueAtTime(3.0, now)

      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.0001, now)
      nGain.gain.exponentialRampToValueAtTime(0.02, now + 0.1)
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)

      noise.connect(filter)
      filter.connect(nGain)
      nGain.connect(masterGainRef.current)
      noise.start(now)
      noise.stop(now + 0.46)
      noise.onended = () => {
        noise.disconnect()
        filter.disconnect()
        nGain.disconnect()
      }
    }
  }, [])

  const toggle = useCallback(async () => {
    if (!supported) return

    if (!enabledRef.current) {
      const ctx = ensureContext()
      if (!ctx) return
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }
      enabledRef.current = true
      setEnabled(true)
      lastPhaseRef.current = getScrollPhase()
      startAmbient(ctx)
      playChimeOn(ctx)
    } else {
      enabledRef.current = false
      setEnabled(false)
      stopAmbient()
    }
  }, [ensureContext, playChimeOn, startAmbient, stopAmbient, supported])

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    lastPhaseRef.current = getScrollPhase()

    const onMouseOver = (event) => {
      if (!isFinePointer || !enabledRef.current) return
      const target = event.target?.closest?.('a, button, [role="button"]')
      if (!target || target.hasAttribute('data-sound-toggle')) return
      if (target === lastHoverElRef.current) return
      lastHoverElRef.current = target
      playHover()
    }

    const onMouseOut = (event) => {
      const target = event.target?.closest?.('a, button, [role="button"]')
      if (!target || target !== lastHoverElRef.current) return
      if (event.relatedTarget && target.contains(event.relatedTarget)) return
      lastHoverElRef.current = null
    }

    const onClick = (event) => {
      if (!enabledRef.current) return
      const target = event.target?.closest?.('a, button, [role="button"]')
      if (!target || target.hasAttribute('data-sound-toggle')) return
      playClick()
    }

    const onScroll = () => {
      const phase = getScrollPhase()
      if (phase === lastPhaseRef.current) return
      lastPhaseRef.current = phase
      playPhaseShift(phase)
    }

    document.addEventListener('mouseover', onMouseOver, { passive: true })
    document.addEventListener('mouseout', onMouseOut, { passive: true })
    document.addEventListener('click', onClick)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('mouseout', onMouseOut)
      document.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
      enabledRef.current = false
      stopAmbient()
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {})
      }
      ctxRef.current = null
    }
  }, [playClick, playHover, playPhaseShift, stopAmbient])

  return { enabled, supported, toggle }
}