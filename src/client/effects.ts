import { isChristmasEffect, isWinterSceneEffect } from './festivals'
import {
  drawHolidayLootItem,
  drawSantaSleigh,
  getHolidayStageLayout,
  rollHolidayLootKind,
  type HolidayLootKind,
} from './festivals/christmasProps'
import {
  createFireworkBurst,
  renderEasterEggVisuals,
  renderSpellBackdrop,
  stepEasterEggVisuals,
  type FireworkSpark,
  type FloatingToast,
  type ShootingStar,
  type SpellKind,
  type SpellShowBackdrop,
} from './festivals/easterEggs'
import {
  BURST_GIFT_PALETTES,
  drawGiftBoxSprite,
  getChristmasTreeLayout,
  renderSceneProps,
  type GiftBoxPalette,
} from './sceneProps'
import type { DensityLevel, EffectKind, GrowthSpeed } from './types'

const isSnowFamily = isWinterSceneEffect

export interface EffectRenderOptions {
  effect: EffectKind
  density: DensityLevel
  growthSpeed: GrowthSpeed
  leafScale: number
  sceneProps?: boolean
  lootBeams?: boolean
  dark: boolean
  nightBoost: boolean
  windFactor: number
  platformRadius?: number
  platformCornerExponent?: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
  speed: number
  rotation: number
  spin: number
  tilt: number
  tiltSpeed: number
  color: string
  life: number
  maxLife: number
  leafVariant: number
  burst?: boolean
  fading?: boolean
}

interface Splash {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  kind: 'ring' | 'melt'
}

interface SettledItem {
  xRatio: number
  yOffset: number
  size: number
  rotation: number
  scaleX: number
  scaleY: number
  color: string
  alpha: number
  layer: 0 | 1 | 2 // 0 = dark AO base, 1 = mid-tone body, 2 = bright silhouette breaker
  leafVariant: number // 0 = maple, 1 = pointed, 2 = ginkgo
}

interface GrassBlade {
  xRatio: number
  layer: 0 | 1 | 2 // 0 = deep dense back, 1 = mid forest, 2 = foreground highlight
  isSprout: boolean // true = new young grass sprouting from 0 while idle
  baseHeight: number
  currentHeight: number
  maxHeight: number
  growthRate: number
  growthDelay: number
  lean: number
  curve: number
  width: number
  phase: number
  swaySpeed: number
  tone: number
}

type LootRarity = 'blue' | 'purple' | 'gold' | 'red' | 'rainbow'

interface BurstGift {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rotation: number
  targetRotation: number
  spin: number
  palette: GiftBoxPalette
  kind: HolidayLootKind
  accentColor: string
  rarity: LootRarity
  trail: Array<{ x: number; y: number; age: number }>
  bouncesLeft: number
  landed: boolean
  sinkOffset: number
  restElapsed: number
  stayDuration: number
  fadeDuration: number
  alpha: number
  sparklePhase: number
}

const MAX_BURST_GIFTS = 24

function rollLootRarity(): LootRarity {
  const r = Math.random()
  if (r < 0.6) return 'blue' // 60%
  if (r < 0.85) return 'purple' // 25%
  if (r < 0.95) return 'gold' // 10%
  if (r < 0.99) return 'red' // 4%
  return 'rainbow' // 1%
}

const RARITY_BEAM_STYLE: Record<
  Exclude<LootRarity, 'rainbow'>,
  { core: string; mid: string; glow: string; trail: string; height: number; width: number }
> = {
  blue: {
    core: 'rgba(219, 244, 255, 0.92)',
    mid: 'rgba(56, 189, 248, 0.56)',
    glow: 'rgba(56, 189, 248, 0)',
    trail: 'rgba(96, 195, 255, 0.78)',
    height: 48,
    width: 7.5,
  },
  purple: {
    core: 'rgba(245, 224, 255, 0.94)',
    mid: 'rgba(192, 132, 252, 0.62)',
    glow: 'rgba(168, 85, 247, 0)',
    trail: 'rgba(196, 136, 255, 0.82)',
    height: 60,
    width: 9,
  },
  gold: {
    core: 'rgba(255, 251, 220, 0.98)',
    mid: 'rgba(251, 191, 36, 0.72)',
    glow: 'rgba(245, 158, 11, 0)',
    trail: 'rgba(253, 212, 82, 0.88)',
    height: 74,
    width: 11,
  },
  red: {
    core: 'rgba(255, 234, 234, 0.98)',
    mid: 'rgba(248, 113, 113, 0.76)',
    glow: 'rgba(239, 68, 68, 0)',
    trail: 'rgba(251, 113, 133, 0.9)',
    height: 84,
    width: 12.5,
  },
}

const DENSITY_MULTIPLIER: Record<DensityLevel, number> = {
  low: 0.55,
  medium: 1,
  high: 1.55,
}

const GROWTH_SPEED_MULTIPLIER: Record<GrowthSpeed, number> = {
  off: 0,
  slow: 0.45,
  normal: 1,
  fast: 6.5,
}

const BASE_COUNT: Record<EffectKind, number> = {
  snow: 36,
  'christmas-eve': 42,
  christmas: 46,
  rain: 46,
  sakura: 24,
  firefly: 20,
  autumn: 22,
}

const BUCKET_PX = 3
const MAX_SETTLED_ITEMS = 32

