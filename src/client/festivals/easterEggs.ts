export type SpellKind = 'merry-christmas' | 'silent-night' | 'ho-ho-ho'

export interface FloatingToast {
  x: number
  y: number
  text: string
  color: string
  glowColor: string
  style: 'banner' | 'bubble' | 'badge'
  age: number
  duration: number
}

export interface ShootingStar {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  maxAge: number
  trail: Array<{ x: number; y: number }>
}

export interface FireworkSpark {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
  age: number
  maxAge: number
  trail: Array<{ x: number; y: number }>
}

/**
 * Matches secret holiday spell phrases typed in the composer.
 * Checks the tail of the current input so users naturally trigger spells mid-sentence too.
 */
export function matchHolidaySpell(rawText: string): SpellKind | null {
  const tail = rawText.slice(-48).toLowerCase().trim()
  if (!tail) return null
  if (tail.includes('merry christmas') || tail.includes('圣诞快乐') || tail.includes('聖誕快樂')) {
    return 'merry-christmas'
  }
  if (tail.includes('silent night') || tail.includes('平安夜') || tail.includes('平安果')) {
    return 'silent-night'
  }
  if (tail.includes('ho ho ho') || tail.includes('hohoho') || tail.includes('圣诞老人')) {
    return 'ho-ho-ho'
  }
  return null
}

/** Spawns a crisp radial firework burst (festive red/gold/green or full prismatic rainbow). */
export function createFireworkBurst(
  cx: number,
  cy: number,
  rainbow: boolean,
  count = 20,
): FireworkSpark[] {
  const festivePalette = ['#ff5252', '#ffd966', '#4ade80', '#38bdf8', '#fff3c4']
  const out: FireworkSpark[] = []
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25
    const speed = 55 + Math.random() * 88
    const color = rainbow
      ? `hsl(${Math.round((i / count) * 360)}, 95%, 68%)`
      : festivePalette[i % festivePalette.length]
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      color,
      size: 1.4 + Math.random() * 1.4,
      age: 0,
      maxAge: 0.62 + Math.random() * 0.36,
      trail: [],
    })
  }
  return out
}

export function stepEasterEggVisuals(
  dt: number,
  toasts: FloatingToast[],
  stars: ShootingStar[],
  sparks: FireworkSpark[],
): void {
  for (let i = toasts.length - 1; i >= 0; i--) {
    const t = toasts[i]
    t.age += dt
    t.y -= (t.style === 'bubble' ? 7 : 12) * dt
    if (t.age >= t.duration) {
      toasts.splice(i, 1)
    }
  }

  for (let i = stars.length - 1; i >= 0; i--) {
    const s = stars[i]
    s.age += dt
    s.trail.push({ x: s.x, y: s.y })
    if (s.trail.length > 18) s.trail.shift()
    s.x += s.vx * dt
    s.y += s.vy * dt
    if (s.age >= s.maxAge) {
      stars.splice(i, 1)
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i]
    p.age += dt
    p.trail.push({ x: p.x, y: p.y })
    if (p.trail.length > 6) p.trail.shift()
    p.vx *= Math.max(0, 1 - 1.9 * dt)
    p.vy = p.vy * Math.max(0, 1 - 1.5 * dt) + 92 * dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    if (p.age >= p.maxAge) {
      sparks.splice(i, 1)
    }
  }
}

