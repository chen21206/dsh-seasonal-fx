// src/index.ts
import z from "@deepseek-ai/schemastery";
var name = "dsh-seasonal-fx";
var Config = z.object({
  defaultMode: z.union(["auto", "snow", "christmas-eve", "christmas", "rain", "sakura", "firefly", "autumn", "off"]).default("auto"),
  density: z.union(["low", "medium", "high"]).default("medium"),
  city: z.string().default(""),
  weatherEnabled: z.boolean().default(true),
  expiresAt: z.string().default("")
});
function apply(_ctx, _config) {
}
export {
  Config,
  apply,
  name
};
