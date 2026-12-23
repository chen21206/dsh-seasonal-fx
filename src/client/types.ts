export type EffectKind =
  | 'snow'
  | 'christmas-eve'
  | 'christmas'
  | 'rain'
  | 'sakura'
  | 'firefly'
  | 'autumn'
export type EffectMode = 'auto' | EffectKind | 'off'
export type DensityLevel = 'low' | 'medium' | 'high'
export type GrowthSpeed = 'off' | 'slow' | 'normal' | 'fast'
export type WeatherCondition = 'clear' | 'cloudy' | 'rain' | 'snow' | 'storm'

export interface ActivityWindow {
  /** Unique identifier for this window. */
  id: string
  /** Display name shown in the status panel. */
  label: string
  /** Holiday windows override live weather; seasonal windows fall below live rain/snow. */
  kind: 'holiday' | 'season'
  /** Effect rendered while this window is active. */
  effect: EffectKind
  /** Start date in YYYY-MM-DD or recurring MM-DD format. */
  startsAt: string
  /** Inclusive expiration date in YYYY-MM-DD or recurring MM-DD format. */
  expiresAt: string
}

export interface WeatherSnapshot {
  city: string
  resolvedName: string
  country?: string
  latitude: number
  longitude: number
  weatherCode: number
  condition: WeatherCondition
  description: string
  temperatureC?: number
  isDay: boolean
  windSpeedKmh?: number
  fetchedAt: number
}

export interface SeasonalPrefs {
  mode: EffectMode
  density: DensityLevel
  /** Controls accumulation / grass growth rate; 'fast' is handy for quick testing. */
  growthSpeed: GrowthSpeed
  /** Scale multiplier for leaves/petals/particles (0.6 ~ 1.6, default 1.0). */
  leafScale: number
  /** Enable symmetric top-right & bottom-left corner frost/theme accents inside the composer card. */
  cornerDecor: boolean
  /** Enable seasonal scene props (e.g. snowman, Christmas tree & gift boxes for snow). */
  sceneProps: boolean
  /** Enable RPG loot pillar beams when burst gifts land. */
  lootBeams: boolean
  city: string
  weatherEnabled: boolean
  /** Optional global expiration date (YYYY-MM-DD). Auto effects stop after this date. */
  expiresAt: string
  /** Optional custom windows merged before built-in windows. */
  customWindows?: ActivityWindow[]
}

export type ResolveSource =
  | 'manual'
  | 'manual-off'
  | 'holiday'
  | 'weather'
  | 'season'
  | 'expired'
  | 'out-of-window'

export interface ResolvedEffect {
  effect: EffectKind | null
  source: ResolveSource
  /** Active window metadata when matched. */
  window?: ActivityWindow
  /** Days remaining until active window or global expiresAt ends (0 = ends today). */
  daysRemaining?: number
  /** Brightness / glow boost for diurnal adaptation (e.g., brighter fireflies at night). */
  nightBoost: boolean
  /** Subtle wind factor derived from live weather if available (0.6 ~ 1.8). */
  windFactor: number
  /** Human-readable status summary for the popover. */
  summary: string
}
