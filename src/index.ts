import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'

export const name = 'dsh-seasonal-fx'

export interface SeasonalFxHostConfig {
  defaultMode?:
    | 'auto'
    | 'snow'
    | 'christmas-eve'
    | 'christmas'
    | 'rain'
    | 'sakura'
    | 'firefly'
    | 'autumn'
    | 'off'
  density?: 'low' | 'medium' | 'high'
  city?: string
  weatherEnabled?: boolean
  expiresAt?: string
}

export const Config: z<SeasonalFxHostConfig> = z.object({
  defaultMode: z
    .union(['auto', 'snow', 'christmas-eve', 'christmas', 'rain', 'sakura', 'firefly', 'autumn', 'off'])
    .default('auto'),
  density: z.union(['low', 'medium', 'high']).default('medium'),
  city: z.string().default(''),
  weatherEnabled: z.boolean().default(true),
  expiresAt: z.string().default(''),
})

export function apply(_ctx: Context, _config?: SeasonalFxHostConfig): void {
  // Browser-first UI plugin; host entry exists so dsh profile loader can mount and validate config.
}
