import { useEffect, useRef } from 'react'
import type { EffectKind } from './types'

interface CornerDecorProps {
  effect: EffectKind
  dark: boolean
}

/** Deterministic PRNG so frost dust stays crisp and flicker-free across resizes. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Antigravity-style frosted glass border canvas for Snow:
 * - No chunky stickers or triangle icicles.
 * - Ultra-fine frost powder specks (0.5..1.1px) + delicate 0.55px silver frost needles
 *   creeping softly from the top-right corner, upper-right rim, and bottom-left corner.
 */
function SnowFrostBorderCanvas({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      const w = Math.max(120, Math.round(rect.width))
      const h = Math.max(60, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const rand = mulberry32(20261206)
      const rgb = dark ? '220, 236, 255' : '90, 140, 195'

      // 1. Soft misty frost haze (layered foggy frosted-glass glow in corners)
      const trHaze1 = ctx.createRadialGradient(w - 2, 2, 4, w - 2, 2, Math.min(220, w * 0.34))
      trHaze1.addColorStop(0, `rgba(${rgb}, ${dark ? 0.24 : 0.2})`)
      trHaze1.addColorStop(0.32, `rgba(${rgb}, ${dark ? 0.12 : 0.1})`)
      trHaze1.addColorStop(0.68, `rgba(${rgb}, ${dark ? 0.04 : 0.03})`)
      trHaze1.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = trHaze1
      ctx.fillRect(0, 0, w, h)

      // Extra wide elliptical soft mist along the upper-right rim (smooth radial falloff in all directions, zero hard seams)
      ctx.save()
      ctx.translate(w - 10, 0)
      ctx.scale(2.5, 0.52)
      const ellipMist = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.min(130, w * 0.2))
      ellipMist.addColorStop(0, `rgba(${rgb}, ${dark ? 0.16 : 0.14})`)
      ellipMist.addColorStop(0.5, `rgba(${rgb}, ${dark ? 0.06 : 0.05})`)
      ellipMist.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = ellipMist
      ctx.beginPath()
      ctx.arc(0, 0, Math.min(130, w * 0.2), 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      const blHaze = ctx.createRadialGradient(2, h - 2, 4, 2, h - 2, Math.min(140, w * 0.22))
      blHaze.addColorStop(0, `rgba(${rgb}, ${dark ? 0.2 : 0.16})`)
      blHaze.addColorStop(0.4, `rgba(${rgb}, ${dark ? 0.08 : 0.06})`)
      blHaze.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = blHaze
      ctx.fillRect(0, 0, w, h)

      // 2. Dense ultra-fine foggy frost powder specks (420+ soft micro-grains)
      const drawSpecks = (
        count: number,
        originX: number,
        originY: number,
        spreadX: number,
        spreadY: number,
        dirX: number,
        dirY: number,
      ) => {
        for (let i = 0; i < count; i++) {
          const rx = Math.pow(rand(), 1.9) * spreadX
          const ry = Math.pow(rand(), 1.7) * spreadY
          const x = originX + dirX * rx
          const y = originY + dirY * ry
          if (x < 0 || x > w || y < 0 || y > h) continue
          const distFrac = Math.min(1, Math.hypot(rx / spreadX, ry / spreadY))
          const alpha = Math.pow(1 - distFrac, 1.3) * (dark ? 0.42 : 0.32) * (0.35 + rand() * 0.65)
          const r = 0.5 + rand() * 0.95
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      drawSpecks(320, w - 1, 1, Math.min(260, w * 0.4), Math.min(h * 0.94, 108), -1, 1)
      drawSpecks(150, 1, h - 1, Math.min(150, w * 0.24), Math.min(h * 0.8, 86), 1, -1)

      // 3. Soft foggy hairline frost needles with gentle glow blur (no harsh sharp lines)
      const drawNeedle = (
        x0: number,
        y0: number,
        angle: number,
        length: number,
        alpha: number,
      ) => {
        const x1 = x0 + Math.cos(angle) * length
        const y1 = y0 + Math.sin(angle) * length
        ctx.save()
        ctx.shadowColor = `rgba(${rgb}, ${(alpha * 0.85).toFixed(3)})`
        ctx.shadowBlur = 3.5
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
        ctx.lineWidth = 0.65
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.stroke()

        const barbs = Math.max(1, Math.floor(length / 6.5))
        for (let b = 1; b <= barbs; b++) {
          const frac = b / (barbs + 0.65)
          const bx = x0 + (x1 - x0) * frac
          const by = y0 + (y1 - y0) * frac
          const barbLen = (1 - frac * 0.55) * Math.min(5.2, length * 0.22 + 1.2)
          for (const side of [-1, 1]) {
            const ba = angle + side * (0.72 + rand() * 0.22)
            ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.68).toFixed(3)})`
            ctx.lineWidth = 0.45
            ctx.beginPath()
            ctx.moveTo(bx, by)
            ctx.lineTo(bx + Math.cos(ba) * barbLen, by + Math.sin(ba) * barbLen)
            ctx.stroke()
          }
        }
        ctx.restore()
      }

      // Strictly tapering top-edge frost needles: longest & densest at top-right, fading rapidly leftward
      const topNeedles: ReadonlyArray<{ frac: number; len: number; alpha: number }> = [
        { frac: 0.72, len: 4.5, alpha: 0.11 },
        { frac: 0.78, len: 7.5, alpha: 0.15 },
        { frac: 0.835, len: 11.5, alpha: 0.19 },
        { frac: 0.885, len: 16.5, alpha: 0.24 },
        { frac: 0.928, len: 22.0, alpha: 0.28 },
        { frac: 0.964, len: 27.5, alpha: 0.33 },
      ]
      for (const n of topNeedles) {
        const angle = Math.PI * 0.52 + (rand() - 0.5) * 0.36
        drawNeedle(w * n.frac, 1, angle, n.len, dark ? n.alpha : n.alpha * 0.82)
      }
      // Corner inward needles from right edge (tapering downward)
      drawNeedle(w - 1, 6, Math.PI * 0.82, 30, dark ? 0.32 : 0.25)
      drawNeedle(w - 1, 18, Math.PI * 0.92, 21, dark ? 0.25 : 0.2)
      drawNeedle(w - 1, 32, Math.PI * 0.88, 13, dark ? 0.18 : 0.14)
      drawNeedle(w - 1, 46, Math.PI * 0.9, 7, dark ? 0.12 : 0.1)

      // Bottom-left corner needles (tapering outward)
      drawNeedle(2, h - 2, -Math.PI * 0.22, 24, dark ? 0.28 : 0.22)
      drawNeedle(12, h - 1, -Math.PI * 0.36, 14, dark ? 0.2 : 0.16)
      drawNeedle(24, h - 1, -Math.PI * 0.42, 7, dark ? 0.13 : 0.1)
      drawNeedle(1, h - 15, -Math.PI * 0.12, 13, dark ? 0.2 : 0.16)
    }

    draw()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(draw) : null
    if (canvas.parentElement) ro?.observe(canvas.parentElement)
    return () => ro?.disconnect()
  }, [dark])

  return <canvas ref={canvasRef} className="dsh-sfx-rain-border" aria-hidden="true" />
}

/**
 * Rain-specific live border canvas:
 * - Right side (~1/6 of card width): larger glossy vertical droplets sliding straight down;
 *   closer to the right edge -> longer trails and deeper slide.
 * - Left side (~1/10 of card width): vertical droplets trickling down the left glass surface
 *   to the bottom edge, swelling and intermittently dripping off.
 */
function RainBorderCanvas({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    interface SlideDrop {
      side: 'right' | 'left'
      closeness: number
      x: number
      y: number
      startY: number
      maxY: number
      vy: number
      radius: number
      tailLen: number
      state: 'wait' | 'slide' | 'swell' | 'fade'
      timer: number
      swell: number
      alpha: number
      trail: Array<{ x: number; y: number }>
    }

    let width = 640
    let height = 112

    const makeRightDrop = (slot: number, total: number): SlideDrop => {
      const span = Math.max(90, width / 6)
      const t = (slot + 0.15 + Math.random() * 0.7) / total
      const offsetFromRight = 6 + t * (span - 8)
      const closeness = Math.max(0, Math.min(1, 1 - offsetFromRight / span))
      const x = Math.max(8, width - offsetFromRight)
      const startY = 4 + (1 - closeness) * 5
      return {
        side: 'right',
        closeness,
        x,
        y: startY,
        startY,
        maxY: Math.max(26, height * (0.24 + closeness * 0.66)),
        vy: 14 + closeness * 16 + Math.random() * 7,
        // Larger, clearer glossy water droplets
        radius: 1.85 + closeness * 1.5,
        tailLen: 10 + closeness * 32,
        state: 'wait',
        timer: Math.random() * 4.0,
        swell: 0,
        alpha: 0.55 + closeness * 0.35,
        trail: [],
      }
    }

    const makeLeftDrop = (slot: number, total: number): SlideDrop => {
      const span = Math.max(48, width / 10)
      const t = (slot + 0.2 + Math.random() * 0.6) / total
      const x = 6 + t * (span - 8)
      const closeness = Math.max(0, Math.min(1, 1 - x / span))
      const startY = 6 + Math.random() * 14
      return {
        side: 'left',
        closeness,
        x,
        y: startY,
        startY,
        maxY: height - 5,
        vy: 16 + closeness * 12 + Math.random() * 6,
        radius: 1.75 + closeness * 0.95,
        tailLen: 16 + closeness * 20,
        state: 'wait',
        timer: 0.6 + Math.random() * 3.8,
        swell: 0,
        alpha: 0.55 + closeness * 0.3,
        trail: [],
      }
    }

    const RIGHT_COUNT = 8
    const LEFT_COUNT = 3
    let rightDrops: SlideDrop[] = Array.from({ length: RIGHT_COUNT }, (_, i) =>
      makeRightDrop(i, RIGHT_COUNT),
    )
    let leftDrops: SlideDrop[] = Array.from({ length: LEFT_COUNT }, (_, i) =>
      makeLeftDrop(i, LEFT_COUNT),
    )

    const syncSize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      const prevW = width
      width = Math.max(120, Math.round(rect.width))
      height = Math.max(60, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (Math.abs(width - prevW) > 20) {
        rightDrops = Array.from({ length: RIGHT_COUNT }, (_, i) => makeRightDrop(i, RIGHT_COUNT))
        leftDrops = Array.from({ length: LEFT_COUNT }, (_, i) => makeLeftDrop(i, LEFT_COUNT))
      }
    }

    syncSize()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    if (canvas.parentElement) ro?.observe(canvas.parentElement)

    let rafId = 0
    let last = performance.now()

    const drawDroplet = (x: number, y: number, r: number, alpha: number) => {
      const rx = r * 0.84
      const ry = r * 1.18
      ctx.save()
      ctx.globalAlpha = Math.max(0, alpha)

      // 1. Tight dark cast shadow directly beneath the droplet anchoring it to the glass
      ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.48)' : 'rgba(20, 45, 75, 0.22)'
      ctx.beginPath()
      ctx.ellipse(x, y + ry * 0.42, rx * 0.92, ry * 0.78, 0, 0, Math.PI * 2)
      ctx.fill()

      // 2. Nearly-transparent refractive body (lets the dark composer surface show through!)
      const bodyGrad = ctx.createLinearGradient(x, y - ry, x, y + ry)
      if (dark) {
        bodyGrad.addColorStop(0, 'rgba(0, 0, 0, 0.24)')
        bodyGrad.addColorStop(0.55, 'rgba(180, 215, 250, 0.05)')
        bodyGrad.addColorStop(1, 'rgba(205, 234, 255, 0.24)')
      } else {
        bodyGrad.addColorStop(0, 'rgba(30, 65, 110, 0.14)')
        bodyGrad.addColorStop(0.55, 'rgba(160, 205, 245, 0.06)')
        bodyGrad.addColorStop(1, 'rgba(255, 255, 255, 0.34)')
      }
      ctx.fillStyle = bodyGrad
      ctx.beginPath()
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()

      // 3. Razor-thin glass rim outline
      ctx.strokeStyle = dark ? 'rgba(205, 232, 255, 0.22)' : 'rgba(70, 122, 182, 0.26)'
      ctx.lineWidth = 0.55
      ctx.stroke()

      // 4. Bottom-right internal caustic crescent (refracted light focus)
      ctx.strokeStyle = dark ? 'rgba(225, 244, 255, 0.52)' : 'rgba(255, 255, 255, 0.72)'
      ctx.lineWidth = Math.max(0.65, r * 0.22)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(x, y + ry * 0.14, rx * 0.72, Math.PI * 0.18, Math.PI * 0.82)
      ctx.stroke()

      // 5. Crisp tiny top-left specular gleam
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
      ctx.beginPath()
      ctx.arc(x - rx * 0.34, y - ry * 0.38, Math.max(0.45, r * 0.2), 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const drawTrail = (d: SlideDrop) => {
      if (d.trail.length < 2) return
      const head = d.trail[d.trail.length - 1]
      const tail = d.trail[0]
      const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y)
      grad.addColorStop(0, 'rgba(190, 224, 255, 0)')
      grad.addColorStop(
        1,
        dark
          ? `rgba(195, 228, 255, ${(d.alpha * 0.18).toFixed(2)})`
          : `rgba(88, 146, 210, ${(d.alpha * 0.16).toFixed(2)})`,
      )
      ctx.save()
      ctx.strokeStyle = grad
      ctx.lineWidth = Math.max(0.75, d.radius * 0.36)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(tail.x, tail.y)
      ctx.lineTo(head.x, head.y)
      ctx.stroke()
      ctx.restore()
    }

    const stepDrops = (
      drops: SlideDrop[],
      dt: number,
      respawn: (idx: number) => SlideDrop,
    ) => {
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]
        if (d.state === 'wait') {
          d.timer -= dt
          if (d.timer <= 0) {
            d.state = 'slide'
            d.y = d.startY
            d.trail = [{ x: d.x, y: d.y }]
          }
          continue
        }

        if (d.state === 'slide') {
          const slip = 0.7 + 0.45 * Math.sin(d.y * 0.18 + i * 1.9)
          d.y += d.vy * slip * dt
          d.trail.push({ x: d.x, y: d.y })
          while (d.trail.length > 2 && d.y - d.trail[0].y > d.tailLen) {
            d.trail.shift()
          }
          if (d.y >= d.maxY) {
            if (d.side === 'left') {
              d.y = d.maxY
              d.state = 'swell'
              d.swell = d.radius
            } else {
              d.state = 'fade'
            }
          }
        } else if (d.state === 'swell') {
          d.swell += 1.05 * dt
          if (d.trail.length > 2) d.trail.shift()
          if (d.swell >= d.radius + 1.15) {
            d.state = 'fade'
          }
        } else {
          d.y += (d.side === 'left' ? 40 : d.vy * 0.35) * dt
          d.alpha -= (d.side === 'left' ? 2.1 : 1.15) * dt
          if (d.trail.length > 2) d.trail.shift()
          if (d.alpha <= 0.02 || d.y > height + 6) {
            drops[i] = respawn(i)
            drops[i].timer = 1.0 + Math.random() * 3.2
            continue
          }
        }

        drawTrail(d)
        drawDroplet(d.x, d.y, d.state === 'swell' ? d.swell : d.radius, d.alpha)
      }
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height)

        const rightSpan = Math.max(90, width / 6)
        const trGrad = ctx.createRadialGradient(width - 6, 4, 4, width - 6, 4, rightSpan)
        trGrad.addColorStop(0, dark ? 'rgba(150, 205, 255, 0.13)' : 'rgba(92, 150, 214, 0.11)')
        trGrad.addColorStop(1, 'rgba(150, 205, 255, 0)')
        ctx.fillStyle = trGrad
        ctx.fillRect(0, 0, width, height)

        stepDrops(rightDrops, dt, (idx) => makeRightDrop(idx, RIGHT_COUNT))
        stepDrops(leftDrops, dt, (idx) => makeLeftDrop(idx, LEFT_COUNT))
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      ro?.disconnect()
    }
  }, [dark])

  return <canvas ref={canvasRef} className="dsh-sfx-rain-border" aria-hidden="true" />
}

/**
 * Minimalist atmospheric bokeh & micro-dust corner canvas for Sakura / Firefly / Autumn:
 * replaces clunky flat vector branch stickers with soft cinema-grade corner mist, fine dust,
 * and delicate out-of-focus seasonal light bokeh.
 */
function AmbientCornerCanvas({
  effect,
  dark,
}: {
  effect: 'sakura' | 'firefly' | 'autumn'
  dark: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      const w = Math.max(120, Math.round(rect.width))
      const h = Math.max(60, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const seed = effect === 'sakura' ? 3031 : effect === 'firefly' ? 7079 : 9091
      const rand = mulberry32(seed)

      const palette =
        effect === 'sakura'
          ? {
              glowRgb: dark ? '255, 196, 222' : '236, 118, 166',
              dustRgb: dark ? '255, 220, 236' : '236, 122, 168',
              bokeh: dark
                ? ['rgba(255,204,226,0.22)', 'rgba(255,228,240,0.18)', 'rgba(244,158,196,0.16)']
                : ['rgba(240,126,172,0.18)', 'rgba(248,176,204,0.16)', 'rgba(226,102,150,0.14)'],
            }
          : effect === 'firefly'
            ? {
                glowRgb: dark ? '168, 232, 112' : '116, 184, 88',
                dustRgb: dark ? '224, 255, 134' : '156, 206, 84',
                bokeh: dark
                  ? ['rgba(228,255,126,0.24)', 'rgba(176,245,130,0.18)', 'rgba(255,242,156,0.16)']
                  : ['rgba(172,216,74,0.2)', 'rgba(128,192,92,0.16)', 'rgba(232,198,66,0.15)'],
              }
            : {
                glowRgb: dark ? '242, 154, 72' : '216, 114, 42',
                dustRgb: dark ? '255, 198, 112' : '218, 124, 48',
                bokeh: dark
                  ? ['rgba(255,176,84,0.22)', 'rgba(240,118,54,0.18)', 'rgba(255,214,116,0.16)']
                  : ['rgba(224,126,46,0.18)', 'rgba(208,88,36,0.15)', 'rgba(234,168,54,0.16)'],
              }

      // 1. Soft atmospheric corner glow (top-right larger, bottom-left subtler)
      const trGrad = ctx.createRadialGradient(w - 2, 2, 4, w - 2, 2, Math.min(185, w * 0.28))
      trGrad.addColorStop(0, `rgba(${palette.glowRgb}, ${dark ? 0.19 : 0.16})`)
      trGrad.addColorStop(0.45, `rgba(${palette.glowRgb}, ${dark ? 0.06 : 0.05})`)
      trGrad.addColorStop(1, `rgba(${palette.glowRgb}, 0)`)
      ctx.fillStyle = trGrad
      ctx.fillRect(0, 0, w, h)

      const blGrad = ctx.createRadialGradient(2, h - 2, 4, 2, h - 2, Math.min(125, w * 0.19))
      blGrad.addColorStop(0, `rgba(${palette.glowRgb}, ${dark ? 0.15 : 0.12})`)
      blGrad.addColorStop(0.45, `rgba(${palette.glowRgb}, ${dark ? 0.04 : 0.03})`)
      blGrad.addColorStop(1, `rgba(${palette.glowRgb}, 0)`)
      ctx.fillStyle = blGrad
      ctx.fillRect(0, 0, w, h)

      // 2. Soft out-of-focus bokeh light orbs concentrated gently in both corners
      const drawBokeh = (
        count: number,
        ox: number,
        oy: number,
        sx: number,
        sy: number,
        dx: number,
        dy: number,
      ) => {
        for (let i = 0; i < count; i++) {
          const rx = Math.pow(rand(), 1.45) * sx
          const ry = Math.pow(rand(), 1.35) * sy
          const x = ox + dx * rx
          const y = oy + dy * ry
          const r = 3.5 + rand() * 8.5
          const color = palette.bokeh[Math.floor(rand() * palette.bokeh.length)]
          const orb = ctx.createRadialGradient(x, y, 0, x, y, r)
          orb.addColorStop(0, color)
          orb.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = orb
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      drawBokeh(10, w - 6, 6, Math.min(130, w * 0.2), Math.min(h * 0.72, 76), -1, 1)
      drawBokeh(6, 6, h - 6, Math.min(86, w * 0.14), Math.min(h * 0.56, 56), 1, -1)

      // 3. Fine shimmering seasonal micro-dust
      const drawDust = (
        count: number,
        ox: number,
        oy: number,
        sx: number,
        sy: number,
        dx: number,
        dy: number,
      ) => {
        for (let i = 0; i < count; i++) {
          const rx = Math.pow(rand(), 1.8) * sx
          const ry = Math.pow(rand(), 1.65) * sy
          const x = ox + dx * rx
          const y = oy + dy * ry
          const distFrac = Math.min(1, Math.hypot(rx / sx, ry / sy))
          const alpha = Math.pow(1 - distFrac, 1.2) * (dark ? 0.44 : 0.34) * (0.4 + rand() * 0.6)
          const r = 0.45 + rand() * 0.85
          ctx.fillStyle = `rgba(${palette.dustRgb}, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      drawDust(150, w - 1, 1, Math.min(180, w * 0.28), Math.min(h * 0.82, 88), -1, 1)
      drawDust(80, 1, h - 1, Math.min(115, w * 0.18), Math.min(h * 0.66, 68), 1, -1)
    }

    draw()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(draw) : null
    if (canvas.parentElement) ro?.observe(canvas.parentElement)
    return () => ro?.disconnect()
  }, [effect, dark])

  return <canvas ref={canvasRef} className="dsh-sfx-rain-border" aria-hidden="true" />
}

/**
 * Festive animated border canvas for Christmas Eve & Christmas Day:
 * - Graceful draped fairy light garland tucked neatly along the inner top rim (never overlaps input text)
 * - Slow warm amber breathing bulbs on Christmas Eve; lively red/gold/emerald/sky twinkling lights on Christmas Day
 * - Delicate holly leaves, glossy red berries, velvet ribbon bow & warm bokeh tucked snugly into corners
 */
function ChristmasBorderCanvas({
  variant,
  dark,
}: {
  variant: 'christmas-eve' | 'christmas'
  dark: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 640
    let height = 96

    const syncSize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      width = Math.max(140, Math.round(rect.width))
      height = Math.max(60, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    syncSize()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    if (canvas.parentElement) ro?.observe(canvas.parentElement)

    const isEve = variant === 'christmas-eve'
    const bulbColors = isEve
      ? ['#ffe49e', '#fbbf24', '#fff3c4', '#f59e0b']
      : ['#ff5252', '#ffd966', '#34d399', '#38bdf8']

    const drawHollyLeaf = (cx: number, cy: number, angle: number, len: number) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      const grad = ctx.createLinearGradient(0, -len * 0.4, len, len * 0.4)
      grad.addColorStop(0, dark ? '#2d7a4f' : '#266d45')
      grad.addColorStop(1, dark ? '#16462c' : '#194d30')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(len * 0.35, -len * 0.42, len * 0.52, -len * 0.16)
      ctx.quadraticCurveTo(len * 0.78, -len * 0.32, len, 0)
      ctx.quadraticCurveTo(len * 0.78, len * 0.32, len * 0.52, len * 0.16)
      ctx.quadraticCurveTo(len * 0.35, len * 0.42, 0, 0)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = dark ? 'rgba(130, 220, 165, 0.32)' : 'rgba(210, 250, 224, 0.42)'
      ctx.lineWidth = 0.55
      ctx.beginPath()
      ctx.moveTo(1.2, 0)
      ctx.lineTo(len * 0.82, 0)
      ctx.stroke()
      ctx.restore()
    }

    const drawBerry = (bx: number, by: number, r: number) => {
      ctx.fillStyle = '#dc2626'
      ctx.beginPath()
      ctx.arc(bx, by, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
      ctx.beginPath()
      ctx.arc(bx - r * 0.32, by - r * 0.32, r * 0.3, 0, Math.PI * 2)
      ctx.fill()
    }

    let rafId = 0
    const startAt = performance.now()

    const renderFrame = (now: number) => {
      if (!document.hidden) {
        const elapsed = (now - startAt) / 1000
        ctx.clearRect(0, 0, width, height)

        // 1. Subtle cozy corner aura (warm golden frost on Eve, red-gold holiday warmth on Christmas)
        const trGlow = ctx.createRadialGradient(width - 4, 4, 2, width - 4, 4, Math.min(180, width * 0.28))
        if (isEve) {
          trGlow.addColorStop(0, dark ? 'rgba(255, 214, 128, 0.18)' : 'rgba(232, 174, 62, 0.14)')
          trGlow.addColorStop(0.55, dark ? 'rgba(186, 222, 255, 0.08)' : 'rgba(116, 168, 224, 0.06)')
          trGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
        } else {
          trGlow.addColorStop(0, dark ? 'rgba(244, 92, 92, 0.16)' : 'rgba(220, 62, 68, 0.12)')
          trGlow.addColorStop(0.45, dark ? 'rgba(255, 206, 92, 0.1)' : 'rgba(226, 168, 52, 0.08)')
          trGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
        }
        ctx.fillStyle = trGlow
        ctx.fillRect(0, 0, width, height)

        const blGlow = ctx.createRadialGradient(4, height - 4, 2, 4, height - 4, Math.min(130, width * 0.2))
        blGlow.addColorStop(0, dark ? 'rgba(255, 214, 128, 0.14)' : 'rgba(224, 168, 58, 0.11)')
        blGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = blGlow
        ctx.fillRect(0, 0, width, height)

        // 2. Draped fairy-light garland nestled snugly along the inner top edge (y: 1.5..8px)
        const padX = 24
        const span = Math.max(80, width - padX * 2)
        const swags = Math.max(3, Math.min(7, Math.round(span / 108)))
        const swagW = span / swags

        // Delicate pine-dark wire
        ctx.strokeStyle = dark ? 'rgba(52, 82, 64, 0.65)' : 'rgba(42, 88, 60, 0.45)'
        ctx.lineWidth = 0.95
        ctx.beginPath()
        for (let s = 0; s < swags; s++) {
          const x0 = padX + s * swagW
          const x1 = x0 + swagW
          const cx = (x0 + x1) * 0.5
          if (s === 0) ctx.moveTo(x0, 1.5)
          ctx.quadraticCurveTo(cx, 9.2, x1, 1.5)
        }
        ctx.stroke()

        // Glowing miniature teardrop bulbs along each swag
        const bulbsPerSwag = 3
        let bulbIndex = 0
        for (let s = 0; s < swags; s++) {
          const x0 = padX + s * swagW
          const x1 = x0 + swagW
          const cx = (x0 + x1) * 0.5
          for (let b = 1; b <= bulbsPerSwag; b++) {
            const t = b / (bulbsPerSwag + 1)
            const u = 1 - t
            const bx = u * u * x0 + 2 * u * t * cx + t * t * x1
            const by = u * u * 1.5 + 2 * u * t * 9.2 + t * t * 1.5
            const color = bulbColors[bulbIndex % bulbColors.length]
            const speed = isEve ? 1.45 : 2.9
            const pulse = 0.52 + 0.48 * Math.sin(elapsed * speed + bulbIndex * 0.95)

            // Soft halo bloom
            const glowR = isEve ? 7.5 : 8.2
            const halo = ctx.createRadialGradient(bx, by + 2.4, 0.4, bx, by + 2.4, glowR)
            halo.addColorStop(0, color)
            halo.addColorStop(1, 'rgba(255, 224, 130, 0)')
            ctx.save()
            ctx.globalAlpha = pulse * (dark ? 0.52 : 0.34)
            ctx.fillStyle = halo
            ctx.beginPath()
            ctx.arc(bx, by + 2.4, glowR, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()

            // Tiny metal bulb cap
            ctx.fillStyle = dark ? '#3f4c5e' : '#4b5a6e'
            ctx.fillRect(bx - 0.9, by - 0.2, 1.8, 1.5)

            // Glowing bulb glass
            ctx.save()
            ctx.globalAlpha = 0.72 + pulse * 0.28
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.ellipse(bx, by + 2.6, 1.55, 2.15, 0, 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
            ctx.beginPath()
            ctx.arc(bx - 0.4, by + 2.0, 0.45, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()

            bulbIndex += 1
          }
        }

        // 3. Top-right corner holly cluster (+ festive velvet bow & tiny golden bell on Christmas Day)
        ctx.save()
        ctx.globalAlpha = dark ? 0.88 : 0.82
        drawHollyLeaf(width - 14, 11, Math.PI * 0.72, 12.5)
        drawHollyLeaf(width - 11, 13, Math.PI * 1.06, 11.5)
        drawHollyLeaf(width - 10, 14, Math.PI * 0.42, 10.5)
        drawBerry(width - 13.5, 11.5, 1.9)
        drawBerry(width - 10.5, 13.5, 1.75)
        drawBerry(width - 14.5, 14.5, 1.6)

        if (!isEve) {
          // Tiny golden jingle bell & crimson ribbon bow on Christmas Day
          const bellSwing = Math.sin(elapsed * 2.6) * 0.1
          ctx.save()
          ctx.translate(width - 12.5, 14.5)
          ctx.rotate(bellSwing)
          ctx.fillStyle = '#f5c24c'
          ctx.beginPath()
          ctx.arc(0, 4.5, 2.7, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = '#b47a12'
          ctx.lineWidth = 0.6
          ctx.stroke()
          ctx.fillStyle = '#fff5cc'
          ctx.beginPath()
          ctx.arc(-0.8, 3.7, 0.7, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()

          // Velvet red mini bow above berries
          ctx.fillStyle = '#e03131'
          ctx.beginPath()
          ctx.ellipse(width - 15.5, 9.6, 2.8, 1.4, -0.35, 0, Math.PI * 2)
          ctx.ellipse(width - 10.0, 9.6, 2.8, 1.4, 0.35, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#ffd966'
          ctx.beginPath()
          ctx.arc(width - 12.8, 9.8, 1.0, 0, Math.PI * 2)
          ctx.fill()
        }

        // 4. Bottom-left subtle holly sprig (tucked snugly into outer corner arc, clearing the '+' button cleanly)
        drawHollyLeaf(7.5, height - 6.5, -Math.PI * 0.14, 7.6)
        drawHollyLeaf(6.2, height - 8.2, -Math.PI * 0.58, 7.0)
        drawBerry(7.5, height - 6.8, 1.3)
        drawBerry(9.6, height - 5.8, 1.15)
        ctx.restore()

        // 5. Fine deterministic golden stardust in corners
        const rand = mulberry32(isEve ? 20261224 : 20261225)
        for (let i = 0; i < 42; i++) {
          const onRight = i < 28
          const rx = Math.pow(rand(), 1.7) * (onRight ? 130 : 88)
          const ry = Math.pow(rand(), 1.6) * (onRight ? 54 : 42)
          const dx = onRight ? width - 2 - rx : 2 + rx
          const dy = onRight ? 2 + ry : height - 2 - ry
          const r = 0.55 + rand() * 0.9
          const twinkle = 0.4 + 0.6 * Math.sin(elapsed * 2.2 + i * 1.3)
          ctx.fillStyle = isEve
            ? dark
              ? `rgba(255, 228, 152, ${(0.38 * twinkle).toFixed(3)})`
              : `rgba(208, 148, 36, ${(0.28 * twinkle).toFixed(3)})`
            : dark
              ? `rgba(255, 218, 128, ${(0.36 * twinkle).toFixed(3)})`
              : `rgba(216, 86, 86, ${(0.22 * twinkle).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(dx, dy, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => {
      cancelAnimationFrame(rafId)
      ro?.disconnect()
    }
  }, [variant, dark])

  return <canvas ref={canvasRef} className="dsh-sfx-rain-border" aria-hidden="true" />
}

export function ComposerCornerDecor({ effect, dark }: CornerDecorProps) {
  if (effect === 'rain') {
    return (
      <div className="dsh-sfx-corners" aria-hidden="true" data-corner-effect="rain">
        <RainBorderCanvas dark={dark} />
      </div>
    )
  }

  if (effect === 'snow') {
    return (
      <div className="dsh-sfx-corners" aria-hidden="true" data-corner-effect="snow">
        <SnowFrostBorderCanvas dark={dark} />
      </div>
    )
  }

  if (effect === 'christmas-eve' || effect === 'christmas') {
    return (
      <div className="dsh-sfx-corners" aria-hidden="true" data-corner-effect={effect}>
        <ChristmasBorderCanvas variant={effect} dark={dark} />
      </div>
    )
  }

  return (
    <div className="dsh-sfx-corners" aria-hidden="true" data-corner-effect={effect}>
      <AmbientCornerCanvas effect={effect} dark={dark} />
    </div>
  )
}
