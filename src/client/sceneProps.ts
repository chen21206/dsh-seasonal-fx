import {
  drawChristmasLeftCorner,
  drawEveCrescentSky,
  drawEveLampAndApple,
  drawReindeerCompanion,
  drawSantaClaus,
  getHolidayStageLayout,
} from './festivals/christmasProps'
import type { WinterSceneVariant } from './festivals'

export type { WinterSceneVariant }

export interface ScenePropsRenderContext {
  effect: WinterSceneVariant
  width: number
  elapsed: number
  dark: boolean
  surfaceY: (x: number) => number
  /** Seconds elapsed since the tree was clicked (null when idle). */
  treeShakeElapsed?: number | null
  /** Seconds elapsed since the snowman was patted (hat flips in the air + heart pops!). */
  snowmanInteractElapsed?: number | null
  /** Seconds elapsed since Santa was clicked (null when idle). */
  santaInteractElapsed?: number | null
  /** Seconds elapsed since Rudolph reindeer was clicked (null when idle). */
  reindeerInteractElapsed?: number | null
  /** Seconds elapsed since the left festive prop was clicked (null when idle). */
  leftInteractElapsed?: number | null
  /** Seconds elapsed since the Christmas Eve crescent moon was clicked. */
  moonInteractElapsed?: number | null
}

export interface ChristmasTreeLayout {
  visible: boolean
  scale: number
  x: number
  hitWidth: number
  hitHeight: number
}

