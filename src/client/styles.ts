const STYLE_ID = 'dsh-seasonal-fx/styles'

const CSS_TEXT = `
.dsh-sfx-stage {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(100% - 15.5px);
  height: 146px;
  pointer-events: none;
  overflow: hidden;
  z-index: 2;
  mask-image: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.85) 26%, #000 92%, #000 100%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.85) 26%, #000 92%, #000 100%);
}

.dsh-sfx-canvas {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.dsh-sfx-tree-hitbox {
  position: absolute;
  pointer-events: auto;
  background: transparent;
  border: none;
  padding: 0;
  margin: 0;
  cursor: pointer;
  outline: none;
  z-index: 3;
}

.dsh-sfx-corners-wrap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  border-radius: 16px;
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}

.dsh-sfx-corners {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  pointer-events: none;
  transition: box-shadow 0.3s ease;
}

.dsh-sfx-corners[data-corner-effect="snow"] {
  box-shadow:
    inset 0 0 0 1px rgba(214, 236, 255, 0.34),
    inset 0 1px 10px rgba(188, 224, 255, 0.14);
}

.dsh-sfx-corners[data-corner-effect="christmas-eve"] {
  box-shadow:
    inset 0 0 0 1px rgba(255, 218, 132, 0.36),
    inset 0 1px 12px rgba(255, 200, 96, 0.14);
}

.dsh-sfx-corners[data-corner-effect="christmas"] {
  box-shadow:
    inset 0 0 0 1px rgba(244, 108, 108, 0.34),
    inset 0 1px 12px rgba(255, 206, 98, 0.14);
}

.dsh-sfx-snow-top-frost {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 18px;
  display: block;
  pointer-events: none;
}

.dsh-sfx-corners[data-corner-effect="rain"] {
  box-shadow: inset 0 0 0 1px rgba(138, 192, 248, 0.2);
}

.dsh-sfx-corners[data-corner-effect="sakura"] {
  box-shadow: inset 0 0 0 1px rgba(255, 192, 218, 0.2);
}

.dsh-sfx-corners[data-corner-effect="firefly"] {
  box-shadow: inset 0 0 0 1px rgba(188, 238, 128, 0.16);
}

.dsh-sfx-corners[data-corner-effect="autumn"] {
  box-shadow: inset 0 0 0 1px rgba(242, 152, 76, 0.2);
}

.dsh-sfx-corner-tr {
  position: absolute;
  top: 0;
  right: 0;
  line-height: 0;
  pointer-events: none;
}

.dsh-sfx-corner-bl {
  position: absolute;
  bottom: 0;
  left: 0;
  line-height: 0;
  transform: rotate(180deg);
  pointer-events: none;
}

.dsh-sfx-rain-border {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.dsh-sfx-anchor {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.dsh-sfx-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
}

.dsh-sfx-trigger:hover {
  background: var(--dsw-alias-bg-hover, rgba(128, 128, 128, 0.12));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-sfx-trigger[data-active="true"] {
  color: var(--dsw-alias-brand-primary, #4d6bfe);
}

.dsh-sfx-popover {
  position: fixed;
  width: 296px;
  max-height: calc(100vh - 24px);
  overflow-y: auto;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.22));
  background: var(--dsw-alias-bg-surface, #ffffff);
  color: var(--dsw-alias-label-primary, #1f2937);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
  z-index: 1000;
  font-size: 12px;
  line-height: 1.45;
  box-sizing: border-box;
}

body[data-ds-dark-theme] .dsh-sfx-popover {
  background: var(--dsw-alias-bg-surface, #1e2026);
  color: var(--dsw-alias-label-primary, #f3f4f6);
  border-color: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.14));
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
}

.dsh-sfx-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.dsh-sfx-title {
  font-size: 13px;
  font-weight: 600;
}

.dsh-sfx-status {
  padding: 6px 8px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin-bottom: 10px;
  font-size: 11.5px;
}

body[data-ds-dark-theme] .dsh-sfx-status {
  color: var(--dsw-alias-label-secondary, #b8c0cc);
}

.dsh-sfx-section {
  margin-bottom: 10px;
}

.dsh-sfx-section:last-child {
  margin-bottom: 0;
}

.dsh-sfx-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-sfx-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.dsh-sfx-pill {
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.24));
  background: transparent;
  color: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.dsh-sfx-pill:hover {
  background: var(--dsw-alias-bg-hover, rgba(128, 128, 128, 0.12));
}

.dsh-sfx-pill[data-selected="true"] {
  background: #4d6bfe;
  border-color: #4d6bfe;
  color: #ffffff;
}

.dsh-sfx-pill[data-selected="true"]:hover {
  background: #3d5be8;
  border-color: #3d5be8;
  color: #ffffff;
}

.dsh-sfx-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dsh-sfx-input {
  flex: 1;
  min-width: 0;
  height: 28px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: transparent;
  color: inherit;
  font-size: 12px;
  outline: none;
}

.dsh-sfx-input:focus {
  border-color: var(--dsw-alias-brand-primary, #4d6bfe);
}

.dsh-sfx-range {
  flex: 1;
  min-width: 0;
  height: 20px;
  accent-color: #4d6bfe;
  cursor: pointer;
}

.dsh-sfx-btn {
  height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: transparent;
  color: inherit;
  font-size: 11.5px;
  cursor: pointer;
  white-space: nowrap;
}

.dsh-sfx-btn:hover:not(:disabled) {
  background: var(--dsw-alias-bg-hover, rgba(128, 128, 128, 0.12));
}

.dsh-sfx-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

.dsh-sfx-meta {
  margin-top: 5px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-sfx-error {
  margin-top: 5px;
  font-size: 11px;
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-sfx-switch {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  font-size: 11.5px;
}
`

export function mountPluginStyles(): () => void {
  if (typeof document === 'undefined') return () => {}
  let tag = document.querySelector(`style[data-plugin-css=${JSON.stringify(STYLE_ID)}]`) as HTMLStyleElement | null
  if (!tag) {
    tag = document.createElement('style')
    tag.dataset.plugin = 'dsh-seasonal-fx'
    tag.dataset.pluginCss = STYLE_ID
    tag.textContent = CSS_TEXT
    document.head.appendChild(tag)
  }
  return () => {
    tag?.remove()
  }
}
