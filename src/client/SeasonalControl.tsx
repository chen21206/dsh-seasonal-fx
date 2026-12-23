import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { FESTIVAL_MODE_OPTIONS } from './festivals'
import type { SeasonalFxStore } from './store'
import type { DensityLevel, EffectKind, EffectMode, GrowthSpeed } from './types'

const SEASON_MODE_OPTIONS: ReadonlyArray<{ value: EffectMode; label: string; icon: string }> = [
  { value: 'auto', label: '自动', icon: '✨' },
  { value: 'snow', label: '飘雪', icon: '❄️' },
  { value: 'rain', label: '细雨', icon: '🌧️' },
  { value: 'sakura', label: '樱花', icon: '🌸' },
  { value: 'firefly', label: '萤火', icon: '🪲' },
  { value: 'autumn', label: '落叶', icon: '🍁' },
  { value: 'off', label: '关闭', icon: '🌙' },
]

const DENSITY_OPTIONS: ReadonlyArray<{ value: DensityLevel; label: string }> = [
  { value: 'low', label: '轻柔' },
  { value: 'medium', label: '适中' },
  { value: 'high', label: '浓郁' },
]

const GROWTH_SPEED_OPTIONS: ReadonlyArray<{ value: GrowthSpeed; label: string }> = [
  { value: 'off', label: '不堆积' },
  { value: 'slow', label: '缓慢' },
  { value: 'normal', label: '标准' },
  { value: 'fast', label: '极速测试' },
]

function iconForEffect(effect: EffectKind | null): string {
  switch (effect) {
    case 'snow':
      return '❄️'
    case 'christmas-eve':
      return '🌟'
    case 'christmas':
      return '🎄'
    case 'rain':
      return '🌧️'
    case 'sakura':
      return '🌸'
    case 'firefly':
      return '✨'
    case 'autumn':
      return '🍁'
    default:
      return '🌙'
  }
}

