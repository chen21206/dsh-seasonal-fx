import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ComposerCornerDecor } from './ComposerCornerDecor'
import { SeasonalParticleEngine } from './effects'
import { isWinterSceneEffect } from './festivals'
import { getHolidayStageLayout } from './festivals/christmasProps'
import { matchHolidaySpell } from './festivals/easterEggs'
import type { SeasonalFxStore } from './store'

function isDarkBackground(bg: string): boolean | null {
  const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/)
  if (!m) return null
  const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1
  if (alpha < 0.1) return null
  const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255
  return lum < 0.5
}

function readDarkTheme(): boolean {
  if (typeof document === 'undefined') return false
  const bodyAttr = document.body?.getAttribute('data-ds-dark-theme')
  if (bodyAttr !== null) {
    return bodyAttr !== 'false' && bodyAttr !== '0'
  }
  const htmlAttr = document.documentElement?.getAttribute('data-ds-dark-theme')
  if (htmlAttr !== null) {
    return htmlAttr !== 'false' && htmlAttr !== '0'
  }
  if (typeof getComputedStyle === 'function' && document.body) {
    const bodyDark = isDarkBackground(getComputedStyle(document.body).backgroundColor)
    if (bodyDark !== null) return bodyDark
    const htmlDark = isDarkBackground(getComputedStyle(document.documentElement).backgroundColor)
    if (htmlDark !== null) return htmlDark
  }
  return false
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface OverlaySlotProps {
  sessionId?: string
  useSession?: <T>(selector: (snap: Record<string, unknown>) => T) => T
}

function parseCornerExponent(rawShape: string): number {
  const shape = rawShape.trim().toLowerCase()
  if (!shape || shape === 'round' || shape === 'initial' || shape === 'inherit') return 2
  if (shape === 'squircle') return 4
  if (shape === 'bevel') return 1
  const match = shape.match(/superellipse\(\s*([+-]?\d*\.?\d+)\s*\)/)
  if (match) {
    const k = parseFloat(match[1])
    if (Number.isFinite(k) && k > 0) {
      return Math.max(1, Math.min(8, Math.pow(2, k)))
    }
  }
  return 2
}

function findComposerCard(stage: HTMLElement): HTMLElement | null {
  // Walk up from overlayAnchor to find the actual rounded composer card (excluding outer wrappers that include the tok/s footer)
  let el: HTMLElement | null = stage.parentElement
  for (let depth = 0; depth < 5 && el; depth++) {
    const cs = getComputedStyle(el)
    const radius = parseFloat(cs.borderTopLeftRadius || '0')
    const hasBg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent'
    const hasBorder = parseFloat(cs.borderTopWidth || '0') > 0
    if (radius >= 10 && (hasBg || hasBorder)) {
      return el
    }
    el = el.parentElement
  }
  return stage.parentElement?.parentElement ?? stage.parentElement
}

export function createSeasonalOverlay(store: SeasonalFxStore) {
  return function SeasonalOverlay(props: OverlaySlotProps) {
    const snap = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const stageRef = useRef<HTMLDivElement | null>(null)
    const engineRef = useRef<SeasonalParticleEngine | null>(null)
    const prevSessionIdRef = useRef<string | undefined>(props.sessionId)
    const [cardMetrics, setCardMetrics] = useState<{
      height: number
      radius: number
      cornerExponent: number
    }>({
      height: 92,
      radius: 16,
      cornerExponent: 2,
    })
    const [stageWidth, setStageWidth] = useState<number>(640)
    const [dark, setDark] = useState<boolean>(readDarkTheme)
    const [reducedMotion, setReducedMotion] = useState<boolean>(readReducedMotion)

    // Measure the actual composer card height, border-radius & corner-shape dynamically
    useEffect(() => {
      const stage = stageRef.current
      if (!stage) return
      const card = findComposerCard(stage)
      if (!card) return
      const updateMetrics = () => {
        const rect = card.getBoundingClientRect()
        const cs = getComputedStyle(card)
        const h = Math.round(rect.height)
        const r = Math.round(parseFloat(cs.borderTopLeftRadius || '16')) || 16
        const cornerExponent = parseCornerExponent(cs.getPropertyValue('corner-shape') || '')
        if (h > 36) {
          setCardMetrics((prev) =>
            prev.height === h && prev.radius === r && Math.abs(prev.cornerExponent - cornerExponent) < 0.01
              ? prev
              : { height: h, radius: r, cornerExponent },
          )
        }
      }
      updateMetrics()
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateMetrics) : null
      ro?.observe(card)
      return () => ro?.disconnect()
    }, [snap.resolved.effect, snap.prefs.cornerDecor, props.sessionId])

    // Watch session switches via slot-provided sessionId -> clear accumulation cleanly
    useEffect(() => {
      if (prevSessionIdRef.current !== props.sessionId) {
        prevSessionIdRef.current = props.sessionId
        engineRef.current?.resetAccumulation(false)
      }
    }, [props.sessionId])

    // Watch composer send gestures & typing steps (text input gently pops snow/leaves and clears the pile)
    useEffect(() => {
      const stage = stageRef.current
      if (!stage) return
      const composerRoot = findComposerCard(stage)
      if (!composerRoot) return

      let lastTypePopAt = 0
      const triggerStep = () => {
        const now = performance.now()
        if (now - lastTypePopAt < 75) return
        lastTypePopAt = now
        engineRef.current?.triggerTypingStep()
      }
      const onInput = (e: Event) => {
        triggerStep()
        const target = e.target as (HTMLElement & { value?: string }) | null
        const text =
          typeof target?.value === 'string' ? target.value : target?.textContent || ''
        const spell = matchHolidaySpell(text)
        if (spell) {
          engineRef.current?.triggerSpell(spell)
        }
      }
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          engineRef.current?.resetAccumulation(true)
          return
        }
        // Any non-modifier key (including Backspace, Delete, arrows, space, letters) triggers a step
        if (
          e.key !== 'Shift' &&
          e.key !== 'Control' &&
          e.key !== 'Alt' &&
          e.key !== 'Meta' &&
          e.key !== 'CapsLock' &&
          e.key !== 'Escape'
        ) {
          triggerStep()
        }
      }
      const onClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement | null
        const btn = target?.closest('button')
        if (!btn || btn.classList.contains('dsh-sfx-trigger') || btn.closest('.dsh-sfx-popover')) {
          return
        }
        const label = (btn.getAttribute('aria-label') || btn.title || btn.textContent || '').toLowerCase()
        if (label.includes('send') || label.includes('发送') || label.includes('排队') || label.includes('插话')) {
          engineRef.current?.resetAccumulation(true)
        }
      }

      composerRoot.addEventListener('input', onInput, true)
      composerRoot.addEventListener('keydown', onKeyDown, true)
      composerRoot.addEventListener('click', onClick, true)

      // Allow clicking Santa's flying sleigh directly without making the entire stage block page clicks
      const onDocPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 || !stageRef.current || !engineRef.current) return
        const rect = stageRef.current.getBoundingClientRect()
        const lx = e.clientX - rect.left
        const ly = e.clientY - rect.top
        if (lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height) {
          engineRef.current.tryClickSleigh(lx, ly)
        }
      }
      document.addEventListener('pointerdown', onDocPointerDown, true)

      return () => {
        composerRoot.removeEventListener('input', onInput, true)
        composerRoot.removeEventListener('keydown', onKeyDown, true)
        composerRoot.removeEventListener('click', onClick, true)
        document.removeEventListener('pointerdown', onDocPointerDown, true)
      }
    }, [snap.resolved.effect])

    // Watch dsh dark-theme attribute/class mutations on body & documentElement
    useEffect(() => {
      if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return
      const syncTheme = () => setDark(readDarkTheme())
      syncTheme()
      const observer = new MutationObserver(syncTheme)
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme', 'data-theme', 'class', 'style'],
      })
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme', 'data-theme', 'class', 'style'],
      })
      const mq =
        typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-color-scheme: dark)')
          : null
      mq?.addEventListener?.('change', syncTheme)
      return () => {
        observer.disconnect()
        mq?.removeEventListener?.('change', syncTheme)
      }
    }, [])

    // Respect system reduced-motion preference
    useEffect(() => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      const onChange = () => setReducedMotion(mq.matches)
      onChange()
      mq.addEventListener?.('change', onChange)
      return () => mq.removeEventListener?.('change', onChange)
    }, [])

    const activeEffect = snap.resolved.effect

    useEffect(() => {
      if (!activeEffect || reducedMotion) {
        engineRef.current = null
        return
      }
      const canvas = canvasRef.current
      const stage = stageRef.current
      if (!canvas || !stage) return
      const ctx2d = canvas.getContext('2d')
      if (!ctx2d) return

      const options = {
        effect: activeEffect,
        density: snap.prefs.density,
        growthSpeed: snap.prefs.growthSpeed,
        leafScale: snap.prefs.leafScale ?? 1,
        sceneProps: snap.prefs.sceneProps ?? true,
        lootBeams: snap.prefs.lootBeams ?? true,
        dark,
        nightBoost: snap.resolved.nightBoost,
        windFactor: snap.resolved.windFactor,
        platformRadius: cardMetrics.radius,
        platformCornerExponent: cardMetrics.cornerExponent,
      }

      if (!engineRef.current) {
        engineRef.current = new SeasonalParticleEngine(options)
      } else {
        engineRef.current.setOptions(options)
      }

      const syncSize = () => {
        const rect = stage.getBoundingClientRect()
        const width = Math.max(120, Math.round(rect.width))
        const height = Math.max(60, Math.round(rect.height))
        setStageWidth((prev) => (prev === width ? prev : width))
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        engineRef.current?.resize(width, height)
      }

      syncSize()
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
      ro?.observe(stage)

      let rafId = 0
      let lastTime = performance.now()
      let lastAttrUpdate = 0

      const tick = (now: number) => {
        if (!document.hidden && engineRef.current) {
          const dt = (now - lastTime) / 1000
          engineRef.current.step(dt)
          engineRef.current.render(ctx2d)
          if (now - lastAttrUpdate > 400) {
            lastAttrUpdate = now
            stage.dataset.pileHeight = engineRef.current.getMaxPileHeight().toFixed(1)
          }
        }
        lastTime = now
        rafId = requestAnimationFrame(tick)
      }

      rafId = requestAnimationFrame(tick)
      return () => {
        cancelAnimationFrame(rafId)
        ro?.disconnect()
      }
    }, [
      activeEffect,
      reducedMotion,
      snap.prefs.density,
      snap.prefs.growthSpeed,
      snap.prefs.leafScale,
      snap.prefs.sceneProps,
      snap.prefs.lootBeams,
      dark,
      snap.resolved.nightBoost,
      snap.resolved.windFactor,
      cardMetrics.radius,
      cardMetrics.cornerExponent,
    ])

    if (!activeEffect || reducedMotion) return null

    const propsEnabled = snap.prefs.sceneProps ?? true
    const stageLayout =
      isWinterSceneEffect(activeEffect) && propsEnabled
        ? getHolidayStageLayout(stageWidth, activeEffect)
        : null

    return (
      <>
        <div
          ref={stageRef}
          className="dsh-sfx-stage"
          style={{ bottom: `calc(100% - ${cardMetrics.radius}px)` }}
          data-seasonal-effect={activeEffect}
          data-seasonal-source={snap.resolved.source}
        >
          <canvas ref={canvasRef} className="dsh-sfx-canvas" aria-hidden="true" />
          {stageLayout?.moon.visible && (
            <button
              type="button"
              className="dsh-sfx-tree-hitbox"
              title="点一点平安夜弯月许愿"
              aria-label="点击平安夜弯月召唤许愿流星"
              style={{
                left: Math.round(stageLayout.moon.x - stageLayout.moon.r),
                top: Math.round(stageLayout.moon.y - stageLayout.moon.r),
                width: stageLayout.moon.r * 2,
                height: stageLayout.moon.r * 2,
              }}
              onClick={() => engineRef.current?.triggerMoonInteract()}
            />
          )}
          {stageLayout?.leftCluster.visible && (
            <button
              type="button"
              className="dsh-sfx-tree-hitbox"
              title={activeEffect === 'christmas-eve' ? '点亮平安夜小灯笼' : '逗一逗姜饼人'}
              aria-label={activeEffect === 'christmas-eve' ? '点击平安夜灯笼与平安果' : '点击圣诞姜饼人'}
              style={{
                left: Math.round(stageLayout.leftCluster.x - stageLayout.leftCluster.hitWidth / 2),
                bottom: cardMetrics.radius,
                width: stageLayout.leftCluster.hitWidth,
                height: stageLayout.leftCluster.hitHeight,
              }}
              onClick={() => engineRef.current?.triggerLeftPropInteract()}
            />
          )}
          {stageLayout?.reindeer.visible && (
            <button
              type="button"
              className="dsh-sfx-tree-hitbox"
              title="摸一摸红鼻小驯鹿鲁道夫"
              aria-label="点击红鼻小驯鹿互动"
              style={{
                left: Math.round(stageLayout.reindeer.x - stageLayout.reindeer.hitWidth / 2),
                bottom: cardMetrics.radius,
                width: stageLayout.reindeer.hitWidth,
                height: stageLayout.reindeer.hitHeight,
              }}
              onClick={() => engineRef.current?.triggerReindeerInteract()}
            />
          )}
          {stageLayout?.santa.visible && (
            <button
              type="button"
              className="dsh-sfx-tree-hitbox"
              title="找圣诞老人领圣诞宝物"
              aria-label="点击圣诞老人撒出圣诞宝物"
              style={{
                left: Math.round(stageLayout.santa.x - stageLayout.santa.hitWidth / 2),
                bottom: cardMetrics.radius,
                width: stageLayout.santa.hitWidth,
                height: stageLayout.santa.hitHeight,
              }}
              onClick={() => engineRef.current?.triggerSantaInteract()}
            />
          )}
          {stageLayout?.snowman.visible && (
            <button
              type="button"
              className="dsh-sfx-tree-hitbox"
              title="摸一摸小雪人"
              aria-label="点击小雪人互动"
              style={{
                left: Math.round(stageLayout.snowman.x - stageLayout.snowman.hitWidth / 2),
                bottom: cardMetrics.radius,
                width: stageLayout.snowman.hitWidth,
                height: stageLayout.snowman.hitHeight,
              }}
              onClick={() => engineRef.current?.triggerSnowmanInteract()}
            />
          )}
          {stageLayout?.tree.visible && (
            <button
              type="button"
              className="dsh-sfx-tree-hitbox"
              title="点一点圣诞树"
              aria-label="点击圣诞树撒出圣诞宝物"
              style={{
                left: Math.round(stageLayout.tree.x - stageLayout.tree.hitWidth / 2),
                bottom: cardMetrics.radius,
                width: stageLayout.tree.hitWidth,
                height: stageLayout.tree.hitHeight,
              }}
              onClick={() => engineRef.current?.triggerTreeBurst()}
            />
          )}
        </div>
        {snap.prefs.cornerDecor && (
          <div
            className="dsh-sfx-corners-wrap"
            style={{ height: cardMetrics.height, borderRadius: cardMetrics.radius }}
          >
            <ComposerCornerDecor effect={activeEffect} dark={dark} />
          </div>
        )}
      </>
    )
  }
}
