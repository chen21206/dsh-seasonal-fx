import type { WeatherCondition, WeatherSnapshot } from './types'

const WEATHER_CACHE_KEY = 'dsh-seasonal-fx:weather-cache:v1'
const WEATHER_TTL_MS = 30 * 60 * 1000 // 30 minutes

/** Map WMO weather interpretation codes to simplified condition + Chinese label. */
export function describeWmoCode(code: number): {
  condition: WeatherCondition
  description: string
} {
  if (code === 0) return { condition: 'clear', description: '晴' }
  if (code === 1 || code === 2) return { condition: 'cloudy', description: '多云' }
  if (code === 3) return { condition: 'cloudy', description: '阴' }
  if (code === 45 || code === 48) return { condition: 'cloudy', description: '雾' }
  if (code >= 51 && code <= 57) return { condition: 'rain', description: '毛毛雨' }
  if (code >= 61 && code <= 65) return { condition: 'rain', description: '雨' }
  if (code === 66 || code === 67) return { condition: 'rain', description: '冻雨' }
  if (code >= 71 && code <= 77) return { condition: 'snow', description: '雪' }
  if (code >= 80 && code <= 82) return { condition: 'rain', description: '阵雨' }
  if (code === 85 || code === 86) return { condition: 'snow', description: '阵雪' }
  if (code >= 95 && code <= 99) return { condition: 'storm', description: '雷阵雨' }
  return { condition: 'cloudy', description: '多云' }
}

export function readCachedWeather(city: string): WeatherSnapshot | null {
  if (typeof localStorage === 'undefined' || !city.trim()) return null
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as WeatherSnapshot
    if (
      parsed &&
      parsed.city.toLowerCase() === city.trim().toLowerCase() &&
      Date.now() - parsed.fetchedAt < WEATHER_TTL_MS
    ) {
      return parsed
    }
  } catch {
    // Ignore storage read errors
  }
  return null
}

function writeCachedWeather(snapshot: WeatherSnapshot): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(snapshot))
  } catch {
    // Ignore quota/storage errors
  }
}

export async function fetchCityWeather(
  city: string,
  options: { force?: boolean; signal?: AbortSignal } = {},
): Promise<WeatherSnapshot> {
  const trimmed = city.trim()
  if (!trimmed) {
    throw new Error('请先输入城市名称')
  }

  if (!options.force) {
    const cached = readCachedWeather(trimmed)
    if (cached) return cached
  }

  // Step 1: Geocode city name via Open-Meteo (free, no API key, supports Chinese & English)
  const geoUrl =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}` +
    `&count=1&language=zh&format=json`
  const geoRes = await fetch(geoUrl, { signal: options.signal })
  if (!geoRes.ok) {
    throw new Error(`地区查询失败 (${geoRes.status})`)
  }
  const geoJson = (await geoRes.json()) as {
    results?: Array<{
      name: string
      country?: string
      latitude: number
      longitude: number
    }>
  }

  const place = geoJson.results?.[0]
  if (!place) {
    throw new Error(`未找到地区「${trimmed}」`)
  }

  // Step 2: Fetch current weather code, daylight state, temperature, wind speed
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    `&current=temperature_2m,is_day,weather_code,wind_speed_10m&timezone=auto`
  const weatherRes = await fetch(weatherUrl, { signal: options.signal })
  if (!weatherRes.ok) {
    throw new Error(`天气获取失败 (${weatherRes.status})`)
  }
  const weatherJson = (await weatherRes.json()) as {
    current?: {
      temperature_2m?: number
      is_day?: number
      weather_code?: number
      wind_speed_10m?: number
    }
  }

  const current = weatherJson.current
  const weatherCode = typeof current?.weather_code === 'number' ? current.weather_code : 0
  const { condition, description } = describeWmoCode(weatherCode)

  const snapshot: WeatherSnapshot = {
    city: trimmed,
    resolvedName: place.name,
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
    weatherCode,
    condition,
    description,
    temperatureC: current?.temperature_2m,
    isDay: current?.is_day !== 0,
    windSpeedKmh: current?.wind_speed_10m,
    fetchedAt: Date.now(),
  }

  writeCachedWeather(snapshot)
  return snapshot
}
