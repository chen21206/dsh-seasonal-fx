import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_PREFS, resolveSeasonalEffect } from '../lib/season.testable.mjs'

test('cross-year winter window matches Dec 6 and Jan 10, turns off Jan 16', () => {
  const dec6 = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2026, 11, 6, 14, 0))
  assert.equal(dec6.effect, 'snow')
  assert.equal(dec6.source, 'season')
  assert.equal(dec6.daysRemaining, 40)

  const jan10 = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2027, 0, 10, 14, 0))
  assert.equal(jan10.effect, 'snow')
  assert.equal(jan10.source, 'season')
  assert.equal(jan10.daysRemaining, 5)

  const jan16 = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2027, 0, 16, 14, 0))
  assert.equal(jan16.effect, null)
  assert.equal(jan16.source, 'out-of-window')
})

test('spring, summer (with night boost), autumn windows match and off-season stays quiet', () => {
  const spring = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2026, 3, 5, 10, 0))
  assert.equal(spring.effect, 'sakura')
  assert.equal(spring.source, 'season')

  const summerNight = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2026, 6, 15, 22, 0))
  assert.equal(summerNight.effect, 'firefly')
  assert.equal(summerNight.nightBoost, true)

  const autumn = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2026, 9, 20, 15, 0))
  assert.equal(autumn.effect, 'autumn')

  const febOffSeason = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2026, 1, 14, 12, 0))
  assert.equal(febOffSeason.effect, null)
  assert.equal(febOffSeason.source, 'out-of-window')
})

test('global expiresAt stays active on expiry day and auto-disables the next day', () => {
  const prefs = { ...DEFAULT_PREFS, expiresAt: '2026-12-10' }

  const onExpiry = resolveSeasonalEffect(prefs, new Date(2026, 11, 10, 21, 0))
  assert.equal(onExpiry.effect, 'snow')
  assert.equal(onExpiry.daysRemaining, 0)

  const afterExpiry = resolveSeasonalEffect(prefs, new Date(2026, 11, 11, 9, 0))
  assert.equal(afterExpiry.effect, null)
  assert.equal(afterExpiry.source, 'expired')
})

test('precedence: holiday > live rain/snow weather > seasonal window', () => {
  const rainyWeather = {
    city: '北京',
    resolvedName: '北京',
    latitude: 39.9,
    longitude: 116.4,
    weatherCode: 61,
    condition: 'rain',
    description: '雨',
    temperatureC: 12,
    isDay: false,
    windSpeedKmh: 20,
    fetchedAt: Date.now(),
  }

  // Without holiday window, live rain overrides spring sakura
  const springRain = resolveSeasonalEffect(
    { ...DEFAULT_PREFS, city: '北京', weatherEnabled: true },
    new Date(2026, 3, 5, 21, 0),
    rainyWeather,
  )
  assert.equal(springRain.effect, 'rain')
  assert.equal(springRain.source, 'weather')
  assert.equal(springRain.nightBoost, true)

  // With active holiday window, holiday overrides live rain
  const holidayOverride = resolveSeasonalEffect(
    {
      ...DEFAULT_PREFS,
      city: '北京',
      weatherEnabled: true,
      customWindows: [
        {
          id: 'sakura-fest',
          label: '限定樱花祭',
          kind: 'holiday',
          effect: 'sakura',
          startsAt: '2026-04-01',
          expiresAt: '2026-04-07',
        },
      ],
    },
    new Date(2026, 3, 5, 21, 0),
    rainyWeather,
  )
  assert.equal(holidayOverride.effect, 'sakura')
  assert.equal(holidayOverride.source, 'holiday')
})

test('manual mode overrides auto expiration and weather', () => {
  const manual = resolveSeasonalEffect(
    { ...DEFAULT_PREFS, mode: 'autumn', expiresAt: '2020-01-01' },
    new Date(2026, 1, 14, 12, 0),
  )
  assert.equal(manual.effect, 'autumn')
  assert.equal(manual.source, 'manual')

  const manualOff = resolveSeasonalEffect(
    { ...DEFAULT_PREFS, mode: 'off' },
    new Date(2026, 11, 6, 12, 0),
  )
  assert.equal(manualOff.effect, null)
  assert.equal(manualOff.source, 'manual-off')
})

test('built-in Christmas Eve (Dec 24) and Christmas Day (Dec 25) holiday windows override winter snow and weather', () => {
  const rainyWeather = {
    city: '上海',
    resolvedName: '上海',
    latitude: 31.2,
    longitude: 121.5,
    weatherCode: 61,
    condition: 'rain',
    description: '雨',
    temperatureC: 6,
    isDay: false,
    windSpeedKmh: 14,
    fetchedAt: Date.now(),
  }

  const eve = resolveSeasonalEffect(
    { ...DEFAULT_PREFS, city: '上海', weatherEnabled: true },
    new Date(2026, 11, 24, 21, 0),
    rainyWeather,
  )
  assert.equal(eve.effect, 'christmas-eve')
  assert.equal(eve.source, 'holiday')
  assert.equal(eve.daysRemaining, 0)

  const xmas = resolveSeasonalEffect(
    { ...DEFAULT_PREFS, city: '上海', weatherEnabled: true },
    new Date(2026, 11, 25, 10, 0),
    rainyWeather,
  )
  assert.equal(xmas.effect, 'christmas')
  assert.equal(xmas.source, 'holiday')
  assert.equal(xmas.daysRemaining, 0)

  const dec26 = resolveSeasonalEffect(DEFAULT_PREFS, new Date(2026, 11, 26, 10, 0))
  assert.equal(dec26.effect, 'snow')
  assert.equal(dec26.source, 'season')
})
