import type { WinterSceneVariant } from './index'

export interface HitboxRect {
  visible: boolean
  scale: number
  x: number
  hitWidth: number
  hitHeight: number
}

export interface HolidayStageLayout {
  scale: number
  tree: HitboxRect
  snowman: HitboxRect
  snowmanX: number
  santa: HitboxRect
  reindeer: HitboxRect
  leftCluster: HitboxRect
  moon: { visible: boolean; x: number; y: number; r: number }
}

/**
 * Computes non-overlapping, right-aligned Christmas village positions so the left workspace/mode
 * toolbar always remains 100% clear while packing rich festive characters on the right side.
 */
export function getHolidayStageLayout(width: number, effect: WinterSceneVariant): HolidayStageLayout {
  const scale = width < 480 ? 0.84 : 1
  const treeVisible = width >= 220
  const treeX = width - 50 * scale
  const snowmanX = width - 98 * scale

  const isEve = effect === 'christmas-eve'
  const isXmas = effect === 'christmas'

  // On Christmas Day: Santa sits beside snowman, Rudolph beside Santa, Gingerbread/Stocking/Cane further left.
  // On Christmas Eve: Rudolph sits beside snowman, Vintage Lantern & Peace Apple further left.
  const santaVisible = isXmas && width >= 360
  const santaX = width - 140 * scale

  const reindeerVisible = (isEve && width >= 330) || (isXmas && width >= 430)
  const reindeerX = isXmas ? width - 182 * scale : width - 140 * scale

  const leftClusterVisible = (isEve && width >= 420) || (isXmas && width >= 510)
  const leftClusterX = isXmas ? width - 232 * scale : width - 188 * scale

  return {
    scale,
    tree: {
      visible: treeVisible,
      scale,
      x: treeX,
      hitWidth: Math.round(46 * scale),
      hitHeight: Math.round(72 * scale),
    },
    snowman: {
      visible: treeVisible,
      scale,
      x: snowmanX,
      hitWidth: Math.round(28 * scale),
      hitHeight: Math.round(44 * scale),
    },
    snowmanX,
    santa: {
      visible: santaVisible,
      scale,
      x: santaX,
      hitWidth: Math.round(36 * scale),
      hitHeight: Math.round(52 * scale),
    },
    reindeer: {
      visible: reindeerVisible,
      scale,
      x: reindeerX,
      hitWidth: Math.round(32 * scale),
      hitHeight: Math.round(42 * scale),
    },
    leftCluster: {
      visible: leftClusterVisible,
      scale,
      x: leftClusterX,
      hitWidth: Math.round(48 * scale),
      hitHeight: Math.round(56 * scale),
    },
    moon: {
      visible: isEve && width >= 460,
      x: width - 122,
      y: 46,
      r: 16,
    },
  }
}

/**
 * Christmas Eve dreamy crescent moon & twinkling star cluster tucked delicately in the upper-right sky
 * (placed well clear of centered title text and top fade mask). Clicking it rings a golden ripple & summons a wish star!
 */
