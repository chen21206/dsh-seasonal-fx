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

export interface SpellShowBackdrop {
  spell: SpellKind
  age: number
  duration: number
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

/** Spawns a grand dual-ring radial firework burst (festive red/gold/green or full prismatic rainbow). */
export function createFireworkBurst(
  cx: number,
  cy: number,
  rainbow: boolean,
  count = 26,
): FireworkSpark[] {
  const festivePalette = ['#ff4d5a', '#ffd966', '#4ade80', '#38bdf8', '#fff5cc', '#fb7185']
  const out: FireworkSpark[] = []
  for (let i = 0; i < count; i++) {
    const outerRing = i < count * 0.68
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.24
    const speed = outerRing ? 82 + Math.random() * 98 : 34 + Math.random() * 48
    const color = rainbow
      ? `hsl(${Math.round((i / count) * 360)}, 96%, 68%)`
      : festivePalette[i % festivePalette.length]
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 22,
      color,
      size: outerRing ? 1.8 + Math.random() * 1.7 : 1.3 + Math.random() * 1.1,
      age: 0,
      maxAge: outerRing ? 0.95 + Math.random() * 0.48 : 0.72 + Math.random() * 0.35,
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
    if (t.style === 'badge') {
      t.y -= 10 * dt
    } else if (t.age > t.duration - 0.75) {
      // Banners & speech bubbles hover cleanly in prime view, gliding up only as they fade out
      t.y -= 16 * dt
    }
    if (t.age >= t.duration) {
      toasts.splice(i, 1)
    }
  }

  for (let i = stars.length - 1; i >= 0; i--) {
    const s = stars[i]
    s.age += dt
    s.trail.push({ x: s.x, y: s.y })
    if (s.trail.length > 26) s.trail.shift()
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
    if (p.trail.length > 9) p.trail.shift()
    p.vx *= Math.max(0, 1 - 1.65 * dt)
    p.vy = p.vy * Math.max(0, 1 - 1.35 * dt) + 86 * dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    if (p.age >= p.maxAge) {
      sparks.splice(i, 1)
    }
  }
}

/** Renders a cinematic festive aurora / holiday light curtain behind the scene during an active spell show. */
export function renderSpellBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsed: number,
  dark: boolean,
  backdrop: SpellShowBackdrop | null,
): void {
  if (!backdrop) return
  const fadeIn = Math.min(1, backdrop.age / 0.55)
  const fadeOut = Math.min(1, Math.max(0, (backdrop.duration - backdrop.age) / 0.95))
  const env = fadeIn * fadeOut
  if (env <= 0.01) return

  ctx.save()
  ctx.globalAlpha = env * (dark ? 0.55 : 0.34)
  ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'

  const waveX = Math.sin(elapsed * 1.4) * (width * 0.12)
  const cx1 = width * 0.32 + waveX
  const cx2 = width * 0.68 - waveX

  const g1 = ctx.createRadialGradient(cx1, 48, 8, cx1, 48, Math.max(150, width * 0.32))
  const g2 = ctx.createRadialGradient(cx2, 46, 8, cx2, 46, Math.max(150, width * 0.32))

  if (backdrop.spell === 'silent-night') {
    g1.addColorStop(0, dark ? 'rgba(56, 189, 248, 0.42)' : 'rgba(56, 152, 224, 0.28)')
    g1.addColorStop(0.5, dark ? 'rgba(52, 211, 153, 0.2)' : 'rgba(52, 180, 140, 0.14)')
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)')

    g2.addColorStop(0, dark ? 'rgba(255, 218, 128, 0.46)' : 'rgba(232, 174, 54, 0.28)')
    g2.addColorStop(0.5, dark ? 'rgba(168, 85, 247, 0.18)' : 'rgba(148, 112, 224, 0.12)')
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
  } else if (backdrop.spell === 'ho-ho-ho') {
    g1.addColorStop(0, dark ? 'rgba(248, 88, 96, 0.44)' : 'rgba(220, 56, 68, 0.26)')
    g1.addColorStop(0.55, dark ? 'rgba(251, 191, 36, 0.2)' : 'rgba(228, 168, 42, 0.14)')
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)')

    g2.addColorStop(0, dark ? 'rgba(255, 216, 112, 0.48)' : 'rgba(232, 174, 48, 0.28)')
    g2.addColorStop(0.55, dark ? 'rgba(239, 68, 68, 0.18)' : 'rgba(220, 62, 68, 0.12)')
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
  } else {
    // 'merry-christmas': rich crimson + gold + emerald celebration glow
    g1.addColorStop(0, dark ? 'rgba(248, 82, 92, 0.46)' : 'rgba(224, 58, 68, 0.28)')
    g1.addColorStop(0.48, dark ? 'rgba(255, 206, 86, 0.24)' : 'rgba(230, 168, 42, 0.16)')
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)')

    g2.addColorStop(0, dark ? 'rgba(52, 211, 153, 0.38)' : 'rgba(42, 168, 108, 0.24)')
    g2.addColorStop(0.48, dark ? 'rgba(255, 214, 102, 0.26)' : 'rgba(230, 172, 46, 0.16)')
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
  }

  ctx.fillStyle = g1
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = g2
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

