import { useEffect, useRef } from 'react'
import type { ChristmasEffectKind } from './index'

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
 * Rich animated Christmas border canvas nestled cleanly inside the composer card's top rim & corners:
 * - Lush evergreen pine-needle garland swags with subtle snow frost along the top rim (kept within y <= 11px)
 * - Dense retro teardrop fairy bulbs (warm golden glow on Christmas Eve; vibrant 4-color twinkle on Christmas Day)
 * - Velvet red ribbon bows & gently swinging golden jingle bells at swag junctions & top-right corner
 * - Tucked bottom-left holly sprig clearing the '+' button cleanly
 */
export function ChristmasBorderCanvas({
  variant,
  dark,
}: {
  variant: ChristmasEffectKind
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
      ? ['#ffe49e', '#fbbf24', '#fff5cc', '#f59e0b']
      : ['#ff5252', '#ffd966', '#34d399', '#38bdf8']

    const drawHollyLeaf = (cx: number, cy: number, angle: number, len: number) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      const grad = ctx.createLinearGradient(0, -len * 0.4, len, len * 0.4)
      grad.addColorStop(0, dark ? '#2f8554' : '#266d45')
      grad.addColorStop(1, dark ? '#144429' : '#184b2e')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(len * 0.35, -len * 0.42, len * 0.52, -len * 0.16)
      ctx.quadraticCurveTo(len * 0.78, -len * 0.32, len, 0)
      ctx.quadraticCurveTo(len * 0.78, len * 0.32, len * 0.52, len * 0.16)
      ctx.quadraticCurveTo(len * 0.35, len * 0.42, 0, 0)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = dark ? 'rgba(135, 228, 172, 0.35)' : 'rgba(215, 252, 228, 0.45)'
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
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.beginPath()
      ctx.arc(bx - r * 0.3, by - r * 0.3, r * 0.3, 0, Math.PI * 2)
      ctx.fill()
    }

    const drawMiniVelvetBow = (bx: number, by: number, scale = 1) => {
      ctx.save()
      ctx.translate(bx, by)
      ctx.scale(scale, scale)
      // Tiny ribbon tails
      ctx.strokeStyle = '#c81e2d'
      ctx.lineWidth = 1.25
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(-0.8, 0.6)
      ctx.lineTo(-2.6, 4.2)
      ctx.moveTo(0.8, 0.6)
      ctx.lineTo(2.6, 4.2)
      ctx.stroke()
      // Bow loops
      ctx.fillStyle = '#e03131'
      ctx.beginPath()
      ctx.ellipse(-2.6, 0, 2.7, 1.35, -0.3, 0, Math.PI * 2)
      ctx.ellipse(2.6, 0, 2.7, 1.35, 0.3, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffd966'
      ctx.beginPath()
      ctx.arc(0, 0.1, 1.0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const drawGoldenBell = (bx: number, by: number, swingAngle: number, scale = 1) => {
      ctx.save()
      ctx.translate(bx, by)
      ctx.rotate(swingAngle)
      ctx.scale(scale, scale)
      const grad = ctx.createRadialGradient(-1.0, 3.2, 0.3, 0, 4.2, 3.6)
      grad.addColorStop(0, '#fff7c2')
      grad.addColorStop(0.55, '#facc15')
      grad.addColorStop(1, '#b47a12')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(0, 0.5)
      ctx.bezierCurveTo(2.5, 0.8, 3.1, 3.6, 3.5, 5.8)
      ctx.quadraticCurveTo(0, 6.6, -3.5, 5.8)
      ctx.bezierCurveTo(-3.1, 3.6, -2.5, 0.8, 0, 0.5)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#9a6510'
      ctx.lineWidth = 0.55
      ctx.stroke()
      ctx.fillStyle = '#9a6510'
      ctx.beginPath()
      ctx.arc(0, 6.3, 0.85, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    let rafId = 0
    const startAt = performance.now()

    const renderFrame = (now: number) => {
      if (!document.hidden) {
        const elapsed = (now - startAt) / 1000
        ctx.clearRect(0, 0, width, height)

        // 1. Cozy festive ambient corner warmth
        const trGlow = ctx.createRadialGradient(width - 4, 4, 2, width - 4, 4, Math.min(200, width * 0.3))
        if (isEve) {
          trGlow.addColorStop(0, dark ? 'rgba(255, 214, 128, 0.22)' : 'rgba(232, 174, 62, 0.16)')
          trGlow.addColorStop(0.55, dark ? 'rgba(186, 222, 255, 0.08)' : 'rgba(116, 168, 224, 0.06)')
          trGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
        } else {
          trGlow.addColorStop(0, dark ? 'rgba(244, 88, 88, 0.19)' : 'rgba(220, 62, 68, 0.13)')
          trGlow.addColorStop(0.45, dark ? 'rgba(255, 206, 92, 0.12)' : 'rgba(226, 168, 52, 0.08)')
          trGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
        }
        ctx.fillStyle = trGlow
        ctx.fillRect(0, 0, width, height)

        const blGlow = ctx.createRadialGradient(4, height - 4, 2, 4, height - 4, Math.min(135, width * 0.2))
        blGlow.addColorStop(0, dark ? 'rgba(255, 214, 128, 0.15)' : 'rgba(224, 168, 58, 0.11)')
        blGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = blGlow
        ctx.fillRect(0, 0, width, height)

        // 2. Lush Evergreen Pine-Needle Swag Garland along the top inner rim (y: 1.5..9.5px)
        const padX = 24
        const span = Math.max(80, width - padX * 2)
        const swags = Math.max(3, Math.min(7, Math.round(span / 104)))
        const swagW = span / swags

        const swagPoint = (s: number, t: number) => {
          const x0 = padX + s * swagW
          const x1 = x0 + swagW
          const cx = (x0 + x1) * 0.5
          const u = 1 - t
          return {
            x: u * u * x0 + 2 * u * t * cx + t * t * x1,
            y: u * u * 1.4 + 2 * u * t * 8.6 + t * t * 1.4,
          }
        }

        // Draw layered pine needle sprigs along each swag arc
        const needleRand = mulberry32(isEve ? 122401 : 122501)
        const stepsPerSwag = isEve ? 14 : 18
        for (let s = 0; s < swags; s++) {
          for (let k = 0; k <= stepsPerSwag; k++) {
            const pt = swagPoint(s, k / stepsPerSwag)
            const needles = isEve ? 2 : 3
            for (let n = 0; n < needles; n++) {
              const ang = Math.PI * (0.15 + needleRand() * 0.7)
              const len = (isEve ? 3.2 : 3.8) + needleRand() * 2.2
              ctx.strokeStyle =
                n % 2 === 0
                  ? dark
                    ? 'rgba(34, 108, 66, 0.82)'
                    : 'rgba(28, 96, 58, 0.72)'
                  : dark
                    ? 'rgba(54, 146, 90, 0.72)'
                    : 'rgba(42, 128, 76, 0.62)'
              ctx.lineWidth = 1.05
              ctx.lineCap = 'round'
              ctx.beginPath()
              ctx.moveTo(pt.x, pt.y)
              ctx.lineTo(pt.x + Math.cos(ang) * len, pt.y + Math.sin(ang) * len * 0.72)
              ctx.stroke()
            }
          }
        }

        // Fine dark pine spine wire
        ctx.strokeStyle = dark ? 'rgba(28, 76, 48, 0.85)' : 'rgba(24, 72, 44, 0.65)'
        ctx.lineWidth = 1.1
        ctx.beginPath()
        for (let s = 0; s < swags; s++) {
          const x0 = padX + s * swagW
          const x1 = x0 + swagW
          const cx = (x0 + x1) * 0.5
          if (s === 0) ctx.moveTo(x0, 1.4)
          ctx.quadraticCurveTo(cx, 8.6, x1, 1.4)
        }
        ctx.stroke()

        // Mini velvet bows + berries at interior swag junctions (Christmas Day)
        if (!isEve) {
          for (let s = 1; s < swags; s++) {
            const jx = padX + s * swagW
            drawMiniVelvetBow(jx, 3.0, 0.82)
          }
        }

        // Dense glowing teardrop fairy bulbs along each swag
        const bulbsPerSwag = isEve ? 3 : 4
        let bulbIndex = 0
        for (let s = 0; s < swags; s++) {
          for (let b = 1; b <= bulbsPerSwag; b++) {
            const pt = swagPoint(s, b / (bulbsPerSwag + 1))
            const color = bulbColors[bulbIndex % bulbColors.length]
            const speed = isEve ? 1.5 : 3.0
            const pulse = 0.52 + 0.48 * Math.sin(elapsed * speed + bulbIndex * 0.92)

            const glowR = isEve ? 8.2 : 8.6
            const halo = ctx.createRadialGradient(pt.x, pt.y + 2.6, 0.4, pt.x, pt.y + 2.6, glowR)
            halo.addColorStop(0, color)
            halo.addColorStop(1, 'rgba(255, 224, 130, 0)')
            ctx.save()
            ctx.globalAlpha = pulse * (dark ? 0.58 : 0.36)
            ctx.fillStyle = halo
            ctx.beginPath()
            ctx.arc(pt.x, pt.y + 2.6, glowR, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()

            ctx.fillStyle = dark ? '#3f4c5e' : '#4b5a6e'
            ctx.fillRect(pt.x - 0.9, pt.y - 0.2, 1.8, 1.5)

            ctx.save()
            ctx.globalAlpha = 0.76 + pulse * 0.24
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.ellipse(pt.x, pt.y + 2.8, 1.65, 2.25, 0, 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
            ctx.beginPath()
            ctx.arc(pt.x - 0.42, pt.y + 2.1, 0.48, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()

            bulbIndex += 1
          }
        }

        // 3. Top-right corner holly & twin swinging golden jingle bells
        ctx.save()
        ctx.globalAlpha = dark ? 0.92 : 0.86
        drawHollyLeaf(width - 14, 11, Math.PI * 0.72, 13.0)
        drawHollyLeaf(width - 11, 13, Math.PI * 1.06, 12.0)
        drawHollyLeaf(width - 10, 14, Math.PI * 0.42, 11.0)
        drawBerry(width - 13.5, 11.5, 1.95)
        drawBerry(width - 10.5, 13.5, 1.8)
        drawBerry(width - 14.5, 14.5, 1.65)

        const bellSwing = Math.sin(elapsed * 2.5) * 0.12
        drawGoldenBell(width - 14.5, 13.2, bellSwing + 0.16, isEve ? 0.85 : 0.95)
        if (!isEve) {
          drawGoldenBell(width - 10.5, 14.2, -bellSwing - 0.14, 0.88)
          drawMiniVelvetBow(width - 12.6, 10.2, 1.05)
        }

        // 4. Bottom-left subtle holly sprig (tucked snugly into outer corner arc, clearing the '+' button)
        drawHollyLeaf(7.5, height - 6.5, -Math.PI * 0.14, 7.6)
        drawHollyLeaf(6.2, height - 8.2, -Math.PI * 0.58, 7.0)
        drawBerry(7.5, height - 6.8, 1.3)
        drawBerry(9.6, height - 5.8, 1.15)
        ctx.restore()

        // 5. Fine deterministic golden stardust in corners
        const rand = mulberry32(isEve ? 20261224 : 20261225)
        for (let i = 0; i < 48; i++) {
          const onRight = i < 32
          const rx = Math.pow(rand(), 1.7) * (onRight ? 145 : 92)
          const ry = Math.pow(rand(), 1.6) * (onRight ? 58 : 42)
          const dx = onRight ? width - 2 - rx : 2 + rx
          const dy = onRight ? 2 + ry : height - 2 - ry
          const r = 0.55 + rand() * 0.95
          const twinkle = 0.4 + 0.6 * Math.sin(elapsed * 2.2 + i * 1.3)
          ctx.fillStyle = isEve
            ? dark
              ? `rgba(255, 228, 152, ${(0.42 * twinkle).toFixed(3)})`
              : `rgba(208, 148, 36, ${(0.3 * twinkle).toFixed(3)})`
            : dark
              ? `rgba(255, 218, 128, ${(0.4 * twinkle).toFixed(3)})`
              : `rgba(216, 86, 86, ${(0.24 * twinkle).toFixed(3)})`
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
