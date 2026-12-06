import { DEFAULT_PREFS, resolveSeasonalEffect } from './season'
import type { ResolvedEffect, SeasonalPrefs, WeatherSnapshot } from './types'
import { fetchCityWeather, readCachedWeather } from './weather'

const PREFS_STORAGE_KEY = 'dsh-seasonal-fx:prefs:v1'
const WEATHER_REFRESH_INTERVAL_MS = 30 * 60 * 1000
const DATE_CHECK_INTERVAL_MS = 5 * 60 * 1000

export interface SeasonalStoreSnapshot {
  prefs: SeasonalPrefs
  weather: WeatherSnapshot | null
  weatherLoading: boolean
  weatherError: string | null
  resolved: ResolvedEffect
}

type Listener = () => void

function loadInitialPrefs(overrides?: Partial<SeasonalPrefs>): SeasonalPrefs {
  const base: SeasonalPrefs = { ...DEFAULT_PREFS, ...overrides }
  if (typeof localStorage === 'undefined') return base
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<SeasonalPrefs>
    return {
      ...base,
      ...parsed,
    }
  } catch {
    return base
  }
}

function savePrefs(prefs: SeasonalPrefs): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore storage errors
  }
}

export class SeasonalFxStore {
  private prefs: SeasonalPrefs
  private weather: WeatherSnapshot | null = null
  private weatherLoading = false
  private weatherError: string | null = null
  private snapshot: SeasonalStoreSnapshot
  private listeners = new Set<Listener>()
  private abortController: AbortController | null = null
  private weatherTimer: ReturnType<typeof setInterval> | null = null
  private dateTimer: ReturnType<typeof setInterval> | null = null

  constructor(overrides?: Partial<SeasonalPrefs>) {
    this.prefs = loadInitialPrefs(overrides)
    if (this.prefs.city) {
      this.weather = readCachedWeather(this.prefs.city)
    }
    this.snapshot = this.buildSnapshot()
  }

  start(): () => void {
    if (this.prefs.weatherEnabled && this.prefs.city.trim()) {
      void this.refreshWeather(false)
    }
    this.weatherTimer = setInterval(() => {
      if (this.prefs.weatherEnabled && this.prefs.city.trim()) {
        void this.refreshWeather(false)
      }
    }, WEATHER_REFRESH_INTERVAL_MS)
    this.dateTimer = setInterval(() => {
      this.emit()
    }, DATE_CHECK_INTERVAL_MS)

    return () => {
      if (this.weatherTimer) clearInterval(this.weatherTimer)
      if (this.dateTimer) clearInterval(this.dateTimer)
      this.abortController?.abort()
      this.weatherTimer = null
      this.dateTimer = null
    }
  }

  getSnapshot = (): SeasonalStoreSnapshot => this.snapshot

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  updatePrefs(patch: Partial<SeasonalPrefs>): void {
    const prevCity = this.prefs.city.trim()
    const prevWeatherEnabled = this.prefs.weatherEnabled
    this.prefs = { ...this.prefs, ...patch }
    savePrefs(this.prefs)

    const nextCity = this.prefs.city.trim()
    if (!nextCity) {
      this.weather = null
      this.weatherError = null
      this.weatherLoading = false
    } else if (nextCity !== prevCity || (this.prefs.weatherEnabled && !prevWeatherEnabled)) {
      this.weather = readCachedWeather(nextCity)
      if (this.prefs.weatherEnabled) {
        void this.refreshWeather(nextCity !== prevCity)
      }
    }

    this.emit()
  }

  async refreshWeather(force = true): Promise<void> {
    const city = this.prefs.city.trim()
    if (!city) {
      this.weather = null
      this.weatherError = null
      this.weatherLoading = false
      this.emit()
      return
    }

    this.abortController?.abort()
    const controller = new AbortController()
    this.abortController = controller
    this.weatherLoading = true
    this.weatherError = null
    this.emit()

    try {
      const snapshot = await fetchCityWeather(city, { force, signal: controller.signal })
      if (controller.signal.aborted) return
      this.weather = snapshot
      this.weatherLoading = false
      this.weatherError = null
      this.emit()
    } catch (err) {
      if (controller.signal.aborted) return
      this.weatherLoading = false
      this.weatherError = err instanceof Error ? err.message : '天气获取失败'
      this.emit()
    }
  }

  private buildSnapshot(): SeasonalStoreSnapshot {
    return {
      prefs: this.prefs,
      weather: this.weather,
      weatherLoading: this.weatherLoading,
      weatherError: this.weatherError,
      resolved: resolveSeasonalEffect(this.prefs, new Date(), this.weather),
    }
  }

  private emit(): void {
    this.snapshot = this.buildSnapshot()
    for (const listener of this.listeners) {
      listener()
    }
  }
}
