import type { Context } from '@deepseek-ai/cordis'
import { createSeasonalControl } from './SeasonalControl'
import { createSeasonalOverlay } from './SeasonalOverlay'
import { SeasonalFxStore } from './store'
import { mountPluginStyles } from './styles'
import type { SeasonalPrefs } from './types'

export const name = 'dsh-seasonal-fx'

export const inject = ['slots']

interface DshSlotsService {
  inject(slotName: string, factory: () => () => void): void
  register(
    options: { name: string; id?: string; order?: number },
    component: React.ComponentType<Record<string, unknown>>,
  ): () => void
}

export function apply(ctx: Context, config?: Partial<SeasonalPrefs>): void {
  const slots = (ctx as unknown as { slots?: DshSlotsService }).slots
  if (!slots) return

  const store = new SeasonalFxStore(config)

  ctx.effect(() => mountPluginStyles())
  ctx.effect(() => store.start())

  const SeasonalOverlay = createSeasonalOverlay(store)
  const SeasonalControl = createSeasonalControl(store)

  slots.inject('conversation.input.overlay', () =>
    slots.register(
      {
        name: 'conversation.input.overlay',
        id: 'seasonal-fx-overlay',
        order: 5,
      },
      SeasonalOverlay,
    ),
  )

  slots.inject('conversation.input.right', () =>
    slots.register(
      {
        name: 'conversation.input.right',
        id: 'seasonal-fx-control',
        order: 15,
      },
      SeasonalControl,
    ),
  )
}