export function createSeasonalControl(store: SeasonalFxStore) {
  return function SeasonalControl() {
    const snap = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
    const [open, setOpen] = useState(false)
    const [popoverPos, setPopoverPos] = useState<{ top: number; right: number }>({
      top: 12,
      right: 16,
    })
    const [cityDraft, setCityDraft] = useState(snap.prefs.city)
    const anchorRef = useRef<HTMLDivElement | null>(null)
    const popoverRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
      setCityDraft(snap.prefs.city)
    }, [snap.prefs.city])

    useEffect(() => {
      if (!open) return
      const updatePosition = () => {
        const anchor = anchorRef.current
        if (!anchor) return
        const rect = anchor.getBoundingClientRect()
        const panelHeight = popoverRef.current?.offsetHeight || 430
        const margin = 12
        const preferredTop = rect.top - panelHeight - 10
        const clampedTop = Math.max(
          margin,
          Math.min(preferredTop, window.innerHeight - panelHeight - margin),
        )
        const right = Math.max(margin, window.innerWidth - rect.right)
        setPopoverPos({ top: Math.round(clampedTop), right: Math.round(right) })
      }
      updatePosition()
      const raf = requestAnimationFrame(updatePosition)
      window.addEventListener('resize', updatePosition)
      window.addEventListener('scroll', updatePosition, true)
      const onPointerDown = (e: MouseEvent) => {
        const target = e.target as Node
        if (
          anchorRef.current &&
          !anchorRef.current.contains(target) &&
          (!popoverRef.current || !popoverRef.current.contains(target))
        ) {
          setOpen(false)
        }
      }
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false)
      }
      document.addEventListener('mousedown', onPointerDown)
      document.addEventListener('keydown', onKeyDown)
      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('resize', updatePosition)
        window.removeEventListener('scroll', updatePosition, true)
        document.removeEventListener('mousedown', onPointerDown)
        document.removeEventListener('keydown', onKeyDown)
      }
    }, [open, snap.weather, snap.weatherError])

    const applyCity = () => {
      store.updatePrefs({ city: cityDraft.trim() })
    }

    const activeIcon = iconForEffect(snap.resolved.effect)

    return (
      <div ref={anchorRef} className="dsh-sfx-anchor">
        <button
          type="button"
          className="dsh-sfx-trigger"
          data-active={snap.resolved.effect !== null ? 'true' : 'false'}
          title={`氛围特效：${snap.resolved.summary}`}
          aria-label="氛围特效设置"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {activeIcon}
        </button>

        {open &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              ref={popoverRef}
              className="dsh-sfx-popover"
              style={{ top: popoverPos.top, right: popoverPos.right }}
              role="dialog"
              aria-label="季节与天气特效设置"
            >
            <div className="dsh-sfx-header">
              <span className="dsh-sfx-title">季节与天气特效</span>
              <span>{activeIcon}</span>
            </div>

            <div className="dsh-sfx-status">{snap.resolved.summary}</div>

            <div className="dsh-sfx-section">
              <div className="dsh-sfx-label-row">
                <span>日常季节</span>
              </div>
              <div className="dsh-sfx-pills">
                {SEASON_MODE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className="dsh-sfx-pill"
                    data-selected={snap.prefs.mode === opt.value ? 'true' : 'false'}
                    onClick={() => store.updatePrefs({ mode: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dsh-sfx-section">
              <div className="dsh-sfx-label-row">
                <span>节日限定</span>
              </div>
              <div className="dsh-sfx-pills">
                {FESTIVAL_MODE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className="dsh-sfx-pill"
                    data-selected={snap.prefs.mode === opt.value ? 'true' : 'false'}
                    onClick={() => store.updatePrefs({ mode: opt.value })}
                  >
                    {opt.icon} {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dsh-sfx-section">
              <div className="dsh-sfx-label-row">
                <span>地区天气联动</span>
                <label className="dsh-sfx-switch">
                  <input
                    type="checkbox"
                    checked={snap.prefs.weatherEnabled}
                    onChange={(e) => store.updatePrefs({ weatherEnabled: e.target.checked })}
                  />
                  启用
                </label>
              </div>
              <div className="dsh-sfx-row">
                <input
                  type="text"
                  className="dsh-sfx-input"
                  placeholder="输入城市（如 北京、上海、Tokyo）"
                  value={cityDraft}
                  onChange={(e) => setCityDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      applyCity()
                    }
                  }}
                />
                <button
                  type="button"
                  className="dsh-sfx-btn"
                  disabled={snap.weatherLoading}
                  onClick={applyCity}
                >
                  {snap.weatherLoading ? '查询中' : '应用'}
                </button>
                {snap.prefs.city && (
                  <button
                    type="button"
                    className="dsh-sfx-btn"
                    disabled={snap.weatherLoading}
                    title="刷新实时天气"
                    onClick={() => void store.refreshWeather(true)}
                  >
                    ↻
                  </button>
                )}
              </div>
              {snap.weather && !snap.weatherError && (
                <div className="dsh-sfx-meta">
                  {snap.weather.resolvedName}
                  {snap.weather.country ? ` (${snap.weather.country})` : ''} ·{' '}
                  {snap.weather.description}
                  {typeof snap.weather.temperatureC === 'number'
                    ? ` ${Math.round(snap.weather.temperatureC)}°C`
                    : ''}
                  （{snap.weather.isDay ? '昼' : '夜'}）
                </div>
              )}
              {snap.weatherError && <div className="dsh-sfx-error">{snap.weatherError}</div>}
            </div>

            <div className="dsh-sfx-section">
              <div className="dsh-sfx-label-row">
                <span style={{ whiteSpace: 'nowrap' }}>粒子密度</span>
              </div>
              <div className="dsh-sfx-pills">
                {DENSITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className="dsh-sfx-pill"
                    data-selected={snap.prefs.density === opt.value ? 'true' : 'false'}
                    onClick={() => store.updatePrefs({ density: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
                <label className="dsh-sfx-switch">
                  <input
                    type="checkbox"
                    checked={snap.prefs.sceneProps ?? true}
                    onChange={(e) => store.updatePrefs({ sceneProps: e.target.checked })}
                  />
                  装饰物品
                </label>
                <label className="dsh-sfx-switch">
                  <input
                    type="checkbox"
                    checked={snap.prefs.lootBeams ?? true}
                    onChange={(e) => store.updatePrefs({ lootBeams: e.target.checked })}
                  />
                  掉宝光柱
                </label>
                <label className="dsh-sfx-switch">
                  <input
                    type="checkbox"
                    checked={snap.prefs.cornerDecor}
                    onChange={(e) => store.updatePrefs({ cornerDecor: e.target.checked })}
                  />
                  对角美化
                </label>
              </div>
            </div>

            <div className="dsh-sfx-section">
              <div className="dsh-sfx-label-row">
                <span>落叶 / 花瓣大小</span>
                <span>{Math.round((snap.prefs.leafScale ?? 1) * 100)}%</span>
              </div>
              <div className="dsh-sfx-row">
                <input
                  type="range"
                  className="dsh-sfx-range"
                  min={0.6}
                  max={1.6}
                  step={0.1}
                  value={snap.prefs.leafScale ?? 1}
                  onChange={(e) => store.updatePrefs({ leafScale: Number(e.target.value) })}
                />
                {(snap.prefs.leafScale ?? 1) !== 1 && (
                  <button
                    type="button"
                    className="dsh-sfx-btn"
                    style={{ height: 22, padding: '0 6px', fontSize: 11 }}
                    onClick={() => store.updatePrefs({ leafScale: 1 })}
                  >
                    重置
                  </button>
                )}
              </div>
            </div>

            <div className="dsh-sfx-section">
              <div className="dsh-sfx-label-row">
                <span>堆积 / 生长速度</span>
              </div>
              <div className="dsh-sfx-pills">
                {GROWTH_SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className="dsh-sfx-pill"
                    data-selected={snap.prefs.growthSpeed === opt.value ? 'true' : 'false'}
                    onClick={() => store.updatePrefs({ growthSpeed: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dsh-sfx-section">
              <div className="dsh-sfx-label-row">
                <span>全局到期日（自动模式）</span>
                {snap.prefs.expiresAt && (
                  <button
                    type="button"
                    className="dsh-sfx-btn"
                    style={{ height: 22, padding: '0 6px', fontSize: 11 }}
                    onClick={() => store.updatePrefs({ expiresAt: '' })}
                  >
                    清除
                  </button>
                )}
              </div>
              <div className="dsh-sfx-row">
                <input
                  type="date"
                  className="dsh-sfx-input"
                  value={snap.prefs.expiresAt}
                  onChange={(e) => store.updatePrefs({ expiresAt: e.target.value })}
                />
              </div>
              <div className="dsh-sfx-meta">
                仅在活动窗口内自动开启；超过到期日后将自动静默关闭。
              </div>
            </div>
          </div>,
            document.body,
          )}
      </div>
    )
  }
}