export function drawEveCrescentSky(
  ctx: CanvasRenderingContext2D,
  width: number,
  elapsed: number,
  dark: boolean,
  moonInteractElapsed: number | null = null,
): void {
  if (width < 460) return
  const mx = width - 122
  const my = 46

  const interactActive = moonInteractElapsed !== null && moonInteractElapsed >= 0 && moonInteractElapsed < 1.0
  const interactP = interactActive ? moonInteractElapsed! / 1.0 : 0
  const moonRock = interactActive ? Math.sin(interactP * Math.PI * 5) * 0.28 * (1 - interactP) : 0

  ctx.save()
  // Expanding golden starlight ripple ring when clicked
  if (interactActive) {
    const ringR = 10 + interactP * 28
    ctx.save()
    ctx.globalAlpha = (1 - interactP) * (dark ? 0.78 : 0.65)
    ctx.strokeStyle = dark ? '#ffe699' : '#d99b1e'
    ctx.lineWidth = Math.max(0.6, 2.2 * (1 - interactP))
    ctx.beginPath()
    ctx.arc(mx, my, ringR, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  // Soft moon halo
  const haloR = (dark ? 26 : 18) + (interactActive ? Math.sin(interactP * Math.PI) * 14 : 0)
  const halo = ctx.createRadialGradient(mx, my, 2, mx, my, haloR)
  halo.addColorStop(0, dark ? 'rgba(255, 236, 166, 0.36)' : 'rgba(232, 184, 68, 0.22)')
  halo.addColorStop(0.55, dark ? 'rgba(255, 214, 118, 0.1)' : 'rgba(232, 184, 68, 0.06)')
  halo.addColorStop(1, 'rgba(255, 214, 118, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(mx, my, haloR, 0, Math.PI * 2)
  ctx.fill()

  // Crisp golden crescent moon via dual-circle winding
  ctx.save()
  ctx.translate(mx, my)
  ctx.rotate(-0.32 + moonRock)
  const moonGrad = ctx.createLinearGradient(-8, -8, 8, 8)
  moonGrad.addColorStop(0, dark ? '#fff7d6' : '#f2c14e')
  moonGrad.addColorStop(1, dark ? '#f5be42' : '#d9981e')
  ctx.fillStyle = moonGrad
  ctx.beginPath()
  ctx.arc(0, 0, 8.8, 0.22 * Math.PI, 1.78 * Math.PI, false)
  ctx.arc(3.8, -0.4, 7.2, 1.66 * Math.PI, 0.34 * Math.PI, true)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // 4 nearby twinkling 4-point evening stars
  const stars: Array<[number, number, number, number]> = [
    [mx - 22, my - 5, 3.2, 0.4],
    [mx + 19, my - 8, 2.7, 1.8],
    [mx - 14, my + 11, 2.1, 3.1],
    [mx + 27, my + 7, 2.4, 4.4],
  ]
  for (const [sx, sy, r, phase] of stars) {
    const twinkle = 0.52 + 0.48 * Math.sin(elapsed * 2.6 + phase)
    ctx.save()
    ctx.globalAlpha = twinkle * (dark ? 0.92 : 0.78)
    ctx.fillStyle = dark ? '#fff2bd' : '#d99b26'
    ctx.beginPath()
    ctx.moveTo(sx, sy - r)
    ctx.quadraticCurveTo(sx + r * 0.16, sy - r * 0.16, sx + r, sy)
    ctx.quadraticCurveTo(sx + r * 0.16, sy + r * 0.16, sx, sy + r)
    ctx.quadraticCurveTo(sx - r * 0.16, sy + r * 0.16, sx - r, sy)
    ctx.quadraticCurveTo(sx - r * 0.16, sy - r * 0.16, sx, sy - r)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  ctx.restore()
}

/**
 * Christmas Eve snow-capped vintage street lantern + glossy red peace apple on gold saucer.
 */
export function drawEveLampAndApple(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  elapsed: number,
  dark: boolean,
  interactElapsed: number | null,
): void {
  ctx.save()
  ctx.translate(x, baseY)
  ctx.scale(scale, scale)

  const pulseBoost =
    interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.9
      ? Math.sin((interactElapsed / 0.9) * Math.PI) * 0.48
      : 0

  // Soft ground shadow
  ctx.fillStyle = dark ? 'rgba(6, 10, 20, 0.44)' : 'rgba(54, 78, 112, 0.22)'
  ctx.beginPath()
  ctx.ellipse(-2, -0.6, 19, 2.8, 0, 0, Math.PI * 2)
  ctx.fill()

  // Vintage cast-iron lantern post
  ctx.save()
  ctx.translate(-9, 0)

  const postGrad = ctx.createLinearGradient(-4, 0, 4, 0)
  postGrad.addColorStop(0, '#232a36')
  postGrad.addColorStop(0.5, '#465368')
  postGrad.addColorStop(1, '#1a202a')
  ctx.fillStyle = postGrad
  ctx.beginPath()
  ctx.roundRect(-5.5, -3.5, 11, 3.5, 1.2)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(-3.4, -7.5, 6.8, 4.5, 1)
  ctx.fill()
  ctx.fillRect(-1.4, -36, 2.8, 29)

  // Ornate scrollwork crossbar
  ctx.fillStyle = '#384356'
  ctx.fillRect(-4.8, -32.5, 9.6, 1.3)
  ctx.strokeStyle = '#3e4a5e'
  ctx.lineWidth = 1.05
  ctx.beginPath()
  ctx.moveTo(-1.2, -32)
  ctx.quadraticCurveTo(-5.6, -32, -4.5, -27.8)
  ctx.moveTo(1.2, -32)
  ctx.quadraticCurveTo(5.6, -32, 4.5, -27.8)
  ctx.stroke()

  // Warm breathing ambient halo
  const lampY = -42.5
  const breath = 0.8 + 0.2 * Math.sin(elapsed * 2.2) + pulseBoost
  const haloR = 30 + pulseBoost * 16
  const halo = ctx.createRadialGradient(0, lampY, 1.5, 0, lampY, haloR)
  halo.addColorStop(0, dark ? 'rgba(255, 224, 138, 0.78)' : 'rgba(255, 198, 86, 0.48)')
  halo.addColorStop(0.45, dark ? 'rgba(255, 182, 72, 0.3)' : 'rgba(255, 178, 64, 0.16)')
  halo.addColorStop(1, 'rgba(255, 178, 64, 0)')
  ctx.save()
  ctx.globalAlpha = Math.min(1, breath)
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, lampY, haloR, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Lantern bottom collar & amber glass panes
  ctx.fillStyle = '#252d3a'
  ctx.beginPath()
  ctx.roundRect(-4.4, -37.2, 8.8, 2, 0.8)
  ctx.fill()

  const glassGrad = ctx.createRadialGradient(0, lampY, 0.5, 0, lampY, 7.2)
  glassGrad.addColorStop(0, '#fffdf0')
  glassGrad.addColorStop(0.48, '#ffd466')
  glassGrad.addColorStop(1, '#e89624')
  ctx.fillStyle = glassGrad
  ctx.beginPath()
  ctx.moveTo(-3.6, -37.2)
  ctx.lineTo(-5.2, -46.5)
  ctx.lineTo(5.2, -46.5)
  ctx.lineTo(3.6, -37.2)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = '#252d3a'
  ctx.lineWidth = 0.9
  ctx.beginPath()
  ctx.moveTo(-3.6, -37.2)
  ctx.lineTo(-5.2, -46.5)
  ctx.moveTo(3.6, -37.2)
  ctx.lineTo(5.2, -46.5)
  ctx.moveTo(0, -37.2)
  ctx.lineTo(0, -46.5)
  ctx.stroke()

  // Iron cap + snow dusting
  ctx.fillStyle = '#202733'
  ctx.beginPath()
  ctx.moveTo(-6.6, -46.2)
  ctx.quadraticCurveTo(0, -52.5, 6.6, -46.2)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, -51.4, 1.35, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = dark ? 'rgba(242, 249, 255, 0.92)' : 'rgba(220, 236, 252, 0.96)'
  ctx.beginPath()
  ctx.moveTo(-5.4, -47.1)
  ctx.quadraticCurveTo(0, -51.6, 5.4, -47.1)
  ctx.quadraticCurveTo(0, -48.6, -5.4, -47.1)
  ctx.closePath()
  ctx.fill()

  // Holly & crimson bow tied around pole
  ctx.fillStyle = '#2e7d4b'
  ctx.beginPath()
  ctx.ellipse(-2.8, -29.5, 2.4, 1.1, -0.4, 0, Math.PI * 2)
  ctx.ellipse(2.8, -29.5, 2.4, 1.1, 0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e03e4b'
  ctx.beginPath()
  ctx.arc(0, -29.8, 1.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Glossy Christmas Eve Peace Apple
  ctx.save()
  ctx.translate(8, 0)
  if (pulseBoost > 0.01) {
    const hop = Math.sin((interactElapsed! / 0.9) * Math.PI * 2) * 2.4 * (1 - interactElapsed! / 0.9)
    ctx.translate(0, -Math.abs(hop))
  }
  ctx.fillStyle = '#e6ad3a'
  ctx.beginPath()
  ctx.ellipse(0, -1.2, 6.2, 1.8, 0, 0, Math.PI * 2)
  ctx.fill()

  const appleGrad = ctx.createRadialGradient(-2.2, -9.5, 1, 0, -7.2, 7.6)
  appleGrad.addColorStop(0, '#ff6b72')
  appleGrad.addColorStop(0.45, '#d62839')
  appleGrad.addColorStop(1, '#8c1220')
  ctx.fillStyle = appleGrad
  ctx.beginPath()
  ctx.moveTo(0, -12.6)
  ctx.bezierCurveTo(3.8, -14.2, 7.2, -10.5, 6.2, -5.6)
  ctx.bezierCurveTo(5.4, -2.0, 2.5, -1.0, 0, -2.0)
  ctx.bezierCurveTo(-2.5, -1.0, -5.4, -2.0, -6.2, -5.6)
  ctx.bezierCurveTo(-7.2, -10.5, -3.8, -14.2, 0, -12.6)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = dark ? 'rgba(40, 6, 12, 0.45)' : 'rgba(110, 18, 28, 0.28)'
  ctx.lineWidth = 0.6
  ctx.stroke()

  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)'
  ctx.beginPath()
  ctx.ellipse(-2.5, -9.6, 1.35, 2.2, 0.35, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#5c3820'
  ctx.lineWidth = 1.2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, -12.4)
  ctx.quadraticCurveTo(0.4, -15.2, 1.6, -16.2)
  ctx.stroke()

  ctx.fillStyle = '#389e5a'
  ctx.beginPath()
  ctx.ellipse(3.6, -14.5, 3.0, 1.35, -0.42, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.restore()
}

/**
 * Resident cheerful Santa Claus standing on the snowdrift with a plump gift sack over his shoulder,
 * white beard, golden belt buckle, and a waving mitten. Clicking him shakes his sack to shower gifts!
 */
export function drawSantaClaus(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  elapsed: number,
  dark: boolean,
  interactElapsed: number | null,
): void {
  ctx.save()
  ctx.translate(x, baseY)
  ctx.scale(scale, scale)

  let hopY = 0
  let tilt = Math.sin(elapsed * 1.55) * 0.028
  let waveBoost = 0
  if (interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.78) {
    const p = interactElapsed / 0.78
    hopY = -Math.sin(p * Math.PI) * 7.5
    tilt = Math.sin(p * Math.PI * 5) * 0.14 * (1 - p)
    waveBoost = Math.sin(p * Math.PI) * 0.5
  }

  // Ground shadow
  ctx.fillStyle = dark ? 'rgba(6, 10, 20, 0.44)' : 'rgba(54, 78, 112, 0.24)'
  ctx.beginPath()
  ctx.ellipse(0, -0.6, 13.5, 2.8, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.translate(0, hopY)
  ctx.rotate(tilt)

  // --- Plump Gift Sack slung behind Santa's left shoulder ---
  ctx.save()
  ctx.translate(-9.5, -18)
  ctx.rotate(-0.22 - waveBoost * 0.25)
  const sackGrad = ctx.createRadialGradient(-2, -2, 1.5, 0, 2, 11.5)
  sackGrad.addColorStop(0, '#c68347')
  sackGrad.addColorStop(0.65, '#9b5e2a')
  sackGrad.addColorStop(1, '#6f3f19')
  ctx.fillStyle = sackGrad
  ctx.beginPath()
  ctx.ellipse(0, 2, 8.8, 10.2, 0.12, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = dark ? 'rgba(42, 20, 8, 0.6)' : 'rgba(92, 48, 18, 0.35)'
  ctx.lineWidth = 0.75
  ctx.stroke()

  // Tiny colorful presents peeking out of the open sack top
  ctx.fillStyle = '#38bdf8'
  ctx.beginPath()
  ctx.roundRect(-5.2, -10.5, 5.2, 5.2, 0.8)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(-3.1, -10.5, 1.1, 5.2)

  ctx.fillStyle = '#ffd966'
  ctx.beginPath()
  ctx.roundRect(-0.5, -11.8, 5.4, 5.8, 0.8)
  ctx.fill()
  ctx.fillStyle = '#dc2626'
  ctx.fillRect(1.6, -11.8, 1.2, 5.8)

  // Golden rope cinching the sack neck
  ctx.strokeStyle = '#f5c24c'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(-4.8, -6.2)
  ctx.quadraticCurveTo(0, -4.8, 4.8, -6.2)
  ctx.stroke()
  ctx.restore()

  // --- Black winter boots ---
  ctx.fillStyle = '#1f242e'
  ctx.beginPath()
  ctx.roundRect(-7.5, -4.4, 6.2, 4.2, 1.8)
  ctx.roundRect(1.4, -4.4, 6.2, 4.2, 1.8)
  ctx.fill()
  // Boot highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)'
  ctx.fillRect(-6.0, -3.5, 3.0, 1.0)
  ctx.fillRect(2.8, -3.5, 3.0, 1.0)

  // --- Waving right arm (cheerful red sleeve + white cuff + dark mitten) ---
  ctx.save()
  ctx.translate(8.4, -21.5)
  const waveAngle = -0.58 + Math.sin(elapsed * 3.1) * 0.22 - waveBoost
  ctx.rotate(waveAngle)
  ctx.fillStyle = '#d62839'
  ctx.beginPath()
  ctx.roundRect(-2.4, -2.5, 5.0, 9.8, 2.4)
  ctx.fill()
  ctx.fillStyle = '#f8fbff'
  ctx.beginPath()
  ctx.roundRect(-2.9, 5.2, 6.0, 2.6, 1.3)
  ctx.fill()
  ctx.fillStyle = '#26303d'
  ctx.beginPath()
  ctx.arc(0.1, 8.8, 2.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // --- Plump crimson velvet Santa coat ---
  const coatGrad = ctx.createRadialGradient(-3, -20, 2, 0, -16, 14)
  coatGrad.addColorStop(0, '#ef4444')
  coatGrad.addColorStop(0.62, '#c81e2d')
  coatGrad.addColorStop(1, '#8f1320')
  ctx.fillStyle = coatGrad
  ctx.beginPath()
  ctx.ellipse(0, -15.5, 11.2, 12.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = dark ? 'rgba(50, 8, 12, 0.5)' : 'rgba(120, 18, 28, 0.28)'
  ctx.lineWidth = 0.75
  ctx.stroke()

  // Fluffy white coat bottom hem & vertical front trim
  ctx.fillStyle = '#f8fbff'
  ctx.beginPath()
  ctx.roundRect(-10.2, -7.2, 20.4, 3.4, 1.7)
  ctx.fill()
  ctx.fillRect(-1.8, -24.5, 3.6, 18)

  // Black leather belt + shiny golden buckle
  ctx.fillStyle = '#1e242e'
  ctx.fillRect(-10.8, -15.2, 21.6, 3.1)
  ctx.fillStyle = '#facc15'
  ctx.strokeStyle = '#b47a12'
  ctx.lineWidth = 0.7
  ctx.beginPath()
  ctx.roundRect(-3.0, -15.8, 6.0, 4.3, 0.9)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#1e242e'
  ctx.fillRect(-1.5, -14.5, 3.0, 1.7)

  // Left arm holding the gift sack strap
  ctx.fillStyle = '#c81e2d'
  ctx.beginPath()
  ctx.ellipse(-8.6, -18.5, 3.4, 5.2, 0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f8fbff'
  ctx.beginPath()
  ctx.arc(-9.2, -21.2, 2.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#26303d'
  ctx.beginPath()
  ctx.arc(-8.2, -22.5, 1.9, 0, Math.PI * 2)
  ctx.fill()

  // --- Rosy Santa Face & Layered Fluffy White Beard ---
  const faceGrad = ctx.createRadialGradient(-1.5, -31.5, 1, 0, -29.8, 7.6)
  faceGrad.addColorStop(0, '#ffe6d2')
  faceGrad.addColorStop(1, '#f4bfa0')
  ctx.fillStyle = faceGrad
  ctx.beginPath()
  ctx.arc(0, -29.8, 6.9, 0, Math.PI * 2)
  ctx.fill()

  // Full sculpted snowy beard (layered cloud silhouette)
  const beardGrad = ctx.createLinearGradient(0, -28, 0, -17)
  beardGrad.addColorStop(0, '#ffffff')
  beardGrad.addColorStop(1, dark ? '#dce9f7' : '#e6eff8')
  ctx.fillStyle = beardGrad
  ctx.strokeStyle = dark ? 'rgba(175, 200, 228, 0.35)' : 'rgba(130, 158, 190, 0.45)'
  ctx.lineWidth = 0.65
  ctx.beginPath()
  ctx.moveTo(-6.8, -28.6)
  ctx.quadraticCurveTo(-8.2, -22.2, -4.0, -19.2)
  ctx.quadraticCurveTo(0, -16.8, 4.0, -19.2)
  ctx.quadraticCurveTo(8.2, -22.2, 6.8, -28.6)
  ctx.quadraticCurveTo(3.5, -26.5, 0, -26.8)
  ctx.quadraticCurveTo(-3.5, -26.5, -6.8, -28.6)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Cheerful rosy cheeks & round button nose
  ctx.fillStyle = 'rgba(244, 102, 118, 0.45)'
  ctx.beginPath()
  ctx.ellipse(-3.6, -29.4, 1.6, 1.0, 0, 0, Math.PI * 2)
  ctx.ellipse(3.6, -29.4, 1.6, 1.0, 0, 0, Math.PI * 2)
  ctx.fill()

  // Twin curved mustache puffs
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(-2.3, -27.2, 2.6, 1.35, -0.2, 0, Math.PI * 2)
  ctx.ellipse(2.3, -27.2, 2.6, 1.35, 0.2, 0, Math.PI * 2)
  ctx.fill()

  // Warm rosy nose
  ctx.fillStyle = '#e86a68'
  ctx.beginPath()
  ctx.arc(0, -28.6, 1.55, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.beginPath()
  ctx.arc(-0.45, -29.0, 0.45, 0, Math.PI * 2)
  ctx.fill()

  // Merry twinkling eyes + tiny gold spectacles bridge
  ctx.fillStyle = '#1e242e'
  ctx.beginPath()
  ctx.arc(-2.5, -31.0, 0.95, 0, Math.PI * 2)
  ctx.arc(2.5, -31.0, 0.95, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(-2.8, -31.3, 0.35, 0, Math.PI * 2)
  ctx.arc(2.2, -31.3, 0.35, 0, Math.PI * 2)
  ctx.fill()

  // Classic drooping crimson Santa hat with fluffy brim & pom-pom
  ctx.save()
  ctx.translate(0, -34.6)
  const hatGrad = ctx.createLinearGradient(-7, -10, 9, 0)
  hatGrad.addColorStop(0, '#ef4444')
  hatGrad.addColorStop(1, '#991b1b')
  ctx.fillStyle = hatGrad
  ctx.beginPath()
  ctx.moveTo(-7.2, 0.6)
  ctx.quadraticCurveTo(-5.2, -11.2, 3.2, -11.6)
  ctx.quadraticCurveTo(8.8, -11.4, 10.6, -3.5)
  ctx.quadraticCurveTo(6.4, -5.2, 5.2, -2.5)
  ctx.quadraticCurveTo(6.8, -0.6, 7.2, 0.6)
  ctx.closePath()
  ctx.fill()

  // White fleece brim
  ctx.fillStyle = '#ffffff'
  ctx.strokeStyle = dark ? 'rgba(175, 200, 228, 0.35)' : 'rgba(130, 158, 190, 0.45)'
  ctx.lineWidth = 0.65
  ctx.beginPath()
  ctx.roundRect(-8.0, -1.6, 16.0, 3.4, 1.7)
  ctx.fill()
  ctx.stroke()

  // Fluffy pom-pom
  ctx.beginPath()
  ctx.arc(10.8, -2.8, 2.35, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  ctx.restore()
}

/**
 * Resident adorable Rudolph reindeer companion with branched antlers, cozy striped scarf,
 * golden jingle bell, and softly glowing red nose. Clicking triggers a joyful prance + nose glow!
 */
export function drawReindeerCompanion(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  elapsed: number,
  dark: boolean,
  interactElapsed: number | null,
): void {
  ctx.save()
  ctx.translate(x, baseY)
  ctx.scale(scale, scale)

  let pranceY = 0
  let pranceTilt = 0
  let noseBoost = 0
  if (interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.85) {
    const p = interactElapsed / 0.85
    pranceY = -Math.sin(p * Math.PI) * 9.0
    pranceTilt = -Math.sin(p * Math.PI) * 0.22
    noseBoost = Math.sin(p * Math.PI) * 0.6
  }

  // Ground shadow
  ctx.fillStyle = dark ? 'rgba(6, 10, 20, 0.42)' : 'rgba(54, 78, 112, 0.22)'
  ctx.beginPath()
  ctx.ellipse(0, -0.6, 12.5, 2.5, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.translate(0, pranceY)
  ctx.rotate(pranceTilt)

  const coatGrad = ctx.createRadialGradient(-1, -13, 1.5, 0, -11, 12)
  coatGrad.addColorStop(0, '#c68952')
  coatGrad.addColorStop(0.65, '#9d6233')
  coatGrad.addColorStop(1, '#73421d')
  const coatDark = '#6b3d1a'
  const hoof = '#2a1c14'

  // Cute fluffy white tail wagging gently at left
  const tailWag = Math.sin(elapsed * 4.5) * 0.18
  ctx.save()
  ctx.translate(-9.5, -13.2)
  ctx.rotate(tailWag)
  ctx.fillStyle = '#f8f2e8'
  ctx.beginPath()
  ctx.ellipse(-1.8, -0.8, 2.6, 1.6, -0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Four slender reindeer legs + dark hooves
  const legXs = [-6.8, -3.2, 3.2, 6.4]
  for (let i = 0; i < legXs.length; i++) {
    const lx = legXs[i]
    const lift = pranceY < -1 && i >= 2 ? -2.4 : 0
    ctx.fillStyle = i % 2 === 0 ? coatDark : '#8d562b'
    ctx.beginPath()
    ctx.roundRect(lx - 1.35, -9.8 + lift, 2.7, 9.4, 1.2)
    ctx.fill()
    ctx.fillStyle = hoof
    ctx.beginPath()
    ctx.roundRect(lx - 1.5, -2.1 + lift, 3.0, 2.1, 0.8)
    ctx.fill()
  }

  // Plump warm brown body + creamy chest/belly patch
  ctx.fillStyle = coatGrad
  ctx.beginPath()
  ctx.ellipse(-0.4, -12.4, 9.6, 6.2, -0.05, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f2dec5'
  ctx.beginPath()
  ctx.ellipse(2.6, -11.4, 4.8, 3.8, 0.25, 0, Math.PI * 2)
  ctx.fill()

  // Graceful neck & bobbing head (facing right toward Santa/Snowman)
  const headBob = Math.sin(elapsed * 2.1) * 0.055
  ctx.save()
  ctx.translate(5.2, -16.5)
  ctx.rotate(headBob)

  // Neck
  ctx.fillStyle = coatGrad
  ctx.beginPath()
  ctx.roundRect(-3.2, -7.8, 6.4, 9.5, 3.0)
  ctx.fill()

  // Cozy crimson scarf + shiny golden jingle bell
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.roundRect(-4.2, -2.2, 8.6, 3.0, 1.5)
  ctx.fill()
  ctx.strokeStyle = '#ffd966'
  ctx.lineWidth = 0.75
  ctx.beginPath()
  ctx.moveTo(-2.5, -0.7)
  ctx.lineTo(2.8, -0.7)
  ctx.stroke()
  // Golden jingle bell hanging on chest
  ctx.fillStyle = '#facc15'
  ctx.strokeStyle = '#b47a12'
  ctx.lineWidth = 0.6
  ctx.beginPath()
  ctx.arc(2.8, 2.0, 2.0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fff9d6'
  ctx.beginPath()
  ctx.arc(2.2, 1.3, 0.55, 0, Math.PI * 2)
  ctx.fill()

  // Branched warm-tan antlers
  ctx.strokeStyle = dark ? '#dfc099' : '#7d5432'
  ctx.lineWidth = 1.45
  ctx.lineCap = 'round'
  ctx.beginPath()
  // Left antler
  ctx.moveTo(-2.0, -11.5)
  ctx.quadraticCurveTo(-4.8, -17.5, -6.5, -20.5)
  ctx.moveTo(-4.4, -16.2)
  ctx.lineTo(-1.8, -18.8)
  ctx.moveTo(-5.3, -18.2)
  ctx.lineTo(-8.2, -18.5)
  // Right antler
  ctx.moveTo(1.8, -11.5)
  ctx.quadraticCurveTo(4.2, -17.5, 5.8, -20.6)
  ctx.moveTo(3.8, -16.2)
  ctx.lineTo(1.5, -18.8)
  ctx.moveTo(4.7, -18.2)
  ctx.lineTo(7.8, -18.5)
  ctx.stroke()

  // Perky ears
  ctx.fillStyle = '#9d6233'
  ctx.beginPath()
  ctx.ellipse(-4.6, -10.2, 2.8, 1.45, -0.45, 0, Math.PI * 2)
  ctx.ellipse(4.0, -10.5, 2.6, 1.4, 0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f2cfb6'
  ctx.beginPath()
  ctx.ellipse(-4.6, -10.2, 1.5, 0.7, -0.45, 0, Math.PI * 2)
  ctx.ellipse(4.0, -10.5, 1.4, 0.65, 0.4, 0, Math.PI * 2)
  ctx.fill()

  // Cute deer head & lighter muzzle
  ctx.fillStyle = coatGrad
  ctx.beginPath()
  ctx.ellipse(0.6, -8.2, 5.6, 4.9, 0.08, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f2dec5'
  ctx.beginPath()
  ctx.ellipse(4.6, -6.8, 3.4, 2.6, 0.1, 0, Math.PI * 2)
  ctx.fill()

  // Bright expressive eye with specular dot
  ctx.fillStyle = '#18181b'
  ctx.beginPath()
  ctx.arc(1.6, -9.2, 1.25, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(1.2, -9.6, 0.45, 0, Math.PI * 2)
  ctx.fill()

  // Signature softly glowing Rudolph red nose!
  const nosePulse = 0.72 + 0.28 * Math.sin(elapsed * 3.2) + noseBoost
  const noseHaloR = 8.5 + noseBoost * 8
  const noseHalo = ctx.createRadialGradient(7.6, -7.2, 0.4, 7.6, -7.2, noseHaloR)
  noseHalo.addColorStop(0, 'rgba(255, 68, 68, 0.92)')
  noseHalo.addColorStop(0.45, 'rgba(255, 68, 68, 0.36)')
  noseHalo.addColorStop(1, 'rgba(255, 68, 68, 0)')
  ctx.save()
  ctx.globalAlpha = Math.min(1, nosePulse)
  ctx.fillStyle = noseHalo
  ctx.beginPath()
  ctx.arc(7.6, -7.2, noseHaloR, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.fillStyle = '#ff3838'
  ctx.beginPath()
  ctx.arc(7.6, -7.2, 1.85, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
  ctx.beginPath()
  ctx.arc(7.1, -7.7, 0.55, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
  ctx.restore()
}

/**
 * Christmas Day left cluster: striped candy cane, cozy stocking, and interactive smiling gingerbread man.
 */
export function drawChristmasLeftCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  elapsed: number,
  dark: boolean,
  interactElapsed: number | null,
): void {
  ctx.save()
  ctx.translate(x, baseY)
  ctx.scale(scale, scale)

  ctx.fillStyle = dark ? 'rgba(6, 10, 20, 0.42)' : 'rgba(54, 78, 112, 0.22)'
  ctx.beginPath()
  ctx.ellipse(0, -0.6, 22, 2.9, 0, 0, Math.PI * 2)
  ctx.fill()

  // 1. Striped Candy Cane
  ctx.save()
  ctx.translate(14, -1)
  ctx.rotate(0.24)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const traceCane = () => {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -24)
    ctx.arc(4.8, -24, 4.8, Math.PI, 0, false)
    ctx.lineTo(9.6, -21.5)
  }
  ctx.strokeStyle = dark ? 'rgba(18, 22, 32, 0.65)' : 'rgba(120, 42, 48, 0.42)'
  ctx.lineWidth = 5.4
  traceCane()
  ctx.stroke()
  ctx.strokeStyle = '#fff9f5'
  ctx.lineWidth = 4.1
  traceCane()
  ctx.stroke()
  ctx.save()
  ctx.strokeStyle = '#dc2626'
  ctx.lineWidth = 4.1
  ctx.setLineDash([3.6, 4.2])
  ctx.lineDashOffset = -1.2
  traceCane()
  ctx.stroke()
  ctx.restore()
  ctx.restore()

  // 2. Cozy Christmas Stocking
  ctx.save()
  ctx.translate(-14, -1)
  ctx.rotate(-0.14)
  ctx.fillStyle = '#22c55e'
  ctx.beginPath()
  ctx.roundRect(-3.6, -23.5, 4.2, 5.5, 1.2)
  ctx.fill()
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(-2.0, -23.5, 1.1, 5.5)

  const sockGrad = ctx.createLinearGradient(-5, -18, 6, -2)
  sockGrad.addColorStop(0, '#e53e49')
  sockGrad.addColorStop(1, '#a61c28')
  ctx.fillStyle = sockGrad
  ctx.beginPath()
  ctx.moveTo(-4.8, -17.5)
  ctx.lineTo(4.2, -17.5)
  ctx.lineTo(4.0, -7.2)
  ctx.quadraticCurveTo(4.2, -1.5, -2.5, -0.8)
  ctx.quadraticCurveTo(-8.8, -0.4, -9.0, -4.4)
  ctx.quadraticCurveTo(-9.0, -7.4, -4.6, -8.2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#f5c24c'
  ctx.beginPath()
  ctx.arc(-7.1, -4.2, 2.1, 0, Math.PI * 2)
  ctx.arc(3.0, -4.2, 1.9, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f8fbff'
  ctx.strokeStyle = dark ? 'rgba(180, 204, 232, 0.4)' : 'rgba(130, 158, 192, 0.55)'
  ctx.lineWidth = 0.7
  ctx.beginPath()
  ctx.roundRect(-6.0, -20.5, 11.4, 4.4, 2.2)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  // 3. Smiling Iced Gingerbread Cookie
  ctx.save()
  let hopY = 0
  let hopTilt = Math.sin(elapsed * 2.0) * 0.045
  let armLift = Math.sin(elapsed * 3.0) * 0.1
  if (interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.75) {
    const p = interactElapsed / 0.75
    hopY = -Math.sin(p * Math.PI) * 10.5
    hopTilt = Math.sin(p * Math.PI * 4) * 0.18 * (1 - p)
    armLift = 0.45 * Math.sin(p * Math.PI)
  }
  ctx.translate(1, hopY)
  ctx.rotate(hopTilt)

  const gingerGrad = ctx.createRadialGradient(-2, -16, 1.5, 0, -13, 14)
  gingerGrad.addColorStop(0, '#d88c48')
  gingerGrad.addColorStop(0.65, '#b86b2d')
  gingerGrad.addColorStop(1, '#8c4b1c')
  const gingerStroke = dark ? 'rgba(54, 24, 8, 0.68)' : 'rgba(92, 46, 16, 0.45)'

  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(side * 3.4, -7.2)
    ctx.rotate(side * -0.18)
    ctx.fillStyle = gingerGrad
    ctx.strokeStyle = gingerStroke
    ctx.lineWidth = 0.75
    ctx.beginPath()
    ctx.roundRect(-2.5, 0, 5.0, 7.6, 2.5)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#fffaf2'
    ctx.lineWidth = 1.05
    ctx.beginPath()
    ctx.moveTo(-1.8, 5.2)
    ctx.quadraticCurveTo(0, 6.2, 1.8, 5.2)
    ctx.stroke()
    ctx.restore()
  }

  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(side * 4.8, -14.2)
    ctx.rotate(side * (-0.35 - armLift))
    ctx.fillStyle = gingerGrad
    ctx.strokeStyle = gingerStroke
    ctx.lineWidth = 0.75
    ctx.beginPath()
    ctx.roundRect(-2.1, -2.0, 4.2, 7.2, 2.1)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#fffaf2'
    ctx.lineWidth = 1.0
    ctx.beginPath()
    ctx.moveTo(-1.5, 3.2)
    ctx.quadraticCurveTo(0, 4.0, 1.5, 3.2)
    ctx.stroke()
    ctx.restore()
  }

  ctx.fillStyle = gingerGrad
  ctx.strokeStyle = gingerStroke
  ctx.lineWidth = 0.75
  ctx.beginPath()
  ctx.roundRect(-5.4, -17.5, 10.8, 11.4, 4.8)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, -21.8, 6.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.strokeStyle = '#fffaf2'
  ctx.lineWidth = 0.85
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(-2.2, -23.5, 1.4, Math.PI * 1.15, Math.PI * 1.85)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(2.2, -23.5, 1.4, Math.PI * 1.15, Math.PI * 1.85)
  ctx.stroke()

  ctx.fillStyle = '#241812'
  ctx.beginPath()
  ctx.arc(-2.2, -22.2, 0.9, 0, Math.PI * 2)
  ctx.arc(2.2, -22.2, 0.9, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(-2.5, -22.5, 0.32, 0, Math.PI * 2)
  ctx.arc(1.9, -22.5, 0.32, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = 'rgba(255, 128, 148, 0.52)'
  ctx.beginPath()
  ctx.ellipse(-3.6, -20.5, 1.25, 0.75, 0, 0, Math.PI * 2)
  ctx.ellipse(3.6, -20.5, 1.25, 0.75, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#fffaf2'
  ctx.lineWidth = 1.05
  ctx.beginPath()
  ctx.arc(0, -20.8, 2.3, 0.2 * Math.PI, 0.8 * Math.PI)
  ctx.stroke()

  ctx.fillStyle = '#e03131'
  ctx.beginPath()
  ctx.moveTo(0, -16.0)
  ctx.lineTo(-3.1, -17.4)
  ctx.lineTo(-3.1, -14.6)
  ctx.closePath()
  ctx.moveTo(0, -16.0)
  ctx.lineTo(3.1, -17.4)
  ctx.lineTo(3.1, -14.6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#ffd966'
  ctx.beginPath()
  ctx.arc(0, -16.0, 0.9, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#22c55e'
  ctx.beginPath()
  ctx.arc(0, -12.6, 1.15, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ef4444'
  ctx.beginPath()
  ctx.arc(0, -9.4, 1.15, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
  ctx.restore()
}

/**
 * Grand 3-reindeer Santa sleigh soaring across the composer sky with Rudolph leading.
 */
export function drawSantaSleigh(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  direction: 1 | -1,
  pitch: number,
  elapsed: number,
  dark: boolean,
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(direction * scale, scale)
  ctx.rotate(pitch)

  const drawReindeer = (rx: number, ry: number, phaseOffset: number, isRudolph: boolean) => {
    ctx.save()
    ctx.translate(rx, ry)
    const gallop = Math.sin(elapsed * 12.5 + phaseOffset)
    const bob = Math.cos(elapsed * 12.5 + phaseOffset) * 1.2
    ctx.translate(0, bob)

    const coat = dark ? '#b27442' : '#8d562c'
    const coatDark = dark ? '#7e4d27' : '#6b3f1d'
    const belly = dark ? '#e2be9b' : '#cfa178'

    ctx.strokeStyle = coatDark
    ctx.lineWidth = 1.6
    ctx.lineCap = 'round'
    const frontSwing = gallop * 0.58
    const backSwing = -gallop * 0.55

    ctx.beginPath()
    ctx.moveTo(-5.4, 1.6)
    ctx.lineTo(-5.4 - Math.sin(backSwing) * 6.8, 1.6 + Math.cos(backSwing) * 6.4)
    ctx.moveTo(-3.6, 1.8)
    ctx.lineTo(-3.6 - Math.sin(backSwing * 0.72) * 6.0, 1.8 + Math.cos(backSwing * 0.72) * 5.8)
    ctx.moveTo(4.4, 1.4)
    ctx.lineTo(4.4 + Math.sin(frontSwing) * 7.0, 1.4 + Math.cos(frontSwing) * 6.2)
    ctx.moveTo(2.8, 1.6)
    ctx.lineTo(2.8 + Math.sin(frontSwing * 0.72) * 6.2, 1.6 + Math.cos(frontSwing * 0.72) * 5.6)
    ctx.stroke()

    ctx.fillStyle = coat
    ctx.beginPath()
    ctx.ellipse(0, 0, 7.0, 3.4, -0.06, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = belly
    ctx.beginPath()
    ctx.ellipse(0.4, 1.4, 4.8, 1.45, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#f8f0e3'
    ctx.beginPath()
    ctx.ellipse(-7.0, -0.8, 1.8, 1.05, -0.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = coat
    ctx.beginPath()
    ctx.moveTo(3.5, -1.2)
    ctx.lineTo(7.0, -6.5)
    ctx.lineTo(9.6, -5.4)
    ctx.lineTo(6.6, 0.8)
    ctx.closePath()
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(9.5, -6.2, 3.4, 2.1, 0.12, 0, Math.PI * 2)
    ctx.fill()

    // Festive red saddle cloth + gold bell collar
    ctx.fillStyle = '#dc2626'
    ctx.beginPath()
    ctx.ellipse(-0.4, -1.5, 3.2, 1.5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#ffd966'
    ctx.lineWidth = 0.7
    ctx.stroke()

    ctx.strokeStyle = '#dc2626'
    ctx.lineWidth = 1.45
    ctx.beginPath()
    ctx.moveTo(4.8, -2.6)
    ctx.lineTo(7.6, -1.2)
    ctx.stroke()
    ctx.fillStyle = '#ffd966'
    ctx.beginPath()
    ctx.arc(7.3, -0.9, 1.15, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = dark ? '#e0be96' : '#7c5534'
    ctx.lineWidth = 1.05
    ctx.beginPath()
    ctx.moveTo(7.8, -7.8)
    ctx.lineTo(6.4, -13.2)
    ctx.moveTo(7.0, -10.5)
    ctx.lineTo(9.6, -12.4)
    ctx.moveTo(6.7, -11.6)
    ctx.lineTo(4.6, -13.0)
    ctx.stroke()

    ctx.fillStyle = '#18181b'
    ctx.beginPath()
    ctx.arc(9.7, -6.7, 0.6, 0, Math.PI * 2)
    ctx.fill()

    if (isRudolph) {
      const noseGlow = ctx.createRadialGradient(12.6, -6.0, 0.3, 12.6, -6.0, 7.5)
      noseGlow.addColorStop(0, 'rgba(255, 68, 68, 0.98)')
      noseGlow.addColorStop(0.45, 'rgba(255, 68, 68, 0.42)')
      noseGlow.addColorStop(1, 'rgba(255, 68, 68, 0)')
      ctx.fillStyle = noseGlow
      ctx.beginPath()
      ctx.arc(12.6, -6.0, 7.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ff3636'
      ctx.beginPath()
      ctx.arc(12.6, -6.0, 1.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(12.2, -6.3, 0.45, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.fillStyle = '#2d1c12'
      ctx.beginPath()
      ctx.arc(12.4, -6.0, 0.9, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  // Golden glowing reins connecting sleigh to 3 galloping reindeer
  ctx.strokeStyle = dark ? 'rgba(255, 224, 130, 0.78)' : 'rgba(196, 140, 32, 0.78)'
  ctx.lineWidth = 0.9
  ctx.beginPath()
  ctx.moveTo(-10, -3.5)
  ctx.quadraticCurveTo(4, 0.8, 16, -2.0)
  ctx.quadraticCurveTo(26, 0.4, 36, -2.8)
  ctx.quadraticCurveTo(46, -0.4, 56, -3.8)
  ctx.stroke()

  drawReindeer(12, -1.2, 2.2, false)
  drawReindeer(32, -2.5, 1.1, false)
  drawReindeer(52, -3.8, 0, true)

  // Ornate crimson & gold sleigh with Santa + overflowing gift sack
  ctx.save()
  ctx.translate(-24, 0)

  ctx.strokeStyle = '#facc15'
  ctx.lineWidth = 1.8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-16, 6.8)
  ctx.lineTo(12.5, 6.8)
  ctx.quadraticCurveTo(18.2, 6.8, 19.0, 1.0)
  ctx.quadraticCurveTo(19.2, -1.4, 16.2, -1.2)
  ctx.stroke()

  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.moveTo(-9.5, 6.8)
  ctx.lineTo(-9.5, 2.5)
  ctx.moveTo(6.5, 6.8)
  ctx.lineTo(6.5, 2.5)
  ctx.stroke()

  // Big overflowing gift sack
  ctx.fillStyle = '#9c6232'
  ctx.beginPath()
  ctx.ellipse(-8.2, -5.8, 6.8, 5.8, -0.18, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#38bdf8'
  ctx.fillRect(-11.8, -12.0, 4.0, 3.8)
  ctx.fillStyle = '#ffd966'
  ctx.fillRect(-7.4, -12.8, 4.2, 4.4)
  ctx.fillStyle = '#22c55e'
  ctx.fillRect(-9.8, -10.8, 3.6, 3.4)

  // Santa waving cheerfully from sleigh
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.ellipse(2.4, -5.8, 5.0, 5.4, 0.1, 0, Math.PI * 2)
  ctx.fill()
  // Waving Santa arm
  ctx.save()
  ctx.translate(4.8, -8.5)
  ctx.rotate(-0.6 + Math.sin(elapsed * 6) * 0.28)
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.roundRect(-1.4, -6.2, 2.8, 6.2, 1.4)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(0, -6.2, 1.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.fillStyle = '#fde0c8'
  ctx.beginPath()
  ctx.arc(3.6, -11.4, 3.0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(4.8, -9.2, 2.9, 2.4, 0.15, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.moveTo(0.8, -12.8)
  ctx.quadraticCurveTo(3.4, -18.0, -2.0, -16.4)
  ctx.quadraticCurveTo(0.4, -13.8, 6.2, -12.8)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.roundRect(0.6, -13.6, 6.0, 1.8, 0.9)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-2.2, -16.2, 1.45, 0, Math.PI * 2)
  ctx.fill()

  const sleighGrad = ctx.createLinearGradient(0, -6, 0, 4)
  sleighGrad.addColorStop(0, '#ef4444')
  sleighGrad.addColorStop(1, '#991b1b')
  ctx.fillStyle = sleighGrad
  ctx.beginPath()
  ctx.moveTo(-14.8, -5.6)
  ctx.quadraticCurveTo(-13.6, 3.8, -6.0, 3.8)
  ctx.lineTo(11.5, 3.8)
  ctx.quadraticCurveTo(15.2, 3.5, 14.6, -2.6)
  ctx.quadraticCurveTo(9.2, -1.0, 4.8, -2.6)
  ctx.lineTo(-4.8, -2.6)
  ctx.quadraticCurveTo(-10.2, -7.0, -14.8, -5.6)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#ffd966'
  ctx.lineWidth = 1.25
  ctx.stroke()

  ctx.restore()
  ctx.restore()
}

export type HolidayLootKind =
  | 'gift'
  | 'candy-cane'
  | 'bell'
  | 'gingerbread'
  | 'stocking'
  | 'bauble'
  | 'apple'
  | 'star'

export function rollHolidayLootKind(festiveMode: boolean): HolidayLootKind {
  const r = Math.random()
  if (!festiveMode) {
    // Regular winter snow mode still drops mostly gifts plus occasional candy canes & bells
    if (r < 0.62) return 'gift'
    if (r < 0.82) return 'candy-cane'
    return 'bell'
  }
  // Full 8-item Christmas treasure pool!
  if (r < 0.24) return 'gift'
  if (r < 0.37) return 'candy-cane'
  if (r < 0.5) return 'bell'
  if (r < 0.62) return 'gingerbread'
  if (r < 0.74) return 'stocking'
  if (r < 0.85) return 'bauble'
  if (r < 0.93) return 'apple'
  return 'star'
}

/**
 * Draws any of the 7 non-gift Christmas loot drop items anchored at bottom-center (0, 0).
 * (Gift boxes continue using drawGiftBoxSprite from sceneProps.ts.)
 */
export function drawHolidayLootItem(
  ctx: CanvasRenderingContext2D,
  kind: Exclude<HolidayLootKind, 'gift'>,
  size: number,
  accentColor: string,
  dark: boolean,
  withShadow: boolean,
): void {
  const s = size / 9.2
  ctx.save()
  ctx.scale(s, s)

  if (withShadow) {
    ctx.fillStyle = dark ? 'rgba(6, 10, 18, 0.4)' : 'rgba(42, 66, 98, 0.2)'
    ctx.beginPath()
    ctx.ellipse(0, -0.4, 4.8, 1.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  switch (kind) {
    case 'candy-cane': {
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const path = () => {
        ctx.beginPath()
        ctx.moveTo(-1.2, -0.8)
        ctx.lineTo(-1.2, -9.2)
        ctx.arc(1.2, -9.2, 2.4, Math.PI, 0, false)
        ctx.lineTo(3.6, -7.8)
      }
      ctx.strokeStyle = dark ? 'rgba(20, 24, 34, 0.6)' : 'rgba(120, 42, 48, 0.42)'
      ctx.lineWidth = 3.2
      path()
      ctx.stroke()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2.3
      path()
      ctx.stroke()
      ctx.save()
      ctx.strokeStyle = '#dc2626'
      ctx.lineWidth = 2.3
      ctx.setLineDash([2.1, 2.3])
      path()
      ctx.stroke()
      ctx.restore()
      break
    }

    case 'bell': {
      const bellGrad = ctx.createRadialGradient(-1.5, -7.2, 0.6, 0, -5.2, 5.2)
      bellGrad.addColorStop(0, '#fff5b8')
      bellGrad.addColorStop(0.5, '#facc15')
      bellGrad.addColorStop(1, '#b47a12')
      ctx.fillStyle = bellGrad
      ctx.beginPath()
      ctx.moveTo(0, -10.2)
      ctx.bezierCurveTo(3.4, -10.0, 4.2, -6.2, 5.0, -2.8)
      ctx.quadraticCurveTo(0, -1.6, -5.0, -2.8)
      ctx.bezierCurveTo(-4.2, -6.2, -3.4, -10.0, 0, -10.2)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#925e0c'
      ctx.lineWidth = 0.65
      ctx.stroke()
      // Clapper & crimson bow on top
      ctx.fillStyle = '#925e0c'
      ctx.beginPath()
      ctx.arc(0, -1.8, 1.15, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e03131'
      ctx.beginPath()
      ctx.ellipse(-1.8, -10.4, 1.9, 1.0, -0.3, 0, Math.PI * 2)
      ctx.ellipse(1.8, -10.4, 1.9, 1.0, 0.3, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'gingerbread': {
      ctx.fillStyle = '#c47432'
      ctx.strokeStyle = '#7c4318'
      ctx.lineWidth = 0.6
      // Head
      ctx.beginPath()
      ctx.arc(0, -8.5, 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      // Arms & body
      ctx.beginPath()
      ctx.roundRect(-4.6, -6.2, 9.2, 2.2, 1.1)
      ctx.roundRect(-2.4, -6.2, 4.8, 4.8, 1.6)
      ctx.roundRect(-2.8, -2.8, 2.2, 2.8, 1.0)
      ctx.roundRect(0.6, -2.8, 2.2, 2.8, 1.0)
      ctx.fill()
      // Tiny eyes & gumdrop buttons
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(-0.9, -8.8, 0.45, 0, Math.PI * 2)
      ctx.arc(0.9, -8.8, 0.45, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(0, -4.6, 0.65, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#22c55e'
      ctx.beginPath()
      ctx.arc(0, -2.9, 0.65, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'stocking': {
      ctx.fillStyle = '#dc2626'
      ctx.beginPath()
      ctx.moveTo(-2.4, -9.2)
      ctx.lineTo(2.4, -9.2)
      ctx.lineTo(2.4, -3.5)
      ctx.quadraticCurveTo(2.6, -0.6, -1.2, -0.5)
      ctx.quadraticCurveTo(-4.8, -0.4, -4.8, -2.6)
      ctx.quadraticCurveTo(-4.8, -4.4, -2.2, -4.6)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#facc15'
      ctx.beginPath()
      ctx.arc(-3.6, -2.4, 1.1, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.strokeStyle = 'rgba(130, 158, 192, 0.55)'
      ctx.lineWidth = 0.55
      ctx.beginPath()
      ctx.roundRect(-3.1, -10.8, 6.2, 2.4, 1.1)
      ctx.fill()
      ctx.stroke()
      break
    }

    case 'bauble': {
      // Shiny glass Christmas ornament bauble
      ctx.fillStyle = '#facc15'
      ctx.fillRect(-1.3, -10.6, 2.6, 1.8)
      const grad = ctx.createRadialGradient(-1.6, -6.6, 0.6, 0, -5.0, 4.8)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.28, accentColor)
      grad.addColorStop(1, dark ? '#1f2937' : '#334155')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(0, -5.0, 4.4, 0, Math.PI * 2)
      ctx.fill()
      // Decorative gold equator band
      ctx.strokeStyle = 'rgba(255, 224, 128, 0.85)'
      ctx.lineWidth = 0.85
      ctx.beginPath()
      ctx.moveTo(-4.1, -5.0)
      ctx.quadraticCurveTo(0, -3.8, 4.1, -5.0)
      ctx.stroke()
      break
    }

    case 'apple': {
      const appleGrad = ctx.createRadialGradient(-1.4, -6.6, 0.6, 0, -4.8, 5.2)
      appleGrad.addColorStop(0, '#ff767c')
      appleGrad.addColorStop(0.5, '#dc2626')
      appleGrad.addColorStop(1, '#881320')
      ctx.fillStyle = appleGrad
      ctx.beginPath()
      ctx.moveTo(0, -8.4)
      ctx.bezierCurveTo(2.8, -9.6, 5.2, -6.8, 4.4, -3.4)
      ctx.bezierCurveTo(3.8, -0.8, 1.6, -0.4, 0, -1.2)
      ctx.bezierCurveTo(-1.6, -0.4, -3.8, -0.8, -4.4, -3.4)
      ctx.bezierCurveTo(-5.2, -6.8, -2.8, -9.6, 0, -8.4)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)'
      ctx.beginPath()
      ctx.ellipse(-1.8, -6.4, 0.9, 1.5, 0.35, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#22c55e'
      ctx.beginPath()
      ctx.ellipse(2.2, -9.4, 2.0, 0.95, -0.42, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'star': {
      const starGrad = ctx.createRadialGradient(0, -5.8, 0.6, 0, -5.8, 5.4)
      starGrad.addColorStop(0, '#fffce0')
      starGrad.addColorStop(0.55, '#ffd966')
      starGrad.addColorStop(1, '#d98a12')
      ctx.fillStyle = starGrad
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 5.1 : 2.3
        const a = (i * Math.PI) / 5 - Math.PI / 2
        const px = Math.cos(a) * r
        const py = -5.6 + Math.sin(a) * r
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#b46f0e'
      ctx.lineWidth = 0.6
      ctx.stroke()
      break
    }
  }

  ctx.restore()
}
