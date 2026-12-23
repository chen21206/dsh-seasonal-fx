import type {
  ActivityWindow,
  EffectKind,
  ResolvedEffect,
  SeasonalPrefs,
  WeatherSnapshot,
} from './types'

/**
 * Built-in Antigravity-style seasonal/holiday windows.
 * Outside these active windows, auto mode stays off (unless live rain/snow weather triggers
 * or the user manually selects an effect).
 */
export const DEFAULT_ACTIVITY_WINDOWS: readonly ActivityWindow[] = [
  {
    id: 'christmas-eve',
    label: '平安夜限定',
    kind: 'holiday',
    effect: 'christmas-eve',
    startsAt: '12-24',
    expiresAt: '12-24',
  },
  {
    id: 'christmas-day',
    label: '圣诞节限定',
    kind: 'holiday',
    effect: 'christmas',
    startsAt: '12-25',
    expiresAt: '12-25',
  },
  {
    id: 'winter-snow',
    label: '冬季飘雪季',
    kind: 'season',
    effect: 'snow',
    startsAt: '12-01',
    expiresAt: '01-15',
  },
  {
    id: 'spring-sakura',
    label: '春日樱花季',
    kind: 'season',
    effect: 'sakura',
    startsAt: '03-15',
    expiresAt: '04-30',
  },
  {
    id: 'summer-firefly',
    label: '夏夜萤火季',
    kind: 'season',
    effect: 'firefly',
    startsAt: '06-20',
    expiresAt: '08-25',
  },
  {
    id: 'autumn-leaves',
    label: '深秋落叶季',
    kind: 'season',
    effect: 'autumn',
    startsAt: '10-01',
    expiresAt: '11-20',
  },
]

export const EFFECT_LABELS: Record<EffectKind, string> = {
  snow: '飘雪',
  'christmas-eve': '平安夜',
  christmas: '圣诞节',
  rain: '细雨',
  sakura: '樱花',
  firefly: '萤火',
  autumn: '落叶',
}

export const DEFAULT_PREFS: SeasonalPrefs = {
  mode: 'auto',
  density: 'medium',
  growthSpeed: 'slow',
  leafScale: 1,
  cornerDecor: true,
  sceneProps: true,
  lootBeams: true,
  city: '',
  weatherEnabled: true,
  expiresAt: '',
}

const MS_PER_DAY = 86_400_000

/** Normalize a Date to local midnight timestamp for inclusive day-level comparison. */
export function startOfLocalDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

/** Parse a YYYY-MM-DD string into local midnight timestamp, or null if invalid. */
export function parseIsoDate(raw: string | undefined): number | null {
  if (!raw) return null
  const trimmed = raw.trim()
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const d = new Date(year, month - 1, day)
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null
  }
  return d.getTime()
}

/** Parse MM-DD string into { month, day } (1-based). */
function parseMonthDay(raw: string): { month: number; day: number } | null {
  const match = /^(\d{2})-(\d{2})$/.exec(raw.trim())
  if (!match) return null
  const month = Number(match[1])
  const day = Number(match[2])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return { month, day }
}

/**
 * Check if `now` falls within an ActivityWindow (inclusive of startsAt and expiresAt),
 * returning days remaining until expiresAt, or null if inactive.
 */
export function matchActivityWindow(
  window: ActivityWindow,
  now: Date,
): { daysRemaining: number } | null {
  const today = startOfLocalDay(now)

  // Case 1: Fixed YYYY-MM-DD range
  const fixedStart = parseIsoDate(window.startsAt)
  const fixedEnd = parseIsoDate(window.expiresAt)
  if (fixedStart !== null && fixedEnd !== null) {
    if (today >= fixedStart && today <= fixedEnd) {
      return { daysRemaining: Math.round((fixedEnd - today) / MS_PER_DAY) }
    }
    return null
  }

  // Case 2: Recurring MM-DD range (handles cross-year ranges like 12-01 ~ 01-15)
  const mdStart = parseMonthDay(window.startsAt)
  const mdEnd = parseMonthDay(window.expiresAt)
  if (!mdStart || !mdEnd) return null

  const year = now.getFullYear()
  const startThisYear = new Date(year, mdStart.month - 1, mdStart.day).getTime()
  const endThisYear = new Date(year, mdEnd.month - 1, mdEnd.day).getTime()

  if (startThisYear <= endThisYear) {
    if (today >= startThisYear && today <= endThisYear) {
      return { daysRemaining: Math.round((endThisYear - today) / MS_PER_DAY) }
    }
    return null
  }

  // Cross-year recurring window (e.g. 12-01 ~ 01-15)
  if (today >= startThisYear) {
    const endNextYear = new Date(year + 1, mdEnd.month - 1, mdEnd.day).getTime()
    return { daysRemaining: Math.round((endNextYear - today) / MS_PER_DAY) }
  }
  if (today <= endThisYear) {
    return { daysRemaining: Math.round((endThisYear - today) / MS_PER_DAY) }
  }
  return null
}