/** Strict global caps so idle accumulation stays subtle and never blocks chat text. */
const HARD_CAP: Record<EffectKind, number> = {
  snow: 8.5,
  'christmas-eve': 8.5,
  christmas: 8.5,
  rain: 4.2,
  sakura: 12.0,
  autumn: 13.0,
  firefly: 14.0,
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

const SNOW_COLORS_LIGHT = ['#7ea7d8', '#90b6e2', '#6e9ad1', '#a2c3e8'] as const
const EVE_STAR_COLORS_DARK = ['#ffe599', '#ffd166', '#fff2cc', '#fbbf24'] as const
const EVE_STAR_COLORS_LIGHT = ['#d99b26', '#e0a938', '#c88719'] as const
const XMAS_ACCENT_COLORS_DARK = ['#ff5964', '#ffd966', '#4ade80', '#ff85a1'] as const
const XMAS_ACCENT_COLORS_LIGHT = ['#d6303d', '#d99b1e', '#269452', '#e04f7b'] as const
const SAKURA_COLORS_DARK = ['#ffd1e3', '#ffb7d2', '#ffe4ef', '#f39bbf', '#e787af'] as const
const SAKURA_COLORS_LIGHT = ['#f48fb1', '#f06292', '#f8bbd0', '#ec6d9a', '#e377a2'] as const

// Warm luminous 3-tier autumn palette (no murky near-black browns)
const AUTUMN_AO_DARK = ['#9c3c1e', '#ad4b22', '#8f3a1e', '#b55c24'] as const
const AUTUMN_MID_DARK = ['#c95322', '#d96b27', '#c44928', '#df8326', '#b84c20'] as const
const AUTUMN_TOP_DARK = ['#f2a43d', '#ff8243', '#f7c852', '#ec673b', '#ffd573'] as const

const AUTUMN_AO_LIGHT = ['#a84220', '#b85426', '#9a3d1f', '#bd6428'] as const
const AUTUMN_MID_LIGHT = ['#cc5622', '#db7028', '#c24628', '#dc8524', '#bd4c22'] as const
const AUTUMN_TOP_LIGHT = ['#eb882a', '#e0582e', '#e8ac2c', '#d6552c', '#ef9a34'] as const

const FIREFLY_COLORS_NIGHT = ['#e8ff7a', '#fff3a1', '#b7ff8f', '#ffe066'] as const
const FIREFLY_COLORS_DAY = ['#e59b1a', '#f2b724', '#9ec928'] as const

export class SeasonalParticleEngine {
  private particles: Particle[] = []
  private splashes: Splash[] = []
  private settled: SettledItem[] = []
  private grassBlades: GrassBlade[] = []
  private burstGifts: BurstGift[] = []
  private floatingToasts: FloatingToast[] = []
  private shootingStars: ShootingStar[] = []
  private fireworkSparks: FireworkSpark[] = []
  private treeShakeElapsed: number | null = null
  private snowmanInteractElapsed: number | null = null
  private santaInteractElapsed: number | null = null
  private reindeerInteractElapsed: number | null = null
  private leftInteractElapsed: number | null = null
  private moonInteractElapsed: number | null = null
  private comboTimestamps: number[] = []
  private lastSpellAt: Record<string, number> = {}
  private activeSpellShow: {
    spell: SpellKind
    age: number
    duration: number
    nextWaveAt: number
    waveIndex: number
    nextLootAt: number
    lootWave: number
  } | null = null
  private sleigh: {
    active: boolean
    x: number
    y: number
    direction: 1 | -1
    speed: number
    baseY: number
    arcAmp: number
    pitch: number
    cooldown: number
    dropsLeft: number
    nextDropX: number
    sparkleTimer: number
  } = {
    active: false,
    x: -100,
    y: 42,
    direction: 1,
    speed: 108,
    baseY: 42,
    arcAmp: 12,
    pitch: 0,
    cooldown: 0.6,
    dropsLeft: 0,
    nextDropX: 0,
    sparkleTimer: 0,
  }
  private grassStopRatio = 0.38 // randomly chosen in 0.30..0.45
  private grassGrowthStopped = false
  private grassIdleClock = 0
  private baseHeights = new Float32Array(0)
  private maxDriftHeights = new Float32Array(0)
  private pileHeights = new Float32Array(0)
  private waterDisp = new Float32Array(0)
  private waterVel = new Float32Array(0)
  private waterLevel = 2.2
  private width = 640
  private height = 146
  private options: EffectRenderOptions
  private idleSeconds = 0
  private elapsed = 0
  private clearing = false
  private typingSeed = 0.37

  constructor(options: EffectRenderOptions) {
    this.options = options
    this.initAccumulation()
    this.rebuild()
  }

  resize(width: number, height: number): void {
    const prevW = this.width
    this.width = Math.max(120, width)
    this.height = Math.max(60, height)
    if (Math.abs(this.width - prevW) > 24 || this.pileHeights.length === 0) {
      this.resampleAccumulation()
      this.syncCount()
    }
  }

  setOptions(next: EffectRenderOptions): void {
    const effectChanged = next.effect !== this.options.effect
    const themeChanged = next.dark !== this.options.dark || next.nightBoost !== this.options.nightBoost
    this.options = next
    if (effectChanged) {
      this.splashes = []
      this.burstGifts = []
      this.floatingToasts = []
      this.shootingStars = []
      this.fireworkSparks = []
      this.treeShakeElapsed = null
      this.snowmanInteractElapsed = null
      this.santaInteractElapsed = null
      this.reindeerInteractElapsed = null
      this.leftInteractElapsed = null
      this.moonInteractElapsed = null
      this.comboTimestamps = []
      this.activeSpellShow = null
      this.sleigh.active = false
      this.sleigh.cooldown = 0.6
      this.resetAccumulation(false)
      this.rebuild()
      return
    }
    if (themeChanged) {
      for (const p of this.particles) {
        p.color = this.pickColor(next.effect)
      }
      for (const item of this.settled) {
        item.color =
          next.effect === 'autumn'
            ? this.pickAutumnLayerColor(item.layer)
            : this.pickColor(next.effect)
      }
    }
    this.syncCount()
  }

  resetAccumulation(withBurst = false): void {
    this.idleSeconds = 0
    this.grassIdleClock = 0
    this.grassGrowthStopped = false
    if (!withBurst) {
      this.clearing = false
      this.initAccumulation()
      return
    }

    const { effect } = this.options
    if (isSnowFamily(effect) || effect === 'sakura' || effect === 'autumn') {
      const burstCount = Math.min(16, Math.max(6, Math.round(this.getMaxPileHeight() * 1.1)))
      for (let i = 0; i < burstCount; i++) {
        const x = rand(24, this.width - 24)
        const p = this.spawn(false)
        p.x = x
        p.y = this.platformY(x) - this.samplePileAt(x) - rand(1, 4)
        p.vx = rand(-50, 60)
        p.vy = rand(-70, -24)
        p.burst = true
        p.life = 0
        p.maxLife = rand(0.7, 1.25)
        this.particles.push(p)
      }
    }
    this.clearing = true
  }

  /**
   * Clicking the Christmas tree triggers a damped shake and bursts 3–5 loot-style gift boxes
   * outward in arcs. Thin snow lets them bounce 1–2 times; thick snow (>= 50% cap) cushions them softly.
   */
  triggerTreeBurst(): void {
    if (!isSnowFamily(this.options.effect) || this.options.sceneProps === false) return
    const tree = getChristmasTreeLayout(this.width)
    if (!tree.visible) return

    this.treeShakeElapsed = 0

    const treeBaseY = this.platformY(tree.x) - (this.cornerTaper(tree.x) > 0 ? this.samplePileAt(tree.x) : 0)
    const originY = treeBaseY - 34 * tree.scale
    if (this.recordJackpotCombo(tree.x, originY)) return

    const giftCount = 3 + Math.floor(Math.random() * 3) // 3–5 gifts
    this.spawnLootGiftsFromPoint(tree.x, originY, giftCount, tree.scale, -195, 285)
    this.spawnSnowPuff(tree.x, originY - 6 * tree.scale, 8, true)
  }

  /** Clicking Santa shakes his plump gift sack to toss 3–5 assorted Christmas treasures outward! */
  triggerSantaInteract(): void {
    const { effect } = this.options
    if (effect !== 'christmas' || this.options.sceneProps === false) return
    const layout = getHolidayStageLayout(this.width, effect)
    if (!layout.santa.visible) return

    this.santaInteractElapsed = 0
    const baseY =
      this.platformY(layout.santa.x) -
      (this.cornerTaper(layout.santa.x) > 0 ? this.samplePileAt(layout.santa.x) : 0)
    if (this.recordJackpotCombo(layout.santa.x, baseY - 28 * layout.santa.scale)) return

    const giftCount = 3 + Math.floor(Math.random() * 3)
    this.spawnLootGiftsFromPoint(layout.santa.x - 6, baseY - 26 * layout.santa.scale, giftCount, layout.santa.scale, -180, 270)
    this.spawnSnowPuff(layout.santa.x, baseY - 24 * layout.santa.scale, 10, true)
  }

  /** Clicking the snowman makes him bounce happily, flip his hat 360° in the air, and pop a pink heart! */
  triggerSnowmanInteract(): void {
    const { effect } = this.options
    if (!isSnowFamily(effect) || this.options.sceneProps === false) return
    const layout = getHolidayStageLayout(this.width, effect)
    if (!layout.snowman.visible) return

    this.snowmanInteractElapsed = 0
    const sx = layout.snowman.x
    const baseY = this.platformY(sx) - (this.cornerTaper(sx) > 0 ? this.samplePileAt(sx) : 0)
    this.spawnSnowPuff(sx, baseY - 28 * layout.snowman.scale, 6, false)
  }

  /** Clicking the Christmas Eve crescent moon rings a golden halo and summons a wish shooting star! */
  triggerMoonInteract(): void {
    const { effect } = this.options
    if (effect !== 'christmas-eve' || this.options.sceneProps === false) return
    const layout = getHolidayStageLayout(this.width, effect)
    if (!layout.moon.visible) return

    this.moonInteractElapsed = 0
    this.spawnWishShootingStar(layout.moon.x - 16, layout.moon.y - 6)
    this.floatingToasts.push({
      x: Math.max(85, Math.min(this.width - 85, layout.moon.x - 28)),
      y: layout.moon.y + 24,
      text: '🌠 许个愿吧~',
      color: '#ffe8a3',
      glowColor: 'rgba(255, 224, 130, 0.85)',
      style: 'badge',
      age: 0,
      duration: 2.2,
    })
  }

  /** Secret composer keyword spells ("圣诞快乐", "merry christmas", "平安夜", "ho ho ho") -> 6–7s grand show! */
  triggerSpell(spell: SpellKind): void {
    const { effect } = this.options
    if (!isSnowFamily(effect)) return

    const now = performance.now()
    if (now - (this.lastSpellAt[spell] || 0) < 7500) return
    this.lastSpellAt[spell] = now

    const flatY = this.height - this.platformRadius
    const centerX = this.width * 0.5

    if (spell === 'merry-christmas') {
      this.activeSpellShow = {
        spell,
        age: 0,
        duration: 6.8,
        nextWaveAt: 0.62,
        waveIndex: 1,
        nextLootAt: 1.7,
        lootWave: 1,
      }
      this.launchSleighNow(4)
      // Opening twin grand fireworks + all characters dance!
      this.fireworkSparks.push(
        ...createFireworkBurst(this.width * 0.24, 52, false, 28),
        ...createFireworkBurst(this.width * 0.72, 46, true, 30),
      )
      this.treeShakeElapsed = 0
      this.santaInteractElapsed = 0
      this.reindeerInteractElapsed = 0
      this.snowmanInteractElapsed = 0
      this.leftInteractElapsed = 0
      const tree = getChristmasTreeLayout(this.width)
      const originX = tree.visible ? tree.x : this.width * 0.78
      this.spawnLootGiftsFromPoint(originX, flatY - 36, 5, tree.scale, -250, 340, -238, -152, 'gold')
      this.floatingToasts.push({
        x: centerX,
        y: 52,
        text: '✨ Merry Christmas! 🎄 圣诞快乐 ✨',
        color: '#ffe8a3',
        glowColor: 'rgba(255, 198, 64, 0.95)',
        style: 'banner',
        age: 0,
        duration: 6.0,
      })
      return
    }

    if (spell === 'silent-night') {
      this.activeSpellShow = {
        spell,
        age: 0,
        duration: 6.5,
        nextWaveAt: 0.5,
        waveIndex: 1,
        nextLootAt: 1.6,
        lootWave: 1,
      }
      this.launchSleighNow(3)
      this.leftInteractElapsed = 0
      this.moonInteractElapsed = 0
      this.reindeerInteractElapsed = 0
      // Opening twin shooting stars + warm golden shimmer burst
      this.spawnWishShootingStar(this.width * 0.84, 34)
      this.spawnWishShootingStar(this.width * 0.56, 28)
      this.fireworkSparks.push(...createFireworkBurst(this.width * 0.64, 48, false, 24))
      this.spawnLootGiftsFromPoint(this.width * 0.62, 44, 4, 1, -130, 260, -85, -28, 'gold')
      this.floatingToasts.push({
        x: centerX,
        y: 52,
        text: '🌙 平安喜乐 · Silent Night ✨',
        color: '#fff3c4',
        glowColor: 'rgba(255, 214, 118, 0.92)',
        style: 'banner',
        age: 0,
        duration: 5.8,
      })
      return
    }

    // 'ho-ho-ho': 6.0s Santa 3-round gift sack extravaganza!
    this.activeSpellShow = {
      spell,
      age: 0,
      duration: 6.0,
      nextWaveAt: 1.65,
      waveIndex: 1,
      nextLootAt: 99,
      lootWave: 1,
    }
    this.launchSleighNow(3)
    this.fireSantaHoHoWave(0)
  }

  private fireSantaHoHoWave(round: number): void {
    const { effect } = this.options
    if (!isSnowFamily(effect)) return
    const flatY = this.height - this.platformRadius
    const layout = getHolidayStageLayout(this.width, effect)
    const bubbleX = layout.santa.visible ? layout.santa.x : layout.tree.x - 32
    const bubbleY = flatY - (layout.santa.visible ? 62 : 70)
    const lines = ['Ho Ho Ho! 🎅', '礼物管够！🎁', 'Merry Christmas! ✨']
    const line = lines[round % lines.length]

    this.santaInteractElapsed = 0
    this.treeShakeElapsed = 0
    this.reindeerInteractElapsed = 0
    this.fireworkSparks.push(
      ...createFireworkBurst(
        Math.max(80, bubbleX - rand(10, 90)),
        rand(42, 60),
        round === 2,
        24,
      ),
    )
    this.spawnLootGiftsFromPoint(
      bubbleX,
      flatY - 30,
      round === 2 ? 6 : 4,
      layout.scale,
      -230,
      320,
      -230,
      -148,
      round === 2 ? 'rainbow' : round === 1 ? 'red' : 'gold',
    )
    this.floatingToasts.push({
      x: Math.max(72, Math.min(this.width - 72, bubbleX)),
      y: Math.max(36, bubbleY),
      text: line,
      color: '#ffe699',
      glowColor: 'rgba(239, 68, 68, 0.82)',
      style: 'bubble',
      age: 0,
      duration: 1.65,
    })
  }

  private stepSpellShow(dt: number): void {
    const show = this.activeSpellShow
    if (!show) return

    show.age += dt
    if (show.age >= show.duration) {
      this.activeSpellShow = null
      return
    }

    const flatY = this.height - this.platformRadius

    if (show.spell === 'merry-christmas') {
      // Multi-wave festive firework barrage across the entire composer sky (for ~5.6s)
      if (show.age >= show.nextWaveAt && show.age < show.duration - 1.0) {
        const fx = rand(this.width * 0.14, this.width * 0.86)
        const fy = rand(38, 66)
        const isRainbow = show.waveIndex % 3 === 0
        this.fireworkSparks.push(...createFireworkBurst(fx, fy, isRainbow, isRainbow ? 30 : 24))
        show.waveIndex += 1
        show.nextWaveAt = show.age + rand(0.52, 0.72)
      }
      // 3 staggered waves of festive loot drops with guaranteed gold -> red -> 1% rainbow finale!
      if (show.age >= show.nextLootAt && show.lootWave <= 2) {
        const originX = show.lootWave === 1 ? this.width * 0.48 : this.width * 0.78
        const guaranteed: LootRarity = show.lootWave === 1 ? 'red' : 'rainbow'
        this.treeShakeElapsed = 0
        this.santaInteractElapsed = 0
        this.snowmanInteractElapsed = 0
        this.spawnLootGiftsFromPoint(originX, flatY - 40, 5, 1, -210, 340, -230, -148, guaranteed)
        show.lootWave += 1
        show.nextLootAt = show.age + 1.85
      }
      return
    }

    if (show.spell === 'silent-night') {
      // Sustained wish shooting star shower across the sky (9 stars over ~5.4s)
      if (show.age >= show.nextWaveAt && show.age < show.duration - 0.95) {
        this.spawnWishShootingStar(rand(this.width * 0.42, this.width * 0.96), rand(26, 56))
        if (show.waveIndex % 2 === 0) {
          this.moonInteractElapsed = 0
          this.leftInteractElapsed = 0
        }
        show.waveIndex += 1
        show.nextWaveAt = show.age + rand(0.46, 0.66)
      }
      if (show.age >= show.nextLootAt && show.lootWave <= 2) {
        const guaranteed: LootRarity = show.lootWave === 1 ? 'purple' : 'rainbow'
        this.spawnLootGiftsFromPoint(rand(this.width * 0.35, this.width * 0.75), 44, 4, 1, -130, 260, -80, -25, guaranteed)
        show.lootWave += 1
        show.nextLootAt = show.age + 2.0
      }
      return
    }

    // 'ho-ho-ho': waves 2 & 3 at 1.65s and 3.4s
    if (show.age >= show.nextWaveAt && show.waveIndex <= 2) {
      this.fireSantaHoHoWave(show.waveIndex)
      show.waveIndex += 1
      show.nextWaveAt = show.age + 1.75
    }
  }

  /** Clicking 5 times within 4 seconds triggers a hidden Rainbow Jackpot Fever burst! */
  private recordJackpotCombo(originX: number, originY: number): boolean {
    const now = performance.now()
    this.comboTimestamps.push(now)
    this.comboTimestamps = this.comboTimestamps.filter((ts) => now - ts <= 4000)
    if (this.comboTimestamps.length < 5) return false

    this.comboTimestamps = []
    this.treeShakeElapsed = 0
    this.santaInteractElapsed = 0
    this.fireworkSparks.push(
      ...createFireworkBurst(originX - 24, Math.max(36, originY - 22), true, 24),
      ...createFireworkBurst(originX + 12, Math.max(34, originY - 28), true, 18),
    )
    this.spawnLootGiftsFromPoint(originX, originY, 8, 1, -245, 340, -238, -155, 'rainbow')
    this.spawnSnowPuff(originX, originY - 6, 14, true)
    this.floatingToasts.push({
      x: Math.max(96, Math.min(this.width - 96, originX - 42)),
      y: Math.max(36, originY - 26),
      text: '🌈 圣诞欧皇大爆仓！',
      color: '#fff3c4',
      glowColor: 'rgba(236, 72, 153, 0.9)',
      style: 'banner',
      age: 0,
      duration: 2.5,
    })
    return true
  }

  private spawnWishShootingStar(startX: number, startY: number): void {
    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: -rand(210, 270),
      vy: rand(34, 58),
      age: 0,
      maxAge: 1.05,
      trail: [],
    })
  }

  private launchSleighNow(drops = 2): void {
    if (this.sleigh.active || this.width < 280) return
    const s = this.sleigh
    s.direction = Math.random() < 0.5 ? 1 : -1
    s.x = s.direction === 1 ? -68 : this.width + 68
    s.baseY = rand(52, 64)
    s.arcAmp = rand(8, 13)
    s.y = s.baseY
    s.speed = rand(105, 128)
    s.dropsLeft = drops
    s.nextDropX = rand(this.width * 0.22, this.width * 0.75)
    s.sparkleTimer = 0
    s.pitch = 0
    s.active = true
  }

  /** Clicking Rudolph reindeer triggers a cheerful prance, glowing red nose flash & golden jingle sparkles! */
  triggerReindeerInteract(): void {
    const { effect } = this.options
    if (!isChristmasEffect(effect) || this.options.sceneProps === false) return
    const layout = getHolidayStageLayout(this.width, effect)
    if (!layout.reindeer.visible) return

    this.reindeerInteractElapsed = 0
    const baseY =
      this.platformY(layout.reindeer.x) -
      (this.cornerTaper(layout.reindeer.x) > 0 ? this.samplePileAt(layout.reindeer.x) : 0)
    // Toss 1–2 festive bells / candy canes when Rudolph prances
    this.spawnLootGiftsFromPoint(
      layout.reindeer.x + 6,
      baseY - 20 * layout.reindeer.scale,
      Math.random() < 0.5 ? 2 : 1,
      layout.reindeer.scale,
      -110,
      190,
      -175,
      -120,
    )
    for (let i = 0; i < 10; i++) {
      const p = this.spawn(false)
      p.x = layout.reindeer.x + rand(-10, 14)
      p.y = baseY - rand(14, 30) * layout.reindeer.scale
      p.vx = rand(-55, 65)
      p.vy = rand(-92, -30)
      p.size = rand(1.6, 2.7)
      p.color = i % 3 === 0 ? '#ff5252' : pick(this.options.dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT)
      p.leafVariant = 1
      p.burst = true
      p.life = 0
      p.maxLife = rand(0.55, 0.95)
      this.particles.push(p)
    }
  }

  /** Clicking the left holiday prop (Eve lantern/apple or Christmas gingerbread) triggers a festive reaction. */
  triggerLeftPropInteract(): void {
    const { effect } = this.options
    if (!isChristmasEffect(effect) || this.options.sceneProps === false) return
    const layout = getHolidayStageLayout(this.width, effect)
    if (!layout.leftCluster.visible) return

    this.leftInteractElapsed = 0
    const lx = layout.leftCluster.x
    const baseY = this.platformY(lx) - (this.cornerTaper(lx) > 0 ? this.samplePileAt(lx) : 0)
    const count = effect === 'christmas' ? 12 : 10
    for (let i = 0; i < count; i++) {
      const p = this.spawn(false)
      p.x = lx + rand(-14, 14)
      p.y = baseY - rand(12, 34) * layout.leftCluster.scale
      p.vx = rand(-64, 72)
      p.vy = rand(-98, -32)
      p.size = rand(1.6, 2.8)
      p.color =
        effect === 'christmas'
          ? pick(this.options.dark ? XMAS_ACCENT_COLORS_DARK : XMAS_ACCENT_COLORS_LIGHT)
          : pick(this.options.dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT)
      p.leafVariant = 1 // render as festive sparkle star
      p.burst = true
      p.life = 0
      p.maxLife = rand(0.55, 0.98)
      this.particles.push(p)
    }
  }

  /** Clicking Santa's flying sleigh drops 3–4 bonus assorted Christmas treasures + golden stardust! */
  tryClickSleigh(localX: number, localY: number): boolean {
    if (!this.sleigh.active || this.options.sceneProps === false) return false
    if (Math.abs(localX - this.sleigh.x) <= 58 && Math.abs(localY - this.sleigh.y) <= 26) {
      const count = 3 + Math.floor(Math.random() * 2) // 3–4 drops
      this.spawnLootGiftsFromPoint(this.sleigh.x, this.sleigh.y + 4, count, 1.0, -135, 270, -95, -25)
      this.spawnSnowPuff(this.sleigh.x, this.sleigh.y, 14, true)
      return true
    }
    return false
  }

  private spawnLootGiftsFromPoint(
    originX: number,
    originY: number,
    giftCount: number,
    scale: number,
    vxStart: number,
    vxSpan: number,
    vyMin = -225,
    vyMax = -148,
    guaranteedRarity?: LootRarity,
  ): void {
    const festive = isChristmasEffect(this.options.effect)
    const baubleColors = ['#ef4444', '#38bdf8', '#facc15', '#22c55e', '#d946ef']
    const guaranteedIndex = guaranteedRarity ? Math.floor(Math.random() * giftCount) : -1
    for (let i = 0; i < giftCount; i++) {
      const t = giftCount === 1 ? 0.5 : i / (giftCount - 1)
      const vx = vxStart + t * vxSpan + rand(-20, 20)
      const vy = rand(vyMin, vyMax)
      const w = rand(8.4, 11.2) * scale
      const h = rand(7.4, 9.8) * scale
      this.burstGifts.push({
        x: originX + rand(-8, 8) * scale,
        y: originY + rand(-10, 6) * scale,
        vx,
        vy,
        w,
        h,
        rotation: rand(-0.4, 0.4),
        targetRotation: rand(-0.1, 0.1),
        spin: (vx < 0 ? -1 : 1) * rand(4.5, 9.5),
        palette: pick(BURST_GIFT_PALETTES),
        kind: rollHolidayLootKind(festive),
        accentColor: pick(baubleColors),
        rarity: i === guaranteedIndex && guaranteedRarity ? guaranteedRarity : rollLootRarity(),
        trail: [],
        bouncesLeft: Math.random() < 0.5 ? 1 : 2,
        landed: false,
        sinkOffset: 0,
        restElapsed: 0,
        stayDuration: rand(1.0, 2.0),
        fadeDuration: 0.42,
        alpha: 1,
        sparklePhase: rand(0, Math.PI * 2),
      })
    }

    while (this.burstGifts.length > MAX_BURST_GIFTS) {
      this.burstGifts.shift()
    }
  }

  private spawnSnowPuff(x: number, y: number, count: number, withGold = false): void {
    for (let i = 0; i < count; i++) {
      const p = this.spawn(false)
      p.x = x + rand(-12, 12)
      p.y = y + rand(-6, 4)
      p.vx = rand(-72, 72)
      p.vy = rand(-95, -26)
      p.size = rand(1.4, 2.6)
      p.color = withGold && i % 3 === 0 ? '#ffe082' : this.options.dark ? '#f0f8ff' : '#7ea7d8'
      p.burst = true
      p.life = 0
      p.maxLife = rand(0.45, 0.85)
      this.particles.push(p)
    }
  }

  /**
   * Subtle tactile feedback while typing: triggers 3–4 pseudo-random well-distributed spots
   * across the composer top edge simultaneously, popping particles upward and clearing the pile
   * within ~4–5 keypresses.
   */
  triggerTypingStep(): void {
    const { effect } = this.options
    const count = this.pileHeights.length

    // Pick 3 or 4 distinct horizontal zones using golden-ratio quasi-random offsets (no clumping)
    const zones: Array<[number, number]> = [
      [0.07, 0.27],
      [0.29, 0.49],
      [0.51, 0.71],
      [0.73, 0.93],
    ]
    // Fisher-Yates shuffle zones
    for (let i = zones.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = zones[i]
      zones[i] = zones[j]
      zones[j] = tmp
    }
    const spotCount = Math.random() < 0.5 ? 3 : 4
    const spots: number[] = []
    for (let s = 0; s < spotCount; s++) {
      this.typingSeed = (this.typingSeed + 0.61803398875 + Math.random() * 0.12) % 1
      const [zMin, zMax] = zones[s]
      spots.push(zMin + this.typingSeed * (zMax - zMin))
    }

    // Reset idle timer so active typing pauses fresh accumulation
    this.idleSeconds = 0
    this.grassIdleClock = Math.max(0, this.grassIdleClock - 15)

    if (effect === 'rain') {
      for (const ratio of spots) {
        const x = ratio * this.width
        const center = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)))
        const surfaceY = this.platformY(x) - this.waterLevel * this.cornerTaper(x)
        if (center > 1 && center < this.waterVel.length - 2) {
          this.waterVel[center] += 15
          this.waterVel[center - 1] += 7
          this.waterVel[center + 1] += 7
        }
        if (this.splashes.length < 36) {
          this.splashes.push({
            x,
            y: surfaceY,
            radius: 1.3,
            maxRadius: rand(7, 13),
            alpha: 0.68,
            kind: 'ring',
          })
        }
        for (let i = 0; i < 2; i++) {
          const p = this.spawn(false)
          p.x = x + rand(-8, 8)
          p.y = surfaceY - 1
          p.vx = rand(-28, 28)
          p.vy = rand(-54, -22)
          p.size = rand(1.1, 1.75)
          p.burst = true
          p.life = 0
          p.maxLife = rand(0.32, 0.56)
          this.particles.push(p)
        }
      }
      const waterExcess = this.waterLevel - 2.2
      this.waterLevel = waterExcess < 0.25 ? 2.2 : this.waterLevel - Math.max(0.45, waterExcess * 0.4)
      return
    }

    if (effect === 'firefly') {
      this.grassGrowthStopped = false
      for (const b of this.grassBlades) {
        const excess = b.currentHeight - b.baseHeight
        if (excess > 0.05) {
          let nearSpot = false
          for (const ratio of spots) {
            if (Math.abs(b.xRatio - ratio) * this.width < 46) {
              nearSpot = true
              break
            }
          }
          const drop = Math.max(excess * (nearSpot ? 0.54 : 0.36), 1.4)
          b.currentHeight = excess < 0.6 ? b.baseHeight : Math.max(b.baseHeight, b.currentHeight - drop)
        }
      }
      for (const ratio of spots) {
        const x = ratio * this.width
        const p = this.spawn(false)
        p.x = x + rand(-10, 10)
        p.y = this.platformY(x) - rand(4, 10)
        p.vx = rand(-18, 18)
        p.vy = rand(-42, -18)
        p.size = rand(1.35, 2.2)
        p.burst = true
        p.life = 0
        p.maxLife = rand(0.5, 0.88)
        this.particles.push(p)
      }
      return
    }

    // Snow, Sakura, Autumn: pop 3–4 simultaneous sprays across the bar and clear within ~4–5 keypresses
    const sprayPerSpot = isSnowFamily(effect) ? 3 : 2
    const spotCenters: number[] = []
    for (const ratio of spots) {
      const x = ratio * this.width
      spotCenters.push(Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX))))
      const localH = this.samplePileAt(x)
      const surfaceY = this.platformY(x) - localH
      for (let i = 0; i < sprayPerSpot; i++) {
        const p = this.spawn(false)
        p.x = x + rand(-12, 12)
        p.y = surfaceY - rand(0, 2)
        p.vx = rand(-34, 34)
        p.vy = rand(-68, -26)
        p.burst = true
        p.life = 0
        p.maxLife = rand(0.4, 0.74)
        this.particles.push(p)
      }
    }

    for (let idx = 0; idx < count; idx++) {
      const excess = this.pileHeights[idx] - this.baseHeights[idx]
      if (excess > 0.05) {
        let localBoost = 0
        for (const c of spotCenters) {
          const distBuckets = Math.abs(idx - c)
          if (distBuckets < 12) {
            localBoost = Math.max(localBoost, (1 - distBuckets / 12) * 0.24)
          }
        }
        const drop = Math.max(excess * (0.36 + localBoost), 1.35)
        this.pileHeights[idx] =
          excess < 0.55 ? this.baseHeights[idx] : Math.max(this.baseHeights[idx], this.pileHeights[idx] - drop)
      }
    }

    const minSettled = effect === 'autumn' ? 8 : 10
    if (this.settled.length > minSettled) {
      const toRemove = Math.max(2, Math.ceil((this.settled.length - minSettled) * 0.45))
      this.settled.splice(this.settled.length - toRemove, toRemove)
    }
  }

  getMaxPileHeight(): number {
    if (this.options.effect === 'firefly') {
      let maxH = 0
      for (const b of this.grassBlades) {
        if (b.currentHeight > maxH) maxH = b.currentHeight
      }
      return maxH
    }
    if (this.options.effect === 'rain') {
      return this.waterLevel
    }
    let max = 0
    for (let i = 0; i < this.pileHeights.length; i++) {
      if (this.pileHeights[i] > max) max = this.pileHeights[i]
    }
    return max
  }

  private get platformRadius(): number {
    const raw = this.options.platformRadius ?? 16
    return Math.max(8, Math.min(28, raw))
  }

  private get platformCornerExponent(): number {
    const raw = this.options.platformCornerExponent ?? 2
    return Math.max(1, Math.min(8, raw))
  }

  private getEffectiveRadius(): number {
    return Math.max(0, Math.min(this.platformRadius, this.width * 0.15))
  }

  private getEdgeInset(): number {
    // Extend smoothly along the upper superellipse corner arc (~14% of radius) so it hugs the curve nicely
    return Math.max(2, this.getEffectiveRadius() * 0.14)
  }

  private buildEdgeSampleXs(): number[] {
    const count = this.pileHeights.length
    const r = this.getEffectiveRadius()
    const inset = this.getEdgeInset()
    const maxX = Math.max(inset, this.width - inset)
    const leftDenseEnd = Math.min(maxX, r + 2)
    const rightDenseStart = Math.max(inset, this.width - r - 2)
    const xs: number[] = []
    const pushX = (val: number) => {
      if (xs.length === 0 || val - xs[xs.length - 1] > 0.25) {
        xs.push(val)
      }
    }

    // 1px dense sampling on the left superellipse corner for pixel-accurate hug
    for (let x = inset; x < leftDenseEnd; x += 1) {
      pushX(x)
    }
    pushX(leftDenseEnd)

    // Flat middle span at bucket resolution
    for (let i = 0; i < count; i++) {
      const x = Math.min(this.width, i * BUCKET_PX)
      if (x > leftDenseEnd + 0.25 && x < rightDenseStart - 0.25) {
        pushX(x)
      }
    }

    // 1px dense sampling on the right superellipse corner
    for (let x = rightDenseStart; x < maxX; x += 1) {
      pushX(x)
    }
    pushX(maxX)
    return xs
  }

  /**
   * Exact outer-border Y coordinate of the composer card at horizontal position `x`.
   * Matches CSS `border-radius` + `corner-shape` (e.g. `superellipse(1.5)` -> n = 2^1.5) 1:1.
   */
  private platformY(x: number): number {
    const r = this.getEffectiveRadius()
    const flatY = this.height - this.platformRadius
    if (r <= 0) return flatY
    const inset = this.getEdgeInset()
    const n = this.platformCornerExponent
    if (x < r) {
      const u = Math.min(1, Math.max(0, (r - Math.max(inset, x)) / r))
      const v = Math.pow(Math.max(0, 1 - Math.pow(u, n)), 1 / n)
      return flatY + r * (1 - v)
    }
    if (x > this.width - r) {
      const u = Math.min(1, Math.max(0, (Math.min(this.width - inset, x) - (this.width - r)) / r))
      const v = Math.pow(Math.max(0, 1 - Math.pow(u, n)), 1 / n)
      return flatY + r * (1 - v)
    }
    return flatY
  }

  /** Smoothly tapers accumulation thickness only inside the actual rounded corner arc. */
  private cornerTaper(x: number): number {
    const fadeEnd = this.getEdgeInset()
    const fadeStart = this.getEffectiveRadius()
    if (x <= fadeEnd || x >= this.width - fadeEnd) return 0
    if (x < fadeStart) {
      const t = (x - fadeEnd) / Math.max(1, fadeStart - fadeEnd)
      return t * t * (3 - 2 * t)
    }
    if (x > this.width - fadeStart) {
      const t = (this.width - fadeEnd - x) / Math.max(1, fadeStart - fadeEnd)
      return t * t * (3 - 2 * t)
    }
    return 1
  }

  private pickAutumnLayerColor(layer: 0 | 1 | 2): string {
    const { dark } = this.options
    if (layer === 0) return pick(dark ? AUTUMN_AO_DARK : AUTUMN_AO_LIGHT)
    if (layer === 1) return pick(dark ? AUTUMN_MID_DARK : AUTUMN_MID_LIGHT)
    return pick(dark ? AUTUMN_TOP_DARK : AUTUMN_TOP_LIGHT)
  }

  private createSettledItem(
    effect: 'sakura' | 'autumn',
    xRatio: number,
    yOffset: number,
    layer: 0 | 1 | 2,
    size?: number,
    rotation?: number,
    color?: string,
    leafVariant?: number,
  ): SettledItem {
    const variantRoll = Math.random()
    const defaultSize =
      effect === 'sakura'
        ? rand(4.8, 7.8)
        : layer === 0
          ? rand(7.4, 9.8)
          : layer === 1
            ? rand(6.8, 9.6)
            : rand(7.0, 10.4)

    return {
      xRatio: Math.max(0.025, Math.min(0.975, xRatio)),
      yOffset: Math.min(HARD_CAP[effect], yOffset),
      size: size ?? defaultSize,
      rotation: rotation ?? rand(-Math.PI, Math.PI),
      scaleX: effect === 'sakura' ? rand(0.84, 1.06) : rand(0.86, 1.08),
      scaleY: effect === 'sakura' ? rand(0.76, 1.0) : rand(0.78, 1.0),
      color: color ?? (effect === 'autumn' ? this.pickAutumnLayerColor(layer) : this.pickColor(effect)),
      alpha: layer === 0 ? rand(0.84, 0.94) : layer === 1 ? rand(0.88, 0.96) : rand(0.92, 1),
      layer,
      leafVariant: leafVariant ?? (variantRoll < 0.5 ? 0 : variantRoll < 0.8 ? 1 : 2),
    }
  }

  private initGrass(): void {
    this.grassBlades = []
    this.grassIdleClock = 0
    this.grassGrowthStopped = false
    // Stop global growth once 30%–45% of blades reach their cap
    this.grassStopRatio = rand(0.3, 0.45)

    // Dense 3-layer grass bed: back (dark/dense), mid (rich forest), front (accent tips)
    const layers: Array<{
      layer: 0 | 1 | 2
      spacingPx: number
      baseMin: number
      baseMax: number
      maxMin: number
      maxMax: number
      widthMin: number
      widthMax: number
    }> = [
      { layer: 0, spacingPx: 3.1, baseMin: 2.6, baseMax: 5.0, maxMin: 7.2, maxMax: 11.4, widthMin: 1.4, widthMax: 2.3 },
      { layer: 1, spacingPx: 4.4, baseMin: 3.2, baseMax: 6.2, maxMin: 9.0, maxMax: 13.6, widthMin: 1.15, widthMax: 1.8 },
      { layer: 2, spacingPx: 7.5, baseMin: 3.6, baseMax: 6.8, maxMin: 10.2, maxMax: HARD_CAP.firefly, widthMin: 0.95, widthMax: 1.45 },
    ]

    for (const cfg of layers) {
      const count = Math.max(40, Math.round(this.width / cfg.spacingPx))
      for (let i = 0; i < count; i++) {
        const xRatio = (i + rand(0.08, 0.92)) / count
        const x = xRatio * this.width
        const taper = this.cornerTaper(x)
        if (taper < 0.12) continue
        const baseH = rand(cfg.baseMin, cfg.baseMax) * taper
        const maxH = Math.max(baseH + 1.2, rand(cfg.maxMin, cfg.maxMax) * taper)
        this.grassBlades.push({
          xRatio,
          layer: cfg.layer,
          isSprout: false,
          baseHeight: baseH,
          currentHeight: baseH,
          maxHeight: maxH,
          growthRate: rand(0.06, 0.24),
          growthDelay: rand(0, 12),
          lean: rand(-4.8, 4.8),
          curve: rand(-2.8, 2.8),
          width: rand(cfg.widthMin, cfg.widthMax),
          phase: rand(0, Math.PI * 2),
          swaySpeed: rand(1.0, 2.2),
          tone: Math.random(),
        })
      }
    }

    // Add young tender sprouts (start at height 0, emerge gradually while idle)
    const sproutCount = Math.max(32, Math.round(this.width / 11))
    for (let i = 0; i < sproutCount; i++) {
      const xRatio = (i + rand(0.1, 0.9)) / sproutCount
      const x = xRatio * this.width
      const taper = this.cornerTaper(x)
      if (taper < 0.16) continue
      this.grassBlades.push({
        xRatio,
        layer: 2,
        isSprout: true,
        baseHeight: 0,
        currentHeight: 0,
        maxHeight: rand(6.5, HARD_CAP.firefly - 0.5) * taper,
        growthRate: rand(0.1, 0.3),
        growthDelay: rand(1.5, 22),
        lean: rand(-3.6, 3.6),
        curve: rand(-2.2, 2.2),
        width: rand(0.95, 1.4),
        phase: rand(0, Math.PI * 2),
        swaySpeed: rand(1.2, 2.4),
        tone: rand(0.55, 1.0),
      })
    }
  }

  private initAccumulation(): void {
    const count = Math.max(16, Math.ceil(this.width / BUCKET_PX) + 1)
    this.baseHeights = new Float32Array(count)
    this.maxDriftHeights = new Float32Array(count)
    this.pileHeights = new Float32Array(count)
    this.waterDisp = new Float32Array(count)
    this.waterVel = new Float32Array(count)
    this.waterLevel = 2.2
    this.settled = []

    const effect = this.options.effect
    const cap = HARD_CAP[effect]
    const baseThickness =
      isSnowFamily(effect)
        ? 1.9
        : effect === 'sakura' || effect === 'autumn'
          ? 2.2
          : effect === 'rain'
            ? 1.4
            : 2.0

    for (let i = 0; i < count; i++) {
      const x = Math.min(this.width, i * BUCKET_PX)
      const t = i / (count - 1)
      const taper = this.cornerTaper(x)
      const fineGrain = rand(-0.45, 0.65) + Math.sin(i * 2.1 + 0.4) * 0.35
      const baseWave =
        Math.sin(t * Math.PI * 7.2 + 0.6) * 0.38 +
        Math.sin(t * Math.PI * 16.3 + 1.9) * 0.26 +
        0.45
      const h = Math.max(0.25, (baseThickness + baseWave * 0.7 + fineGrain) * taper)
      this.baseHeights[i] = h
      this.pileHeights[i] = h

      const driftWave =
        Math.sin(t * Math.PI * 4.1 + 0.8) * 1.6 +
        Math.sin(t * Math.PI * 9.8 + 2.1) * 0.95 +
        rand(-0.55, 0.65)
      const localCap = Math.min(cap, Math.max(h + 1.2, (cap - 1.6 + driftWave) * taper))
      this.maxDriftHeights[i] = localCap
    }

    if (effect === 'firefly') {
      this.initGrass()
      return
    }

    if (effect === 'autumn' || effect === 'sakura') {
      // Sparse surface accents only (main pile volume is rendered by the snow-like bumpy heightfield)
      const initialCount = effect === 'autumn' ? 10 : 12
      for (let i = 0; i < initialCount; i++) {
        const xRatio = Math.max(0.05, Math.min(0.95, (i + rand(0.2, 0.8)) / initialCount))
        const x = xRatio * this.width
        const taper = this.cornerTaper(x)
        if (taper < 0.25) continue
        const pileH = this.samplePileAt(x)
        const item = this.createSettledItem(effect, xRatio, Math.max(1.2, pileH * 0.9), 2)
        item.rotation = rand(-0.65, 0.65)
        item.scaleY = rand(0.42, 0.72)
        item.scaleX = rand(0.9, 1.12)
        this.settled.push(item)
      }
    }
  }

  private resampleAccumulation(): void {
    const oldPile = this.pileHeights
    const oldLen = oldPile.length
    const prevIdle = this.idleSeconds
    const prevSettled = this.settled
    this.initAccumulation()
    this.idleSeconds = prevIdle
    if (prevSettled.length > 0) {
      this.settled = prevSettled
    }
    if (oldLen < 2) return
    const newLen = this.pileHeights.length
    for (let i = 0; i < newLen; i++) {
      const ratio = i / (newLen - 1)
      const oldIdx = Math.min(oldLen - 1, Math.round(ratio * (oldLen - 1)))
      this.pileHeights[i] = Math.max(
        this.baseHeights[i],
        Math.min(this.maxDriftHeights[i], oldPile[oldIdx]),
      )
    }
  }

  private samplePileAt(x: number): number {
    if (this.pileHeights.length === 0) return 0
    const idx = Math.max(
      0,
      Math.min(this.pileHeights.length - 1, Math.round(x / BUCKET_PX)),
    )
    return this.pileHeights[idx]
  }

  private depositAt(x: number, amount: number, particle?: Particle): boolean {
    const speedMult = GROWTH_SPEED_MULTIPLIER[this.options.growthSpeed]
    if (this.clearing || speedMult <= 0 || this.pileHeights.length === 0) return false
    const count = this.pileHeights.length
    const center = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)))

    const idleBoost = 1 + Math.min(1.4, this.idleSeconds / 55)
    const weights = [0.2, 0.52, 1, 0.52, 0.2]

    for (let offset = -2; offset <= 2; offset++) {
      const idx = center + offset
      if (idx < 0 || idx >= count) continue
      const bx = Math.min(this.width, idx * BUCKET_PX)
      const taper = this.cornerTaper(bx)
      const added = amount * speedMult * weights[offset + 2] * idleBoost * taper
      this.pileHeights[idx] = Math.min(this.maxDriftHeights[idx], this.pileHeights[idx] + added)
    }

    for (let pass = -2; pass <= 2; pass++) {
      const idx = center + pass
      if (idx <= 1 || idx >= count - 2) continue
      const smoothed =
        this.pileHeights[idx - 1] * 0.2 +
        this.pileHeights[idx] * 0.6 +
        this.pileHeights[idx + 1] * 0.2
      this.pileHeights[idx] = Math.min(this.maxDriftHeights[idx], smoothed)
    }

    if (particle && (this.options.effect === 'sakura' || this.options.effect === 'autumn')) {
      const cap = HARD_CAP[this.options.effect]
      const pileH = this.pileHeights[center]
      // Most falling leaves merge into the bumpy snow-like leaf mound; only ~22% keep full leaf silhouette on top
      if (pileH < cap - 0.3 && Math.random() < 0.22) {
        const xRatio = Math.max(0.04, Math.min(0.96, x / this.width))
        const slope =
          (this.pileHeights[Math.min(count - 1, center + 2)] -
            this.pileHeights[Math.max(0, center - 2)]) /
          (BUCKET_PX * 4)
        const item = this.createSettledItem(
          this.options.effect,
          xRatio,
          Math.max(1.2, Math.min(cap - 0.3, pileH * rand(0.82, 1.02))),
          2,
          particle.size * 0.92,
          Math.atan(-slope) + rand(-0.55, 0.55),
          particle.color,
          particle.leafVariant,
        )
        item.scaleY = rand(0.42, 0.72)
        item.scaleX = rand(0.9, 1.1)
        this.settled.push(item)
        if (this.settled.length > MAX_SETTLED_ITEMS) {
          this.settled.shift()
        }
        return true
      }
      // Merged into the heightfield mound -> let the falling particle softly sink & fade in place
      return false
    }
    return false
  }

  private targetCount(): number {
    const widthScale = Math.min(1.5, Math.max(0.65, this.width / 680))
    return Math.max(
      6,
      Math.round(BASE_COUNT[this.options.effect] * DENSITY_MULTIPLIER[this.options.density] * widthScale),
    )
  }

  private pickColor(effect: EffectKind): string {
    const { dark, nightBoost } = this.options
    switch (effect) {
      case 'snow':
        return dark ? '#eef6ff' : pick(SNOW_COLORS_LIGHT)
      case 'christmas-eve':
        return Math.random() < 0.28
          ? pick(dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT)
          : dark
            ? '#eef6ff'
            : pick(SNOW_COLORS_LIGHT)
      case 'christmas':
        return Math.random() < 0.28
          ? pick(dark ? XMAS_ACCENT_COLORS_DARK : XMAS_ACCENT_COLORS_LIGHT)
          : dark
            ? '#eef6ff'
            : pick(SNOW_COLORS_LIGHT)
      case 'rain':
        return dark ? '#9ecbff' : '#4a80bf'
      case 'sakura':
        return pick(dark ? SAKURA_COLORS_DARK : SAKURA_COLORS_LIGHT)
      case 'firefly':
        return pick(nightBoost || dark ? FIREFLY_COLORS_NIGHT : FIREFLY_COLORS_DAY)
      case 'autumn':
        return pick(dark ? AUTUMN_TOP_DARK : AUTUMN_TOP_LIGHT)
    }
  }

  private spawn(randomY: boolean): Particle {
    const { effect, windFactor } = this.options
    const w = this.width
    const flatY = this.height - this.platformRadius
    const y = randomY ? rand(0, flatY - 8) : rand(-24, -4)
    const color = this.pickColor(effect)

    switch (effect) {
      case 'snow':
      case 'christmas-eve':
      case 'christmas': {
        const isHolidayAccent =
          effect !== 'snow' &&
          color !== '#eef6ff' &&
          !(SNOW_COLORS_LIGHT as readonly string[]).includes(color)
        return {
          x: rand(0, w),
          y,
          vx: rand(-7, 9) * windFactor,
          vy: effect === 'christmas-eve' ? rand(11, 24) : rand(14, 30),
          // Tiny delicate snow specks matching Antigravity reference; slightly larger festive sparkles
          size: isHolidayAccent ? rand(1.5, 2.7) : rand(0.9, 2.0),
          alpha: isHolidayAccent ? rand(0.62, 0.96) : rand(0.42, 0.88),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.8, 1.6),
          rotation: rand(0, Math.PI * 2),
          spin: isHolidayAccent ? rand(-1.8, 1.8) : 0,
          tilt: 0,
          tiltSpeed: 0,
          color,
          life: 0,
          maxLife: 1,
          // 0 = regular snowflake, 1 = 4-point twinkling Eve gold star / Christmas sparkle star
          leafVariant: isHolidayAccent ? 1 : 0,
        }
      }

      case 'rain':
        return {
          x: rand(-20, w + 40),
          y: randomY ? rand(0, flatY - 4) : rand(-36, -6),
          vx: -38 * windFactor,
          vy: rand(240, 360),
          size: rand(10, 18),
          alpha: rand(0.28, 0.62),
          phase: 0,
          speed: 1,
          rotation: 0,
          spin: 0,
          tilt: 0,
          tiltSpeed: 0,
          color,
          life: 0,
          maxLife: 1,
          leafVariant: 0,
        }

      case 'sakura':
        return {
          x: rand(-10, w + 10),
          y,
          vx: rand(-8, 22) * windFactor,
          vy: rand(20, 40),
          size: rand(4.5, 8.0),
          alpha: rand(0.6, 0.95),
          phase: rand(0, Math.PI * 2),
          speed: rand(1.1, 2.2),
          rotation: rand(0, Math.PI * 2),
          spin: rand(-1.8, 1.8),
          tilt: rand(0, Math.PI * 2),
          tiltSpeed: rand(1.4, 3.0),
          color,
          life: 0,
          maxLife: 1,
          leafVariant: 0,
        }

      case 'firefly': {
        const maxLife = rand(10, 18)
        return {
          x: rand(14, w - 14),
          y: rand(16, flatY - 12),
          vx: rand(-3.5, 3.5),
          vy: rand(-2.4, 2.4),
          size: rand(1.8, 3.2),
          alpha: rand(0.45, 0.96),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.5, 1.05),
          rotation: 0,
          spin: 0,
          tilt: rand(0, Math.PI * 2),
          tiltSpeed: rand(0.18, 0.42),
          color,
          life: randomY ? rand(0, maxLife) : 0,
          maxLife,
          leafVariant: 0,
        }
      }

      case 'autumn': {
        const roll = Math.random()
        return {
          x: rand(-10, w + 10),
          y,
          vx: rand(-14, 24) * windFactor,
          vy: rand(22, 46),
          size: rand(6.4, 9.8),
          alpha: rand(0.78, 0.98),
          phase: rand(0, Math.PI * 2),
          speed: rand(1.0, 2.0),
          rotation: rand(0, Math.PI * 2),
          spin: rand(-2.2, 2.2),
          tilt: rand(0, Math.PI * 2),
          tiltSpeed: rand(1.2, 2.6),
          color,
          life: 0,
          maxLife: 1,
          leafVariant: roll < 0.5 ? 0 : roll < 0.8 ? 1 : 2,
        }
      }
    }
  }

  private rebuild(): void {
    const count = this.targetCount()
    this.particles = []
    for (let i = 0; i < count; i++) {
      this.particles.push(this.spawn(true))
    }
  }

  private syncCount(): void {
    const target = this.targetCount()
    const regularCount = this.particles.filter((p) => !p.burst).length
    for (let i = regularCount; i < target; i++) {
      this.particles.push(this.spawn(true))
    }
    if (regularCount > target) {
      let toRemove = regularCount - target
      for (let i = this.particles.length - 1; i >= 0 && toRemove > 0; i--) {
        if (!this.particles[i].burst) {
          this.particles.splice(i, 1)
          toRemove--
        }
      }
    }
  }

  step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05)
    this.elapsed += clampedDt
    const { effect, windFactor, growthSpeed } = this.options
    const speedMult = GROWTH_SPEED_MULTIPLIER[growthSpeed]
    const w = this.width
    const flatY = this.height - this.platformRadius

    if (this.clearing) {
      let settledBack = true
      const rate = 6.5 * clampedDt
      if (this.waterLevel > 2.25) {
        this.waterLevel = Math.max(2.2, this.waterLevel - (this.waterLevel - 2.2) * Math.min(1, rate))
        settledBack = false
      }
      for (let i = 0; i < this.pileHeights.length; i++) {
        const diff = this.pileHeights[i] - this.baseHeights[i]
        if (diff > 0.15) {
          this.pileHeights[i] -= diff * Math.min(1, rate)
          settledBack = false
        } else {
          this.pileHeights[i] = this.baseHeights[i]
        }
      }
      for (const b of this.grassBlades) {
        const diff = b.currentHeight - b.baseHeight
        if (diff > 0.15) {
          b.currentHeight -= diff * Math.min(1, rate)
          settledBack = false
        } else {
          b.currentHeight = b.baseHeight
        }
      }
      const baselineSettled = effect === 'autumn' ? 40 : 28
      if (this.settled.length > baselineSettled) {
        this.settled.splice(baselineSettled, Math.min(10, this.settled.length - baselineSettled))
        settledBack = false
      }
      if (settledBack) {
        this.clearing = false
      }
    } else {
      this.idleSeconds += clampedDt * speedMult
      if (effect === 'firefly' && !this.grassGrowthStopped && speedMult > 0 && this.grassBlades.length > 0) {
        this.grassIdleClock += clampedDt * speedMult
        let reachedCount = 0
        for (const b of this.grassBlades) {
          if (this.grassIdleClock > b.growthDelay && b.currentHeight < b.maxHeight) {
            b.currentHeight = Math.min(
              b.maxHeight,
              b.currentHeight + b.growthRate * speedMult * clampedDt,
            )
          }
          if (b.currentHeight >= b.maxHeight - 0.15) {
            reachedCount++
          }
        }
        // Global stop once 30%–45% of grass blades reach their individual cap
        if (reachedCount / this.grassBlades.length >= this.grassStopRatio) {
          this.grassGrowthStopped = true
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]

      if (p.burst) {
        p.life += clampedDt
        p.x += p.vx * clampedDt
        p.y += p.vy * clampedDt
        p.vy += 135 * clampedDt
        p.rotation += p.spin * clampedDt
        p.alpha = Math.max(0, 1 - p.life / p.maxLife)
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1)
        }
        continue
      }

      if (effect === 'firefly') {
        p.life += clampedDt
        p.phase += p.speed * clampedDt
        p.tilt += p.tiltSpeed * clampedDt
        const idlePull = Math.min(2.2, this.idleSeconds * 0.03)
        p.x += (p.vx + Math.sin(p.tilt) * 4.5 * windFactor) * clampedDt
        p.y += (p.vy + Math.cos(p.tilt * 0.8) * 3.2 + idlePull * 0.12) * clampedDt

        const floorY = this.platformY(p.x) - 8
        if (p.x < 10) p.vx = Math.abs(p.vx)
        if (p.x > w - 10) p.vx = -Math.abs(p.vx)
        if (p.y < 14) p.vy = Math.abs(p.vy)
        if (p.y > floorY) p.vy = -Math.abs(p.vy)
        if (p.life >= p.maxLife) {
          this.particles[i] = this.spawn(false)
        }
        continue
      }

      if (effect === 'rain') {
        p.x += p.vx * clampedDt
        p.y += p.vy * clampedDt
        const idx = Math.max(0, Math.min(this.waterDisp.length - 1, Math.round(p.x / BUCKET_PX)))
        const surfaceY =
          this.platformY(p.x) - this.waterLevel * this.cornerTaper(p.x) + (this.waterDisp[idx] || 0)
        if (p.y >= surfaceY) {
          // Gently raise flat water level (strictly capped) + inject micro-wave impulse
          if (!this.clearing && speedMult > 0) {
            this.waterLevel = Math.min(HARD_CAP.rain, this.waterLevel + 0.004 * speedMult)
          }
          if (idx > 1 && idx < this.waterVel.length - 2) {
            this.waterVel[idx] += 13
            this.waterVel[idx - 1] += 6
            this.waterVel[idx + 1] += 6
          }
          if (Math.random() < 0.58 && this.splashes.length < 32) {
            this.splashes.push({
              x: p.x,
              y: surfaceY,
              radius: 1.1,
              maxRadius: rand(6.5, 12.5),
              alpha: 0.62,
              kind: 'ring',
            })
          }
          this.particles[i] = this.spawn(false)
        } else if (p.x < -30) {
          p.x = w + 15
        }
        continue
      }

      if (p.fading) {
        // Smooth landing settle: gently sink into the mound and dissolve over ~1s (snow ~0.5s)
        p.vx *= Math.max(0, 1 - 6 * clampedDt)
        p.spin *= Math.max(0, 1 - 6 * clampedDt)
        p.x += p.vx * clampedDt
        const snowLike = isSnowFamily(effect)
        p.y += (snowLike ? 2.2 : 3.2) * clampedDt
        p.rotation += p.spin * clampedDt
        p.alpha -= (snowLike ? 1.85 : 0.92) * clampedDt
        if (p.alpha <= 0.02) {
          this.particles[i] = this.spawn(false)
        }
        continue
      }

      // Snow / Christmas, Sakura, Autumn
      const snowLike = isSnowFamily(effect)
      p.phase += p.speed * clampedDt
      p.rotation += p.spin * clampedDt
      p.tilt += p.tiltSpeed * clampedDt
      const sway = snowLike ? Math.sin(p.phase) * 14 : Math.sin(p.phase) * 24
      p.x += (p.vx + sway) * clampedDt
      p.y += p.vy * clampedDt

      const surfaceY = this.platformY(p.x) - this.samplePileAt(p.x)
      if (p.y >= surfaceY) {
        const depositAmount =
          snowLike ? p.size * 0.045 : effect === 'sakura' ? 0.6 : 0.68
        const settledInPlace = this.depositAt(p.x, depositAmount, p)

        if (snowLike && Math.random() < 0.25 && this.splashes.length < 16) {
          this.splashes.push({
            x: p.x,
            y: surfaceY,
            radius: p.size * 0.75,
            maxRadius: p.size * 1.15,
            alpha: p.alpha * 0.5,
            kind: 'melt',
          })
        }

        if (settledInPlace) {
          this.particles[i] = this.spawn(false)
        } else {
          // Softly fade out on contact rather than vanishing abruptly
          p.fading = true
        }
      } else if (p.x < -24) {
        p.x = w + 16
      } else if (p.x > w + 24) {
        p.x = -16
      } else if (p.y > flatY + this.platformRadius + 8) {
        this.particles[i] = this.spawn(false)
      }
    }

    // Propagate subtle damped shallow-water ripples when raining
    if (effect === 'rain' && this.waterDisp.length > 4) {
      const len = this.waterDisp.length
      const tension = 95
      const damping = 4.2
      const spread = 0.24
      for (let i = 1; i < len - 1; i++) {
        const accel = -tension * this.waterDisp[i] - damping * this.waterVel[i]
        this.waterVel[i] += accel * clampedDt
        this.waterDisp[i] += this.waterVel[i] * clampedDt
        // Clamp micro-wave amplitude so the water stays calm & level
        if (this.waterDisp[i] > 1.6) this.waterDisp[i] = 1.6
        if (this.waterDisp[i] < -1.6) this.waterDisp[i] = -1.6
      }
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < len - 1; i++) {
          const leftD = spread * (this.waterDisp[i] - this.waterDisp[i - 1])
          const rightD = spread * (this.waterDisp[i] - this.waterDisp[i + 1])
          this.waterVel[i - 1] += leftD * 22 * clampedDt
          this.waterVel[i + 1] += rightD * 22 * clampedDt
        }
      }
      this.waterDisp[0] = 0
      this.waterDisp[len - 1] = 0
    }

    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i]
      if (s.kind === 'ring') {
        s.radius += 26 * clampedDt
        s.alpha -= 1.8 * clampedDt
      } else {
        s.alpha -= 1.35 * clampedDt
      }
      if (s.alpha <= 0.01 || s.radius >= s.maxRadius) {
        this.splashes.splice(i, 1)
      }
    }

    this.stepTreeBurst(clampedDt)
  }

  private stepTreeBurst(dt: number): void {
    if (this.treeShakeElapsed !== null) {
      this.treeShakeElapsed += dt
      if (this.treeShakeElapsed >= 0.72) {
        this.treeShakeElapsed = null
      }
    }
    if (this.snowmanInteractElapsed !== null) {
      this.snowmanInteractElapsed += dt
      if (this.snowmanInteractElapsed >= 0.94) {
        this.snowmanInteractElapsed = null
      }
    }
    if (this.santaInteractElapsed !== null) {
      this.santaInteractElapsed += dt
      if (this.santaInteractElapsed >= 0.8) {
        this.santaInteractElapsed = null
      }
    }
    if (this.reindeerInteractElapsed !== null) {
      this.reindeerInteractElapsed += dt
      if (this.reindeerInteractElapsed >= 0.88) {
        this.reindeerInteractElapsed = null
      }
    }
    if (this.leftInteractElapsed !== null) {
      this.leftInteractElapsed += dt
      if (this.leftInteractElapsed >= 0.95) {
        this.leftInteractElapsed = null
      }
    }
    if (this.moonInteractElapsed !== null) {
      this.moonInteractElapsed += dt
      if (this.moonInteractElapsed >= 1.05) {
        this.moonInteractElapsed = null
      }
    }

    this.stepSleigh(dt)
    this.stepSpellShow(dt)
    stepEasterEggVisuals(dt, this.floatingToasts, this.shootingStars, this.fireworkSparks)

    if (this.burstGifts.length === 0) return

    const inset = this.getEdgeInset()
    const thickSnowThreshold = HARD_CAP.snow * 0.5

    for (let i = this.burstGifts.length - 1; i >= 0; i--) {
      const g = this.burstGifts[i]
      const minX = inset + g.w * 0.65
      const maxX = Math.max(minX, this.width - inset - g.w * 0.65)
      const localSnow = this.cornerTaper(g.x) > 0 ? this.samplePileAt(g.x) : 0
      const groundY = this.platformY(g.x) - localSnow + 0.5

      // Age existing trail points so tail length is consistent across 60Hz/120Hz/240Hz displays
      const maxTrailAge = g.landed ? 0.2 : 0.32
      for (let ti = g.trail.length - 1; ti >= 0; ti--) {
        g.trail[ti].age += dt
        if (g.trail[ti].age >= maxTrailAge) {
          g.trail.splice(ti, 1)
        }
      }

      if (!g.landed) {
        const cx = g.x
        const cy = g.y - g.h * 0.5
        const last = g.trail[g.trail.length - 1]
        if (!last || Math.hypot(cx - last.x, cy - last.y) >= 1.8) {
          g.trail.push({ x: cx, y: cy, age: 0 })
        }

        g.vy += 460 * dt
        g.x += g.vx * dt
        g.y += g.vy * dt
        g.rotation += g.spin * dt

        if (g.x < minX) {
          g.x = minX
          g.vx = Math.abs(g.vx) * 0.55
        } else if (g.x > maxX) {
          g.x = maxX
          g.vx = -Math.abs(g.vx) * 0.55
        }

        const landSnow = this.cornerTaper(g.x) > 0 ? this.samplePileAt(g.x) : 0
        const landY = this.platformY(g.x) - landSnow + 0.5

        if (g.vy > 0 && g.y >= landY) {
          // Thick snow (>= 50% of snow cap) cushions the gift completely with zero bounce
          if (landSnow >= thickSnowThreshold) {
            g.landed = true
            g.bouncesLeft = 0
            g.vx = 0
            g.vy = 0
            g.spin = 0
            g.sinkOffset = Math.min(2.2, landSnow * 0.25)
            g.y = landY + g.sinkOffset
            g.targetRotation = Math.max(-0.16, Math.min(0.16, Math.sin(g.rotation) * 0.14))
            this.spawnSnowPuff(g.x, landY, 3, false)
            this.onGiftLandedEasterEgg(g, landY)
          } else if (g.bouncesLeft > 0 && Math.abs(g.vy) > 42) {
            // Crisp loot-drop bounce (1–2 bounces on thin snow)
            g.y = landY
            g.vy = -g.vy * (g.bouncesLeft === 2 ? 0.44 : 0.34)
            g.vx *= 0.56
            g.spin *= 0.45
            g.bouncesLeft -= 1
            this.spawnSnowPuff(g.x, landY, 2, false)
          } else {
            g.landed = true
            g.vx = 0
            g.vy = 0
            g.spin = 0
            g.y = landY
            g.targetRotation = Math.max(-0.14, Math.min(0.14, Math.sin(g.rotation) * 0.12))
            this.onGiftLandedEasterEgg(g, landY)
          }
        }
      } else {
        // Stay settled on top of the live snow surface for 1–2s, then softly fade away
        g.y = groundY + g.sinkOffset
        g.rotation += (g.targetRotation - g.rotation) * Math.min(1, 14 * dt)
        g.restElapsed += dt
        if (g.restElapsed > g.stayDuration) {
          const fadeProgress = (g.restElapsed - g.stayDuration) / g.fadeDuration
          g.alpha = Math.max(0, 1 - fadeProgress)
          if (g.alpha <= 0.01) {
            this.burstGifts.splice(i, 1)
          }
        }
      }
    }
  }

  private drawLeafShape(
    ctx: CanvasRenderingContext2D,
    r: number,
    variant: number,
    dark: boolean,
    layer?: 0 | 1 | 2,
  ): void {
    const buildPath = () => {
      ctx.beginPath()
      if (variant === 0) {
        // Graceful curved Japanese maple (Acer palmatum) 5-lobe silhouette
        ctx.moveTo(0, r * 0.52)
        // Bottom-right small lobe
        ctx.bezierCurveTo(r * 0.25, r * 0.58, r * 0.58, r * 0.65, r * 0.72, r * 0.48)
        ctx.bezierCurveTo(r * 0.55, r * 0.34, r * 0.42, r * 0.25, r * 0.34, r * 0.16)
        // Mid-right main lobe
        ctx.bezierCurveTo(r * 0.62, r * 0.18, r * 0.92, -r * 0.04, r * 1.05, -r * 0.26)
        ctx.bezierCurveTo(r * 0.78, -r * 0.34, r * 0.5, -r * 0.24, r * 0.28, -r * 0.16)
        // Center tall slender lobe
        ctx.bezierCurveTo(r * 0.34, -r * 0.55, r * 0.18, -r * 0.92, 0, -r * 1.18)
        ctx.bezierCurveTo(-r * 0.18, -r * 0.92, -r * 0.34, -r * 0.55, -r * 0.28, -r * 0.16)
        // Mid-left main lobe
        ctx.bezierCurveTo(-r * 0.5, -r * 0.24, -r * 0.78, -r * 0.34, -r * 1.05, -r * 0.26)
        ctx.bezierCurveTo(-r * 0.92, -r * 0.04, -r * 0.62, r * 0.18, -r * 0.34, r * 0.16)
        // Bottom-left small lobe
        ctx.bezierCurveTo(-r * 0.42, r * 0.25, -r * 0.55, r * 0.34, -r * 0.72, r * 0.48)
        ctx.bezierCurveTo(-r * 0.58, r * 0.65, -r * 0.25, r * 0.58, 0, r * 0.52)
        ctx.closePath()
      } else if (variant === 1) {
        // Slender curved autumn elm/birch leaf
        ctx.moveTo(0, -r * 1.08)
        ctx.bezierCurveTo(r * 0.66, -r * 0.5, r * 0.64, r * 0.28, 0, r * 0.78)
        ctx.bezierCurveTo(-r * 0.64, r * 0.28, -r * 0.66, -r * 0.5, 0, -r * 1.08)
        ctx.closePath()
      } else {
        // Soft curved ginkgo fan leaf
        ctx.moveTo(0, r * 0.68)
        ctx.bezierCurveTo(r * 0.85, r * 0.18, r * 0.95, -r * 0.48, r * 0.55, -r * 0.78)
        ctx.bezierCurveTo(r * 0.28, -r * 0.94, r * 0.08, -r * 0.72, 0, -r * 0.32)
        ctx.bezierCurveTo(-r * 0.08, -r * 0.72, -r * 0.28, -r * 0.94, -r * 0.55, -r * 0.78)
        ctx.bezierCurveTo(-r * 0.95, -r * 0.48, -r * 0.85, r * 0.18, 0, r * 0.68)
        ctx.closePath()
      }
    }

    if (layer === 1 || layer === 2) {
      ctx.save()
      ctx.translate(0, 1.3)
      ctx.fillStyle = dark ? 'rgba(12, 6, 4, 0.52)' : 'rgba(65, 22, 8, 0.26)'
      buildPath()
      ctx.fill()
      ctx.restore()
    }

    buildPath()
    ctx.fill()

    if (layer !== undefined) {
      ctx.strokeStyle =
        layer === 2
          ? dark
            ? 'rgba(255, 232, 180, 0.32)'
            : 'rgba(95, 36, 12, 0.26)'
          : dark
            ? 'rgba(18, 8, 4, 0.48)'
            : 'rgba(85, 32, 10, 0.3)'
      ctx.lineWidth = 0.72
      ctx.stroke()
    }

    // Fine veins & curved stem
    if (layer !== 0) {
      ctx.strokeStyle = dark ? 'rgba(255, 238, 205, 0.34)' : 'rgba(85, 28, 8, 0.28)'
      ctx.lineWidth = 0.65
      ctx.beginPath()
      if (variant === 0) {
        ctx.moveTo(0, r * 0.48)
        ctx.lineTo(0, -r * 0.82)
        ctx.moveTo(0, r * 0.3)
        ctx.lineTo(r * 0.68, -r * 0.18)
        ctx.moveTo(0, r * 0.3)
        ctx.lineTo(-r * 0.68, -r * 0.18)
        ctx.moveTo(0, r * 0.48)
        ctx.quadraticCurveTo(r * 0.08, r * 0.82, r * 0.18, r * 1.05)
      } else {
        ctx.moveTo(0, -r * 0.72)
        ctx.lineTo(0, r * 0.98)
      }
      ctx.stroke()
    }
  }

  private drawSakuraPetal(ctx: CanvasRenderingContext2D, r: number): void {
    ctx.beginPath()
    ctx.moveTo(0, -r * 0.85)
    ctx.bezierCurveTo(r * 0.85, -r * 0.95, r * 0.95, r * 0.45, 0, r)
    ctx.bezierCurveTo(-r * 0.95, r * 0.45, -r * 0.85, -r * 0.95, 0, -r * 0.85)
    ctx.closePath()
    ctx.fill()
  }

  private renderGrass(ctx: CanvasRenderingContext2D): void {
    if (this.grassBlades.length === 0) return
    const { dark, nightBoost, windFactor } = this.options
    const count = this.pileHeights.length

    // 1. Thin deep-green root turf hugging the curved platform so the base looks dense & anchored
    if (count >= 2) {
      const xs = this.buildEdgeSampleXs()
      ctx.save()
      ctx.beginPath()
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i]
        const turfH = 2.4 * this.cornerTaper(x)
        const y = this.platformY(x) - turfH
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      for (let i = xs.length - 1; i >= 0; i--) {
        const x = xs[i]
        ctx.lineTo(x, this.platformY(x) + 0.5)
      }
      ctx.closePath()
      ctx.fillStyle = dark ? 'rgba(18, 38, 22, 0.92)' : 'rgba(34, 72, 38, 0.72)'
      ctx.fill()
      ctx.restore()
    }

    // 2. Render 3 depth layers back-to-front (deep shadow -> mid forest -> sunlit/firefly tips)
    ctx.save()
    ctx.lineCap = 'round'
    for (let pass = 0 as 0 | 1 | 2; pass <= 2; pass = (pass + 1) as 0 | 1 | 2) {
      for (const b of this.grassBlades) {
        if (b.layer !== pass || b.currentHeight < 0.35) continue
        const x = b.xRatio * this.width
        const baseY = this.platformY(x)
        const bladeH = b.currentHeight
        const growthFrac = (bladeH - b.baseHeight) / Math.max(1, b.maxHeight - b.baseHeight)
        const swayAmp = (0.7 + growthFrac * 1.9) * (pass === 0 ? 0.55 : pass === 1 ? 0.85 : 1.15)
        const sway = Math.sin(this.elapsed * b.swaySpeed + b.phase) * swayAmp * windFactor
        const tipX = x + b.lean + sway
        const tipY = baseY - bladeH
        const ctrlX = x + (b.lean + sway) * 0.45 + b.curve * 0.35
        const ctrlY = baseY - bladeH * 0.56

        // Young sprouts have a fresher, brighter tender-green hue than older grass blades
        const hue = b.isSprout ? 96 + b.tone * 16 : 114 + b.tone * 22 - pass * 4
        const sat = b.isSprout
          ? dark
            ? 54 + b.tone * 14
            : 58 + b.tone * 14
          : dark
            ? 32 + pass * 7 + b.tone * 14
            : 38 + pass * 8 + b.tone * 14
        const light = b.isSprout
          ? dark
            ? 34 + b.tone * 14
            : 40 + b.tone * 12
          : dark
            ? pass === 0
              ? 12 + b.tone * 6
              : pass === 1
                ? 18 + b.tone * 9
                : (nightBoost ? 28 : 26) + b.tone * 11
            : pass === 0
              ? 20 + b.tone * 7
              : pass === 1
                ? 28 + b.tone * 9
                : 36 + b.tone * 10

        ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, ${pass === 0 ? 0.95 : pass === 1 ? 0.9 : 0.88})`
        ctx.lineWidth = b.width
        ctx.beginPath()
        ctx.moveTo(x, baseY)
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY)
        ctx.stroke()
      }
    }
    ctx.restore()
  }

  private renderAccumulation(ctx: CanvasRenderingContext2D): void {
    const count = this.pileHeights.length
    if (count < 2) return
    const { effect, dark } = this.options

    if (effect === 'firefly') {
      this.renderGrass(ctx)
      return
    }

    if (effect === 'rain') {
      // Calm, level water layer with subtle live ripple displacement along the surface
      const xs = this.buildEdgeSampleXs()
      ctx.save()
      ctx.beginPath()
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i]
        const idx = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)))
        const taper = this.cornerTaper(x)
        const wave = (this.waterDisp[idx] || 0) * taper
        const y = this.platformY(x) - this.waterLevel * taper + wave
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      for (let i = xs.length - 1; i >= 0; i--) {
        const x = xs[i]
        ctx.lineTo(x, this.platformY(x) + 0.5)
      }
      ctx.closePath()

      const flatY = this.height - this.platformRadius
      const grad = ctx.createLinearGradient(0, flatY - this.waterLevel - 2, 0, flatY + this.platformRadius)
      grad.addColorStop(0, dark ? 'rgba(166, 210, 255, 0.42)' : 'rgba(98, 154, 218, 0.38)')
      grad.addColorStop(1, dark ? 'rgba(110, 170, 245, 0.16)' : 'rgba(110, 162, 222, 0.14)')
      ctx.fillStyle = grad
      ctx.fill()

      // Delicate shimmering meniscus line along the level water top
      ctx.beginPath()
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i]
        const idx = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)))
        const taper = this.cornerTaper(x)
        const wave = (this.waterDisp[idx] || 0) * taper
        const y = this.platformY(x) - this.waterLevel * taper + wave
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = dark ? 'rgba(214, 236, 255, 0.55)' : 'rgba(255, 255, 255, 0.65)'
      ctx.lineWidth = 0.85
      ctx.stroke()
      ctx.restore()
      return
    }

    if (isSnowFamily(effect)) {
      const xs = this.buildEdgeSampleXs()
      ctx.save()
      ctx.beginPath()
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i]
        const taper = this.cornerTaper(x)
        const y = this.platformY(x) - this.samplePileAt(x) * (taper > 0 ? 1 : 0)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      for (let i = xs.length - 1; i >= 0; i--) {
        const x = xs[i]
        ctx.lineTo(x, this.platformY(x) + 0.5)
      }
      ctx.closePath()

      const flatY = this.height - this.platformRadius
      const maxH = Math.max(4, this.getMaxPileHeight())
      const grad = ctx.createLinearGradient(0, flatY - maxH - 2, 0, flatY + this.platformRadius)

      if (dark) {
        grad.addColorStop(0, 'rgba(246, 251, 255, 0.95)')
        grad.addColorStop(0.55, 'rgba(220, 237, 255, 0.88)')
        grad.addColorStop(1, 'rgba(188, 216, 245, 0.82)')
      } else {
        // High-contrast crisp icy blue-white snow matching daylight reference legibility
        grad.addColorStop(0, 'rgba(204, 226, 250, 0.96)')
        grad.addColorStop(0.55, 'rgba(186, 214, 246, 0.95)')
        grad.addColorStop(1, 'rgba(164, 198, 236, 0.94)')
      }
      ctx.fillStyle = grad
      ctx.fill()

      if (!dark) {
        // Crisp soft icy rim stroke along the top crest for daylight legibility
        ctx.beginPath()
        for (let i = 0; i < xs.length; i++) {
          const x = xs[i]
          const taper = this.cornerTaper(x)
          const y = this.platformY(x) - this.samplePileAt(x) * (taper > 0 ? 1 : 0)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = 'rgba(112, 158, 216, 0.84)'
        ctx.lineWidth = 1.05
        ctx.stroke()
      }
      ctx.restore()
      return
    }

    // Autumn & Sakura: snow-like bumpy mound filled with crisp organic crushed-leaf/petal mosaic texture
    const xs = this.buildEdgeSampleXs()
    ctx.save()
    ctx.beginPath()
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i]
      const taper = this.cornerTaper(x)
      const jitter = Math.sin(i * 3.7) * 0.65
      const h = taper > 0 ? Math.max(0.2 * taper, this.samplePileAt(x) + jitter * taper) : 0
      const y = this.platformY(x) - h
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    for (let i = xs.length - 1; i >= 0; i--) {
      const x = xs[i]
      ctx.lineTo(x, this.platformY(x) + 0.5)
    }
    ctx.closePath()

    const flatY = this.height - this.platformRadius
    const maxH = Math.max(4, this.getMaxPileHeight())
    const moundGrad = ctx.createLinearGradient(0, flatY - maxH - 2, 0, flatY + this.platformRadius)
    if (effect === 'autumn') {
      moundGrad.addColorStop(0, dark ? 'rgba(196, 86, 36, 0.88)' : 'rgba(198, 90, 36, 0.86)')
      moundGrad.addColorStop(1, dark ? 'rgba(132, 48, 22, 0.86)' : 'rgba(148, 56, 26, 0.84)')
    } else {
      moundGrad.addColorStop(0, dark ? 'rgba(244, 178, 208, 0.86)' : 'rgba(242, 150, 188, 0.86)')
      moundGrad.addColorStop(1, dark ? 'rgba(192, 114, 150, 0.8)' : 'rgba(212, 108, 150, 0.8)')
    }
    ctx.fillStyle = moundGrad
    ctx.fill()

    // Clip inside the mound and scatter deterministic crushed leaf/petal flecks for organic crumbly texture
    ctx.clip()
    const fleckPalette =
      effect === 'autumn'
        ? dark
          ? ['#ff9c42', '#f7c852', '#e05d2c', '#b5461e', '#ffd573']
          : ['#eb882a', '#e8ac2c', '#d6552c', '#b0441e', '#f2be54']
        : dark
          ? ['#ffe4ef', '#ffb7d2', '#f39bbf', '#ffd1e3', '#e282aa']
          : ['#ffd6e7', '#f48fb1', '#ec6d9a', '#f8bbd0', '#df6290']
    const fleckStep = 5
    for (let fx = 8; fx < this.width - 8; fx += fleckStep) {
      const localH = this.samplePileAt(fx)
      if (localH < 1.2) continue
      const py = this.platformY(fx)
      const rows = Math.max(1, Math.min(4, Math.ceil(localH / 3.2)))
      for (let r = 0; r < rows; r++) {
        // Deterministic hash from fx & r so texture stays rock-steady without flickering
        const h1 = Math.sin(fx * 12.9898 + r * 78.233) * 43758.5453
        const frac1 = h1 - Math.floor(h1)
        const h2 = Math.sin(fx * 39.346 + r * 11.135) * 24634.6345
        const frac2 = h2 - Math.floor(h2)
        const cx = fx + (frac1 - 0.5) * 4.5
        const cy = py - frac2 * localH
        const rx = 1.6 + frac1 * 2.4
        const ry = 0.85 + frac2 * 1.15
        const rot = (frac1 - 0.5) * 1.6
        ctx.fillStyle = fleckPalette[Math.floor((frac1 + frac2) * 5) % fleckPalette.length]
        ctx.globalAlpha = 0.55 + frac2 * 0.4
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(rot)
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }
    ctx.restore()

    if (this.settled.length > 0) {
      for (const item of this.settled) {
        const x = item.xRatio * this.width
        const localH = this.samplePileAt(x)
        const y = this.platformY(x) - Math.max(item.yOffset, localH * 0.85)
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(item.rotation)
        ctx.scale(item.scaleX, item.scaleY)
        ctx.globalAlpha = item.alpha
        ctx.fillStyle = item.color
        const drawSize = item.size * this.options.leafScale
        if (effect === 'sakura') {
          this.drawSakuraPetal(ctx, drawSize)
          ctx.strokeStyle = dark ? 'rgba(30, 12, 22, 0.28)' : 'rgba(180, 75, 115, 0.22)'
          ctx.lineWidth = 0.65
          ctx.stroke()
        } else {
          this.drawLeafShape(ctx, drawSize, item.leafVariant, dark, item.layer)
        }
        ctx.restore()
      }
    }
  }

  private onGiftLandedEasterEgg(g: BurstGift, landY: number): void {
    if (g.rarity === 'rainbow' && this.options.lootBeams !== false) {
      this.fireworkSparks.push(...createFireworkBurst(g.x, landY - 14, true, 16))
      this.floatingToasts.push({
        x: Math.max(46, Math.min(this.width - 46, g.x)),
        y: Math.max(26, landY - 58),
        text: '✨ 1% 欧皇!',
        color: '#fff3c4',
        glowColor: 'rgba(236, 72, 153, 0.92)',
        style: 'badge',
        age: 0,
        duration: 1.9,
      })
    }
  }

  private stepSleigh(dt: number): void {
    const { effect } = this.options
    const enabled = (effect === 'christmas-eve' || effect === 'christmas') && this.options.sceneProps !== false
    if (!enabled || this.width < 280) {
      this.sleigh.active = false
      return
    }

    const s = this.sleigh
    if (!s.active) {
      s.cooldown -= dt
      if (s.cooldown <= 0) {
        s.direction = Math.random() < 0.5 ? 1 : -1
        s.x = s.direction === 1 ? -68 : this.width + 68
        s.baseY = rand(56, 68)
        s.arcAmp = rand(8, 13)
        s.y = s.baseY
        s.speed = effect === 'christmas-eve' ? rand(86, 108) : rand(100, 126)
        s.dropsLeft = Math.random() < 0.55 ? 2 : 1
        s.nextDropX = rand(this.width * 0.24, this.width * 0.72)
        s.sparkleTimer = 0
        s.pitch = 0
        s.active = true
      }
      return
    }

    const prevY = s.y
    s.x += s.direction * s.speed * dt
    const progress = Math.max(0, Math.min(1, s.x / Math.max(1, this.width)))
    s.y = s.baseY - Math.sin(progress * Math.PI) * s.arcAmp + Math.sin(this.elapsed * 3.4) * 2.2
    const dy = (s.y - prevY) / Math.max(0.001, dt)
    s.pitch = Math.max(-0.22, Math.min(0.22, (dy / s.speed) * 0.45 * s.direction))

    // Golden magic stardust wake trailing behind the sleigh
    s.sparkleTimer += dt
    if (s.sparkleTimer >= 0.045) {
      s.sparkleTimer = 0
      const p = this.spawn(false)
      p.x = s.x - s.direction * rand(18, 30)
      p.y = s.y + rand(-3, 6)
      p.vx = -s.direction * rand(12, 32)
      p.vy = rand(-10, 18)
      p.size = rand(1.4, 2.5)
      p.color = pick(this.options.dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT)
      p.leafVariant = 1
      p.burst = true
      p.life = 0
      p.maxLife = rand(0.65, 1.15)
      this.particles.push(p)
    }

    // Mid-flight surprise airdrop of 1–2 gift boxes
    const passedDrop =
      (s.direction === 1 && s.x >= s.nextDropX) || (s.direction === -1 && s.x <= s.nextDropX)
    if (s.dropsLeft > 0 && passedDrop) {
      s.dropsLeft -= 1
      this.spawnLootGiftsFromPoint(s.x - s.direction * 14, s.y + 4, 1, 0.92, s.direction * 25, 0, -55, -20)
      s.nextDropX =
        s.direction === 1
          ? Math.min(this.width * 0.82, s.x + rand(75, 150))
          : Math.max(this.width * 0.18, s.x - rand(75, 150))
    }

    if ((s.direction === 1 && s.x > this.width + 95) || (s.direction === -1 && s.x < -95)) {
      s.active = false
      s.cooldown = effect === 'christmas-eve' ? rand(5.5, 8.5) : rand(6.5, 9.5)
    }
  }

  private renderBurstGifts(ctx: CanvasRenderingContext2D, dark: boolean): void {
    if (this.burstGifts.length === 0) return

    for (const g of this.burstGifts) {
      // 1. Clean simple white airborne comet trail (time-based so it looks crisp at any refresh rate)
      if (g.trail.length >= 1) {
        const headX = g.x
        const headY = g.y - g.h * 0.5
        const pts = g.landed ? g.trail : [...g.trail, { x: headX, y: headY, age: 0 }]
        if (pts.length >= 2) {
          ctx.save()
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          const maxAge = g.landed ? 0.2 : 0.32
          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1]
            const p1 = pts[i]
            const life = Math.max(0, 1 - p1.age / maxAge)
            if (life <= 0.01) continue
            // Soft outer white glow
            ctx.globalAlpha = g.alpha * life * (dark ? 0.36 : 0.42)
            ctx.strokeStyle = dark ? '#ffffff' : '#bfe0ff'
            ctx.lineWidth = Math.max(1.2, life * 5.8)
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            ctx.lineTo(p1.x, p1.y)
            ctx.stroke()

            // Crisp pure white core streak
            ctx.globalAlpha = g.alpha * life * (dark ? 0.88 : 0.92)
            ctx.strokeStyle = '#ffffff'
            ctx.lineWidth = Math.max(0.7, life * 2.5)
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            ctx.lineTo(p1.x, p1.y)
            ctx.stroke()
          }
          ctx.restore()
        }
      }

      // 2. RPG loot pillar beam rises smoothly right after the gift lands & settles
      if (this.options.lootBeams !== false && g.landed && g.alpha > 0.02) {
        const riseT = Math.min(1, g.restElapsed / 0.22)
        const riseEase = 1 - Math.pow(1 - riseT, 3)
        const pulse = 0.84 + 0.16 * Math.sin(this.elapsed * 5.8 + g.sparklePhase)
        const isRainbow = g.rarity === 'rainbow'
        const baseStyle = g.rarity === 'rainbow' ? null : RARITY_BEAM_STYLE[g.rarity]
        const beamH = (isRainbow ? 92 : baseStyle!.height) * riseEase
        const beamW = isRainbow ? 14 : baseStyle!.width
        const baseY = g.y - 1

        ctx.save()
        ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
        ctx.globalAlpha = g.alpha * pulse * (dark ? 0.92 : 0.78)

        // Outer soft vertical light column
        const outerGrad = ctx.createLinearGradient(g.x, baseY, g.x, baseY - beamH)
        if (isRainbow) {
          const shift = (this.elapsed * 160 + g.sparklePhase * 60) % 360
          outerGrad.addColorStop(0, `hsla(${shift % 360}, 95%, 68%, 0.72)`)
          outerGrad.addColorStop(0.28, `hsla(${(shift + 72) % 360}, 95%, 66%, 0.54)`)
          outerGrad.addColorStop(0.56, `hsla(${(shift + 150) % 360}, 95%, 66%, 0.36)`)
          outerGrad.addColorStop(0.82, `hsla(${(shift + 235) % 360}, 95%, 68%, 0.16)`)
          outerGrad.addColorStop(1, `hsla(${(shift + 300) % 360}, 95%, 70%, 0)`)
        } else {
          outerGrad.addColorStop(0, baseStyle!.mid)
          outerGrad.addColorStop(0.55, baseStyle!.mid.replace(/[\d.]+\)$/, '0.22)'))
          outerGrad.addColorStop(1, baseStyle!.glow)
        }
        ctx.fillStyle = outerGrad
        ctx.beginPath()
        ctx.moveTo(g.x - beamW * 0.55, baseY)
        ctx.lineTo(g.x - beamW * 0.24, baseY - beamH)
        ctx.lineTo(g.x + beamW * 0.24, baseY - beamH)
        ctx.lineTo(g.x + beamW * 0.55, baseY)
        ctx.closePath()
        ctx.fill()

        // Bright slender inner core beam
        const coreW = beamW * 0.24
        const coreGrad = ctx.createLinearGradient(g.x, baseY, g.x, baseY - beamH * 0.88)
        coreGrad.addColorStop(0, isRainbow ? 'rgba(255, 255, 255, 0.96)' : baseStyle!.core)
        coreGrad.addColorStop(0.65, isRainbow ? 'rgba(255, 255, 255, 0.38)' : baseStyle!.mid)
        coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.fillStyle = coreGrad
        ctx.fillRect(g.x - coreW * 0.5, baseY - beamH * 0.88, coreW, beamH * 0.88)

        // Base impact flare halo + rising loot motes for epic+ tiers
        const haloR = beamW * (0.95 + (1 - riseT) * 0.65)
        const haloGrad = ctx.createRadialGradient(g.x, baseY - 2, 0, g.x, baseY - 2, haloR)
        if (isRainbow) {
          const shift = (this.elapsed * 200) % 360
          haloGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
          haloGrad.addColorStop(0.45, `hsla(${shift}, 95%, 68%, 0.48)`)
          haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
        } else {
          haloGrad.addColorStop(0, baseStyle!.core)
          haloGrad.addColorStop(0.45, baseStyle!.mid)
          haloGrad.addColorStop(1, baseStyle!.glow)
        }
        ctx.fillStyle = haloGrad
        ctx.beginPath()
        ctx.ellipse(g.x, baseY - 2, haloR, haloR * 0.42, 0, 0, Math.PI * 2)
        ctx.fill()

        const moteCount =
          g.rarity === 'rainbow' ? 5 : g.rarity === 'red' || g.rarity === 'gold' ? 3 : g.rarity === 'purple' ? 2 : 0
        for (let m = 0; m < moteCount; m++) {
          const cycle = (this.elapsed * 0.95 + g.sparklePhase + m * 0.31) % 1
          const my = baseY - 4 - cycle * beamH * 0.85
          const mx = g.x + Math.sin(this.elapsed * 4 + m * 2.1 + g.sparklePhase) * (beamW * 0.34)
          const moteAlpha = Math.sin(cycle * Math.PI) * g.alpha
          ctx.globalAlpha = moteAlpha
          ctx.fillStyle = isRainbow
            ? `hsl(${(this.elapsed * 240 + m * 70) % 360}, 95%, 74%)`
            : baseStyle!.core
          ctx.beginPath()
          ctx.arc(mx, my, 1.15, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.restore()
      }

      // 3. Draw the festive loot item sprite on top of the beam base (gift, candy cane, bell, gingerbread, stocking, bauble, apple, star)
      ctx.save()
      ctx.globalAlpha = g.alpha
      ctx.translate(g.x, g.y)
      ctx.translate(0, -g.h * 0.5)
      ctx.rotate(g.rotation)
      ctx.translate(0, g.h * 0.5)
      if (g.kind === 'gift') {
        drawGiftBoxSprite(ctx, g.w, g.h, g.palette, dark, g.landed)
      } else {
        drawHolidayLootItem(ctx, g.kind, Math.max(g.w, g.h), g.accentColor, dark, g.landed)
      }
      ctx.restore()
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.clearRect(0, 0, this.width, this.height)
    const { effect, dark, nightBoost } = this.options

    if (this.activeSpellShow) {
      const backdrop: SpellShowBackdrop = {
        spell: this.activeSpellShow.spell,
        age: this.activeSpellShow.age,
        duration: this.activeSpellShow.duration,
      }
      renderSpellBackdrop(ctx, this.width, this.height, this.elapsed, dark, backdrop)
    }

    this.renderAccumulation(ctx)

    if (isSnowFamily(effect) && this.options.sceneProps !== false) {
      if (this.sleigh.active) {
        const s = this.sleigh
        const sleighScale = this.width < 380 ? 0.92 : 1.12
        drawSantaSleigh(ctx, s.x, s.y, sleighScale, s.direction, s.pitch, this.elapsed, dark)
      }
      renderSceneProps(ctx, {
        effect,
        width: this.width,
        elapsed: this.elapsed,
        dark,
        surfaceY: (x) => this.platformY(x) - (this.cornerTaper(x) > 0 ? this.samplePileAt(x) : 0),
        treeShakeElapsed: this.treeShakeElapsed,
        snowmanInteractElapsed: this.snowmanInteractElapsed,
        santaInteractElapsed: this.santaInteractElapsed,
        reindeerInteractElapsed: this.reindeerInteractElapsed,
        leftInteractElapsed: this.leftInteractElapsed,
        moonInteractElapsed: this.moonInteractElapsed,
      })
      this.renderBurstGifts(ctx, dark)
    }

    for (const p of this.particles) {
      if (isSnowFamily(effect)) {
        ctx.save()
        if (p.leafVariant === 1) {
          // Festive 4-point twinkling star sparkle (Christmas Eve gold dust / Christmas colored stars)
          const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 5.2 + p.phase)
          const r = p.size * (dark ? 1.35 : 1.45)
          ctx.globalAlpha = Math.min(1, p.alpha * twinkle)
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rotation)
          if (dark) {
            const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.2)
            halo.addColorStop(0, p.color)
            halo.addColorStop(1, 'rgba(255, 224, 130, 0)')
            ctx.fillStyle = halo
            ctx.beginPath()
            ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.moveTo(0, -r)
          ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0)
          ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r)
          ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0)
          ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
          continue
        }
        if (dark) {
          ctx.globalAlpha = p.alpha
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
          grad.addColorStop(0, p.color)
          grad.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // Daylight crisp ice-blue snow dots (solid core + delicate soft edge so they pop clearly on white)
          const r = p.size * 1.12
          ctx.globalAlpha = Math.min(0.95, p.alpha * 1.05 + 0.14)
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.25)
          grad.addColorStop(0, p.color)
          grad.addColorStop(0.62, p.color)
          grad.addColorStop(1, 'rgba(130, 174, 224, 0)')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(p.x, p.y, r * 1.25, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
        continue
      }

      if (effect === 'rain') {
        ctx.save()
        ctx.globalAlpha = p.alpha
        if (p.burst) {
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const dx = p.vx * 0.042
          const dy = p.size
          ctx.strokeStyle = p.color
          ctx.lineWidth = 1.15
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x + dx, p.y + dy)
          ctx.stroke()
        }
        ctx.restore()
        continue
      }

      if (effect === 'firefly') {
        const fadeIn = Math.min(1, p.life / 2.2)
        const fadeOut = Math.min(1, Math.max(0, (p.maxLife - p.life) / 2.4))
        const smoothIn = fadeIn * fadeIn * (3 - 2 * fadeIn)
        const smoothOut = fadeOut * fadeOut * (3 - 2 * fadeOut)
        const lifeEnvelope = smoothIn * smoothOut
        if (lifeEnvelope <= 0.005) continue

        const pulse = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(p.phase * 1.6))
        const boost = nightBoost ? 1.25 : 0.78
        const alpha = Math.min(1, p.alpha * pulse * boost * lifeEnvelope)
        const glowRadius = p.size * (nightBoost ? 4.6 : 3.2)

        ctx.save()
        ctx.globalAlpha = alpha
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius)
        grad.addColorStop(0, p.color)
        grad.addColorStop(0.35, dark ? 'rgba(232,255,122,0.45)' : 'rgba(245,196,65,0.4)')
        grad.addColorStop(1, 'rgba(232,255,122,0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#ffffff'
        ctx.globalAlpha = Math.min(1, alpha * 0.9)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        continue
      }

      if (effect === 'sakura') {
        const scaleY = 0.42 + 0.58 * Math.abs(Math.cos(p.tilt))
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.scale(1, scaleY)
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        this.drawSakuraPetal(ctx, p.size * this.options.leafScale)
        ctx.restore()
        continue
      }

      const scaleX = 0.45 + 0.55 * Math.abs(Math.cos(p.tilt))
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.scale(scaleX, 1)
      ctx.globalAlpha = p.alpha
      ctx.fillStyle = p.color
      this.drawLeafShape(ctx, p.size * this.options.leafScale, p.leafVariant, dark)
      ctx.restore()
    }

    for (const s of this.splashes) {
      ctx.save()
      ctx.globalAlpha = Math.max(0, s.alpha)
      if (s.kind === 'ring') {
        ctx.strokeStyle = dark ? '#b8dcff' : '#5b8ec9'
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.28, 0, 0, Math.PI * 2)
        ctx.stroke()
        if (s.radius > 3.2) {
          ctx.globalAlpha = Math.max(0, s.alpha * 0.5)
          ctx.beginPath()
          ctx.ellipse(s.x, s.y, s.radius * 0.55, s.radius * 0.16, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      } else {
        ctx.fillStyle = dark ? '#eef6ff' : '#9ab9db'
        ctx.beginPath()
        ctx.ellipse(s.x, s.y, s.radius * 1.4, s.radius * 0.5, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    renderEasterEggVisuals(ctx, dark, this.elapsed, this.floatingToasts, this.shootingStars, this.fireworkSparks)
  }
}
