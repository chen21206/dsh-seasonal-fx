import type { ActivityWindow, EffectKind } from '../types'

export type ChristmasEffectKind = 'christmas-eve' | 'christmas'
export type WinterSceneVariant = 'snow' | ChristmasEffectKind

/**
 * Built-in holiday / festival activity windows.
 * Holiday windows always take precedence over live weather and regular seasonal windows.
 */
export const FESTIVAL_ACTIVITY_WINDOWS: readonly ActivityWindow[] = [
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
]

export const FESTIVAL_MODE_OPTIONS: ReadonlyArray<{
  value: ChristmasEffectKind
  label: string
  icon: string
}> = [
  { value: 'christmas-eve', label: '平安夜', icon: '🌟' },
  { value: 'christmas', label: '圣诞节', icon: '🎄' },
]

export function isChristmasEffect(effect: EffectKind | null | undefined): effect is ChristmasEffectKind {
  return effect === 'christmas-eve' || effect === 'christmas'
}

export function isWinterSceneEffect(effect: EffectKind | null | undefined): effect is WinterSceneVariant {
  return effect === 'snow' || effect === 'christmas-eve' || effect === 'christmas'
}