/** Map live weather snapshot to precipitation effect, or null for clear/cloudy skies. */
export function mapWeatherToEffect(weather: WeatherSnapshot | null | undefined): EffectKind | null {
  if (!weather) return null
  if (weather.condition === 'snow') return 'snow'
  if (weather.condition === 'rain' || weather.condition === 'storm') return 'rain'
  return null
}

/** Compute subtle wind multiplier from live weather wind speed. */
function computeWindFactor(weather: WeatherSnapshot | null | undefined): number {
  const kmh = weather?.windSpeedKmh
  if (typeof kmh !== 'number' || Number.isNaN(kmh)) return 1
  if (kmh <= 8) return 0.75
  if (kmh >= 35) return 1.65
  return 0.75 + ((kmh - 8) / 27) * 0.9
}

/** Determine whether night boost should apply (prefer live weather isDay, fallback to local clock). */
function computeNightBoost(now: Date, weather: WeatherSnapshot | null | undefined): boolean {
  if (weather && typeof weather.isDay === 'boolean') {
    return !weather.isDay
  }
  const hour = now.getHours()
  return hour >= 19 || hour < 6
}

/**
 * Resolve the effective ambient effect following the agreed precedence:
 *   Manual mode > Global expiration check > Holiday window > Live rain/snow > Seasonal window > Off
 */
export function resolveSeasonalEffect(
  prefs: SeasonalPrefs,
  now: Date = new Date(),
  weather: WeatherSnapshot | null = null,
): ResolvedEffect {
  const nightBoost = computeNightBoost(now, weather)
  const windFactor = computeWindFactor(weather)

  // 1. Explicit manual mode
  if (prefs.mode === 'off') {
    return {
      effect: null,
      source: 'manual-off',
      nightBoost,
      windFactor,
      summary: '已手动关闭特效',
    }
  }

  if (prefs.mode !== 'auto') {
    return {
      effect: prefs.mode,
      source: 'manual',
      nightBoost,
      windFactor,
      summary: `手动选择 · ${EFFECT_LABELS[prefs.mode]}`,
    }
  }

  // 2. Global expiration date gate (Antigravity style: auto-disable after expiresAt)
  const globalExpiry = parseIsoDate(prefs.expiresAt)
  let globalDaysRemaining: number | undefined
  if (globalExpiry !== null) {
    const today = startOfLocalDay(now)
    if (today > globalExpiry) {
      return {
        effect: null,
        source: 'expired',
        nightBoost,
        windFactor,
        summary: `已于 ${prefs.expiresAt} 到期自动关闭`,
      }
    }
    globalDaysRemaining = Math.round((globalExpiry - today) / MS_PER_DAY)
  }

  const allWindows: readonly ActivityWindow[] = [
    ...(prefs.customWindows ?? []),
    ...DEFAULT_ACTIVITY_WINDOWS,
  ]

  // 3. Holiday windows take top auto priority
  for (const w of allWindows) {
    if (w.kind !== 'holiday') continue
    const match = matchActivityWindow(w, now)
    if (match) {
      const daysRemaining =
        globalDaysRemaining !== undefined
          ? Math.min(match.daysRemaining, globalDaysRemaining)
          : match.daysRemaining
      return {
        effect: w.effect,
        source: 'holiday',
        window: w,
        daysRemaining,
        nightBoost,
        windFactor,
        summary: `${w.label} · ${EFFECT_LABELS[w.effect]}（剩余 ${daysRemaining} 天）`,
      }
    }
  }

  // 4. Live weather precipitation override (rain / snow)
  if (prefs.weatherEnabled && weather) {
    const weatherEffect = mapWeatherToEffect(weather)
    if (weatherEffect) {
      const dayLabel = weather.isDay ? '昼' : '夜'
      return {
        effect: weatherEffect,
        source: 'weather',
        daysRemaining: globalDaysRemaining,
        nightBoost,
        windFactor,
        summary: `${weather.resolvedName} · ${weather.description}（${dayLabel}）→ ${EFFECT_LABELS[weatherEffect]}`,
      }
    }
  }

  // 5. Seasonal activity windows (only active inside startsAt ~ expiresAt)
  for (const w of allWindows) {
    if (w.kind !== 'season') continue
    const match = matchActivityWindow(w, now)
    if (match) {
      const daysRemaining =
        globalDaysRemaining !== undefined
          ? Math.min(match.daysRemaining, globalDaysRemaining)
          : match.daysRemaining
      const weatherNote =
        prefs.weatherEnabled && weather ? ` · ${weather.resolvedName}${weather.description}` : ''
      const nightNote = w.effect === 'firefly' && nightBoost ? ' · 夜间增亮' : ''
      return {
        effect: w.effect,
        source: 'season',
        window: w,
        daysRemaining,
        nightBoost,
        windFactor,
        summary: `${w.label}${weatherNote}${nightNote}（剩余 ${daysRemaining} 天）`,
      }
    }
  }

  // 6. Outside all active windows -> stay off (strict Antigravity behavior)
  return {
    effect: null,
    source: 'out-of-window',
    daysRemaining: globalDaysRemaining,
    nightBoost,
    windFactor,
    summary: '当前非季节/节日活动期（已自动静默）',
  }
}