export function getChristmasTreeLayout(width: number): ChristmasTreeLayout {
  return getHolidayStageLayout(width, 'snow').tree
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 5,
): void {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = (i * Math.PI) / points - Math.PI / 2
    const x = cx + Math.cos(angle) * r
    const y = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

export function renderSceneProps(ctx: CanvasRenderingContext2D, rc: ScenePropsRenderContext): void {
  const layout = getHolidayStageLayout(rc.width, rc.effect)
  if (!layout.tree.visible) return

  // Christmas Eve dreamy golden crescent moon & evening stars in upper sky
  if (rc.effect === 'christmas-eve') {
    drawEveCrescentSky(ctx, rc.width, rc.elapsed, rc.dark, rc.moonInteractElapsed ?? null)
  }

  // Far-left cluster in the right-side village vignette (Eve lantern+apple / Christmas gingerbread+stocking+cane)
  if (layout.leftCluster.visible) {
    const leftBaseY = rc.surfaceY(layout.leftCluster.x) + 0.5
    if (rc.effect === 'christmas-eve') {
      drawEveLampAndApple(
        ctx,
        layout.leftCluster.x,
        leftBaseY,
        layout.leftCluster.scale,
        rc.elapsed,
        rc.dark,
        rc.leftInteractElapsed ?? null,
      )
    } else if (rc.effect === 'christmas') {
      drawChristmasLeftCorner(
        ctx,
        layout.leftCluster.x,
        leftBaseY,
        layout.leftCluster.scale,
        rc.elapsed,
        rc.dark,
        rc.leftInteractElapsed ?? null,
      )
    }
  }

  // Resident adorable Rudolph reindeer companion (both Christmas Eve & Christmas Day)
  if (layout.reindeer.visible) {
    drawReindeerCompanion(
      ctx,
      layout.reindeer.x,
      rc.surfaceY(layout.reindeer.x) + 0.5,
      layout.reindeer.scale,
      rc.elapsed,
      rc.dark,
      rc.reindeerInteractElapsed ?? null,
    )
  }

  // Resident cheerful Santa Claus with plump gift sack (Christmas Day hero)
  if (layout.santa.visible) {
    drawSantaClaus(
      ctx,
      layout.santa.x,
      rc.surfaceY(layout.santa.x) + 0.5,
      layout.santa.scale,
      rc.elapsed,
      rc.dark,
      rc.santaInteractElapsed ?? null,
    )
  }

  const { scale, x: treeX } = layout.tree
  const treeBaseY = rc.surfaceY(treeX) + 0.5

  drawChristmasTree(ctx, treeX, treeBaseY, scale, rc.elapsed, rc.dark, rc.treeShakeElapsed ?? null, rc.effect)
  drawGiftBoxes(ctx, treeX, treeBaseY, scale, rc.dark, rc.effect)
  drawSnowman(
    ctx,
    layout.snowmanX,
    rc.surfaceY(layout.snowmanX) + 0.5,
    scale,
    rc.elapsed,
    rc.dark,
    rc.effect !== 'snow',
    rc.snowmanInteractElapsed ?? null,
  )
}

function drawChristmasTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  elapsed: number,
  dark: boolean,
  shakeElapsed: number | null,
  variant: WinterSceneVariant,
): void {
  ctx.save()
  ctx.translate(x, baseY)
  let scaleX = scale
  let scaleY = scale
  let shakeAngle = 0
  if (shakeElapsed !== null && shakeElapsed >= 0 && shakeElapsed < 0.72) {
    const decay = Math.exp(-shakeElapsed * 5.8)
    shakeAngle = Math.sin(shakeElapsed * 44) * 0.16 * decay
    // Subtle arcade squash-and-stretch impulse right on hit
    const squash = Math.sin(shakeElapsed * 28) * 0.1 * Math.exp(-shakeElapsed * 7.5)
    scaleX = scale * (1 + squash)
    scaleY = scale * (1 - squash * 0.85)
  }
  ctx.rotate(shakeAngle)
  ctx.scale(scaleX, scaleY)

  // Soft ground contact shadow
  ctx.fillStyle = dark ? 'rgba(6, 12, 22, 0.42)' : 'rgba(52, 82, 118, 0.22)'
  ctx.beginPath()
  ctx.ellipse(0, -1, 20, 3.2, 0, 0, Math.PI * 2)
  ctx.fill()

  // Warm wooden trunk
  const trunkGrad = ctx.createLinearGradient(-4, -10, 4, -10)
  trunkGrad.addColorStop(0, '#4f2c18')
  trunkGrad.addColorStop(0.55, '#7a4728')
  trunkGrad.addColorStop(1, '#3e2112')
  ctx.fillStyle = trunkGrad
  ctx.beginPath()
  ctx.roundRect(-3.8, -11, 7.6, 11, 1.5)
  ctx.fill()

  // Three layered boughs (bottom -> middle -> top) with scalloped skirts and snow caps
  const tiers: Array<{
    topY: number
    bottomY: number
    halfW: number
    topColor: string
    botColor: string
  }> = [
    {
      topY: -35,
      bottomY: -9.5,
      halfW: 21,
      topColor: dark ? '#2d7a53' : '#266d4a',
      botColor: dark ? '#174832' : '#184b34',
    },
    {
      topY: -49,
      bottomY: -24.5,
      halfW: 16.5,
      topColor: dark ? '#368c60' : '#2f7e56',
      botColor: dark ? '#1d563c' : '#1e583d',
    },
    {
      topY: -62,
      bottomY: -40,
      halfW: 11.5,
      topColor: dark ? '#449e6f' : '#3a8f63',
      botColor: dark ? '#246648' : '#256647',
    },
  ]

  for (const tier of tiers) {
    const grad = ctx.createLinearGradient(0, tier.topY, 0, tier.bottomY)
    grad.addColorStop(0, tier.topColor)
    grad.addColorStop(1, tier.botColor)

    ctx.beginPath()
    ctx.moveTo(0, tier.topY)
    ctx.quadraticCurveTo(tier.halfW * 0.52, (tier.topY + tier.bottomY) * 0.52, tier.halfW, tier.bottomY)
    // Gentle scalloped pine skirt
    ctx.quadraticCurveTo(tier.halfW * 0.58, tier.bottomY + 3.4, tier.halfW * 0.25, tier.bottomY + 0.8)
    ctx.quadraticCurveTo(0, tier.bottomY + 3.8, -tier.halfW * 0.25, tier.bottomY + 0.8)
    ctx.quadraticCurveTo(-tier.halfW * 0.58, tier.bottomY + 3.4, -tier.halfW, tier.bottomY)
    ctx.quadraticCurveTo(-tier.halfW * 0.52, (tier.topY + tier.bottomY) * 0.52, 0, tier.topY)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()

    // Crisp subtle outline for daylight legibility
    ctx.strokeStyle = dark ? 'rgba(12, 34, 24, 0.55)' : 'rgba(20, 62, 42, 0.35)'
    ctx.lineWidth = 0.75
    ctx.stroke()

    // Soft snow dusting draped along the bough tips
    ctx.save()
    ctx.fillStyle = dark ? 'rgba(238, 247, 255, 0.86)' : 'rgba(244, 250, 255, 0.94)'
    ctx.beginPath()
    ctx.moveTo(0, tier.topY)
    ctx.quadraticCurveTo(tier.halfW * 0.38, tier.topY + (tier.bottomY - tier.topY) * 0.26, tier.halfW * 0.68, tier.topY + (tier.bottomY - tier.topY) * 0.42)
    ctx.quadraticCurveTo(tier.halfW * 0.34, tier.topY + (tier.bottomY - tier.topY) * 0.33, 0, tier.topY + (tier.bottomY - tier.topY) * 0.44)
    ctx.quadraticCurveTo(-tier.halfW * 0.34, tier.topY + (tier.bottomY - tier.topY) * 0.33, -tier.halfW * 0.68, tier.topY + (tier.bottomY - tier.topY) * 0.42)
    ctx.quadraticCurveTo(-tier.halfW * 0.38, tier.topY + (tier.bottomY - tier.topY) * 0.26, 0, tier.topY)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  // Delicate garland swoops (richer red-gold double-beaded garland on Christmas Day)
  ctx.strokeStyle =
    variant === 'christmas'
      ? dark
        ? 'rgba(255, 214, 112, 0.72)'
        : 'rgba(218, 158, 36, 0.72)'
      : variant === 'christmas-eve'
        ? dark
          ? 'rgba(255, 232, 168, 0.65)'
          : 'rgba(222, 172, 62, 0.65)'
        : dark
          ? 'rgba(255, 224, 146, 0.45)'
          : 'rgba(232, 182, 74, 0.55)'
  ctx.lineWidth = variant === 'snow' ? 0.85 : 1.05
  const garlands: Array<[number, number, number, number, number, number]> = [
    [-8.5, -45.5, 0, -41.5, 8.8, -46.2],
    [-13.5, -30.5, 0, -25.8, 13.8, -31.2],
    [-17.2, -16, 0, -11.4, 17.4, -16.8],
  ]
  for (const [x1, y1, cx, cy, x2, y2] of garlands) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.quadraticCurveTo(cx, cy, x2, y2)
    ctx.stroke()

    if (variant === 'christmas') {
      // Red ribbon bead accents along Christmas Day garland
      for (let s = 1; s <= 4; s++) {
        const t = s / 5
        const u = 1 - t
        const gx = u * u * x1 + 2 * u * t * cx + t * t * x2
        const gy = u * u * y1 + 2 * u * t * cy + t * t * y2
        ctx.fillStyle = s % 2 === 0 ? '#ef4444' : '#ffe082'
        ctx.beginPath()
        ctx.arc(gx, gy, 0.9, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // Warm twinkling fairy lights & ornaments (warm amber-gold on Eve, vibrant multi-color on Christmas)
  const bulbs: Array<{ bx: number; by: number; color: string; r: number; phase: number }> =
    variant === 'christmas-eve'
      ? [
          { bx: -4.5, by: -47, color: '#ffe082', r: 1.55, phase: 0.4 },
          { bx: 4.8, by: -44.5, color: '#fff3c4', r: 1.45, phase: 1.9 },
          { bx: -9.2, by: -32.5, color: '#fbbf24', r: 1.65, phase: 2.7 },
          { bx: 0.8, by: -30, color: '#ffe8a3', r: 1.7, phase: 0.9 },
          { bx: 9.6, by: -32, color: '#fcd34d', r: 1.55, phase: 4.1 },
          { bx: -12.5, by: -17.5, color: '#fde68a', r: 1.65, phase: 3.3 },
          { bx: -4.2, by: -14.8, color: '#f59e0b', r: 1.75, phase: 5.0 },
          { bx: 5.5, by: -16.5, color: '#fff3c4', r: 1.75, phase: 1.4 },
          { bx: 13.2, by: -17.8, color: '#fbbf24', r: 1.55, phase: 2.2 },
        ]
      : [
          { bx: -4.5, by: -47, color: '#ff5252', r: 1.65, phase: 0.4 },
          { bx: 4.8, by: -44.5, color: '#ffd966', r: 1.55, phase: 1.9 },
          { bx: -9.2, by: -32.5, color: '#ffd966', r: 1.7, phase: 2.7 },
          { bx: 0.8, by: -30, color: '#ff4d6d', r: 1.75, phase: 0.9 },
          { bx: 9.6, by: -32, color: '#38bdf8', r: 1.6, phase: 4.1 },
          { bx: -12.5, by: -17.5, color: '#38bdf8', r: 1.7, phase: 3.3 },
          { bx: -4.2, by: -14.8, color: '#ffd966', r: 1.85, phase: 5.0 },
          { bx: 5.5, by: -16.5, color: '#ff5252', r: 1.85, phase: 1.4 },
          { bx: 13.2, by: -17.8, color: '#4ade80', r: 1.65, phase: 2.2 },
        ]

  const twinkleSpeed = variant === 'christmas' ? 3.8 : variant === 'christmas-eve' ? 1.7 : 2.4
  for (const b of bulbs) {
    const twinkle = 0.62 + 0.38 * Math.sin(elapsed * twinkleSpeed + b.phase)
    // Soft ambient glow halo
    const glowR = b.r * (dark ? 3.2 : 2.3)
    const glow = ctx.createRadialGradient(b.bx, b.by, 0, b.bx, b.by, glowR)
    glow.addColorStop(0, b.color)
    glow.addColorStop(1, 'rgba(255, 220, 140, 0)')
    ctx.save()
    ctx.globalAlpha = twinkle * (dark ? 0.55 : 0.35)
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(b.bx, b.by, glowR, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // Ornament body + tiny specular dot
    ctx.fillStyle = b.color
    ctx.beginPath()
    ctx.arc(b.bx, b.by, b.r, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
    ctx.beginPath()
    ctx.arc(b.bx - b.r * 0.32, b.by - b.r * 0.32, b.r * 0.32, 0, Math.PI * 2)
    ctx.fill()
  }

  // Glowing golden topper star
  const starY = -64.5
  const starPulse = 0.72 + 0.28 * Math.sin(elapsed * 2.1)
  const starGlow = ctx.createRadialGradient(0, starY, 0, 0, starY, 12)
  starGlow.addColorStop(0, dark ? 'rgba(255, 232, 128, 0.75)' : 'rgba(248, 198, 66, 0.55)')
  starGlow.addColorStop(1, 'rgba(255, 220, 100, 0)')
  ctx.save()
  ctx.globalAlpha = starPulse
  ctx.fillStyle = starGlow
  ctx.beginPath()
  ctx.arc(0, starY, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  drawStar(ctx, 0, starY, 5.2, 2.25, 5)
  ctx.fillStyle = '#ffdf6b'
  ctx.fill()
  ctx.strokeStyle = dark ? '#fff4bd' : '#d6971c'
  ctx.lineWidth = 0.7
  ctx.stroke()

  ctx.restore()
}

export interface GiftBoxPalette {
  body: string
  lid: string
  ribbon: string
}

export const BURST_GIFT_PALETTES: readonly GiftBoxPalette[] = [
  { body: '#d64550', lid: '#eb5f6a', ribbon: '#ffd966' },
  { body: '#2f855a', lid: '#42a170', ribbon: '#ff6b6b' },
  { body: '#3b82c4', lid: '#549ce0', ribbon: '#f8fafc' },
  { body: '#e6a23c', lid: '#f5bc62', ribbon: '#d64550' },
  { body: '#d96b98', lid: '#ed85b0', ribbon: '#fff1b8' },
  { body: '#7c5cbf', lid: '#9676d8', ribbon: '#fde68a' },
]

/** Draws a single gift box anchored at its bottom-center (0, 0). */
export function drawGiftBoxSprite(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: GiftBoxPalette,
  dark: boolean,
  withShadow = true,
): void {
  const left = -w / 2
  const top = -h

  if (withShadow) {
    ctx.fillStyle = dark ? 'rgba(6, 10, 18, 0.42)' : 'rgba(42, 66, 98, 0.22)'
    ctx.beginPath()
    ctx.ellipse(0, -0.4, w * 0.58, 1.8, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // Box body
  ctx.fillStyle = palette.body
  ctx.beginPath()
  ctx.roundRect(left, top + 2.2, w, h - 2.2, 1.3)
  ctx.fill()

  // Box lid (slightly wider)
  ctx.fillStyle = palette.lid
  ctx.beginPath()
  ctx.roundRect(left - 0.8, top, w + 1.6, 3.0, 1.1)
  ctx.fill()

  // Subtle crisp border
  ctx.strokeStyle = dark ? 'rgba(15, 20, 30, 0.4)' : 'rgba(50, 62, 80, 0.22)'
  ctx.lineWidth = 0.65
  ctx.strokeRect(left + 0.2, top + 2.5, w - 0.4, h - 2.7)

  // Vertical & horizontal ribbon
  ctx.fillStyle = palette.ribbon
  ctx.fillRect(-1.1, top, 2.2, h)
  ctx.fillRect(left, top + h * 0.54, w, 1.5)

  // Cute twin ribbon bow loops on top
  ctx.strokeStyle = palette.ribbon
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.ellipse(-2.1, top - 1.1, 2.1, 1.15, -0.35, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(2.1, top - 1.1, 2.1, 1.15, 0.35, 0, Math.PI * 2)
  ctx.stroke()
}

function drawGiftBoxes(
  ctx: CanvasRenderingContext2D,
  treeX: number,
  baseY: number,
  scale: number,
  dark: boolean,
  variant: WinterSceneVariant,
): void {
  const boxes: Array<{
    dx: number
    w: number
    h: number
    body: string
    lid: string
    ribbon: string
  }> =
    variant === 'christmas'
      ? [
          { dx: -15.5, w: 11.5, h: 10.2, body: '#d64550', lid: '#eb5f6a', ribbon: '#ffd966' },
          { dx: 14.0, w: 10.8, h: 9.2, body: '#2f855a', lid: '#42a170', ribbon: '#ff6b6b' },
          { dx: -4.2, w: 9.5, h: 8.6, body: '#3b82c4', lid: '#549ce0', ribbon: '#f8fafc' },
          { dx: 4.6, w: 8.8, h: 7.5, body: '#e6a23c', lid: '#f5bc62', ribbon: '#d64550' },
        ]
      : [
          { dx: -13.5, w: 11.5, h: 9.5, body: '#d64550', lid: '#e85a64', ribbon: '#ffd966' },
          { dx: 11.5, w: 10.5, h: 8.5, body: '#3b82c4', lid: '#5298d9', ribbon: '#f8fafc' },
          { dx: 1.5, w: 8.5, h: 7.2, body: '#e6a23c', lid: '#f2b85c', ribbon: '#d64550' },
        ]

  ctx.save()
  ctx.translate(treeX, baseY)
  ctx.scale(scale, scale)

  for (const box of boxes) {
    ctx.save()
    ctx.translate(box.dx, 0)
    drawGiftBoxSprite(ctx, box.w, box.h, box, dark, true)
    ctx.restore()
  }

  ctx.restore()
}

function drawSnowman(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  elapsed: number,
  dark: boolean,
  santaHat: boolean,
  interactElapsed: number | null,
): void {
  ctx.save()
  ctx.translate(x, baseY)
  ctx.scale(scale, scale)

  const patActive = interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.92
  const patP = patActive ? interactElapsed! / 0.92 : 0
  // Happy bounce + cartoon hat toss flip!
  const hopY = patActive ? -Math.sin(Math.min(1, patP * 1.45) * Math.PI) * 6.5 : 0
  const hatLiftY = patActive ? -Math.sin(patP * Math.PI) * 20 : 0
  const hatSpin = patActive ? patP * Math.PI * 2 : 0

  // Soft snow shadow underneath
  ctx.fillStyle = dark ? 'rgba(6, 12, 22, 0.4)' : 'rgba(54, 86, 122, 0.22)'
  ctx.beginPath()
  ctx.ellipse(0, -1, 12.5, 2.7, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.translate(0, hopY)

  // Very gentle cheerful sway
  const sway = Math.sin(elapsed * 1.45) * 0.032
  ctx.rotate(sway)

  const outlineColor = dark ? 'rgba(165, 198, 232, 0.32)' : 'rgba(116, 156, 198, 0.68)'

  // Twig arms (behind/beside body)
  ctx.strokeStyle = '#6b4428'
  ctx.lineWidth = 1.45
  ctx.lineCap = 'round'
  // Left arm gently raised in a wave
  const waveAngle = Math.sin(elapsed * 2.2) * 0.14
  ctx.save()
  ctx.translate(-9.5, -16.5)
  ctx.rotate(waveAngle)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(-7.5, -5.8)
  ctx.moveTo(-4.8, -3.7)
  ctx.lineTo(-6.6, -7.4)
  ctx.moveTo(-5.4, -4.1)
  ctx.lineTo(-8.6, -3.5)
  ctx.stroke()
  ctx.restore()

  // Right arm resting down
  ctx.beginPath()
  ctx.moveTo(9.5, -16.5)
  ctx.lineTo(16.2, -13.2)
  ctx.moveTo(13.8, -14.4)
  ctx.lineTo(16.4, -15.6)
  ctx.stroke()

  // Lower snowball body
  const bodyGrad = ctx.createRadialGradient(-3.5, -14.5, 1.5, 0, -11.5, 12.5)
  bodyGrad.addColorStop(0, '#ffffff')
  bodyGrad.addColorStop(0.68, dark ? '#e5f1fc' : '#eaf3fc')
  bodyGrad.addColorStop(1, dark ? '#b8d3ee' : '#c2daf2')
  ctx.fillStyle = bodyGrad
  ctx.beginPath()
  ctx.arc(0, -11.5, 11.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = outlineColor
  ctx.lineWidth = 0.85
  ctx.stroke()

  // Two coal buttons
  ctx.fillStyle = '#2c3440'
  ctx.beginPath()
  ctx.arc(0.4, -13.8, 1.15, 0, Math.PI * 2)
  ctx.moveTo(1.65, -9.4)
  ctx.arc(0.4, -9.4, 1.25, 0, Math.PI * 2)
  ctx.fill()

  // Head snowball
  const headGrad = ctx.createRadialGradient(-2.4, -29.2, 1.2, 0, -26.8, 8.6)
  headGrad.addColorStop(0, '#ffffff')
  headGrad.addColorStop(0.7, dark ? '#e8f3fd' : '#edf5fd')
  headGrad.addColorStop(1, dark ? '#bcd6f0' : '#c6ddf4')
  ctx.fillStyle = headGrad
  ctx.beginPath()
  ctx.arc(0, -26.8, 7.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = outlineColor
  ctx.lineWidth = 0.85
  ctx.stroke()

  // Cozy crimson knit scarf wrapped around neck + fluttering tail
  ctx.fillStyle = '#d9414e'
  ctx.beginPath()
  ctx.roundRect(-7.2, -21.2, 14.4, 3.6, 1.8)
  ctx.fill()
  // Scarf tail
  const tailFlutter = Math.sin(elapsed * 2.6 + 0.5) * 0.8
  ctx.beginPath()
  ctx.moveTo(3.2, -19.2)
  ctx.quadraticCurveTo(6.8, -15.5, 5.4 + tailFlutter, -11.2)
  ctx.lineTo(2.4 + tailFlutter * 0.7, -11.8)
  ctx.quadraticCurveTo(3.4, -15.2, 1.0, -18.4)
  ctx.closePath()
  ctx.fill()
  // Scarf stripe accent
  ctx.strokeStyle = '#ffd966'
  ctx.lineWidth = 0.85
  ctx.beginPath()
  ctx.moveTo(2.9 + tailFlutter * 0.65, -13.3)
  ctx.lineTo(5.1 + tailFlutter * 0.85, -12.8)
  ctx.stroke()

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 128, 148, 0.48)'
  ctx.beginPath()
  ctx.ellipse(-3.8, -25.4, 1.55, 1.0, 0, 0, Math.PI * 2)
  ctx.moveTo(5.35, -25.4)
  ctx.ellipse(3.8, -25.4, 1.55, 1.0, 0, 0, Math.PI * 2)
  ctx.fill()

  // Cheerful eyes
  ctx.fillStyle = '#1f2630'
  ctx.beginPath()
  ctx.arc(-2.5, -28.0, 1.0, 0, Math.PI * 2)
  ctx.moveTo(3.5, -28.0)
  ctx.arc(2.5, -28.0, 1.0, 0, Math.PI * 2)
  ctx.fill()
  // Tiny eye sparkle
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(-2.8, -28.35, 0.35, 0, Math.PI * 2)
  ctx.moveTo(2.55, -28.35)
  ctx.arc(2.2, -28.35, 0.35, 0, Math.PI * 2)
  ctx.fill()

  // Carrot nose
  ctx.fillStyle = '#f97316'
  ctx.beginPath()
  ctx.moveTo(0, -26.9)
  ctx.lineTo(5.4, -25.8)
  ctx.lineTo(0, -25.0)
  ctx.closePath()
  ctx.fill()

  // Warm dotted smile
  ctx.fillStyle = '#2c3440'
  const smileDots: Array<[number, number]> = [
    [-2.4, -23.9],
    [-1.1, -23.3],
    [0.3, -23.2],
    [1.7, -23.5],
  ]
  for (const [sx, sy] of smileDots) {
    ctx.beginPath()
    ctx.arc(sx, sy, 0.5, 0, Math.PI * 2)
    ctx.fill()
  }

  // Festive knit Santa beanie with fluffy pom-pom during Christmas Eve / Day, classic top hat in regular winter snow
  // (Flips joyfully into the air and lands back neatly when patted!)
  if (santaHat) {
    ctx.save()
    ctx.translate(0.2, -32.6 + hatLiftY)
    ctx.rotate(0.12 + hatSpin)
    // Knit crimson beanie body drooping playfully to the right
    const hatGrad = ctx.createLinearGradient(-6, -10, 8, 0)
    hatGrad.addColorStop(0, '#e53e49')
    hatGrad.addColorStop(0.55, '#c82333')
    hatGrad.addColorStop(1, '#9b1c26')
    ctx.fillStyle = hatGrad
    ctx.beginPath()
    ctx.moveTo(-7.2, 0.2)
    ctx.quadraticCurveTo(-5.5, -10.5, 2.0, -11.4)
    ctx.quadraticCurveTo(7.2, -11.6, 9.6, -5.2)
    ctx.quadraticCurveTo(5.8, -6.2, 4.4, -3.5)
    ctx.quadraticCurveTo(6.2, -1.5, 7.0, 0.2)
    ctx.closePath()
    ctx.fill()
    // Tiny knit gold star dots on hat
    ctx.fillStyle = 'rgba(255, 240, 195, 0.82)'
    ctx.beginPath()
    ctx.arc(-2.0, -5.4, 0.7, 0, Math.PI * 2)
    ctx.arc(2.1, -7.2, 0.65, 0, Math.PI * 2)
    ctx.arc(0.8, -3.6, 0.6, 0, Math.PI * 2)
    ctx.fill()
    // Fluffy white fleece trim band
    ctx.fillStyle = '#f8fbff'
    ctx.strokeStyle = dark ? 'rgba(175, 202, 232, 0.45)' : 'rgba(128, 158, 194, 0.55)'
    ctx.lineWidth = 0.65
    ctx.beginPath()
    ctx.roundRect(-7.8, -1.8, 15.2, 3.2, 1.6)
    ctx.fill()
    ctx.stroke()
    // Fluffy dangling white pom-pom
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(9.8, -4.8, 2.25, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  } else {
    ctx.save()
    ctx.translate(-0.6, -33.2 + hatLiftY)
    ctx.rotate(-0.14 + hatSpin)
    // Brim
    ctx.fillStyle = '#27303f'
    ctx.beginPath()
    ctx.roundRect(-8.2, -1.6, 16.4, 2.5, 1.2)
    ctx.fill()
    // Crown
    ctx.fillStyle = '#323d50'
    ctx.beginPath()
    ctx.roundRect(-5.4, -9.2, 10.8, 8.2, 1.4)
    ctx.fill()
    // Red hat band
    ctx.fillStyle = '#d9414e'
    ctx.fillRect(-5.4, -3.5, 10.8, 2.0)
    // Snow dusting on hat top
    ctx.fillStyle = dark ? 'rgba(240, 248, 255, 0.92)' : 'rgba(246, 251, 255, 0.96)'
    ctx.beginPath()
    ctx.ellipse(0.4, -9.1, 4.6, 1.35, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // Cute floating pink heart above snowman's head while patted
  if (patActive) {
    const heartAlpha = Math.sin(patP * Math.PI)
    const hy = -44 - patP * 14
    const hx = 10 + Math.sin(patP * Math.PI * 2) * 2.5
    ctx.save()
    ctx.globalAlpha = heartAlpha
    ctx.translate(hx, hy)
    ctx.fillStyle = '#ff6b8b'
    ctx.beginPath()
    ctx.moveTo(0, 2.4)
    ctx.bezierCurveTo(-3.8, -0.4, -3.6, -4.0, -1.6, -4.0)
    ctx.bezierCurveTo(-0.4, -4.0, 0, -2.8, 0, -2.2)
    ctx.bezierCurveTo(0, -2.8, 0.4, -4.0, 1.6, -4.0)
    ctx.bezierCurveTo(3.6, -4.0, 3.8, -0.4, 0, 2.4)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  ctx.restore()
}
