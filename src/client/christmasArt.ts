export interface LeftPropLayout {
  visible: boolean
  scale: number
  x: number
  hitWidth: number
  hitHeight: number
}

export function getLeftPropLayout(
  width: number,
  effect: 'snow' | 'christmas-eve' | 'christmas',
): LeftPropLayout {
  if (effect === 'snow' || width < 330) {
    return { visible: false, scale: 1, x: width - 154, hitWidth: 50, hitHeight: 56 }
  }
  const scale = width < 440 ? 0.84 : 1
  return {
    visible: true,
    scale,
    // Sit neatly to the left of the snowman to form a cohesive right-side Christmas village vignette,
    // leaving the entire left workspace/mode selector area 100% unobstructed.
    x: width - 154 * scale,
    hitWidth: Math.round(52 * scale),
    hitHeight: Math.round(58 * scale),
  }
}

/**
 * Christmas Eve left-side scene:
 * A cozy snow-capped vintage street lantern casting warm amber light,
 * paired with a glossy red Christmas Eve peace apple resting on a gold ribbon saucer.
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
      ? Math.sin((interactElapsed / 0.9) * Math.PI) * 0.45
      : 0

  // Ground shadow under lantern + apple
  ctx.fillStyle = dark ? 'rgba(6, 10, 20, 0.44)' : 'rgba(54, 78, 112, 0.22)'
  ctx.beginPath()
  ctx.ellipse(-4, -0.6, 19, 2.8, 0, 0, Math.PI * 2)
  ctx.fill()

  // --- Vintage Cast-Iron Lantern Post (at dx = -10) ---
  ctx.save()
  ctx.translate(-10, 0)

  // Tiered pedestal base
  const postGrad = ctx.createLinearGradient(-4, 0, 4, 0)
  postGrad.addColorStop(0, '#232a36')
  postGrad.addColorStop(0.5, '#434f63')
  postGrad.addColorStop(1, '#1c222d')
  ctx.fillStyle = postGrad
  ctx.beginPath()
  ctx.roundRect(-5.5, -3.5, 11, 3.5, 1.2)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(-3.5, -7.5, 7, 4.5, 1)
  ctx.fill()

  // Slender iron pole
  ctx.fillRect(-1.4, -36, 2.8, 29)
  // Small decorative crossbar & curled bracket
  ctx.fillStyle = '#384356'
  ctx.fillRect(-4.6, -32.5, 9.2, 1.3)
  ctx.strokeStyle = '#3c485c'
  ctx.lineWidth = 1.05
  ctx.beginPath()
  ctx.moveTo(-1.2, -32)
  ctx.quadraticCurveTo(-5.5, -32, -4.5, -28)
  ctx.moveTo(1.2, -32)
  ctx.quadraticCurveTo(5.5, -32, 4.5, -28)
  ctx.stroke()

  // Warm breathing ambient halo around the glass lantern head
  const lampY = -42.5
  const breath = 0.78 + 0.22 * Math.sin(elapsed * 2.3) + pulseBoost
  const haloR = 26 + pulseBoost * 14
  const halo = ctx.createRadialGradient(0, lampY, 1.5, 0, lampY, haloR)
  halo.addColorStop(0, dark ? 'rgba(255, 224, 138, 0.72)' : 'rgba(255, 198, 86, 0.45)')
  halo.addColorStop(0.42, dark ? 'rgba(255, 182, 72, 0.28)' : 'rgba(255, 178, 64, 0.16)')
  halo.addColorStop(1, 'rgba(255, 178, 64, 0)')
  ctx.save()
  ctx.globalAlpha = Math.min(1, breath)
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, lampY, haloR, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Lantern bottom collar
  ctx.fillStyle = '#252d3a'
  ctx.beginPath()
  ctx.roundRect(-4.4, -37.2, 8.8, 2, 0.8)
  ctx.fill()

  // Glowing amber glass trapezoid
  const glassGrad = ctx.createRadialGradient(0, lampY, 0.5, 0, lampY, 7.2)
  glassGrad.addColorStop(0, '#fffbeb')
  glassGrad.addColorStop(0.45, '#ffd466')
  glassGrad.addColorStop(1, '#e89624')
  ctx.fillStyle = glassGrad
  ctx.beginPath()
  ctx.moveTo(-3.6, -37.2)
  ctx.lineTo(-5.2, -46.5)
  ctx.lineTo(5.2, -46.5)
  ctx.lineTo(3.6, -37.2)
  ctx.closePath()
  ctx.fill()

  // Glass cage mullions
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

  // Pagoda iron cap + finial
  ctx.fillStyle = '#202733'
  ctx.beginPath()
  ctx.moveTo(-6.6, -46.2)
  ctx.quadraticCurveTo(0, -52.5, 6.6, -46.2)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, -51.4, 1.35, 0, Math.PI * 2)
  ctx.fill()

  // Soft snow cap resting on lantern roof
  ctx.fillStyle = dark ? 'rgba(242, 249, 255, 0.92)' : 'rgba(220, 236, 252, 0.96)'
  ctx.beginPath()
  ctx.moveTo(-5.4, -47.1)
  ctx.quadraticCurveTo(0, -51.6, 5.4, -47.1)
  ctx.quadraticCurveTo(0, -48.6, -5.4, -47.1)
  ctx.closePath()
  ctx.fill()

  // Tiny festive holly bow tied around the post
  ctx.fillStyle = '#2e7d4b'
  ctx.beginPath()
  ctx.ellipse(-2.6, -29.5, 2.2, 1.0, -0.4, 0, Math.PI * 2)
  ctx.ellipse(2.6, -29.5, 2.2, 1.0, 0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e03e4b'
  ctx.beginPath()
  ctx.arc(0, -29.8, 1.35, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // --- Glossy Christmas Eve Peace Apple (at dx = +7) ---
  ctx.save()
  ctx.translate(7.5, 0)
  if (pulseBoost > 0.01) {
    const hop = Math.sin((interactElapsed! / 0.9) * Math.PI * 2) * 2.2 * (1 - interactElapsed! / 0.9)
    ctx.translate(0, -Math.abs(hop))
  }

  // Tiny golden coaster/ribbon base
  ctx.fillStyle = '#e6ad3a'
  ctx.beginPath()
  ctx.ellipse(0, -1.2, 6.2, 1.8, 0, 0, Math.PI * 2)
  ctx.fill()

  // Plump glossy crimson apple silhouette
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

  // Crisp glossy specular crescent on upper-left cheek
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
  ctx.beginPath()
  ctx.ellipse(-2.5, -9.6, 1.35, 2.2, 0.35, 0, Math.PI * 2)
  ctx.fill()

  // Stem & fresh green leaf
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
  ctx.strokeStyle = '#1f6436'
  ctx.lineWidth = 0.5
  ctx.stroke()

  ctx.restore()
  ctx.restore()
}

/**
 * Christmas Day left-side scene:
 * Striped red-white candy cane, cozy Christmas stocking, and a smiling iced gingerbread cookie
 * that hops joyfully when clicked.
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

  // Soft ground shadow
  ctx.fillStyle = dark ? 'rgba(6, 10, 20, 0.42)' : 'rgba(54, 78, 112, 0.22)'
  ctx.beginPath()
  ctx.ellipse(0, -0.6, 22, 2.9, 0, 0, Math.PI * 2)
  ctx.fill()

  // --- 1. Striped Candy Cane (back-right, tilted gracefully) ---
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

  // Subtle dark outer outline for daylight legibility
  ctx.strokeStyle = dark ? 'rgba(18, 22, 32, 0.65)' : 'rgba(120, 42, 48, 0.42)'
  ctx.lineWidth = 5.4
  traceCane()
  ctx.stroke()

  // White peppermint base
  ctx.strokeStyle = '#fff9f5'
  ctx.lineWidth = 4.1
  traceCane()
  ctx.stroke()

  // Diagonal crimson candy stripes using dashed stroke
  ctx.save()
  ctx.strokeStyle = '#dc2626'
  ctx.lineWidth = 4.1
  ctx.setLineDash([3.6, 4.2])
  ctx.lineDashOffset = -1.2
  traceCane()
  ctx.stroke()
  ctx.restore()

  // Gloss highlight along cane spine
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 1.0
  ctx.beginPath()
  ctx.moveTo(-0.9, -2)
  ctx.lineTo(-0.9, -23)
  ctx.stroke()
  ctx.restore()

  // --- 2. Cozy Christmas Stocking (left-front, tilted slightly left) ---
  ctx.save()
  ctx.translate(-14, -1)
  ctx.rotate(-0.14)

  // Miniature candy peeking out of stocking cuff
  ctx.fillStyle = '#22c55e'
  ctx.beginPath()
  ctx.roundRect(-3.6, -23.5, 4.2, 5.5, 1.2)
  ctx.fill()
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(-2.0, -23.5, 1.1, 5.5)

  // Crimson stocking boot silhouette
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
  ctx.strokeStyle = dark ? 'rgba(30, 8, 12, 0.45)' : 'rgba(110, 20, 28, 0.26)'
  ctx.lineWidth = 0.65
  ctx.stroke()

  // Golden heel & toe patches
  ctx.fillStyle = '#f5c24c'
  ctx.beginPath()
  ctx.arc(-7.1, -4.2, 2.1, 0, Math.PI * 2)
  ctx.arc(3.0, -4.2, 1.9, 0, Math.PI * 2)
  ctx.fill()

  // Fluffy white fur cuff
  ctx.fillStyle = '#f8fbff'
  ctx.strokeStyle = dark ? 'rgba(180, 204, 232, 0.4)' : 'rgba(130, 158, 192, 0.55)'
  ctx.lineWidth = 0.7
  ctx.beginPath()
  ctx.roundRect(-6.0, -20.5, 11.4, 4.4, 2.2)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  // --- 3. Smiling Iced Gingerbread Cookie (center hero, interactive hop!) ---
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

  // Chubby legs
  ctx.fillStyle = gingerGrad
  ctx.strokeStyle = gingerStroke
  ctx.lineWidth = 0.75
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(side * 3.4, -7.2)
    ctx.rotate(side * -0.18)
    ctx.beginPath()
    ctx.roundRect(-2.5, 0, 5.0, 7.6, 2.5)
    ctx.fill()
    ctx.stroke()
    // White icing squiggle on ankle
    ctx.strokeStyle = '#fffaf2'
    ctx.lineWidth = 1.05
    ctx.beginPath()
    ctx.moveTo(-1.8, 5.2)
    ctx.quadraticCurveTo(0, 6.2, 1.8, 5.2)
    ctx.stroke()
    ctx.restore()
  }

  // Cheerful waving arms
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
    // White icing cuff on wrist
    ctx.strokeStyle = '#fffaf2'
    ctx.lineWidth = 1.0
    ctx.beginPath()
    ctx.moveTo(-1.5, 3.2)
    ctx.quadraticCurveTo(0, 4.0, 1.5, 3.2)
    ctx.stroke()
    ctx.restore()
  }

  // Torso
  ctx.fillStyle = gingerGrad
  ctx.strokeStyle = gingerStroke
  ctx.lineWidth = 0.75
  ctx.beginPath()
  ctx.roundRect(-5.4, -17.5, 10.8, 11.4, 4.8)
  ctx.fill()
  ctx.stroke()

  // Round gingerbread head
  ctx.beginPath()
  ctx.arc(0, -21.8, 6.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Cute icing eyebrows + bright eyes + rosy cheeks + icing smile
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

  // Crimson bow tie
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

  // Gumdrop buttons (green & red)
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
 * Draws Santa's red-and-gold sleigh pulled by two galloping reindeer (Rudolph in front with a glowing red nose).
 * Anchored at the sleigh/reindeer ensemble center (0, 0), facing right when `direction === 1`.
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
    const gallop = Math.sin(elapsed * 12 + phaseOffset)
    const bob = Math.cos(elapsed * 12 + phaseOffset) * 1.1
    ctx.translate(0, bob)

    const coat = dark ? '#a86c3d' : '#8d562c'
    const coatDark = dark ? '#7d4d28' : '#6b3f1d'
    const belly = dark ? '#d9b08c' : '#c99b72'

    // Galloping legs (front pair + back pair alternating)
    ctx.strokeStyle = coatDark
    ctx.lineWidth = 1.5
    ctx.lineCap = 'round'
    const frontSwing = gallop * 0.55
    const backSwing = -gallop * 0.52

    // Back legs
    ctx.beginPath()
    ctx.moveTo(-5.2, 1.5)
    ctx.lineTo(-5.2 - Math.sin(backSwing) * 6.5, 1.5 + Math.cos(backSwing) * 6.2)
    ctx.moveTo(-3.6, 1.8)
    ctx.lineTo(-3.6 - Math.sin(backSwing * 0.75) * 5.8, 1.8 + Math.cos(backSwing * 0.75) * 5.8)
    // Front legs
    ctx.moveTo(4.2, 1.4)
    ctx.lineTo(4.2 + Math.sin(frontSwing) * 6.8, 1.4 + Math.cos(frontSwing) * 6.0)
    ctx.moveTo(2.8, 1.6)
    ctx.lineTo(2.8 + Math.sin(frontSwing * 0.75) * 6.0, 1.6 + Math.cos(frontSwing * 0.75) * 5.6)
    ctx.stroke()

    // Body + light belly
    ctx.fillStyle = coat
    ctx.beginPath()
    ctx.ellipse(0, 0, 6.8, 3.3, -0.06, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = belly
    ctx.beginPath()
    ctx.ellipse(0, 1.4, 4.6, 1.4, 0, 0, Math.PI * 2)
    ctx.fill()

    // Fluffy short tail
    ctx.fillStyle = '#f5ede0'
    ctx.beginPath()
    ctx.ellipse(-6.8, -0.8, 1.7, 1.0, -0.5, 0, Math.PI * 2)
    ctx.fill()

    // Graceful neck & head
    ctx.fillStyle = coat
    ctx.beginPath()
    ctx.moveTo(3.4, -1.2)
    ctx.lineTo(6.8, -6.2)
    ctx.lineTo(9.2, -5.2)
    ctx.lineTo(6.5, 0.8)
    ctx.closePath()
    ctx.fill()

    ctx.beginPath()
    ctx.ellipse(9.2, -6.0, 3.2, 2.0, 0.12, 0, Math.PI * 2)
    ctx.fill()

    // Festive red-and-gold harness collar + bell
    ctx.strokeStyle = '#dc2626'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(4.6, -2.5)
    ctx.lineTo(7.4, -1.2)
    ctx.stroke()
    ctx.fillStyle = '#ffd966'
    ctx.beginPath()
    ctx.arc(7.1, -0.9, 1.1, 0, Math.PI * 2)
    ctx.fill()

    // Branched antlers
    ctx.strokeStyle = dark ? '#d7b48b' : '#7c5534'
    ctx.lineWidth = 1.0
    ctx.beginPath()
    ctx.moveTo(7.5, -7.6)
    ctx.lineTo(6.2, -12.6)
    ctx.moveTo(6.8, -10.2)
    ctx.lineTo(9.2, -12.0)
    ctx.moveTo(6.5, -11.3)
    ctx.lineTo(4.6, -12.6)
    ctx.stroke()

    // Tiny dark eye
    ctx.fillStyle = '#18181b'
    ctx.beginPath()
    ctx.arc(9.4, -6.5, 0.55, 0, Math.PI * 2)
    ctx.fill()

    // Rudolph's glowing red nose!
    if (isRudolph) {
      const noseGlow = ctx.createRadialGradient(12.2, -5.8, 0.2, 12.2, -5.8, 6.5)
      noseGlow.addColorStop(0, 'rgba(255, 72, 72, 0.95)')
      noseGlow.addColorStop(0.45, 'rgba(255, 72, 72, 0.38)')
      noseGlow.addColorStop(1, 'rgba(255, 72, 72, 0)')
      ctx.fillStyle = noseGlow
      ctx.beginPath()
      ctx.arc(12.2, -5.8, 6.5, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#ff3b3b'
      ctx.beginPath()
      ctx.arc(12.2, -5.8, 1.35, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(11.9, -6.1, 0.4, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.fillStyle = '#2d1c12'
      ctx.beginPath()
      ctx.arc(12.0, -5.8, 0.85, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }

  // Golden reins linking Santa's sleigh to both reindeer
  ctx.strokeStyle = dark ? 'rgba(255, 224, 130, 0.72)' : 'rgba(196, 140, 32, 0.72)'
  ctx.lineWidth = 0.85
  ctx.beginPath()
  ctx.moveTo(-4, -3.5)
  ctx.quadraticCurveTo(10, 0.5, 21, -2.5)
  ctx.quadraticCurveTo(32, -0.5, 42, -3.0)
  ctx.stroke()

  // Two galloping reindeer ahead of the sleigh
  drawReindeer(17, -1.5, 1.4, false)
  drawReindeer(37, -3.0, 0, true)

  // --- Santa & Red-Gold Sleigh (centered around x = -18) ---
  ctx.save()
  ctx.translate(-18, 0)

  // Golden curved sleigh runners
  ctx.strokeStyle = '#f5c24c'
  ctx.lineWidth = 1.65
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-14.5, 6.5)
  ctx.lineTo(11.5, 6.5)
  ctx.quadraticCurveTo(16.8, 6.5, 17.5, 1.2)
  ctx.quadraticCurveTo(17.8, -1.0, 15.2, -1.0)
  ctx.stroke()

  // Runner vertical struts
  ctx.lineWidth = 1.15
  ctx.beginPath()
  ctx.moveTo(-8.5, 6.5)
  ctx.lineTo(-8.5, 2.5)
  ctx.moveTo(6.0, 6.5)
  ctx.lineTo(6.0, 2.5)
  ctx.stroke()

  // Overflowing festive gift sack in the back of the sleigh
  ctx.fillStyle = '#9c6638'
  ctx.beginPath()
  ctx.ellipse(-7.5, -5.5, 6.2, 5.4, -0.18, 0, Math.PI * 2)
  ctx.fill()
  // Tiny colorful gift corners peeking out of the sack
  ctx.fillStyle = '#38bdf8'
  ctx.fillRect(-10.8, -11.4, 3.8, 3.6)
  ctx.fillStyle = '#ffd966'
  ctx.fillRect(-6.8, -12.0, 3.8, 4.0)
  ctx.fillStyle = '#22c55e'
  ctx.fillRect(-9.2, -10.2, 3.4, 3.2)

  // Santa Claus sitting & waving cheerfully
  // Red coat torso
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.ellipse(2.2, -5.5, 4.6, 5.0, 0.1, 0, Math.PI * 2)
  ctx.fill()
  // Warm face
  ctx.fillStyle = '#fde0c8'
  ctx.beginPath()
  ctx.arc(3.4, -10.8, 2.8, 0, Math.PI * 2)
  ctx.fill()
  // Fluffy white beard
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(4.4, -8.8, 2.6, 2.2, 0.15, 0, Math.PI * 2)
  ctx.fill()
  // Santa red hat + white brim + pom-pom
  ctx.fillStyle = '#dc2626'
  ctx.beginPath()
  ctx.moveTo(0.8, -12.2)
  ctx.quadraticCurveTo(3.2, -17.0, -1.6, -15.6)
  ctx.quadraticCurveTo(0.4, -13.2, 5.8, -12.2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.roundRect(0.6, -13.0, 5.6, 1.7, 0.85)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-1.8, -15.4, 1.35, 0, Math.PI * 2)
  ctx.fill()

  // Glossy crimson sleigh carriage body
  const sleighGrad = ctx.createLinearGradient(0, -6, 0, 4)
  sleighGrad.addColorStop(0, '#ef4444')
  sleighGrad.addColorStop(1, '#991b1b')
  ctx.fillStyle = sleighGrad
  ctx.beginPath()
  ctx.moveTo(-13.5, -5.2)
  ctx.quadraticCurveTo(-12.5, 3.5, -5.5, 3.5)
  ctx.lineTo(10.5, 3.5)
  ctx.quadraticCurveTo(14.0, 3.2, 13.5, -2.5)
  ctx.quadraticCurveTo(8.5, -1.0, 4.5, -2.5)
  ctx.lineTo(-4.5, -2.5)
  ctx.quadraticCurveTo(-9.5, -6.5, -13.5, -5.2)
  ctx.closePath()
  ctx.fill()

  // Gold trim along sleigh rim
  ctx.strokeStyle = '#ffd966'
  ctx.lineWidth = 1.15
  ctx.stroke()

  ctx.restore()
  ctx.restore()
}