export function renderEasterEggVisuals(
  ctx: CanvasRenderingContext2D,
  dark: boolean,
  toasts: readonly FloatingToast[],
  stars: readonly ShootingStar[],
  sparks: readonly FireworkSpark[],
): void {
  // 1. Wish shooting stars with shimmering silver-gold tails
  for (const s of stars) {
    const life = Math.max(0, 1 - s.age / s.maxAge)
    const fadeIn = Math.min(1, s.age / 0.12)
    const alpha = life * fadeIn
    if (alpha <= 0.01) continue

    ctx.save()
    ctx.lineCap = 'round'
    const len = s.trail.length
    for (let i = 1; i < len; i++) {
      const t = i / (len - 1)
      ctx.globalAlpha = alpha * t * t * (dark ? 0.92 : 0.78)
      ctx.strokeStyle = dark ? '#fff7d6' : '#d99b1e'
      ctx.lineWidth = Math.max(0.7, t * 2.8)
      ctx.beginPath()
      ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y)
      ctx.lineTo(s.trail[i].x, s.trail[i].y)
      ctx.stroke()
    }

    // Glowing 4-point star head
    ctx.globalAlpha = alpha
    const halo = ctx.createRadialGradient(s.x, s.y, 0.5, s.x, s.y, 9.5)
    halo.addColorStop(0, dark ? '#ffffff' : '#ffe082')
    halo.addColorStop(0.45, dark ? 'rgba(255, 232, 148, 0.65)' : 'rgba(218, 158, 36, 0.45)')
    halo.addColorStop(1, 'rgba(255, 232, 148, 0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(s.x, s.y, 9.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(s.x, s.y, 2.0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 2. Firework sparks with delicate light streaks
  for (const p of sparks) {
    const life = Math.max(0, 1 - p.age / p.maxAge)
    if (life <= 0.01) continue

    ctx.save()
    ctx.lineCap = 'round'
    if (p.trail.length >= 2) {
      for (let i = 1; i < p.trail.length; i++) {
        const t = i / (p.trail.length - 1)
        ctx.globalAlpha = life * t * (dark ? 0.65 : 0.55)
        ctx.strokeStyle = p.color
        ctx.lineWidth = Math.max(0.6, p.size * t)
        ctx.beginPath()
        ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y)
        ctx.lineTo(p.trail[i].x, p.trail[i].y)
        ctx.stroke()
      }
    }
    ctx.globalAlpha = life
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 3. Floating festive wishes, speech bubbles ("Ho Ho Ho!"), and "1% 欧皇!" badges
  for (const t of toasts) {
    const fadeIn = Math.min(1, t.age / 0.22)
    const fadeOut = Math.min(1, Math.max(0, (t.duration - t.age) / 0.5))
    const alpha = fadeIn * fadeOut
    if (alpha <= 0.01) continue

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (t.style === 'bubble') {
      ctx.font = '700 11px system-ui, -apple-system, "Segoe UI", sans-serif'
      const textW = ctx.measureText(t.text).width
      const padX = 7
      const bw = textW + padX * 2
      const bh = 20
      const bx = t.x - bw / 2
      const by = t.y - bh / 2

      ctx.fillStyle = dark ? 'rgba(28, 32, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)'
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.roundRect(bx, by, bw, bh, 10)
      ctx.fill()
      ctx.stroke()

      // Speech bubble pointer triangle
      ctx.beginPath()
      ctx.moveTo(t.x - 3.5, by + bh - 0.5)
      ctx.lineTo(t.x, by + bh + 4.5)
      ctx.lineTo(t.x + 3.5, by + bh - 0.5)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = dark ? '#ffe49e' : '#c81e2d'
      ctx.fillText(t.text, t.x, t.y + 0.5)
    } else if (t.style === 'badge') {
      ctx.font = '700 10.5px system-ui, -apple-system, "Segoe UI", sans-serif'
      ctx.shadowColor = t.glowColor
      ctx.shadowBlur = dark ? 8 : 4
      ctx.fillStyle = dark ? t.color : '#b45309'
      ctx.fillText(t.text, t.x, t.y)
    } else {
      ctx.font = '700 13px system-ui, -apple-system, "Segoe UI", sans-serif'
      ctx.shadowColor = t.glowColor
      ctx.shadowBlur = dark ? 12 : 5
      ctx.fillStyle = dark ? t.color : '#b83227'
      ctx.fillText(t.text, t.x, t.y)
    }

    ctx.restore()
  }
}