export function renderEasterEggVisuals(
  ctx: CanvasRenderingContext2D,
  dark: boolean,
  elapsed: number,
  toasts: readonly FloatingToast[],
  stars: readonly ShootingStar[],
  sparks: readonly FireworkSpark[],
): void {
  // 1. Wish shooting stars with shimmering silver-gold tails
  for (const s of stars) {
    const life = Math.max(0, 1 - s.age / s.maxAge)
    const fadeIn = Math.min(1, s.age / 0.1)
    const alpha = life * fadeIn
    if (alpha <= 0.01) continue

    ctx.save()
    ctx.lineCap = 'round'
    const len = s.trail.length
    for (let i = 1; i < len; i++) {
      const t = i / (len - 1)
      ctx.globalAlpha = alpha * t * t * (dark ? 0.96 : 0.85)
      ctx.strokeStyle = dark ? '#fff7d6' : '#d99b1e'
      ctx.lineWidth = Math.max(0.8, t * 3.4)
      ctx.beginPath()
      ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y)
      ctx.lineTo(s.trail[i].x, s.trail[i].y)
      ctx.stroke()
    }

    // Glowing 4-point star head
    ctx.globalAlpha = alpha
    const halo = ctx.createRadialGradient(s.x, s.y, 0.5, s.x, s.y, 12)
    halo.addColorStop(0, dark ? '#ffffff' : '#ffe082')
    halo.addColorStop(0.45, dark ? 'rgba(255, 232, 148, 0.72)' : 'rgba(218, 158, 36, 0.5)')
    halo.addColorStop(1, 'rgba(255, 232, 148, 0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(s.x, s.y, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(s.x, s.y, 2.3, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 2. Firework sparks with luminous streaks
  for (const p of sparks) {
    const life = Math.max(0, 1 - p.age / p.maxAge)
    if (life <= 0.01) continue

    ctx.save()
    ctx.lineCap = 'round'
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
    if (p.trail.length >= 2) {
      for (let i = 1; i < p.trail.length; i++) {
        const t = i / (p.trail.length - 1)
        ctx.globalAlpha = life * t * (dark ? 0.78 : 0.62)
        ctx.strokeStyle = p.color
        ctx.lineWidth = Math.max(0.7, p.size * t * 1.15)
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
    ctx.fillStyle = '#ffffff'
    ctx.globalAlpha = life * 0.7
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 3. Floating festive banners, speech bubbles ("Ho Ho Ho!"), and "1% 欧皇!" badges
  for (const t of toasts) {
    const fadeIn = Math.min(1, t.age / 0.28)
    const fadeOut = Math.min(1, Math.max(0, (t.duration - t.age) / 0.72))
    const alpha = fadeIn * fadeOut
    if (alpha <= 0.01) continue

    const popScale = t.age < 0.28 ? 0.82 + 0.22 * Math.sin((t.age / 0.28) * Math.PI * 0.65) : 1
    const floatY = t.style === 'badge' ? 0 : Math.sin(elapsed * 3.2 + t.x * 0.01) * 2.2

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(t.x, t.y + floatY)
    ctx.scale(popScale, popScale)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (t.style === 'bubble') {
      ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif'
      const textW = ctx.measureText(t.text).width
      const padX = 9
      const bw = textW + padX * 2
      const bh = 23
      const bx = -bw / 2
      const by = -bh / 2

      ctx.shadowColor = dark ? 'rgba(239, 68, 68, 0.45)' : 'rgba(180, 40, 48, 0.2)'
      ctx.shadowBlur = 10
      ctx.fillStyle = dark ? 'rgba(28, 32, 44, 0.96)' : 'rgba(255, 255, 255, 0.98)'
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.roundRect(bx, by, bw, bh, 11.5)
      ctx.fill()
      ctx.stroke()

      ctx.shadowBlur = 0
      ctx.beginPath()
      ctx.moveTo(-4, by + bh - 0.5)
      ctx.lineTo(0, by + bh + 5)
      ctx.lineTo(4, by + bh - 0.5)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = dark ? '#ffe699' : '#c81e2d'
      ctx.fillText(t.text, 0, 0.5)
    } else if (t.style === 'badge') {
      ctx.font = '700 11px system-ui, -apple-system, "Segoe UI", sans-serif'
      ctx.shadowColor = t.glowColor
      ctx.shadowBlur = dark ? 9 : 4
      ctx.fillStyle = dark ? t.color : '#b45309'
      ctx.fillText(t.text, 0, 0)
    } else {
      // Grand festive pill banner with luminous border & warm golden glow
      ctx.font = '700 14.5px system-ui, -apple-system, "Segoe UI", sans-serif'
      const textW = ctx.measureText(t.text).width
      const bw = textW + 24
      const bh = 28
      ctx.shadowColor = t.glowColor
      ctx.shadowBlur = dark ? 18 : 8
      ctx.fillStyle = dark ? 'rgba(18, 20, 32, 0.95)' : 'rgba(255, 250, 240, 0.97)'
      ctx.strokeStyle = dark ? 'rgba(255, 218, 128, 0.72)' : 'rgba(218, 134, 38, 0.65)'
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 14)
      ctx.fill()
      ctx.stroke()

      ctx.shadowBlur = dark ? 10 : 3
      ctx.fillStyle = dark ? t.color : '#b83227'
      ctx.fillText(t.text, 0, 0.5)
    }

    ctx.restore()
  }
}
