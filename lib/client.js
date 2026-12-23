window.__ModuleLoader__.load({
	id: "dsh-seasonal-fx",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);

// src/client/SeasonalControl.tsx
var import_react = require("react");
var import_react_dom = require("react-dom");

// src/client/festivals/index.ts
var FESTIVAL_ACTIVITY_WINDOWS = [
  {
    id: "christmas-eve",
    label: "\u5E73\u5B89\u591C\u9650\u5B9A",
    kind: "holiday",
    effect: "christmas-eve",
    startsAt: "12-24",
    expiresAt: "12-24"
  },
  {
    id: "christmas-day",
    label: "\u5723\u8BDE\u8282\u9650\u5B9A",
    kind: "holiday",
    effect: "christmas",
    startsAt: "12-25",
    expiresAt: "12-25"
  }
];
var FESTIVAL_MODE_OPTIONS = [
  { value: "christmas-eve", label: "\u5E73\u5B89\u591C", icon: "\u{1F31F}" },
  { value: "christmas", label: "\u5723\u8BDE\u8282", icon: "\u{1F384}" }
];
function isChristmasEffect(effect) {
  return effect === "christmas-eve" || effect === "christmas";
}
function isWinterSceneEffect(effect) {
  return effect === "snow" || effect === "christmas-eve" || effect === "christmas";
}

// src/client/SeasonalControl.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var SEASON_MODE_OPTIONS = [
  { value: "auto", label: "\u81EA\u52A8", icon: "\u2728" },
  { value: "snow", label: "\u98D8\u96EA", icon: "\u2744\uFE0F" },
  { value: "rain", label: "\u7EC6\u96E8", icon: "\u{1F327}\uFE0F" },
  { value: "sakura", label: "\u6A31\u82B1", icon: "\u{1F338}" },
  { value: "firefly", label: "\u8424\u706B", icon: "\u{1FAB2}" },
  { value: "autumn", label: "\u843D\u53F6", icon: "\u{1F341}" },
  { value: "off", label: "\u5173\u95ED", icon: "\u{1F319}" }
];
var DENSITY_OPTIONS = [
  { value: "low", label: "\u8F7B\u67D4" },
  { value: "medium", label: "\u9002\u4E2D" },
  { value: "high", label: "\u6D53\u90C1" }
];
var GROWTH_SPEED_OPTIONS = [
  { value: "off", label: "\u4E0D\u5806\u79EF" },
  { value: "slow", label: "\u7F13\u6162" },
  { value: "normal", label: "\u6807\u51C6" },
  { value: "fast", label: "\u6781\u901F\u6D4B\u8BD5" }
];
function iconForEffect(effect) {
  switch (effect) {
    case "snow":
      return "\u2744\uFE0F";
    case "christmas-eve":
      return "\u{1F31F}";
    case "christmas":
      return "\u{1F384}";
    case "rain":
      return "\u{1F327}\uFE0F";
    case "sakura":
      return "\u{1F338}";
    case "firefly":
      return "\u2728";
    case "autumn":
      return "\u{1F341}";
    default:
      return "\u{1F319}";
  }
}
function createSeasonalControl(store) {
  return function SeasonalControl() {
    const snap = (0, import_react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
    const [open, setOpen] = (0, import_react.useState)(false);
    const [popoverPos, setPopoverPos] = (0, import_react.useState)({
      top: 12,
      right: 16
    });
    const [cityDraft, setCityDraft] = (0, import_react.useState)(snap.prefs.city);
    const anchorRef = (0, import_react.useRef)(null);
    const popoverRef = (0, import_react.useRef)(null);
    (0, import_react.useEffect)(() => {
      setCityDraft(snap.prefs.city);
    }, [snap.prefs.city]);
    (0, import_react.useEffect)(() => {
      if (!open) return;
      const updatePosition = () => {
        const anchor = anchorRef.current;
        if (!anchor) return;
        const rect = anchor.getBoundingClientRect();
        const panelHeight = popoverRef.current?.offsetHeight || 430;
        const margin = 12;
        const preferredTop = rect.top - panelHeight - 10;
        const clampedTop = Math.max(
          margin,
          Math.min(preferredTop, window.innerHeight - panelHeight - margin)
        );
        const right = Math.max(margin, window.innerWidth - rect.right);
        setPopoverPos({ top: Math.round(clampedTop), right: Math.round(right) });
      };
      updatePosition();
      const raf = requestAnimationFrame(updatePosition);
      window.addEventListener("resize", updatePosition);
      window.addEventListener("scroll", updatePosition, true);
      const onPointerDown = (e) => {
        const target = e.target;
        if (anchorRef.current && !anchorRef.current.contains(target) && (!popoverRef.current || !popoverRef.current.contains(target))) {
          setOpen(false);
        }
      };
      const onKeyDown = (e) => {
        if (e.key === "Escape") setOpen(false);
      };
      document.addEventListener("mousedown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", updatePosition);
        window.removeEventListener("scroll", updatePosition, true);
        document.removeEventListener("mousedown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    }, [open, snap.weather, snap.weatherError]);
    const applyCity = () => {
      store.updatePrefs({ city: cityDraft.trim() });
    };
    const activeIcon = iconForEffect(snap.resolved.effect);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { ref: anchorRef, className: "dsh-sfx-anchor", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "dsh-sfx-trigger",
          "data-active": snap.resolved.effect !== null ? "true" : "false",
          title: `\u6C1B\u56F4\u7279\u6548\uFF1A${snap.resolved.summary}`,
          "aria-label": "\u6C1B\u56F4\u7279\u6548\u8BBE\u7F6E",
          "aria-expanded": open,
          onClick: () => setOpen((v) => !v),
          children: activeIcon
        }
      ),
      open && typeof document !== "undefined" && (0, import_react_dom.createPortal)(
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            ref: popoverRef,
            className: "dsh-sfx-popover",
            style: { top: popoverPos.top, right: popoverPos.right },
            role: "dialog",
            "aria-label": "\u5B63\u8282\u4E0E\u5929\u6C14\u7279\u6548\u8BBE\u7F6E",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-header", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-sfx-title", children: "\u5B63\u8282\u4E0E\u5929\u6C14\u7279\u6548" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeIcon })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-status", children: snap.resolved.summary }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-section", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-label-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u65E5\u5E38\u5B63\u8282" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-pills", children: SEASON_MODE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "dsh-sfx-pill",
                    "data-selected": snap.prefs.mode === opt.value ? "true" : "false",
                    onClick: () => store.updatePrefs({ mode: opt.value }),
                    children: opt.label
                  },
                  opt.value
                )) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-section", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-label-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u8282\u65E5\u9650\u5B9A" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-pills", children: FESTIVAL_MODE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "dsh-sfx-pill",
                    "data-selected": snap.prefs.mode === opt.value ? "true" : "false",
                    onClick: () => store.updatePrefs({ mode: opt.value }),
                    children: [
                      opt.icon,
                      " ",
                      opt.label
                    ]
                  },
                  opt.value
                )) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-section", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-label-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5730\u533A\u5929\u6C14\u8054\u52A8" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-sfx-switch", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "checkbox",
                        checked: snap.prefs.weatherEnabled,
                        onChange: (e) => store.updatePrefs({ weatherEnabled: e.target.checked })
                      }
                    ),
                    "\u542F\u7528"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      type: "text",
                      className: "dsh-sfx-input",
                      placeholder: "\u8F93\u5165\u57CE\u5E02\uFF08\u5982 \u5317\u4EAC\u3001\u4E0A\u6D77\u3001Tokyo\uFF09",
                      value: cityDraft,
                      onChange: (e) => setCityDraft(e.target.value),
                      onKeyDown: (e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyCity();
                        }
                      }
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dsh-sfx-btn",
                      disabled: snap.weatherLoading,
                      onClick: applyCity,
                      children: snap.weatherLoading ? "\u67E5\u8BE2\u4E2D" : "\u5E94\u7528"
                    }
                  ),
                  snap.prefs.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dsh-sfx-btn",
                      disabled: snap.weatherLoading,
                      title: "\u5237\u65B0\u5B9E\u65F6\u5929\u6C14",
                      onClick: () => void store.refreshWeather(true),
                      children: "\u21BB"
                    }
                  )
                ] }),
                snap.weather && !snap.weatherError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-meta", children: [
                  snap.weather.resolvedName,
                  snap.weather.country ? ` (${snap.weather.country})` : "",
                  " \xB7",
                  " ",
                  snap.weather.description,
                  typeof snap.weather.temperatureC === "number" ? ` ${Math.round(snap.weather.temperatureC)}\xB0C` : "",
                  "\uFF08",
                  snap.weather.isDay ? "\u663C" : "\u591C",
                  "\uFF09"
                ] }),
                snap.weatherError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-error", children: snap.weatherError })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-section", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-label-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { whiteSpace: "nowrap" }, children: "\u7C92\u5B50\u5BC6\u5EA6" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-pills", children: DENSITY_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "dsh-sfx-pill",
                    "data-selected": snap.prefs.density === opt.value ? "true" : "false",
                    onClick: () => store.updatePrefs({ density: opt.value }),
                    children: opt.label
                  },
                  opt.value
                )) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 4 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-sfx-switch", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "checkbox",
                        checked: snap.prefs.sceneProps ?? true,
                        onChange: (e) => store.updatePrefs({ sceneProps: e.target.checked })
                      }
                    ),
                    "\u88C5\u9970\u7269\u54C1"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-sfx-switch", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "checkbox",
                        checked: snap.prefs.lootBeams ?? true,
                        onChange: (e) => store.updatePrefs({ lootBeams: e.target.checked })
                      }
                    ),
                    "\u6389\u5B9D\u5149\u67F1"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-sfx-switch", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "checkbox",
                        checked: snap.prefs.cornerDecor,
                        onChange: (e) => store.updatePrefs({ cornerDecor: e.target.checked })
                      }
                    ),
                    "\u5BF9\u89D2\u7F8E\u5316"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-section", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-label-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u843D\u53F6 / \u82B1\u74E3\u5927\u5C0F" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    Math.round((snap.prefs.leafScale ?? 1) * 100),
                    "%"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      type: "range",
                      className: "dsh-sfx-range",
                      min: 0.6,
                      max: 1.6,
                      step: 0.1,
                      value: snap.prefs.leafScale ?? 1,
                      onChange: (e) => store.updatePrefs({ leafScale: Number(e.target.value) })
                    }
                  ),
                  (snap.prefs.leafScale ?? 1) !== 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dsh-sfx-btn",
                      style: { height: 22, padding: "0 6px", fontSize: 11 },
                      onClick: () => store.updatePrefs({ leafScale: 1 }),
                      children: "\u91CD\u7F6E"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-section", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-label-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5806\u79EF / \u751F\u957F\u901F\u5EA6" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-pills", children: GROWTH_SPEED_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "dsh-sfx-pill",
                    "data-selected": snap.prefs.growthSpeed === opt.value ? "true" : "false",
                    onClick: () => store.updatePrefs({ growthSpeed: opt.value }),
                    children: opt.label
                  },
                  opt.value
                )) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-section", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-sfx-label-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5168\u5C40\u5230\u671F\u65E5\uFF08\u81EA\u52A8\u6A21\u5F0F\uFF09" }),
                  snap.prefs.expiresAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dsh-sfx-btn",
                      style: { height: 22, padding: "0 6px", fontSize: 11 },
                      onClick: () => store.updatePrefs({ expiresAt: "" }),
                      children: "\u6E05\u9664"
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    type: "date",
                    className: "dsh-sfx-input",
                    value: snap.prefs.expiresAt,
                    onChange: (e) => store.updatePrefs({ expiresAt: e.target.value })
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-sfx-meta", children: "\u4EC5\u5728\u6D3B\u52A8\u7A97\u53E3\u5185\u81EA\u52A8\u5F00\u542F\uFF1B\u8D85\u8FC7\u5230\u671F\u65E5\u540E\u5C06\u81EA\u52A8\u9759\u9ED8\u5173\u95ED\u3002" })
              ] })
            ]
          }
        ),
        document.body
      )
    ] });
  };
}

// src/client/SeasonalOverlay.tsx
var import_react4 = require("react");

// src/client/ComposerCornerDecor.tsx
var import_react3 = require("react");

// src/client/festivals/christmasBorder.tsx
var import_react2 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function ChristmasBorderCanvas({
  variant,
  dark
}) {
  const canvasRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 640;
    let height = 96;
    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(140, Math.round(rect.width));
      height = Math.max(60, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncSize) : null;
    if (canvas.parentElement) ro?.observe(canvas.parentElement);
    const isEve = variant === "christmas-eve";
    const bulbColors = isEve ? ["#ffe49e", "#fbbf24", "#fff5cc", "#f59e0b"] : ["#ff5252", "#ffd966", "#34d399", "#38bdf8"];
    const drawHollyLeaf = (cx, cy, angle, len) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const grad = ctx.createLinearGradient(0, -len * 0.4, len, len * 0.4);
      grad.addColorStop(0, dark ? "#2f8554" : "#266d45");
      grad.addColorStop(1, dark ? "#144429" : "#184b2e");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.35, -len * 0.42, len * 0.52, -len * 0.16);
      ctx.quadraticCurveTo(len * 0.78, -len * 0.32, len, 0);
      ctx.quadraticCurveTo(len * 0.78, len * 0.32, len * 0.52, len * 0.16);
      ctx.quadraticCurveTo(len * 0.35, len * 0.42, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = dark ? "rgba(135, 228, 172, 0.35)" : "rgba(215, 252, 228, 0.45)";
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(1.2, 0);
      ctx.lineTo(len * 0.82, 0);
      ctx.stroke();
      ctx.restore();
    };
    const drawBerry = (bx, by, r) => {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.beginPath();
      ctx.arc(bx - r * 0.3, by - r * 0.3, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    };
    const drawMiniVelvetBow = (bx, by, scale = 1) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(scale, scale);
      ctx.strokeStyle = "#c81e2d";
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-0.8, 0.6);
      ctx.lineTo(-2.6, 4.2);
      ctx.moveTo(0.8, 0.6);
      ctx.lineTo(2.6, 4.2);
      ctx.stroke();
      ctx.fillStyle = "#e03131";
      ctx.beginPath();
      ctx.ellipse(-2.6, 0, 2.7, 1.35, -0.3, 0, Math.PI * 2);
      ctx.ellipse(2.6, 0, 2.7, 1.35, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd966";
      ctx.beginPath();
      ctx.arc(0, 0.1, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    const drawGoldenBell = (bx, by, swingAngle, scale = 1) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(swingAngle);
      ctx.scale(scale, scale);
      const grad = ctx.createRadialGradient(-1, 3.2, 0.3, 0, 4.2, 3.6);
      grad.addColorStop(0, "#fff7c2");
      grad.addColorStop(0.55, "#facc15");
      grad.addColorStop(1, "#b47a12");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0.5);
      ctx.bezierCurveTo(2.5, 0.8, 3.1, 3.6, 3.5, 5.8);
      ctx.quadraticCurveTo(0, 6.6, -3.5, 5.8);
      ctx.bezierCurveTo(-3.1, 3.6, -2.5, 0.8, 0, 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#9a6510";
      ctx.lineWidth = 0.55;
      ctx.stroke();
      ctx.fillStyle = "#9a6510";
      ctx.beginPath();
      ctx.arc(0, 6.3, 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    let rafId = 0;
    const startAt = performance.now();
    const renderFrame = (now) => {
      if (!document.hidden) {
        const elapsed = (now - startAt) / 1e3;
        ctx.clearRect(0, 0, width, height);
        const trGlow = ctx.createRadialGradient(width - 4, 4, 2, width - 4, 4, Math.min(200, width * 0.3));
        if (isEve) {
          trGlow.addColorStop(0, dark ? "rgba(255, 214, 128, 0.22)" : "rgba(232, 174, 62, 0.16)");
          trGlow.addColorStop(0.55, dark ? "rgba(186, 222, 255, 0.08)" : "rgba(116, 168, 224, 0.06)");
          trGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        } else {
          trGlow.addColorStop(0, dark ? "rgba(244, 88, 88, 0.19)" : "rgba(220, 62, 68, 0.13)");
          trGlow.addColorStop(0.45, dark ? "rgba(255, 206, 92, 0.12)" : "rgba(226, 168, 52, 0.08)");
          trGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        }
        ctx.fillStyle = trGlow;
        ctx.fillRect(0, 0, width, height);
        const blGlow = ctx.createRadialGradient(4, height - 4, 2, 4, height - 4, Math.min(135, width * 0.2));
        blGlow.addColorStop(0, dark ? "rgba(255, 214, 128, 0.15)" : "rgba(224, 168, 58, 0.11)");
        blGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = blGlow;
        ctx.fillRect(0, 0, width, height);
        const padX = 24;
        const span = Math.max(80, width - padX * 2);
        const swags = Math.max(3, Math.min(7, Math.round(span / 104)));
        const swagW = span / swags;
        const swagPoint = (s, t) => {
          const x0 = padX + s * swagW;
          const x1 = x0 + swagW;
          const cx = (x0 + x1) * 0.5;
          const u = 1 - t;
          return {
            x: u * u * x0 + 2 * u * t * cx + t * t * x1,
            y: u * u * 1.4 + 2 * u * t * 8.6 + t * t * 1.4
          };
        };
        const needleRand = mulberry32(isEve ? 122401 : 122501);
        const stepsPerSwag = isEve ? 14 : 18;
        for (let s = 0; s < swags; s++) {
          for (let k = 0; k <= stepsPerSwag; k++) {
            const pt = swagPoint(s, k / stepsPerSwag);
            const needles = isEve ? 2 : 3;
            for (let n = 0; n < needles; n++) {
              const ang = Math.PI * (0.15 + needleRand() * 0.7);
              const len = (isEve ? 3.2 : 3.8) + needleRand() * 2.2;
              ctx.strokeStyle = n % 2 === 0 ? dark ? "rgba(34, 108, 66, 0.82)" : "rgba(28, 96, 58, 0.72)" : dark ? "rgba(54, 146, 90, 0.72)" : "rgba(42, 128, 76, 0.62)";
              ctx.lineWidth = 1.05;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              ctx.lineTo(pt.x + Math.cos(ang) * len, pt.y + Math.sin(ang) * len * 0.72);
              ctx.stroke();
            }
          }
        }
        ctx.strokeStyle = dark ? "rgba(28, 76, 48, 0.85)" : "rgba(24, 72, 44, 0.65)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let s = 0; s < swags; s++) {
          const x0 = padX + s * swagW;
          const x1 = x0 + swagW;
          const cx = (x0 + x1) * 0.5;
          if (s === 0) ctx.moveTo(x0, 1.4);
          ctx.quadraticCurveTo(cx, 8.6, x1, 1.4);
        }
        ctx.stroke();
        if (!isEve) {
          for (let s = 1; s < swags; s++) {
            const jx = padX + s * swagW;
            drawMiniVelvetBow(jx, 3, 0.82);
          }
        }
        const bulbsPerSwag = isEve ? 3 : 4;
        let bulbIndex = 0;
        for (let s = 0; s < swags; s++) {
          for (let b = 1; b <= bulbsPerSwag; b++) {
            const pt = swagPoint(s, b / (bulbsPerSwag + 1));
            const color = bulbColors[bulbIndex % bulbColors.length];
            const speed = isEve ? 1.5 : 3;
            const pulse = 0.52 + 0.48 * Math.sin(elapsed * speed + bulbIndex * 0.92);
            const glowR = isEve ? 8.2 : 8.6;
            const halo = ctx.createRadialGradient(pt.x, pt.y + 2.6, 0.4, pt.x, pt.y + 2.6, glowR);
            halo.addColorStop(0, color);
            halo.addColorStop(1, "rgba(255, 224, 130, 0)");
            ctx.save();
            ctx.globalAlpha = pulse * (dark ? 0.58 : 0.36);
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y + 2.6, glowR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            ctx.fillStyle = dark ? "#3f4c5e" : "#4b5a6e";
            ctx.fillRect(pt.x - 0.9, pt.y - 0.2, 1.8, 1.5);
            ctx.save();
            ctx.globalAlpha = 0.76 + pulse * 0.24;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(pt.x, pt.y + 2.8, 1.65, 2.25, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
            ctx.beginPath();
            ctx.arc(pt.x - 0.42, pt.y + 2.1, 0.48, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            bulbIndex += 1;
          }
        }
        ctx.save();
        ctx.globalAlpha = dark ? 0.92 : 0.86;
        drawHollyLeaf(width - 14, 11, Math.PI * 0.72, 13);
        drawHollyLeaf(width - 11, 13, Math.PI * 1.06, 12);
        drawHollyLeaf(width - 10, 14, Math.PI * 0.42, 11);
        drawBerry(width - 13.5, 11.5, 1.95);
        drawBerry(width - 10.5, 13.5, 1.8);
        drawBerry(width - 14.5, 14.5, 1.65);
        const bellSwing = Math.sin(elapsed * 2.5) * 0.12;
        drawGoldenBell(width - 14.5, 13.2, bellSwing + 0.16, isEve ? 0.85 : 0.95);
        if (!isEve) {
          drawGoldenBell(width - 10.5, 14.2, -bellSwing - 0.14, 0.88);
          drawMiniVelvetBow(width - 12.6, 10.2, 1.05);
        }
        drawHollyLeaf(7.5, height - 6.5, -Math.PI * 0.14, 7.6);
        drawHollyLeaf(6.2, height - 8.2, -Math.PI * 0.58, 7);
        drawBerry(7.5, height - 6.8, 1.3);
        drawBerry(9.6, height - 5.8, 1.15);
        ctx.restore();
        const rand2 = mulberry32(isEve ? 20261224 : 20261225);
        for (let i = 0; i < 48; i++) {
          const onRight = i < 32;
          const rx = Math.pow(rand2(), 1.7) * (onRight ? 145 : 92);
          const ry = Math.pow(rand2(), 1.6) * (onRight ? 58 : 42);
          const dx = onRight ? width - 2 - rx : 2 + rx;
          const dy = onRight ? 2 + ry : height - 2 - ry;
          const r = 0.55 + rand2() * 0.95;
          const twinkle = 0.4 + 0.6 * Math.sin(elapsed * 2.2 + i * 1.3);
          ctx.fillStyle = isEve ? dark ? `rgba(255, 228, 152, ${(0.42 * twinkle).toFixed(3)})` : `rgba(208, 148, 36, ${(0.3 * twinkle).toFixed(3)})` : dark ? `rgba(255, 218, 128, ${(0.4 * twinkle).toFixed(3)})` : `rgba(216, 86, 86, ${(0.24 * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [variant, dark]);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("canvas", { ref: canvasRef, className: "dsh-sfx-rain-border", "aria-hidden": "true" });
}

// src/client/ComposerCornerDecor.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function mulberry322(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function SnowFrostBorderCanvas({ dark }) {
  const canvasRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width));
      const h = Math.max(60, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const rand2 = mulberry322(20261206);
      const rgb = dark ? "220, 236, 255" : "90, 140, 195";
      const trHaze1 = ctx.createRadialGradient(w - 2, 2, 4, w - 2, 2, Math.min(220, w * 0.34));
      trHaze1.addColorStop(0, `rgba(${rgb}, ${dark ? 0.24 : 0.2})`);
      trHaze1.addColorStop(0.32, `rgba(${rgb}, ${dark ? 0.12 : 0.1})`);
      trHaze1.addColorStop(0.68, `rgba(${rgb}, ${dark ? 0.04 : 0.03})`);
      trHaze1.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = trHaze1;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w - 10, 0);
      ctx.scale(2.5, 0.52);
      const ellipMist = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.min(130, w * 0.2));
      ellipMist.addColorStop(0, `rgba(${rgb}, ${dark ? 0.16 : 0.14})`);
      ellipMist.addColorStop(0.5, `rgba(${rgb}, ${dark ? 0.06 : 0.05})`);
      ellipMist.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = ellipMist;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(130, w * 0.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const blHaze = ctx.createRadialGradient(2, h - 2, 4, 2, h - 2, Math.min(140, w * 0.22));
      blHaze.addColorStop(0, `rgba(${rgb}, ${dark ? 0.2 : 0.16})`);
      blHaze.addColorStop(0.4, `rgba(${rgb}, ${dark ? 0.08 : 0.06})`);
      blHaze.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = blHaze;
      ctx.fillRect(0, 0, w, h);
      const drawSpecks = (count, originX, originY, spreadX, spreadY, dirX, dirY) => {
        for (let i = 0; i < count; i++) {
          const rx = Math.pow(rand2(), 1.9) * spreadX;
          const ry = Math.pow(rand2(), 1.7) * spreadY;
          const x = originX + dirX * rx;
          const y = originY + dirY * ry;
          if (x < 0 || x > w || y < 0 || y > h) continue;
          const distFrac = Math.min(1, Math.hypot(rx / spreadX, ry / spreadY));
          const alpha = Math.pow(1 - distFrac, 1.3) * (dark ? 0.42 : 0.32) * (0.35 + rand2() * 0.65);
          const r = 0.5 + rand2() * 0.95;
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawSpecks(320, w - 1, 1, Math.min(260, w * 0.4), Math.min(h * 0.94, 108), -1, 1);
      drawSpecks(150, 1, h - 1, Math.min(150, w * 0.24), Math.min(h * 0.8, 86), 1, -1);
      const drawNeedle = (x0, y0, angle, length, alpha) => {
        const x1 = x0 + Math.cos(angle) * length;
        const y1 = y0 + Math.sin(angle) * length;
        ctx.save();
        ctx.shadowColor = `rgba(${rgb}, ${(alpha * 0.85).toFixed(3)})`;
        ctx.shadowBlur = 3.5;
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.65;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        const barbs = Math.max(1, Math.floor(length / 6.5));
        for (let b = 1; b <= barbs; b++) {
          const frac = b / (barbs + 0.65);
          const bx = x0 + (x1 - x0) * frac;
          const by = y0 + (y1 - y0) * frac;
          const barbLen = (1 - frac * 0.55) * Math.min(5.2, length * 0.22 + 1.2);
          for (const side of [-1, 1]) {
            const ba = angle + side * (0.72 + rand2() * 0.22);
            ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.68).toFixed(3)})`;
            ctx.lineWidth = 0.45;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(ba) * barbLen, by + Math.sin(ba) * barbLen);
            ctx.stroke();
          }
        }
        ctx.restore();
      };
      const topNeedles = [
        { frac: 0.72, len: 4.5, alpha: 0.11 },
        { frac: 0.78, len: 7.5, alpha: 0.15 },
        { frac: 0.835, len: 11.5, alpha: 0.19 },
        { frac: 0.885, len: 16.5, alpha: 0.24 },
        { frac: 0.928, len: 22, alpha: 0.28 },
        { frac: 0.964, len: 27.5, alpha: 0.33 }
      ];
      for (const n of topNeedles) {
        const angle = Math.PI * 0.52 + (rand2() - 0.5) * 0.36;
        drawNeedle(w * n.frac, 1, angle, n.len, dark ? n.alpha : n.alpha * 0.82);
      }
      drawNeedle(w - 1, 6, Math.PI * 0.82, 30, dark ? 0.32 : 0.25);
      drawNeedle(w - 1, 18, Math.PI * 0.92, 21, dark ? 0.25 : 0.2);
      drawNeedle(w - 1, 32, Math.PI * 0.88, 13, dark ? 0.18 : 0.14);
      drawNeedle(w - 1, 46, Math.PI * 0.9, 7, dark ? 0.12 : 0.1);
      drawNeedle(2, h - 2, -Math.PI * 0.22, 24, dark ? 0.28 : 0.22);
      drawNeedle(12, h - 1, -Math.PI * 0.36, 14, dark ? 0.2 : 0.16);
      drawNeedle(24, h - 1, -Math.PI * 0.42, 7, dark ? 0.13 : 0.1);
      drawNeedle(1, h - 15, -Math.PI * 0.12, 13, dark ? 0.2 : 0.16);
    };
    draw();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(draw) : null;
    if (canvas.parentElement) ro?.observe(canvas.parentElement);
    return () => ro?.disconnect();
  }, [dark]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("canvas", { ref: canvasRef, className: "dsh-sfx-rain-border", "aria-hidden": "true" });
}
function RainBorderCanvas({ dark }) {
  const canvasRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 640;
    let height = 112;
    const makeRightDrop = (slot, total) => {
      const span = Math.max(90, width / 6);
      const t = (slot + 0.15 + Math.random() * 0.7) / total;
      const offsetFromRight = 6 + t * (span - 8);
      const closeness = Math.max(0, Math.min(1, 1 - offsetFromRight / span));
      const x = Math.max(8, width - offsetFromRight);
      const startY = 4 + (1 - closeness) * 5;
      return {
        side: "right",
        closeness,
        x,
        y: startY,
        startY,
        maxY: Math.max(26, height * (0.24 + closeness * 0.66)),
        vy: 14 + closeness * 16 + Math.random() * 7,
        // Larger, clearer glossy water droplets
        radius: 1.85 + closeness * 1.5,
        tailLen: 10 + closeness * 32,
        state: "wait",
        timer: Math.random() * 4,
        swell: 0,
        alpha: 0.55 + closeness * 0.35,
        trail: []
      };
    };
    const makeLeftDrop = (slot, total) => {
      const span = Math.max(48, width / 10);
      const t = (slot + 0.2 + Math.random() * 0.6) / total;
      const x = 6 + t * (span - 8);
      const closeness = Math.max(0, Math.min(1, 1 - x / span));
      const startY = 6 + Math.random() * 14;
      return {
        side: "left",
        closeness,
        x,
        y: startY,
        startY,
        maxY: height - 5,
        vy: 16 + closeness * 12 + Math.random() * 6,
        radius: 1.75 + closeness * 0.95,
        tailLen: 16 + closeness * 20,
        state: "wait",
        timer: 0.6 + Math.random() * 3.8,
        swell: 0,
        alpha: 0.55 + closeness * 0.3,
        trail: []
      };
    };
    const RIGHT_COUNT = 8;
    const LEFT_COUNT = 3;
    let rightDrops = Array.from(
      { length: RIGHT_COUNT },
      (_, i) => makeRightDrop(i, RIGHT_COUNT)
    );
    let leftDrops = Array.from(
      { length: LEFT_COUNT },
      (_, i) => makeLeftDrop(i, LEFT_COUNT)
    );
    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const prevW = width;
      width = Math.max(120, Math.round(rect.width));
      height = Math.max(60, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (Math.abs(width - prevW) > 20) {
        rightDrops = Array.from({ length: RIGHT_COUNT }, (_, i) => makeRightDrop(i, RIGHT_COUNT));
        leftDrops = Array.from({ length: LEFT_COUNT }, (_, i) => makeLeftDrop(i, LEFT_COUNT));
      }
    };
    syncSize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncSize) : null;
    if (canvas.parentElement) ro?.observe(canvas.parentElement);
    let rafId = 0;
    let last = performance.now();
    const drawDroplet = (x, y, r, alpha) => {
      const rx = r * 0.84;
      const ry = r * 1.18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = dark ? "rgba(0, 0, 0, 0.48)" : "rgba(20, 45, 75, 0.22)";
      ctx.beginPath();
      ctx.ellipse(x, y + ry * 0.42, rx * 0.92, ry * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      const bodyGrad = ctx.createLinearGradient(x, y - ry, x, y + ry);
      if (dark) {
        bodyGrad.addColorStop(0, "rgba(0, 0, 0, 0.24)");
        bodyGrad.addColorStop(0.55, "rgba(180, 215, 250, 0.05)");
        bodyGrad.addColorStop(1, "rgba(205, 234, 255, 0.24)");
      } else {
        bodyGrad.addColorStop(0, "rgba(30, 65, 110, 0.14)");
        bodyGrad.addColorStop(0.55, "rgba(160, 205, 245, 0.06)");
        bodyGrad.addColorStop(1, "rgba(255, 255, 255, 0.34)");
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark ? "rgba(205, 232, 255, 0.22)" : "rgba(70, 122, 182, 0.26)";
      ctx.lineWidth = 0.55;
      ctx.stroke();
      ctx.strokeStyle = dark ? "rgba(225, 244, 255, 0.52)" : "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = Math.max(0.65, r * 0.22);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(x, y + ry * 0.14, rx * 0.72, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.beginPath();
      ctx.arc(x - rx * 0.34, y - ry * 0.38, Math.max(0.45, r * 0.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    const drawTrail = (d) => {
      if (d.trail.length < 2) return;
      const head = d.trail[d.trail.length - 1];
      const tail = d.trail[0];
      const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      grad.addColorStop(0, "rgba(190, 224, 255, 0)");
      grad.addColorStop(
        1,
        dark ? `rgba(195, 228, 255, ${(d.alpha * 0.18).toFixed(2)})` : `rgba(88, 146, 210, ${(d.alpha * 0.16).toFixed(2)})`
      );
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(0.75, d.radius * 0.36);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
      ctx.restore();
    };
    const stepDrops = (drops, dt, respawn) => {
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        if (d.state === "wait") {
          d.timer -= dt;
          if (d.timer <= 0) {
            d.state = "slide";
            d.y = d.startY;
            d.trail = [{ x: d.x, y: d.y }];
          }
          continue;
        }
        if (d.state === "slide") {
          const slip = 0.7 + 0.45 * Math.sin(d.y * 0.18 + i * 1.9);
          d.y += d.vy * slip * dt;
          d.trail.push({ x: d.x, y: d.y });
          while (d.trail.length > 2 && d.y - d.trail[0].y > d.tailLen) {
            d.trail.shift();
          }
          if (d.y >= d.maxY) {
            if (d.side === "left") {
              d.y = d.maxY;
              d.state = "swell";
              d.swell = d.radius;
            } else {
              d.state = "fade";
            }
          }
        } else if (d.state === "swell") {
          d.swell += 1.05 * dt;
          if (d.trail.length > 2) d.trail.shift();
          if (d.swell >= d.radius + 1.15) {
            d.state = "fade";
          }
        } else {
          d.y += (d.side === "left" ? 40 : d.vy * 0.35) * dt;
          d.alpha -= (d.side === "left" ? 2.1 : 1.15) * dt;
          if (d.trail.length > 2) d.trail.shift();
          if (d.alpha <= 0.02 || d.y > height + 6) {
            drops[i] = respawn(i);
            drops[i].timer = 1 + Math.random() * 3.2;
            continue;
          }
        }
        drawTrail(d);
        drawDroplet(d.x, d.y, d.state === "swell" ? d.swell : d.radius, d.alpha);
      }
    };
    const tick = (now) => {
      const dt = Math.min((now - last) / 1e3, 0.05);
      last = now;
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        const rightSpan = Math.max(90, width / 6);
        const trGrad = ctx.createRadialGradient(width - 6, 4, 4, width - 6, 4, rightSpan);
        trGrad.addColorStop(0, dark ? "rgba(150, 205, 255, 0.13)" : "rgba(92, 150, 214, 0.11)");
        trGrad.addColorStop(1, "rgba(150, 205, 255, 0)");
        ctx.fillStyle = trGrad;
        ctx.fillRect(0, 0, width, height);
        stepDrops(rightDrops, dt, (idx) => makeRightDrop(idx, RIGHT_COUNT));
        stepDrops(leftDrops, dt, (idx) => makeLeftDrop(idx, LEFT_COUNT));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [dark]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("canvas", { ref: canvasRef, className: "dsh-sfx-rain-border", "aria-hidden": "true" });
}
function AmbientCornerCanvas({
  effect,
  dark
}) {
  const canvasRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width));
      const h = Math.max(60, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const seed = effect === "sakura" ? 3031 : effect === "firefly" ? 7079 : 9091;
      const rand2 = mulberry322(seed);
      const palette = effect === "sakura" ? {
        glowRgb: dark ? "255, 196, 222" : "236, 118, 166",
        dustRgb: dark ? "255, 220, 236" : "236, 122, 168",
        bokeh: dark ? ["rgba(255,204,226,0.22)", "rgba(255,228,240,0.18)", "rgba(244,158,196,0.16)"] : ["rgba(240,126,172,0.18)", "rgba(248,176,204,0.16)", "rgba(226,102,150,0.14)"]
      } : effect === "firefly" ? {
        glowRgb: dark ? "168, 232, 112" : "116, 184, 88",
        dustRgb: dark ? "224, 255, 134" : "156, 206, 84",
        bokeh: dark ? ["rgba(228,255,126,0.24)", "rgba(176,245,130,0.18)", "rgba(255,242,156,0.16)"] : ["rgba(172,216,74,0.2)", "rgba(128,192,92,0.16)", "rgba(232,198,66,0.15)"]
      } : {
        glowRgb: dark ? "242, 154, 72" : "216, 114, 42",
        dustRgb: dark ? "255, 198, 112" : "218, 124, 48",
        bokeh: dark ? ["rgba(255,176,84,0.22)", "rgba(240,118,54,0.18)", "rgba(255,214,116,0.16)"] : ["rgba(224,126,46,0.18)", "rgba(208,88,36,0.15)", "rgba(234,168,54,0.16)"]
      };
      const trGrad = ctx.createRadialGradient(w - 2, 2, 4, w - 2, 2, Math.min(185, w * 0.28));
      trGrad.addColorStop(0, `rgba(${palette.glowRgb}, ${dark ? 0.19 : 0.16})`);
      trGrad.addColorStop(0.45, `rgba(${palette.glowRgb}, ${dark ? 0.06 : 0.05})`);
      trGrad.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
      ctx.fillStyle = trGrad;
      ctx.fillRect(0, 0, w, h);
      const blGrad = ctx.createRadialGradient(2, h - 2, 4, 2, h - 2, Math.min(125, w * 0.19));
      blGrad.addColorStop(0, `rgba(${palette.glowRgb}, ${dark ? 0.15 : 0.12})`);
      blGrad.addColorStop(0.45, `rgba(${palette.glowRgb}, ${dark ? 0.04 : 0.03})`);
      blGrad.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
      ctx.fillStyle = blGrad;
      ctx.fillRect(0, 0, w, h);
      const drawBokeh = (count, ox, oy, sx, sy, dx, dy) => {
        for (let i = 0; i < count; i++) {
          const rx = Math.pow(rand2(), 1.45) * sx;
          const ry = Math.pow(rand2(), 1.35) * sy;
          const x = ox + dx * rx;
          const y = oy + dy * ry;
          const r = 3.5 + rand2() * 8.5;
          const color = palette.bokeh[Math.floor(rand2() * palette.bokeh.length)];
          const orb = ctx.createRadialGradient(x, y, 0, x, y, r);
          orb.addColorStop(0, color);
          orb.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = orb;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawBokeh(10, w - 6, 6, Math.min(130, w * 0.2), Math.min(h * 0.72, 76), -1, 1);
      drawBokeh(6, 6, h - 6, Math.min(86, w * 0.14), Math.min(h * 0.56, 56), 1, -1);
      const drawDust = (count, ox, oy, sx, sy, dx, dy) => {
        for (let i = 0; i < count; i++) {
          const rx = Math.pow(rand2(), 1.8) * sx;
          const ry = Math.pow(rand2(), 1.65) * sy;
          const x = ox + dx * rx;
          const y = oy + dy * ry;
          const distFrac = Math.min(1, Math.hypot(rx / sx, ry / sy));
          const alpha = Math.pow(1 - distFrac, 1.2) * (dark ? 0.44 : 0.34) * (0.4 + rand2() * 0.6);
          const r = 0.45 + rand2() * 0.85;
          ctx.fillStyle = `rgba(${palette.dustRgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawDust(150, w - 1, 1, Math.min(180, w * 0.28), Math.min(h * 0.82, 88), -1, 1);
      drawDust(80, 1, h - 1, Math.min(115, w * 0.18), Math.min(h * 0.66, 68), 1, -1);
    };
    draw();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(draw) : null;
    if (canvas.parentElement) ro?.observe(canvas.parentElement);
    return () => ro?.disconnect();
  }, [effect, dark]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("canvas", { ref: canvasRef, className: "dsh-sfx-rain-border", "aria-hidden": "true" });
}
function ComposerCornerDecor({ effect, dark }) {
  if (effect === "rain") {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-sfx-corners", "aria-hidden": "true", "data-corner-effect": "rain", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(RainBorderCanvas, { dark }) });
  }
  if (effect === "snow") {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-sfx-corners", "aria-hidden": "true", "data-corner-effect": "snow", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SnowFrostBorderCanvas, { dark }) });
  }
  if (effect === "christmas-eve" || effect === "christmas") {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-sfx-corners", "aria-hidden": "true", "data-corner-effect": effect, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ChristmasBorderCanvas, { variant: effect, dark }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-sfx-corners", "aria-hidden": "true", "data-corner-effect": effect, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AmbientCornerCanvas, { effect, dark }) });
}

// src/client/festivals/christmasProps.ts
function getHolidayStageLayout(width, effect) {
  const scale = width < 480 ? 0.84 : 1;
  const treeVisible = width >= 220;
  const treeX = width - 50 * scale;
  const snowmanX = width - 98 * scale;
  const isEve = effect === "christmas-eve";
  const isXmas = effect === "christmas";
  const santaVisible = isXmas && width >= 360;
  const santaX = width - 140 * scale;
  const reindeerVisible = isEve && width >= 330 || isXmas && width >= 430;
  const reindeerX = isXmas ? width - 182 * scale : width - 140 * scale;
  const leftClusterVisible = isEve && width >= 420 || isXmas && width >= 510;
  const leftClusterX = isXmas ? width - 232 * scale : width - 188 * scale;
  return {
    scale,
    tree: {
      visible: treeVisible,
      scale,
      x: treeX,
      hitWidth: Math.round(46 * scale),
      hitHeight: Math.round(72 * scale)
    },
    snowman: {
      visible: treeVisible,
      scale,
      x: snowmanX,
      hitWidth: Math.round(28 * scale),
      hitHeight: Math.round(44 * scale)
    },
    snowmanX,
    santa: {
      visible: santaVisible,
      scale,
      x: santaX,
      hitWidth: Math.round(36 * scale),
      hitHeight: Math.round(52 * scale)
    },
    reindeer: {
      visible: reindeerVisible,
      scale,
      x: reindeerX,
      hitWidth: Math.round(32 * scale),
      hitHeight: Math.round(42 * scale)
    },
    leftCluster: {
      visible: leftClusterVisible,
      scale,
      x: leftClusterX,
      hitWidth: Math.round(48 * scale),
      hitHeight: Math.round(56 * scale)
    },
    moon: {
      visible: isEve && width >= 460,
      x: width - 122,
      y: 46,
      r: 16
    }
  };
}
function drawEveCrescentSky(ctx, width, elapsed, dark, moonInteractElapsed = null) {
  if (width < 460) return;
  const mx = width - 122;
  const my = 46;
  const interactActive = moonInteractElapsed !== null && moonInteractElapsed >= 0 && moonInteractElapsed < 1;
  const interactP = interactActive ? moonInteractElapsed / 1 : 0;
  const moonRock = interactActive ? Math.sin(interactP * Math.PI * 5) * 0.28 * (1 - interactP) : 0;
  ctx.save();
  if (interactActive) {
    const ringR = 10 + interactP * 28;
    ctx.save();
    ctx.globalAlpha = (1 - interactP) * (dark ? 0.78 : 0.65);
    ctx.strokeStyle = dark ? "#ffe699" : "#d99b1e";
    ctx.lineWidth = Math.max(0.6, 2.2 * (1 - interactP));
    ctx.beginPath();
    ctx.arc(mx, my, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const haloR = (dark ? 26 : 18) + (interactActive ? Math.sin(interactP * Math.PI) * 14 : 0);
  const halo = ctx.createRadialGradient(mx, my, 2, mx, my, haloR);
  halo.addColorStop(0, dark ? "rgba(255, 236, 166, 0.36)" : "rgba(232, 184, 68, 0.22)");
  halo.addColorStop(0.55, dark ? "rgba(255, 214, 118, 0.1)" : "rgba(232, 184, 68, 0.06)");
  halo.addColorStop(1, "rgba(255, 214, 118, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(mx, my, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(-0.32 + moonRock);
  const moonGrad = ctx.createLinearGradient(-8, -8, 8, 8);
  moonGrad.addColorStop(0, dark ? "#fff7d6" : "#f2c14e");
  moonGrad.addColorStop(1, dark ? "#f5be42" : "#d9981e");
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 8.8, 0.22 * Math.PI, 1.78 * Math.PI, false);
  ctx.arc(3.8, -0.4, 7.2, 1.66 * Math.PI, 0.34 * Math.PI, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const stars = [
    [mx - 22, my - 5, 3.2, 0.4],
    [mx + 19, my - 8, 2.7, 1.8],
    [mx - 14, my + 11, 2.1, 3.1],
    [mx + 27, my + 7, 2.4, 4.4]
  ];
  for (const [sx, sy, r, phase] of stars) {
    const twinkle = 0.52 + 0.48 * Math.sin(elapsed * 2.6 + phase);
    ctx.save();
    ctx.globalAlpha = twinkle * (dark ? 0.92 : 0.78);
    ctx.fillStyle = dark ? "#fff2bd" : "#d99b26";
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.quadraticCurveTo(sx + r * 0.16, sy - r * 0.16, sx + r, sy);
    ctx.quadraticCurveTo(sx + r * 0.16, sy + r * 0.16, sx, sy + r);
    ctx.quadraticCurveTo(sx - r * 0.16, sy + r * 0.16, sx - r, sy);
    ctx.quadraticCurveTo(sx - r * 0.16, sy - r * 0.16, sx, sy - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function drawEveLampAndApple(ctx, x, baseY, scale, elapsed, dark, interactElapsed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  const pulseBoost = interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.9 ? Math.sin(interactElapsed / 0.9 * Math.PI) * 0.48 : 0;
  ctx.fillStyle = dark ? "rgba(6, 10, 20, 0.44)" : "rgba(54, 78, 112, 0.22)";
  ctx.beginPath();
  ctx.ellipse(-2, -0.6, 19, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(-9, 0);
  const postGrad = ctx.createLinearGradient(-4, 0, 4, 0);
  postGrad.addColorStop(0, "#232a36");
  postGrad.addColorStop(0.5, "#465368");
  postGrad.addColorStop(1, "#1a202a");
  ctx.fillStyle = postGrad;
  ctx.beginPath();
  ctx.roundRect(-5.5, -3.5, 11, 3.5, 1.2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-3.4, -7.5, 6.8, 4.5, 1);
  ctx.fill();
  ctx.fillRect(-1.4, -36, 2.8, 29);
  ctx.fillStyle = "#384356";
  ctx.fillRect(-4.8, -32.5, 9.6, 1.3);
  ctx.strokeStyle = "#3e4a5e";
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-1.2, -32);
  ctx.quadraticCurveTo(-5.6, -32, -4.5, -27.8);
  ctx.moveTo(1.2, -32);
  ctx.quadraticCurveTo(5.6, -32, 4.5, -27.8);
  ctx.stroke();
  const lampY = -42.5;
  const breath = 0.8 + 0.2 * Math.sin(elapsed * 2.2) + pulseBoost;
  const haloR = 30 + pulseBoost * 16;
  const halo = ctx.createRadialGradient(0, lampY, 1.5, 0, lampY, haloR);
  halo.addColorStop(0, dark ? "rgba(255, 224, 138, 0.78)" : "rgba(255, 198, 86, 0.48)");
  halo.addColorStop(0.45, dark ? "rgba(255, 182, 72, 0.3)" : "rgba(255, 178, 64, 0.16)");
  halo.addColorStop(1, "rgba(255, 178, 64, 0)");
  ctx.save();
  ctx.globalAlpha = Math.min(1, breath);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, lampY, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#252d3a";
  ctx.beginPath();
  ctx.roundRect(-4.4, -37.2, 8.8, 2, 0.8);
  ctx.fill();
  const glassGrad = ctx.createRadialGradient(0, lampY, 0.5, 0, lampY, 7.2);
  glassGrad.addColorStop(0, "#fffdf0");
  glassGrad.addColorStop(0.48, "#ffd466");
  glassGrad.addColorStop(1, "#e89624");
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-3.6, -37.2);
  ctx.lineTo(-5.2, -46.5);
  ctx.lineTo(5.2, -46.5);
  ctx.lineTo(3.6, -37.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#252d3a";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-3.6, -37.2);
  ctx.lineTo(-5.2, -46.5);
  ctx.moveTo(3.6, -37.2);
  ctx.lineTo(5.2, -46.5);
  ctx.moveTo(0, -37.2);
  ctx.lineTo(0, -46.5);
  ctx.stroke();
  ctx.fillStyle = "#202733";
  ctx.beginPath();
  ctx.moveTo(-6.6, -46.2);
  ctx.quadraticCurveTo(0, -52.5, 6.6, -46.2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -51.4, 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark ? "rgba(242, 249, 255, 0.92)" : "rgba(220, 236, 252, 0.96)";
  ctx.beginPath();
  ctx.moveTo(-5.4, -47.1);
  ctx.quadraticCurveTo(0, -51.6, 5.4, -47.1);
  ctx.quadraticCurveTo(0, -48.6, -5.4, -47.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2e7d4b";
  ctx.beginPath();
  ctx.ellipse(-2.8, -29.5, 2.4, 1.1, -0.4, 0, Math.PI * 2);
  ctx.ellipse(2.8, -29.5, 2.4, 1.1, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e03e4b";
  ctx.beginPath();
  ctx.arc(0, -29.8, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(8, 0);
  if (pulseBoost > 0.01) {
    const hop = Math.sin(interactElapsed / 0.9 * Math.PI * 2) * 2.4 * (1 - interactElapsed / 0.9);
    ctx.translate(0, -Math.abs(hop));
  }
  ctx.fillStyle = "#e6ad3a";
  ctx.beginPath();
  ctx.ellipse(0, -1.2, 6.2, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  const appleGrad = ctx.createRadialGradient(-2.2, -9.5, 1, 0, -7.2, 7.6);
  appleGrad.addColorStop(0, "#ff6b72");
  appleGrad.addColorStop(0.45, "#d62839");
  appleGrad.addColorStop(1, "#8c1220");
  ctx.fillStyle = appleGrad;
  ctx.beginPath();
  ctx.moveTo(0, -12.6);
  ctx.bezierCurveTo(3.8, -14.2, 7.2, -10.5, 6.2, -5.6);
  ctx.bezierCurveTo(5.4, -2, 2.5, -1, 0, -2);
  ctx.bezierCurveTo(-2.5, -1, -5.4, -2, -6.2, -5.6);
  ctx.bezierCurveTo(-7.2, -10.5, -3.8, -14.2, 0, -12.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(40, 6, 12, 0.45)" : "rgba(110, 18, 28, 0.28)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
  ctx.beginPath();
  ctx.ellipse(-2.5, -9.6, 1.35, 2.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5c3820";
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -12.4);
  ctx.quadraticCurveTo(0.4, -15.2, 1.6, -16.2);
  ctx.stroke();
  ctx.fillStyle = "#389e5a";
  ctx.beginPath();
  ctx.ellipse(3.6, -14.5, 3, 1.35, -0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}
function drawSantaClaus(ctx, x, baseY, scale, elapsed, dark, interactElapsed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  let hopY = 0;
  let tilt = Math.sin(elapsed * 1.55) * 0.028;
  let waveBoost = 0;
  if (interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.78) {
    const p = interactElapsed / 0.78;
    hopY = -Math.sin(p * Math.PI) * 7.5;
    tilt = Math.sin(p * Math.PI * 5) * 0.14 * (1 - p);
    waveBoost = Math.sin(p * Math.PI) * 0.5;
  }
  ctx.fillStyle = dark ? "rgba(6, 10, 20, 0.44)" : "rgba(54, 78, 112, 0.24)";
  ctx.beginPath();
  ctx.ellipse(0, -0.6, 13.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, hopY);
  ctx.rotate(tilt);
  ctx.save();
  ctx.translate(-9.5, -18);
  ctx.rotate(-0.22 - waveBoost * 0.25);
  const sackGrad = ctx.createRadialGradient(-2, -2, 1.5, 0, 2, 11.5);
  sackGrad.addColorStop(0, "#c68347");
  sackGrad.addColorStop(0.65, "#9b5e2a");
  sackGrad.addColorStop(1, "#6f3f19");
  ctx.fillStyle = sackGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, 8.8, 10.2, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(42, 20, 8, 0.6)" : "rgba(92, 48, 18, 0.35)";
  ctx.lineWidth = 0.75;
  ctx.stroke();
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.roundRect(-5.2, -10.5, 5.2, 5.2, 0.8);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-3.1, -10.5, 1.1, 5.2);
  ctx.fillStyle = "#ffd966";
  ctx.beginPath();
  ctx.roundRect(-0.5, -11.8, 5.4, 5.8, 0.8);
  ctx.fill();
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(1.6, -11.8, 1.2, 5.8);
  ctx.strokeStyle = "#f5c24c";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-4.8, -6.2);
  ctx.quadraticCurveTo(0, -4.8, 4.8, -6.2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#1f242e";
  ctx.beginPath();
  ctx.roundRect(-7.5, -4.4, 6.2, 4.2, 1.8);
  ctx.roundRect(1.4, -4.4, 6.2, 4.2, 1.8);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.fillRect(-6, -3.5, 3, 1);
  ctx.fillRect(2.8, -3.5, 3, 1);
  ctx.save();
  ctx.translate(8.4, -21.5);
  const waveAngle = -0.58 + Math.sin(elapsed * 3.1) * 0.22 - waveBoost;
  ctx.rotate(waveAngle);
  ctx.fillStyle = "#d62839";
  ctx.beginPath();
  ctx.roundRect(-2.4, -2.5, 5, 9.8, 2.4);
  ctx.fill();
  ctx.fillStyle = "#f8fbff";
  ctx.beginPath();
  ctx.roundRect(-2.9, 5.2, 6, 2.6, 1.3);
  ctx.fill();
  ctx.fillStyle = "#26303d";
  ctx.beginPath();
  ctx.arc(0.1, 8.8, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const coatGrad = ctx.createRadialGradient(-3, -20, 2, 0, -16, 14);
  coatGrad.addColorStop(0, "#ef4444");
  coatGrad.addColorStop(0.62, "#c81e2d");
  coatGrad.addColorStop(1, "#8f1320");
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.ellipse(0, -15.5, 11.2, 12.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(50, 8, 12, 0.5)" : "rgba(120, 18, 28, 0.28)";
  ctx.lineWidth = 0.75;
  ctx.stroke();
  ctx.fillStyle = "#f8fbff";
  ctx.beginPath();
  ctx.roundRect(-10.2, -7.2, 20.4, 3.4, 1.7);
  ctx.fill();
  ctx.fillRect(-1.8, -24.5, 3.6, 18);
  ctx.fillStyle = "#1e242e";
  ctx.fillRect(-10.8, -15.2, 21.6, 3.1);
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = "#b47a12";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.roundRect(-3, -15.8, 6, 4.3, 0.9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#1e242e";
  ctx.fillRect(-1.5, -14.5, 3, 1.7);
  ctx.fillStyle = "#c81e2d";
  ctx.beginPath();
  ctx.ellipse(-8.6, -18.5, 3.4, 5.2, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f8fbff";
  ctx.beginPath();
  ctx.arc(-9.2, -21.2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#26303d";
  ctx.beginPath();
  ctx.arc(-8.2, -22.5, 1.9, 0, Math.PI * 2);
  ctx.fill();
  const faceGrad = ctx.createRadialGradient(-1.5, -31.5, 1, 0, -29.8, 7.6);
  faceGrad.addColorStop(0, "#ffe6d2");
  faceGrad.addColorStop(1, "#f4bfa0");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.arc(0, -29.8, 6.9, 0, Math.PI * 2);
  ctx.fill();
  const beardGrad = ctx.createLinearGradient(0, -28, 0, -17);
  beardGrad.addColorStop(0, "#ffffff");
  beardGrad.addColorStop(1, dark ? "#dce9f7" : "#e6eff8");
  ctx.fillStyle = beardGrad;
  ctx.strokeStyle = dark ? "rgba(175, 200, 228, 0.35)" : "rgba(130, 158, 190, 0.45)";
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(-6.8, -28.6);
  ctx.quadraticCurveTo(-8.2, -22.2, -4, -19.2);
  ctx.quadraticCurveTo(0, -16.8, 4, -19.2);
  ctx.quadraticCurveTo(8.2, -22.2, 6.8, -28.6);
  ctx.quadraticCurveTo(3.5, -26.5, 0, -26.8);
  ctx.quadraticCurveTo(-3.5, -26.5, -6.8, -28.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(244, 102, 118, 0.45)";
  ctx.beginPath();
  ctx.ellipse(-3.6, -29.4, 1.6, 1, 0, 0, Math.PI * 2);
  ctx.ellipse(3.6, -29.4, 1.6, 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(-2.3, -27.2, 2.6, 1.35, -0.2, 0, Math.PI * 2);
  ctx.ellipse(2.3, -27.2, 2.6, 1.35, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e86a68";
  ctx.beginPath();
  ctx.arc(0, -28.6, 1.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.arc(-0.45, -29, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1e242e";
  ctx.beginPath();
  ctx.arc(-2.5, -31, 0.95, 0, Math.PI * 2);
  ctx.arc(2.5, -31, 0.95, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-2.8, -31.3, 0.35, 0, Math.PI * 2);
  ctx.arc(2.2, -31.3, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(0, -34.6);
  const hatGrad = ctx.createLinearGradient(-7, -10, 9, 0);
  hatGrad.addColorStop(0, "#ef4444");
  hatGrad.addColorStop(1, "#991b1b");
  ctx.fillStyle = hatGrad;
  ctx.beginPath();
  ctx.moveTo(-7.2, 0.6);
  ctx.quadraticCurveTo(-5.2, -11.2, 3.2, -11.6);
  ctx.quadraticCurveTo(8.8, -11.4, 10.6, -3.5);
  ctx.quadraticCurveTo(6.4, -5.2, 5.2, -2.5);
  ctx.quadraticCurveTo(6.8, -0.6, 7.2, 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = dark ? "rgba(175, 200, 228, 0.35)" : "rgba(130, 158, 190, 0.45)";
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.roundRect(-8, -1.6, 16, 3.4, 1.7);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(10.8, -2.8, 2.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function drawReindeerCompanion(ctx, x, baseY, scale, elapsed, dark, interactElapsed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  let pranceY = 0;
  let pranceTilt = 0;
  let noseBoost = 0;
  if (interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.85) {
    const p = interactElapsed / 0.85;
    pranceY = -Math.sin(p * Math.PI) * 9;
    pranceTilt = -Math.sin(p * Math.PI) * 0.22;
    noseBoost = Math.sin(p * Math.PI) * 0.6;
  }
  ctx.fillStyle = dark ? "rgba(6, 10, 20, 0.42)" : "rgba(54, 78, 112, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, -0.6, 12.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, pranceY);
  ctx.rotate(pranceTilt);
  const coatGrad = ctx.createRadialGradient(-1, -13, 1.5, 0, -11, 12);
  coatGrad.addColorStop(0, "#c68952");
  coatGrad.addColorStop(0.65, "#9d6233");
  coatGrad.addColorStop(1, "#73421d");
  const coatDark = "#6b3d1a";
  const hoof = "#2a1c14";
  const tailWag = Math.sin(elapsed * 4.5) * 0.18;
  ctx.save();
  ctx.translate(-9.5, -13.2);
  ctx.rotate(tailWag);
  ctx.fillStyle = "#f8f2e8";
  ctx.beginPath();
  ctx.ellipse(-1.8, -0.8, 2.6, 1.6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const legXs = [-6.8, -3.2, 3.2, 6.4];
  for (let i = 0; i < legXs.length; i++) {
    const lx = legXs[i];
    const lift = pranceY < -1 && i >= 2 ? -2.4 : 0;
    ctx.fillStyle = i % 2 === 0 ? coatDark : "#8d562b";
    ctx.beginPath();
    ctx.roundRect(lx - 1.35, -9.8 + lift, 2.7, 9.4, 1.2);
    ctx.fill();
    ctx.fillStyle = hoof;
    ctx.beginPath();
    ctx.roundRect(lx - 1.5, -2.1 + lift, 3, 2.1, 0.8);
    ctx.fill();
  }
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.ellipse(-0.4, -12.4, 9.6, 6.2, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2dec5";
  ctx.beginPath();
  ctx.ellipse(2.6, -11.4, 4.8, 3.8, 0.25, 0, Math.PI * 2);
  ctx.fill();
  const headBob = Math.sin(elapsed * 2.1) * 0.055;
  ctx.save();
  ctx.translate(5.2, -16.5);
  ctx.rotate(headBob);
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.roundRect(-3.2, -7.8, 6.4, 9.5, 3);
  ctx.fill();
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.roundRect(-4.2, -2.2, 8.6, 3, 1.5);
  ctx.fill();
  ctx.strokeStyle = "#ffd966";
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(-2.5, -0.7);
  ctx.lineTo(2.8, -0.7);
  ctx.stroke();
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = "#b47a12";
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.arc(2.8, 2, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff9d6";
  ctx.beginPath();
  ctx.arc(2.2, 1.3, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark ? "#dfc099" : "#7d5432";
  ctx.lineWidth = 1.45;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-2, -11.5);
  ctx.quadraticCurveTo(-4.8, -17.5, -6.5, -20.5);
  ctx.moveTo(-4.4, -16.2);
  ctx.lineTo(-1.8, -18.8);
  ctx.moveTo(-5.3, -18.2);
  ctx.lineTo(-8.2, -18.5);
  ctx.moveTo(1.8, -11.5);
  ctx.quadraticCurveTo(4.2, -17.5, 5.8, -20.6);
  ctx.moveTo(3.8, -16.2);
  ctx.lineTo(1.5, -18.8);
  ctx.moveTo(4.7, -18.2);
  ctx.lineTo(7.8, -18.5);
  ctx.stroke();
  ctx.fillStyle = "#9d6233";
  ctx.beginPath();
  ctx.ellipse(-4.6, -10.2, 2.8, 1.45, -0.45, 0, Math.PI * 2);
  ctx.ellipse(4, -10.5, 2.6, 1.4, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2cfb6";
  ctx.beginPath();
  ctx.ellipse(-4.6, -10.2, 1.5, 0.7, -0.45, 0, Math.PI * 2);
  ctx.ellipse(4, -10.5, 1.4, 0.65, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.ellipse(0.6, -8.2, 5.6, 4.9, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2dec5";
  ctx.beginPath();
  ctx.ellipse(4.6, -6.8, 3.4, 2.6, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#18181b";
  ctx.beginPath();
  ctx.arc(1.6, -9.2, 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(1.2, -9.6, 0.45, 0, Math.PI * 2);
  ctx.fill();
  const nosePulse = 0.72 + 0.28 * Math.sin(elapsed * 3.2) + noseBoost;
  const noseHaloR = 8.5 + noseBoost * 8;
  const noseHalo = ctx.createRadialGradient(7.6, -7.2, 0.4, 7.6, -7.2, noseHaloR);
  noseHalo.addColorStop(0, "rgba(255, 68, 68, 0.92)");
  noseHalo.addColorStop(0.45, "rgba(255, 68, 68, 0.36)");
  noseHalo.addColorStop(1, "rgba(255, 68, 68, 0)");
  ctx.save();
  ctx.globalAlpha = Math.min(1, nosePulse);
  ctx.fillStyle = noseHalo;
  ctx.beginPath();
  ctx.arc(7.6, -7.2, noseHaloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ff3838";
  ctx.beginPath();
  ctx.arc(7.6, -7.2, 1.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.beginPath();
  ctx.arc(7.1, -7.7, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}
function drawChristmasLeftCorner(ctx, x, baseY, scale, elapsed, dark, interactElapsed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = dark ? "rgba(6, 10, 20, 0.42)" : "rgba(54, 78, 112, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, -0.6, 22, 2.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(14, -1);
  ctx.rotate(0.24);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const traceCane = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -24);
    ctx.arc(4.8, -24, 4.8, Math.PI, 0, false);
    ctx.lineTo(9.6, -21.5);
  };
  ctx.strokeStyle = dark ? "rgba(18, 22, 32, 0.65)" : "rgba(120, 42, 48, 0.42)";
  ctx.lineWidth = 5.4;
  traceCane();
  ctx.stroke();
  ctx.strokeStyle = "#fff9f5";
  ctx.lineWidth = 4.1;
  traceCane();
  ctx.stroke();
  ctx.save();
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 4.1;
  ctx.setLineDash([3.6, 4.2]);
  ctx.lineDashOffset = -1.2;
  traceCane();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.save();
  ctx.translate(-14, -1);
  ctx.rotate(-0.14);
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.roundRect(-3.6, -23.5, 4.2, 5.5, 1.2);
  ctx.fill();
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(-2, -23.5, 1.1, 5.5);
  const sockGrad = ctx.createLinearGradient(-5, -18, 6, -2);
  sockGrad.addColorStop(0, "#e53e49");
  sockGrad.addColorStop(1, "#a61c28");
  ctx.fillStyle = sockGrad;
  ctx.beginPath();
  ctx.moveTo(-4.8, -17.5);
  ctx.lineTo(4.2, -17.5);
  ctx.lineTo(4, -7.2);
  ctx.quadraticCurveTo(4.2, -1.5, -2.5, -0.8);
  ctx.quadraticCurveTo(-8.8, -0.4, -9, -4.4);
  ctx.quadraticCurveTo(-9, -7.4, -4.6, -8.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f5c24c";
  ctx.beginPath();
  ctx.arc(-7.1, -4.2, 2.1, 0, Math.PI * 2);
  ctx.arc(3, -4.2, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f8fbff";
  ctx.strokeStyle = dark ? "rgba(180, 204, 232, 0.4)" : "rgba(130, 158, 192, 0.55)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.roundRect(-6, -20.5, 11.4, 4.4, 2.2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.save();
  let hopY = 0;
  let hopTilt = Math.sin(elapsed * 2) * 0.045;
  let armLift = Math.sin(elapsed * 3) * 0.1;
  if (interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.75) {
    const p = interactElapsed / 0.75;
    hopY = -Math.sin(p * Math.PI) * 10.5;
    hopTilt = Math.sin(p * Math.PI * 4) * 0.18 * (1 - p);
    armLift = 0.45 * Math.sin(p * Math.PI);
  }
  ctx.translate(1, hopY);
  ctx.rotate(hopTilt);
  const gingerGrad = ctx.createRadialGradient(-2, -16, 1.5, 0, -13, 14);
  gingerGrad.addColorStop(0, "#d88c48");
  gingerGrad.addColorStop(0.65, "#b86b2d");
  gingerGrad.addColorStop(1, "#8c4b1c");
  const gingerStroke = dark ? "rgba(54, 24, 8, 0.68)" : "rgba(92, 46, 16, 0.45)";
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 3.4, -7.2);
    ctx.rotate(side * -0.18);
    ctx.fillStyle = gingerGrad;
    ctx.strokeStyle = gingerStroke;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.roundRect(-2.5, 0, 5, 7.6, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#fffaf2";
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-1.8, 5.2);
    ctx.quadraticCurveTo(0, 6.2, 1.8, 5.2);
    ctx.stroke();
    ctx.restore();
  }
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 4.8, -14.2);
    ctx.rotate(side * (-0.35 - armLift));
    ctx.fillStyle = gingerGrad;
    ctx.strokeStyle = gingerStroke;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.roundRect(-2.1, -2, 4.2, 7.2, 2.1);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#fffaf2";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-1.5, 3.2);
    ctx.quadraticCurveTo(0, 4, 1.5, 3.2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = gingerGrad;
  ctx.strokeStyle = gingerStroke;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.roundRect(-5.4, -17.5, 10.8, 11.4, 4.8);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -21.8, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#fffaf2";
  ctx.lineWidth = 0.85;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(-2.2, -23.5, 1.4, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2.2, -23.5, 1.4, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = "#241812";
  ctx.beginPath();
  ctx.arc(-2.2, -22.2, 0.9, 0, Math.PI * 2);
  ctx.arc(2.2, -22.2, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-2.5, -22.5, 0.32, 0, Math.PI * 2);
  ctx.arc(1.9, -22.5, 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 128, 148, 0.52)";
  ctx.beginPath();
  ctx.ellipse(-3.6, -20.5, 1.25, 0.75, 0, 0, Math.PI * 2);
  ctx.ellipse(3.6, -20.5, 1.25, 0.75, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fffaf2";
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.arc(0, -20.8, 2.3, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#e03131";
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(-3.1, -17.4);
  ctx.lineTo(-3.1, -14.6);
  ctx.closePath();
  ctx.moveTo(0, -16);
  ctx.lineTo(3.1, -17.4);
  ctx.lineTo(3.1, -14.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffd966";
  ctx.beginPath();
  ctx.arc(0, -16, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.arc(0, -12.6, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(0, -9.4, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}
function drawSantaSleigh(ctx, x, y, scale, direction, pitch, elapsed, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction * scale, scale);
  ctx.rotate(pitch);
  const drawReindeer = (rx, ry, phaseOffset, isRudolph) => {
    ctx.save();
    ctx.translate(rx, ry);
    const gallop = Math.sin(elapsed * 12.5 + phaseOffset);
    const bob = Math.cos(elapsed * 12.5 + phaseOffset) * 1.2;
    ctx.translate(0, bob);
    const coat = dark ? "#b27442" : "#8d562c";
    const coatDark = dark ? "#7e4d27" : "#6b3f1d";
    const belly = dark ? "#e2be9b" : "#cfa178";
    ctx.strokeStyle = coatDark;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    const frontSwing = gallop * 0.58;
    const backSwing = -gallop * 0.55;
    ctx.beginPath();
    ctx.moveTo(-5.4, 1.6);
    ctx.lineTo(-5.4 - Math.sin(backSwing) * 6.8, 1.6 + Math.cos(backSwing) * 6.4);
    ctx.moveTo(-3.6, 1.8);
    ctx.lineTo(-3.6 - Math.sin(backSwing * 0.72) * 6, 1.8 + Math.cos(backSwing * 0.72) * 5.8);
    ctx.moveTo(4.4, 1.4);
    ctx.lineTo(4.4 + Math.sin(frontSwing) * 7, 1.4 + Math.cos(frontSwing) * 6.2);
    ctx.moveTo(2.8, 1.6);
    ctx.lineTo(2.8 + Math.sin(frontSwing * 0.72) * 6.2, 1.6 + Math.cos(frontSwing * 0.72) * 5.6);
    ctx.stroke();
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.4, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(0.4, 1.4, 4.8, 1.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8f0e3";
    ctx.beginPath();
    ctx.ellipse(-7, -0.8, 1.8, 1.05, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(3.5, -1.2);
    ctx.lineTo(7, -6.5);
    ctx.lineTo(9.6, -5.4);
    ctx.lineTo(6.6, 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(9.5, -6.2, 3.4, 2.1, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.ellipse(-0.4, -1.5, 3.2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd966";
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(4.8, -2.6);
    ctx.lineTo(7.6, -1.2);
    ctx.stroke();
    ctx.fillStyle = "#ffd966";
    ctx.beginPath();
    ctx.arc(7.3, -0.9, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dark ? "#e0be96" : "#7c5534";
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(7.8, -7.8);
    ctx.lineTo(6.4, -13.2);
    ctx.moveTo(7, -10.5);
    ctx.lineTo(9.6, -12.4);
    ctx.moveTo(6.7, -11.6);
    ctx.lineTo(4.6, -13);
    ctx.stroke();
    ctx.fillStyle = "#18181b";
    ctx.beginPath();
    ctx.arc(9.7, -6.7, 0.6, 0, Math.PI * 2);
    ctx.fill();
    if (isRudolph) {
      const noseGlow = ctx.createRadialGradient(12.6, -6, 0.3, 12.6, -6, 7.5);
      noseGlow.addColorStop(0, "rgba(255, 68, 68, 0.98)");
      noseGlow.addColorStop(0.45, "rgba(255, 68, 68, 0.42)");
      noseGlow.addColorStop(1, "rgba(255, 68, 68, 0)");
      ctx.fillStyle = noseGlow;
      ctx.beginPath();
      ctx.arc(12.6, -6, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff3636";
      ctx.beginPath();
      ctx.arc(12.6, -6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(12.2, -6.3, 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#2d1c12";
      ctx.beginPath();
      ctx.arc(12.4, -6, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  ctx.strokeStyle = dark ? "rgba(255, 224, 130, 0.78)" : "rgba(196, 140, 32, 0.78)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-10, -3.5);
  ctx.quadraticCurveTo(4, 0.8, 16, -2);
  ctx.quadraticCurveTo(26, 0.4, 36, -2.8);
  ctx.quadraticCurveTo(46, -0.4, 56, -3.8);
  ctx.stroke();
  drawReindeer(12, -1.2, 2.2, false);
  drawReindeer(32, -2.5, 1.1, false);
  drawReindeer(52, -3.8, 0, true);
  ctx.save();
  ctx.translate(-24, 0);
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-16, 6.8);
  ctx.lineTo(12.5, 6.8);
  ctx.quadraticCurveTo(18.2, 6.8, 19, 1);
  ctx.quadraticCurveTo(19.2, -1.4, 16.2, -1.2);
  ctx.stroke();
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-9.5, 6.8);
  ctx.lineTo(-9.5, 2.5);
  ctx.moveTo(6.5, 6.8);
  ctx.lineTo(6.5, 2.5);
  ctx.stroke();
  ctx.fillStyle = "#9c6232";
  ctx.beginPath();
  ctx.ellipse(-8.2, -5.8, 6.8, 5.8, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-11.8, -12, 4, 3.8);
  ctx.fillStyle = "#ffd966";
  ctx.fillRect(-7.4, -12.8, 4.2, 4.4);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(-9.8, -10.8, 3.6, 3.4);
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.ellipse(2.4, -5.8, 5, 5.4, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(4.8, -8.5);
  ctx.rotate(-0.6 + Math.sin(elapsed * 6) * 0.28);
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.roundRect(-1.4, -6.2, 2.8, 6.2, 1.4);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, -6.2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#fde0c8";
  ctx.beginPath();
  ctx.arc(3.6, -11.4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(4.8, -9.2, 2.9, 2.4, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(0.8, -12.8);
  ctx.quadraticCurveTo(3.4, -18, -2, -16.4);
  ctx.quadraticCurveTo(0.4, -13.8, 6.2, -12.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(0.6, -13.6, 6, 1.8, 0.9);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2.2, -16.2, 1.45, 0, Math.PI * 2);
  ctx.fill();
  const sleighGrad = ctx.createLinearGradient(0, -6, 0, 4);
  sleighGrad.addColorStop(0, "#ef4444");
  sleighGrad.addColorStop(1, "#991b1b");
  ctx.fillStyle = sleighGrad;
  ctx.beginPath();
  ctx.moveTo(-14.8, -5.6);
  ctx.quadraticCurveTo(-13.6, 3.8, -6, 3.8);
  ctx.lineTo(11.5, 3.8);
  ctx.quadraticCurveTo(15.2, 3.5, 14.6, -2.6);
  ctx.quadraticCurveTo(9.2, -1, 4.8, -2.6);
  ctx.lineTo(-4.8, -2.6);
  ctx.quadraticCurveTo(-10.2, -7, -14.8, -5.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffd966";
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function rollHolidayLootKind(festiveMode) {
  const r = Math.random();
  if (!festiveMode) {
    if (r < 0.62) return "gift";
    if (r < 0.82) return "candy-cane";
    return "bell";
  }
  if (r < 0.24) return "gift";
  if (r < 0.37) return "candy-cane";
  if (r < 0.5) return "bell";
  if (r < 0.62) return "gingerbread";
  if (r < 0.74) return "stocking";
  if (r < 0.85) return "bauble";
  if (r < 0.93) return "apple";
  return "star";
}
function drawHolidayLootItem(ctx, kind, size, accentColor, dark, withShadow) {
  const s = size / 9.2;
  ctx.save();
  ctx.scale(s, s);
  if (withShadow) {
    ctx.fillStyle = dark ? "rgba(6, 10, 18, 0.4)" : "rgba(42, 66, 98, 0.2)";
    ctx.beginPath();
    ctx.ellipse(0, -0.4, 4.8, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  switch (kind) {
    case "candy-cane": {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(-1.2, -0.8);
        ctx.lineTo(-1.2, -9.2);
        ctx.arc(1.2, -9.2, 2.4, Math.PI, 0, false);
        ctx.lineTo(3.6, -7.8);
      };
      ctx.strokeStyle = dark ? "rgba(20, 24, 34, 0.6)" : "rgba(120, 42, 48, 0.42)";
      ctx.lineWidth = 3.2;
      path();
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.3;
      path();
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2.3;
      ctx.setLineDash([2.1, 2.3]);
      path();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "bell": {
      const bellGrad = ctx.createRadialGradient(-1.5, -7.2, 0.6, 0, -5.2, 5.2);
      bellGrad.addColorStop(0, "#fff5b8");
      bellGrad.addColorStop(0.5, "#facc15");
      bellGrad.addColorStop(1, "#b47a12");
      ctx.fillStyle = bellGrad;
      ctx.beginPath();
      ctx.moveTo(0, -10.2);
      ctx.bezierCurveTo(3.4, -10, 4.2, -6.2, 5, -2.8);
      ctx.quadraticCurveTo(0, -1.6, -5, -2.8);
      ctx.bezierCurveTo(-4.2, -6.2, -3.4, -10, 0, -10.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#925e0c";
      ctx.lineWidth = 0.65;
      ctx.stroke();
      ctx.fillStyle = "#925e0c";
      ctx.beginPath();
      ctx.arc(0, -1.8, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e03131";
      ctx.beginPath();
      ctx.ellipse(-1.8, -10.4, 1.9, 1, -0.3, 0, Math.PI * 2);
      ctx.ellipse(1.8, -10.4, 1.9, 1, 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "gingerbread": {
      ctx.fillStyle = "#c47432";
      ctx.strokeStyle = "#7c4318";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.arc(0, -8.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-4.6, -6.2, 9.2, 2.2, 1.1);
      ctx.roundRect(-2.4, -6.2, 4.8, 4.8, 1.6);
      ctx.roundRect(-2.8, -2.8, 2.2, 2.8, 1);
      ctx.roundRect(0.6, -2.8, 2.2, 2.8, 1);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-0.9, -8.8, 0.45, 0, Math.PI * 2);
      ctx.arc(0.9, -8.8, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, -4.6, 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(0, -2.9, 0.65, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "stocking": {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-2.4, -9.2);
      ctx.lineTo(2.4, -9.2);
      ctx.lineTo(2.4, -3.5);
      ctx.quadraticCurveTo(2.6, -0.6, -1.2, -0.5);
      ctx.quadraticCurveTo(-4.8, -0.4, -4.8, -2.6);
      ctx.quadraticCurveTo(-4.8, -4.4, -2.2, -4.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(-3.6, -2.4, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(130, 158, 192, 0.55)";
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.roundRect(-3.1, -10.8, 6.2, 2.4, 1.1);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case "bauble": {
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-1.3, -10.6, 2.6, 1.8);
      const grad = ctx.createRadialGradient(-1.6, -6.6, 0.6, 0, -5, 4.8);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.28, accentColor);
      grad.addColorStop(1, dark ? "#1f2937" : "#334155");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -5, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 224, 128, 0.85)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-4.1, -5);
      ctx.quadraticCurveTo(0, -3.8, 4.1, -5);
      ctx.stroke();
      break;
    }
    case "apple": {
      const appleGrad = ctx.createRadialGradient(-1.4, -6.6, 0.6, 0, -4.8, 5.2);
      appleGrad.addColorStop(0, "#ff767c");
      appleGrad.addColorStop(0.5, "#dc2626");
      appleGrad.addColorStop(1, "#881320");
      ctx.fillStyle = appleGrad;
      ctx.beginPath();
      ctx.moveTo(0, -8.4);
      ctx.bezierCurveTo(2.8, -9.6, 5.2, -6.8, 4.4, -3.4);
      ctx.bezierCurveTo(3.8, -0.8, 1.6, -0.4, 0, -1.2);
      ctx.bezierCurveTo(-1.6, -0.4, -3.8, -0.8, -4.4, -3.4);
      ctx.bezierCurveTo(-5.2, -6.8, -2.8, -9.6, 0, -8.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
      ctx.beginPath();
      ctx.ellipse(-1.8, -6.4, 0.9, 1.5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.ellipse(2.2, -9.4, 2, 0.95, -0.42, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "star": {
      const starGrad = ctx.createRadialGradient(0, -5.8, 0.6, 0, -5.8, 5.4);
      starGrad.addColorStop(0, "#fffce0");
      starGrad.addColorStop(0.55, "#ffd966");
      starGrad.addColorStop(1, "#d98a12");
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 5.1 : 2.3;
        const a = i * Math.PI / 5 - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = -5.6 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#b46f0e";
      ctx.lineWidth = 0.6;
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

// src/client/festivals/easterEggs.ts
function matchHolidaySpell(rawText) {
  const tail = rawText.slice(-48).toLowerCase().trim();
  if (!tail) return null;
  if (tail.includes("merry christmas") || tail.includes("\u5723\u8BDE\u5FEB\u4E50") || tail.includes("\u8056\u8A95\u5FEB\u6A02")) {
    return "merry-christmas";
  }
  if (tail.includes("silent night") || tail.includes("\u5E73\u5B89\u591C") || tail.includes("\u5E73\u5B89\u679C")) {
    return "silent-night";
  }
  if (tail.includes("ho ho ho") || tail.includes("hohoho") || tail.includes("\u5723\u8BDE\u8001\u4EBA")) {
    return "ho-ho-ho";
  }
  return null;
}
function createFireworkBurst(cx, cy, rainbow, count = 26) {
  const festivePalette = ["#ff4d5a", "#ffd966", "#4ade80", "#38bdf8", "#fff5cc", "#fb7185"];
  const out = [];
  for (let i = 0; i < count; i++) {
    const outerRing = i < count * 0.68;
    const angle = i / count * Math.PI * 2 + (Math.random() - 0.5) * 0.24;
    const speed = outerRing ? 82 + Math.random() * 98 : 34 + Math.random() * 48;
    const color = rainbow ? `hsl(${Math.round(i / count * 360)}, 96%, 68%)` : festivePalette[i % festivePalette.length];
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 22,
      color,
      size: outerRing ? 1.8 + Math.random() * 1.7 : 1.3 + Math.random() * 1.1,
      age: 0,
      maxAge: outerRing ? 0.95 + Math.random() * 0.48 : 0.72 + Math.random() * 0.35,
      trail: []
    });
  }
  return out;
}
function stepEasterEggVisuals(dt, toasts, stars, sparks) {
  for (let i = toasts.length - 1; i >= 0; i--) {
    const t = toasts[i];
    t.age += dt;
    if (t.style === "badge") {
      t.y -= 10 * dt;
    } else if (t.age > t.duration - 0.75) {
      t.y -= 16 * dt;
    }
    if (t.age >= t.duration) {
      toasts.splice(i, 1);
    }
  }
  for (let i = stars.length - 1; i >= 0; i--) {
    const s = stars[i];
    s.age += dt;
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 26) s.trail.shift();
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.age >= s.maxAge) {
      stars.splice(i, 1);
    }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.age += dt;
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 9) p.trail.shift();
    p.vx *= Math.max(0, 1 - 1.65 * dt);
    p.vy = p.vy * Math.max(0, 1 - 1.35 * dt) + 86 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.age >= p.maxAge) {
      sparks.splice(i, 1);
    }
  }
}
function renderSpellBackdrop(ctx, width, height, elapsed, dark, backdrop) {
  if (!backdrop) return;
  const fadeIn = Math.min(1, backdrop.age / 0.55);
  const fadeOut = Math.min(1, Math.max(0, (backdrop.duration - backdrop.age) / 0.95));
  const env = fadeIn * fadeOut;
  if (env <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = env * (dark ? 0.55 : 0.34);
  ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
  const waveX = Math.sin(elapsed * 1.4) * (width * 0.12);
  const cx1 = width * 0.32 + waveX;
  const cx2 = width * 0.68 - waveX;
  const g1 = ctx.createRadialGradient(cx1, 48, 8, cx1, 48, Math.max(150, width * 0.32));
  const g2 = ctx.createRadialGradient(cx2, 46, 8, cx2, 46, Math.max(150, width * 0.32));
  if (backdrop.spell === "silent-night") {
    g1.addColorStop(0, dark ? "rgba(56, 189, 248, 0.42)" : "rgba(56, 152, 224, 0.28)");
    g1.addColorStop(0.5, dark ? "rgba(52, 211, 153, 0.2)" : "rgba(52, 180, 140, 0.14)");
    g1.addColorStop(1, "rgba(0, 0, 0, 0)");
    g2.addColorStop(0, dark ? "rgba(255, 218, 128, 0.46)" : "rgba(232, 174, 54, 0.28)");
    g2.addColorStop(0.5, dark ? "rgba(168, 85, 247, 0.18)" : "rgba(148, 112, 224, 0.12)");
    g2.addColorStop(1, "rgba(0, 0, 0, 0)");
  } else if (backdrop.spell === "ho-ho-ho") {
    g1.addColorStop(0, dark ? "rgba(248, 88, 96, 0.44)" : "rgba(220, 56, 68, 0.26)");
    g1.addColorStop(0.55, dark ? "rgba(251, 191, 36, 0.2)" : "rgba(228, 168, 42, 0.14)");
    g1.addColorStop(1, "rgba(0, 0, 0, 0)");
    g2.addColorStop(0, dark ? "rgba(255, 216, 112, 0.48)" : "rgba(232, 174, 48, 0.28)");
    g2.addColorStop(0.55, dark ? "rgba(239, 68, 68, 0.18)" : "rgba(220, 62, 68, 0.12)");
    g2.addColorStop(1, "rgba(0, 0, 0, 0)");
  } else {
    g1.addColorStop(0, dark ? "rgba(248, 82, 92, 0.46)" : "rgba(224, 58, 68, 0.28)");
    g1.addColorStop(0.48, dark ? "rgba(255, 206, 86, 0.24)" : "rgba(230, 168, 42, 0.16)");
    g1.addColorStop(1, "rgba(0, 0, 0, 0)");
    g2.addColorStop(0, dark ? "rgba(52, 211, 153, 0.38)" : "rgba(42, 168, 108, 0.24)");
    g2.addColorStop(0.48, dark ? "rgba(255, 214, 102, 0.26)" : "rgba(230, 172, 46, 0.16)");
    g2.addColorStop(1, "rgba(0, 0, 0, 0)");
  }
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
function renderEasterEggVisuals(ctx, dark, elapsed, toasts, stars, sparks) {
  for (const s of stars) {
    const life = Math.max(0, 1 - s.age / s.maxAge);
    const fadeIn = Math.min(1, s.age / 0.1);
    const alpha = life * fadeIn;
    if (alpha <= 0.01) continue;
    ctx.save();
    ctx.lineCap = "round";
    const len = s.trail.length;
    for (let i = 1; i < len; i++) {
      const t = i / (len - 1);
      ctx.globalAlpha = alpha * t * t * (dark ? 0.96 : 0.85);
      ctx.strokeStyle = dark ? "#fff7d6" : "#d99b1e";
      ctx.lineWidth = Math.max(0.8, t * 3.4);
      ctx.beginPath();
      ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y);
      ctx.lineTo(s.trail[i].x, s.trail[i].y);
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    const halo = ctx.createRadialGradient(s.x, s.y, 0.5, s.x, s.y, 12);
    halo.addColorStop(0, dark ? "#ffffff" : "#ffe082");
    halo.addColorStop(0.45, dark ? "rgba(255, 232, 148, 0.72)" : "rgba(218, 158, 36, 0.5)");
    halo.addColorStop(1, "rgba(255, 232, 148, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const p of sparks) {
    const life = Math.max(0, 1 - p.age / p.maxAge);
    if (life <= 0.01) continue;
    ctx.save();
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    if (p.trail.length >= 2) {
      for (let i = 1; i < p.trail.length; i++) {
        const t = i / (p.trail.length - 1);
        ctx.globalAlpha = life * t * (dark ? 0.78 : 0.62);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(0.7, p.size * t * 1.15);
        ctx.beginPath();
        ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
        ctx.lineTo(p.trail[i].x, p.trail[i].y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = life * 0.7;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const t of toasts) {
    const fadeIn = Math.min(1, t.age / 0.28);
    const fadeOut = Math.min(1, Math.max(0, (t.duration - t.age) / 0.72));
    const alpha = fadeIn * fadeOut;
    if (alpha <= 0.01) continue;
    const popScale = t.age < 0.28 ? 0.82 + 0.22 * Math.sin(t.age / 0.28 * Math.PI * 0.65) : 1;
    const floatY = t.style === "badge" ? 0 : Math.sin(elapsed * 3.2 + t.x * 0.01) * 2.2;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(t.x, t.y + floatY);
    ctx.scale(popScale, popScale);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (t.style === "bubble") {
      ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif';
      const textW = ctx.measureText(t.text).width;
      const padX = 9;
      const bw = textW + padX * 2;
      const bh = 23;
      const bx = -bw / 2;
      const by = -bh / 2;
      ctx.shadowColor = dark ? "rgba(239, 68, 68, 0.45)" : "rgba(180, 40, 48, 0.2)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = dark ? "rgba(28, 32, 44, 0.96)" : "rgba(255, 255, 255, 0.98)";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 11.5);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(-4, by + bh - 0.5);
      ctx.lineTo(0, by + bh + 5);
      ctx.lineTo(4, by + bh - 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = dark ? "#ffe699" : "#c81e2d";
      ctx.fillText(t.text, 0, 0.5);
    } else if (t.style === "badge") {
      ctx.font = '700 11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.shadowColor = t.glowColor;
      ctx.shadowBlur = dark ? 9 : 4;
      ctx.fillStyle = dark ? t.color : "#b45309";
      ctx.fillText(t.text, 0, 0);
    } else {
      ctx.font = '700 14.5px system-ui, -apple-system, "Segoe UI", sans-serif';
      const textW = ctx.measureText(t.text).width;
      const bw = textW + 24;
      const bh = 28;
      ctx.shadowColor = t.glowColor;
      ctx.shadowBlur = dark ? 18 : 8;
      ctx.fillStyle = dark ? "rgba(18, 20, 32, 0.95)" : "rgba(255, 250, 240, 0.97)";
      ctx.strokeStyle = dark ? "rgba(255, 218, 128, 0.72)" : "rgba(218, 134, 38, 0.65)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 14);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = dark ? 10 : 3;
      ctx.fillStyle = dark ? t.color : "#b83227";
      ctx.fillText(t.text, 0, 0.5);
    }
    ctx.restore();
  }
}

// src/client/sceneProps.ts
function getChristmasTreeLayout(width) {
  return getHolidayStageLayout(width, "snow").tree;
}
function drawStar(ctx, cx, cy, outerR, innerR, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = i * Math.PI / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
function renderSceneProps(ctx, rc) {
  const layout = getHolidayStageLayout(rc.width, rc.effect);
  if (!layout.tree.visible) return;
  if (rc.effect === "christmas-eve") {
    drawEveCrescentSky(ctx, rc.width, rc.elapsed, rc.dark, rc.moonInteractElapsed ?? null);
  }
  if (layout.leftCluster.visible) {
    const leftBaseY = rc.surfaceY(layout.leftCluster.x) + 0.5;
    if (rc.effect === "christmas-eve") {
      drawEveLampAndApple(
        ctx,
        layout.leftCluster.x,
        leftBaseY,
        layout.leftCluster.scale,
        rc.elapsed,
        rc.dark,
        rc.leftInteractElapsed ?? null
      );
    } else if (rc.effect === "christmas") {
      drawChristmasLeftCorner(
        ctx,
        layout.leftCluster.x,
        leftBaseY,
        layout.leftCluster.scale,
        rc.elapsed,
        rc.dark,
        rc.leftInteractElapsed ?? null
      );
    }
  }
  if (layout.reindeer.visible) {
    drawReindeerCompanion(
      ctx,
      layout.reindeer.x,
      rc.surfaceY(layout.reindeer.x) + 0.5,
      layout.reindeer.scale,
      rc.elapsed,
      rc.dark,
      rc.reindeerInteractElapsed ?? null
    );
  }
  if (layout.santa.visible) {
    drawSantaClaus(
      ctx,
      layout.santa.x,
      rc.surfaceY(layout.santa.x) + 0.5,
      layout.santa.scale,
      rc.elapsed,
      rc.dark,
      rc.santaInteractElapsed ?? null
    );
  }
  const { scale, x: treeX } = layout.tree;
  const treeBaseY = rc.surfaceY(treeX) + 0.5;
  drawChristmasTree(ctx, treeX, treeBaseY, scale, rc.elapsed, rc.dark, rc.treeShakeElapsed ?? null, rc.effect);
  drawGiftBoxes(ctx, treeX, treeBaseY, scale, rc.dark, rc.effect);
  drawSnowman(
    ctx,
    layout.snowmanX,
    rc.surfaceY(layout.snowmanX) + 0.5,
    scale,
    rc.elapsed,
    rc.dark,
    rc.effect !== "snow",
    rc.snowmanInteractElapsed ?? null
  );
}
function drawChristmasTree(ctx, x, baseY, scale, elapsed, dark, shakeElapsed, variant) {
  ctx.save();
  ctx.translate(x, baseY);
  let scaleX = scale;
  let scaleY = scale;
  let shakeAngle = 0;
  if (shakeElapsed !== null && shakeElapsed >= 0 && shakeElapsed < 0.72) {
    const decay = Math.exp(-shakeElapsed * 5.8);
    shakeAngle = Math.sin(shakeElapsed * 44) * 0.16 * decay;
    const squash = Math.sin(shakeElapsed * 28) * 0.1 * Math.exp(-shakeElapsed * 7.5);
    scaleX = scale * (1 + squash);
    scaleY = scale * (1 - squash * 0.85);
  }
  ctx.rotate(shakeAngle);
  ctx.scale(scaleX, scaleY);
  ctx.fillStyle = dark ? "rgba(6, 12, 22, 0.42)" : "rgba(52, 82, 118, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, -1, 20, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  const trunkGrad = ctx.createLinearGradient(-4, -10, 4, -10);
  trunkGrad.addColorStop(0, "#4f2c18");
  trunkGrad.addColorStop(0.55, "#7a4728");
  trunkGrad.addColorStop(1, "#3e2112");
  ctx.fillStyle = trunkGrad;
  ctx.beginPath();
  ctx.roundRect(-3.8, -11, 7.6, 11, 1.5);
  ctx.fill();
  const tiers = [
    {
      topY: -35,
      bottomY: -9.5,
      halfW: 21,
      topColor: dark ? "#2d7a53" : "#266d4a",
      botColor: dark ? "#174832" : "#184b34"
    },
    {
      topY: -49,
      bottomY: -24.5,
      halfW: 16.5,
      topColor: dark ? "#368c60" : "#2f7e56",
      botColor: dark ? "#1d563c" : "#1e583d"
    },
    {
      topY: -62,
      bottomY: -40,
      halfW: 11.5,
      topColor: dark ? "#449e6f" : "#3a8f63",
      botColor: dark ? "#246648" : "#256647"
    }
  ];
  for (const tier of tiers) {
    const grad = ctx.createLinearGradient(0, tier.topY, 0, tier.bottomY);
    grad.addColorStop(0, tier.topColor);
    grad.addColorStop(1, tier.botColor);
    ctx.beginPath();
    ctx.moveTo(0, tier.topY);
    ctx.quadraticCurveTo(tier.halfW * 0.52, (tier.topY + tier.bottomY) * 0.52, tier.halfW, tier.bottomY);
    ctx.quadraticCurveTo(tier.halfW * 0.58, tier.bottomY + 3.4, tier.halfW * 0.25, tier.bottomY + 0.8);
    ctx.quadraticCurveTo(0, tier.bottomY + 3.8, -tier.halfW * 0.25, tier.bottomY + 0.8);
    ctx.quadraticCurveTo(-tier.halfW * 0.58, tier.bottomY + 3.4, -tier.halfW, tier.bottomY);
    ctx.quadraticCurveTo(-tier.halfW * 0.52, (tier.topY + tier.bottomY) * 0.52, 0, tier.topY);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = dark ? "rgba(12, 34, 24, 0.55)" : "rgba(20, 62, 42, 0.35)";
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.save();
    ctx.fillStyle = dark ? "rgba(238, 247, 255, 0.86)" : "rgba(244, 250, 255, 0.94)";
    ctx.beginPath();
    ctx.moveTo(0, tier.topY);
    ctx.quadraticCurveTo(tier.halfW * 0.38, tier.topY + (tier.bottomY - tier.topY) * 0.26, tier.halfW * 0.68, tier.topY + (tier.bottomY - tier.topY) * 0.42);
    ctx.quadraticCurveTo(tier.halfW * 0.34, tier.topY + (tier.bottomY - tier.topY) * 0.33, 0, tier.topY + (tier.bottomY - tier.topY) * 0.44);
    ctx.quadraticCurveTo(-tier.halfW * 0.34, tier.topY + (tier.bottomY - tier.topY) * 0.33, -tier.halfW * 0.68, tier.topY + (tier.bottomY - tier.topY) * 0.42);
    ctx.quadraticCurveTo(-tier.halfW * 0.38, tier.topY + (tier.bottomY - tier.topY) * 0.26, 0, tier.topY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = variant === "christmas" ? dark ? "rgba(255, 214, 112, 0.72)" : "rgba(218, 158, 36, 0.72)" : variant === "christmas-eve" ? dark ? "rgba(255, 232, 168, 0.65)" : "rgba(222, 172, 62, 0.65)" : dark ? "rgba(255, 224, 146, 0.45)" : "rgba(232, 182, 74, 0.55)";
  ctx.lineWidth = variant === "snow" ? 0.85 : 1.05;
  const garlands = [
    [-8.5, -45.5, 0, -41.5, 8.8, -46.2],
    [-13.5, -30.5, 0, -25.8, 13.8, -31.2],
    [-17.2, -16, 0, -11.4, 17.4, -16.8]
  ];
  for (const [x1, y1, cx, cy, x2, y2] of garlands) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
    if (variant === "christmas") {
      for (let s = 1; s <= 4; s++) {
        const t = s / 5;
        const u = 1 - t;
        const gx = u * u * x1 + 2 * u * t * cx + t * t * x2;
        const gy = u * u * y1 + 2 * u * t * cy + t * t * y2;
        ctx.fillStyle = s % 2 === 0 ? "#ef4444" : "#ffe082";
        ctx.beginPath();
        ctx.arc(gx, gy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const bulbs = variant === "christmas-eve" ? [
    { bx: -4.5, by: -47, color: "#ffe082", r: 1.55, phase: 0.4 },
    { bx: 4.8, by: -44.5, color: "#fff3c4", r: 1.45, phase: 1.9 },
    { bx: -9.2, by: -32.5, color: "#fbbf24", r: 1.65, phase: 2.7 },
    { bx: 0.8, by: -30, color: "#ffe8a3", r: 1.7, phase: 0.9 },
    { bx: 9.6, by: -32, color: "#fcd34d", r: 1.55, phase: 4.1 },
    { bx: -12.5, by: -17.5, color: "#fde68a", r: 1.65, phase: 3.3 },
    { bx: -4.2, by: -14.8, color: "#f59e0b", r: 1.75, phase: 5 },
    { bx: 5.5, by: -16.5, color: "#fff3c4", r: 1.75, phase: 1.4 },
    { bx: 13.2, by: -17.8, color: "#fbbf24", r: 1.55, phase: 2.2 }
  ] : [
    { bx: -4.5, by: -47, color: "#ff5252", r: 1.65, phase: 0.4 },
    { bx: 4.8, by: -44.5, color: "#ffd966", r: 1.55, phase: 1.9 },
    { bx: -9.2, by: -32.5, color: "#ffd966", r: 1.7, phase: 2.7 },
    { bx: 0.8, by: -30, color: "#ff4d6d", r: 1.75, phase: 0.9 },
    { bx: 9.6, by: -32, color: "#38bdf8", r: 1.6, phase: 4.1 },
    { bx: -12.5, by: -17.5, color: "#38bdf8", r: 1.7, phase: 3.3 },
    { bx: -4.2, by: -14.8, color: "#ffd966", r: 1.85, phase: 5 },
    { bx: 5.5, by: -16.5, color: "#ff5252", r: 1.85, phase: 1.4 },
    { bx: 13.2, by: -17.8, color: "#4ade80", r: 1.65, phase: 2.2 }
  ];
  const twinkleSpeed = variant === "christmas" ? 3.8 : variant === "christmas-eve" ? 1.7 : 2.4;
  for (const b of bulbs) {
    const twinkle = 0.62 + 0.38 * Math.sin(elapsed * twinkleSpeed + b.phase);
    const glowR = b.r * (dark ? 3.2 : 2.3);
    const glow = ctx.createRadialGradient(b.bx, b.by, 0, b.bx, b.by, glowR);
    glow.addColorStop(0, b.color);
    glow.addColorStop(1, "rgba(255, 220, 140, 0)");
    ctx.save();
    ctx.globalAlpha = twinkle * (dark ? 0.55 : 0.35);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(b.bx, b.by, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.bx, b.by, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    ctx.beginPath();
    ctx.arc(b.bx - b.r * 0.32, b.by - b.r * 0.32, b.r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  const starY = -64.5;
  const starPulse = 0.72 + 0.28 * Math.sin(elapsed * 2.1);
  const starGlow = ctx.createRadialGradient(0, starY, 0, 0, starY, 12);
  starGlow.addColorStop(0, dark ? "rgba(255, 232, 128, 0.75)" : "rgba(248, 198, 66, 0.55)");
  starGlow.addColorStop(1, "rgba(255, 220, 100, 0)");
  ctx.save();
  ctx.globalAlpha = starPulse;
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(0, starY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawStar(ctx, 0, starY, 5.2, 2.25, 5);
  ctx.fillStyle = "#ffdf6b";
  ctx.fill();
  ctx.strokeStyle = dark ? "#fff4bd" : "#d6971c";
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();
}
var BURST_GIFT_PALETTES = [
  { body: "#d64550", lid: "#eb5f6a", ribbon: "#ffd966" },
  { body: "#2f855a", lid: "#42a170", ribbon: "#ff6b6b" },
  { body: "#3b82c4", lid: "#549ce0", ribbon: "#f8fafc" },
  { body: "#e6a23c", lid: "#f5bc62", ribbon: "#d64550" },
  { body: "#d96b98", lid: "#ed85b0", ribbon: "#fff1b8" },
  { body: "#7c5cbf", lid: "#9676d8", ribbon: "#fde68a" }
];
function drawGiftBoxSprite(ctx, w, h, palette, dark, withShadow = true) {
  const left = -w / 2;
  const top = -h;
  if (withShadow) {
    ctx.fillStyle = dark ? "rgba(6, 10, 18, 0.42)" : "rgba(42, 66, 98, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, -0.4, w * 0.58, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = palette.body;
  ctx.beginPath();
  ctx.roundRect(left, top + 2.2, w, h - 2.2, 1.3);
  ctx.fill();
  ctx.fillStyle = palette.lid;
  ctx.beginPath();
  ctx.roundRect(left - 0.8, top, w + 1.6, 3, 1.1);
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(15, 20, 30, 0.4)" : "rgba(50, 62, 80, 0.22)";
  ctx.lineWidth = 0.65;
  ctx.strokeRect(left + 0.2, top + 2.5, w - 0.4, h - 2.7);
  ctx.fillStyle = palette.ribbon;
  ctx.fillRect(-1.1, top, 2.2, h);
  ctx.fillRect(left, top + h * 0.54, w, 1.5);
  ctx.strokeStyle = palette.ribbon;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.ellipse(-2.1, top - 1.1, 2.1, 1.15, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(2.1, top - 1.1, 2.1, 1.15, 0.35, 0, Math.PI * 2);
  ctx.stroke();
}
function drawGiftBoxes(ctx, treeX, baseY, scale, dark, variant) {
  const boxes = variant === "christmas" ? [
    { dx: -15.5, w: 11.5, h: 10.2, body: "#d64550", lid: "#eb5f6a", ribbon: "#ffd966" },
    { dx: 14, w: 10.8, h: 9.2, body: "#2f855a", lid: "#42a170", ribbon: "#ff6b6b" },
    { dx: -4.2, w: 9.5, h: 8.6, body: "#3b82c4", lid: "#549ce0", ribbon: "#f8fafc" },
    { dx: 4.6, w: 8.8, h: 7.5, body: "#e6a23c", lid: "#f5bc62", ribbon: "#d64550" }
  ] : [
    { dx: -13.5, w: 11.5, h: 9.5, body: "#d64550", lid: "#e85a64", ribbon: "#ffd966" },
    { dx: 11.5, w: 10.5, h: 8.5, body: "#3b82c4", lid: "#5298d9", ribbon: "#f8fafc" },
    { dx: 1.5, w: 8.5, h: 7.2, body: "#e6a23c", lid: "#f2b85c", ribbon: "#d64550" }
  ];
  ctx.save();
  ctx.translate(treeX, baseY);
  ctx.scale(scale, scale);
  for (const box of boxes) {
    ctx.save();
    ctx.translate(box.dx, 0);
    drawGiftBoxSprite(ctx, box.w, box.h, box, dark, true);
    ctx.restore();
  }
  ctx.restore();
}
function drawSnowman(ctx, x, baseY, scale, elapsed, dark, santaHat, interactElapsed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  const patActive = interactElapsed !== null && interactElapsed >= 0 && interactElapsed < 0.92;
  const patP = patActive ? interactElapsed / 0.92 : 0;
  const hopY = patActive ? -Math.sin(Math.min(1, patP * 1.45) * Math.PI) * 6.5 : 0;
  const hatLiftY = patActive ? -Math.sin(patP * Math.PI) * 20 : 0;
  const hatSpin = patActive ? patP * Math.PI * 2 : 0;
  ctx.fillStyle = dark ? "rgba(6, 12, 22, 0.4)" : "rgba(54, 86, 122, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, -1, 12.5, 2.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, hopY);
  const sway = Math.sin(elapsed * 1.45) * 0.032;
  ctx.rotate(sway);
  const outlineColor = dark ? "rgba(165, 198, 232, 0.32)" : "rgba(116, 156, 198, 0.68)";
  ctx.strokeStyle = "#6b4428";
  ctx.lineWidth = 1.45;
  ctx.lineCap = "round";
  const waveAngle = Math.sin(elapsed * 2.2) * 0.14;
  ctx.save();
  ctx.translate(-9.5, -16.5);
  ctx.rotate(waveAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-7.5, -5.8);
  ctx.moveTo(-4.8, -3.7);
  ctx.lineTo(-6.6, -7.4);
  ctx.moveTo(-5.4, -4.1);
  ctx.lineTo(-8.6, -3.5);
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(9.5, -16.5);
  ctx.lineTo(16.2, -13.2);
  ctx.moveTo(13.8, -14.4);
  ctx.lineTo(16.4, -15.6);
  ctx.stroke();
  const bodyGrad = ctx.createRadialGradient(-3.5, -14.5, 1.5, 0, -11.5, 12.5);
  bodyGrad.addColorStop(0, "#ffffff");
  bodyGrad.addColorStop(0.68, dark ? "#e5f1fc" : "#eaf3fc");
  bodyGrad.addColorStop(1, dark ? "#b8d3ee" : "#c2daf2");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, -11.5, 11.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.fillStyle = "#2c3440";
  ctx.beginPath();
  ctx.arc(0.4, -13.8, 1.15, 0, Math.PI * 2);
  ctx.moveTo(1.65, -9.4);
  ctx.arc(0.4, -9.4, 1.25, 0, Math.PI * 2);
  ctx.fill();
  const headGrad = ctx.createRadialGradient(-2.4, -29.2, 1.2, 0, -26.8, 8.6);
  headGrad.addColorStop(0, "#ffffff");
  headGrad.addColorStop(0.7, dark ? "#e8f3fd" : "#edf5fd");
  headGrad.addColorStop(1, dark ? "#bcd6f0" : "#c6ddf4");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, -26.8, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.fillStyle = "#d9414e";
  ctx.beginPath();
  ctx.roundRect(-7.2, -21.2, 14.4, 3.6, 1.8);
  ctx.fill();
  const tailFlutter = Math.sin(elapsed * 2.6 + 0.5) * 0.8;
  ctx.beginPath();
  ctx.moveTo(3.2, -19.2);
  ctx.quadraticCurveTo(6.8, -15.5, 5.4 + tailFlutter, -11.2);
  ctx.lineTo(2.4 + tailFlutter * 0.7, -11.8);
  ctx.quadraticCurveTo(3.4, -15.2, 1, -18.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffd966";
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(2.9 + tailFlutter * 0.65, -13.3);
  ctx.lineTo(5.1 + tailFlutter * 0.85, -12.8);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 128, 148, 0.48)";
  ctx.beginPath();
  ctx.ellipse(-3.8, -25.4, 1.55, 1, 0, 0, Math.PI * 2);
  ctx.moveTo(5.35, -25.4);
  ctx.ellipse(3.8, -25.4, 1.55, 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1f2630";
  ctx.beginPath();
  ctx.arc(-2.5, -28, 1, 0, Math.PI * 2);
  ctx.moveTo(3.5, -28);
  ctx.arc(2.5, -28, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-2.8, -28.35, 0.35, 0, Math.PI * 2);
  ctx.moveTo(2.55, -28.35);
  ctx.arc(2.2, -28.35, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.moveTo(0, -26.9);
  ctx.lineTo(5.4, -25.8);
  ctx.lineTo(0, -25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2c3440";
  const smileDots = [
    [-2.4, -23.9],
    [-1.1, -23.3],
    [0.3, -23.2],
    [1.7, -23.5]
  ];
  for (const [sx, sy] of smileDots) {
    ctx.beginPath();
    ctx.arc(sx, sy, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (santaHat) {
    ctx.save();
    ctx.translate(0.2, -32.6 + hatLiftY);
    ctx.rotate(0.12 + hatSpin);
    const hatGrad = ctx.createLinearGradient(-6, -10, 8, 0);
    hatGrad.addColorStop(0, "#e53e49");
    hatGrad.addColorStop(0.55, "#c82333");
    hatGrad.addColorStop(1, "#9b1c26");
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.moveTo(-7.2, 0.2);
    ctx.quadraticCurveTo(-5.5, -10.5, 2, -11.4);
    ctx.quadraticCurveTo(7.2, -11.6, 9.6, -5.2);
    ctx.quadraticCurveTo(5.8, -6.2, 4.4, -3.5);
    ctx.quadraticCurveTo(6.2, -1.5, 7, 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 240, 195, 0.82)";
    ctx.beginPath();
    ctx.arc(-2, -5.4, 0.7, 0, Math.PI * 2);
    ctx.arc(2.1, -7.2, 0.65, 0, Math.PI * 2);
    ctx.arc(0.8, -3.6, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fbff";
    ctx.strokeStyle = dark ? "rgba(175, 202, 232, 0.45)" : "rgba(128, 158, 194, 0.55)";
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.roundRect(-7.8, -1.8, 15.2, 3.2, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(9.8, -4.8, 2.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(-0.6, -33.2 + hatLiftY);
    ctx.rotate(-0.14 + hatSpin);
    ctx.fillStyle = "#27303f";
    ctx.beginPath();
    ctx.roundRect(-8.2, -1.6, 16.4, 2.5, 1.2);
    ctx.fill();
    ctx.fillStyle = "#323d50";
    ctx.beginPath();
    ctx.roundRect(-5.4, -9.2, 10.8, 8.2, 1.4);
    ctx.fill();
    ctx.fillStyle = "#d9414e";
    ctx.fillRect(-5.4, -3.5, 10.8, 2);
    ctx.fillStyle = dark ? "rgba(240, 248, 255, 0.92)" : "rgba(246, 251, 255, 0.96)";
    ctx.beginPath();
    ctx.ellipse(0.4, -9.1, 4.6, 1.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (patActive) {
    const heartAlpha = Math.sin(patP * Math.PI);
    const hy = -44 - patP * 14;
    const hx = 10 + Math.sin(patP * Math.PI * 2) * 2.5;
    ctx.save();
    ctx.globalAlpha = heartAlpha;
    ctx.translate(hx, hy);
    ctx.fillStyle = "#ff6b8b";
    ctx.beginPath();
    ctx.moveTo(0, 2.4);
    ctx.bezierCurveTo(-3.8, -0.4, -3.6, -4, -1.6, -4);
    ctx.bezierCurveTo(-0.4, -4, 0, -2.8, 0, -2.2);
    ctx.bezierCurveTo(0, -2.8, 0.4, -4, 1.6, -4);
    ctx.bezierCurveTo(3.6, -4, 3.8, -0.4, 0, 2.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// src/client/effects.ts
var isSnowFamily = isWinterSceneEffect;
var MAX_BURST_GIFTS = 24;
function rollLootRarity() {
  const r = Math.random();
  if (r < 0.6) return "blue";
  if (r < 0.85) return "purple";
  if (r < 0.95) return "gold";
  if (r < 0.99) return "red";
  return "rainbow";
}
var RARITY_BEAM_STYLE = {
  blue: {
    core: "rgba(219, 244, 255, 0.92)",
    mid: "rgba(56, 189, 248, 0.56)",
    glow: "rgba(56, 189, 248, 0)",
    trail: "rgba(96, 195, 255, 0.78)",
    height: 48,
    width: 7.5
  },
  purple: {
    core: "rgba(245, 224, 255, 0.94)",
    mid: "rgba(192, 132, 252, 0.62)",
    glow: "rgba(168, 85, 247, 0)",
    trail: "rgba(196, 136, 255, 0.82)",
    height: 60,
    width: 9
  },
  gold: {
    core: "rgba(255, 251, 220, 0.98)",
    mid: "rgba(251, 191, 36, 0.72)",
    glow: "rgba(245, 158, 11, 0)",
    trail: "rgba(253, 212, 82, 0.88)",
    height: 74,
    width: 11
  },
  red: {
    core: "rgba(255, 234, 234, 0.98)",
    mid: "rgba(248, 113, 113, 0.76)",
    glow: "rgba(239, 68, 68, 0)",
    trail: "rgba(251, 113, 133, 0.9)",
    height: 84,
    width: 12.5
  }
};
var DENSITY_MULTIPLIER = {
  low: 0.55,
  medium: 1,
  high: 1.55
};
var GROWTH_SPEED_MULTIPLIER = {
  off: 0,
  slow: 0.45,
  normal: 1,
  fast: 6.5
};
var BASE_COUNT = {
  snow: 36,
  "christmas-eve": 42,
  christmas: 46,
  rain: 46,
  sakura: 24,
  firefly: 20,
  autumn: 22
};
var BUCKET_PX = 3;
var MAX_SETTLED_ITEMS = 32;
var HARD_CAP = {
  snow: 8.5,
  "christmas-eve": 8.5,
  christmas: 8.5,
  rain: 4.2,
  sakura: 12,
  autumn: 13,
  firefly: 14
};
function rand(min, max) {
  return min + Math.random() * (max - min);
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
var SNOW_COLORS_LIGHT = ["#7ea7d8", "#90b6e2", "#6e9ad1", "#a2c3e8"];
var EVE_STAR_COLORS_DARK = ["#ffe599", "#ffd166", "#fff2cc", "#fbbf24"];
var EVE_STAR_COLORS_LIGHT = ["#d99b26", "#e0a938", "#c88719"];
var XMAS_ACCENT_COLORS_DARK = ["#ff5964", "#ffd966", "#4ade80", "#ff85a1"];
var XMAS_ACCENT_COLORS_LIGHT = ["#d6303d", "#d99b1e", "#269452", "#e04f7b"];
var SAKURA_COLORS_DARK = ["#ffd1e3", "#ffb7d2", "#ffe4ef", "#f39bbf", "#e787af"];
var SAKURA_COLORS_LIGHT = ["#f48fb1", "#f06292", "#f8bbd0", "#ec6d9a", "#e377a2"];
var AUTUMN_AO_DARK = ["#9c3c1e", "#ad4b22", "#8f3a1e", "#b55c24"];
var AUTUMN_MID_DARK = ["#c95322", "#d96b27", "#c44928", "#df8326", "#b84c20"];
var AUTUMN_TOP_DARK = ["#f2a43d", "#ff8243", "#f7c852", "#ec673b", "#ffd573"];
var AUTUMN_AO_LIGHT = ["#a84220", "#b85426", "#9a3d1f", "#bd6428"];
var AUTUMN_MID_LIGHT = ["#cc5622", "#db7028", "#c24628", "#dc8524", "#bd4c22"];
var AUTUMN_TOP_LIGHT = ["#eb882a", "#e0582e", "#e8ac2c", "#d6552c", "#ef9a34"];
var FIREFLY_COLORS_NIGHT = ["#e8ff7a", "#fff3a1", "#b7ff8f", "#ffe066"];
var FIREFLY_COLORS_DAY = ["#e59b1a", "#f2b724", "#9ec928"];
var SeasonalParticleEngine = class {
  particles = [];
  splashes = [];
  settled = [];
  grassBlades = [];
  burstGifts = [];
  floatingToasts = [];
  shootingStars = [];
  fireworkSparks = [];
  treeShakeElapsed = null;
  snowmanInteractElapsed = null;
  santaInteractElapsed = null;
  reindeerInteractElapsed = null;
  leftInteractElapsed = null;
  moonInteractElapsed = null;
  comboTimestamps = [];
  lastSpellAt = {};
  activeSpellShow = null;
  sleigh = {
    active: false,
    x: -100,
    y: 42,
    direction: 1,
    speed: 108,
    baseY: 42,
    arcAmp: 12,
    pitch: 0,
    cooldown: 0.6,
    dropsLeft: 0,
    nextDropX: 0,
    sparkleTimer: 0
  };
  grassStopRatio = 0.38;
  // randomly chosen in 0.30..0.45
  grassGrowthStopped = false;
  grassIdleClock = 0;
  baseHeights = new Float32Array(0);
  maxDriftHeights = new Float32Array(0);
  pileHeights = new Float32Array(0);
  waterDisp = new Float32Array(0);
  waterVel = new Float32Array(0);
  waterLevel = 2.2;
  width = 640;
  height = 146;
  options;
  idleSeconds = 0;
  elapsed = 0;
  clearing = false;
  typingSeed = 0.37;
  constructor(options) {
    this.options = options;
    this.initAccumulation();
    this.rebuild();
  }
  resize(width, height) {
    const prevW = this.width;
    this.width = Math.max(120, width);
    this.height = Math.max(60, height);
    if (Math.abs(this.width - prevW) > 24 || this.pileHeights.length === 0) {
      this.resampleAccumulation();
      this.syncCount();
    }
  }
  setOptions(next) {
    const effectChanged = next.effect !== this.options.effect;
    const themeChanged = next.dark !== this.options.dark || next.nightBoost !== this.options.nightBoost;
    this.options = next;
    if (effectChanged) {
      this.splashes = [];
      this.burstGifts = [];
      this.floatingToasts = [];
      this.shootingStars = [];
      this.fireworkSparks = [];
      this.treeShakeElapsed = null;
      this.snowmanInteractElapsed = null;
      this.santaInteractElapsed = null;
      this.reindeerInteractElapsed = null;
      this.leftInteractElapsed = null;
      this.moonInteractElapsed = null;
      this.comboTimestamps = [];
      this.activeSpellShow = null;
      this.sleigh.active = false;
      this.sleigh.cooldown = 0.6;
      this.resetAccumulation(false);
      this.rebuild();
      return;
    }
    if (themeChanged) {
      for (const p of this.particles) {
        p.color = this.pickColor(next.effect);
      }
      for (const item of this.settled) {
        item.color = next.effect === "autumn" ? this.pickAutumnLayerColor(item.layer) : this.pickColor(next.effect);
      }
    }
    this.syncCount();
  }
  resetAccumulation(withBurst = false) {
    this.idleSeconds = 0;
    this.grassIdleClock = 0;
    this.grassGrowthStopped = false;
    if (!withBurst) {
      this.clearing = false;
      this.initAccumulation();
      return;
    }
    const { effect } = this.options;
    if (isSnowFamily(effect) || effect === "sakura" || effect === "autumn") {
      const burstCount = Math.min(16, Math.max(6, Math.round(this.getMaxPileHeight() * 1.1)));
      for (let i = 0; i < burstCount; i++) {
        const x = rand(24, this.width - 24);
        const p = this.spawn(false);
        p.x = x;
        p.y = this.platformY(x) - this.samplePileAt(x) - rand(1, 4);
        p.vx = rand(-50, 60);
        p.vy = rand(-70, -24);
        p.burst = true;
        p.life = 0;
        p.maxLife = rand(0.7, 1.25);
        this.particles.push(p);
      }
    }
    this.clearing = true;
  }
  /**
   * Clicking the Christmas tree triggers a damped shake and bursts 3–5 loot-style gift boxes
   * outward in arcs. Thin snow lets them bounce 1–2 times; thick snow (>= 50% cap) cushions them softly.
   */
  triggerTreeBurst() {
    if (!isSnowFamily(this.options.effect) || this.options.sceneProps === false) return;
    const tree = getChristmasTreeLayout(this.width);
    if (!tree.visible) return;
    this.treeShakeElapsed = 0;
    const treeBaseY = this.platformY(tree.x) - (this.cornerTaper(tree.x) > 0 ? this.samplePileAt(tree.x) : 0);
    const originY = treeBaseY - 34 * tree.scale;
    if (this.recordJackpotCombo(tree.x, originY)) return;
    const giftCount = 3 + Math.floor(Math.random() * 3);
    this.spawnLootGiftsFromPoint(tree.x, originY, giftCount, tree.scale, -195, 285);
    this.spawnSnowPuff(tree.x, originY - 6 * tree.scale, 8, true);
  }
  /** Clicking Santa shakes his plump gift sack to toss 3–5 assorted Christmas treasures outward! */
  triggerSantaInteract() {
    const { effect } = this.options;
    if (effect !== "christmas" || this.options.sceneProps === false) return;
    const layout = getHolidayStageLayout(this.width, effect);
    if (!layout.santa.visible) return;
    this.santaInteractElapsed = 0;
    const baseY = this.platformY(layout.santa.x) - (this.cornerTaper(layout.santa.x) > 0 ? this.samplePileAt(layout.santa.x) : 0);
    if (this.recordJackpotCombo(layout.santa.x, baseY - 28 * layout.santa.scale)) return;
    const giftCount = 3 + Math.floor(Math.random() * 3);
    this.spawnLootGiftsFromPoint(layout.santa.x - 6, baseY - 26 * layout.santa.scale, giftCount, layout.santa.scale, -180, 270);
    this.spawnSnowPuff(layout.santa.x, baseY - 24 * layout.santa.scale, 10, true);
  }
  /** Clicking the snowman makes him bounce happily, flip his hat 360° in the air, and pop a pink heart! */
  triggerSnowmanInteract() {
    const { effect } = this.options;
    if (!isSnowFamily(effect) || this.options.sceneProps === false) return;
    const layout = getHolidayStageLayout(this.width, effect);
    if (!layout.snowman.visible) return;
    this.snowmanInteractElapsed = 0;
    const sx = layout.snowman.x;
    const baseY = this.platformY(sx) - (this.cornerTaper(sx) > 0 ? this.samplePileAt(sx) : 0);
    this.spawnSnowPuff(sx, baseY - 28 * layout.snowman.scale, 6, false);
  }
  /** Clicking the Christmas Eve crescent moon rings a golden halo and summons a wish shooting star! */
  triggerMoonInteract() {
    const { effect } = this.options;
    if (effect !== "christmas-eve" || this.options.sceneProps === false) return;
    const layout = getHolidayStageLayout(this.width, effect);
    if (!layout.moon.visible) return;
    this.moonInteractElapsed = 0;
    this.spawnWishShootingStar(layout.moon.x - 16, layout.moon.y - 6);
    this.floatingToasts.push({
      x: Math.max(85, Math.min(this.width - 85, layout.moon.x - 28)),
      y: layout.moon.y + 24,
      text: "\u{1F320} \u8BB8\u4E2A\u613F\u5427~",
      color: "#ffe8a3",
      glowColor: "rgba(255, 224, 130, 0.85)",
      style: "badge",
      age: 0,
      duration: 2.2
    });
  }
  /** Secret composer keyword spells ("圣诞快乐", "merry christmas", "平安夜", "ho ho ho") -> 6–7s grand show! */
  triggerSpell(spell) {
    const { effect } = this.options;
    if (!isSnowFamily(effect)) return;
    const now = performance.now();
    if (now - (this.lastSpellAt[spell] || 0) < 7500) return;
    this.lastSpellAt[spell] = now;
    const flatY = this.height - this.platformRadius;
    const centerX = this.width * 0.5;
    if (spell === "merry-christmas") {
      this.activeSpellShow = {
        spell,
        age: 0,
        duration: 6.8,
        nextWaveAt: 0.62,
        waveIndex: 1,
        nextLootAt: 1.7,
        lootWave: 1
      };
      this.launchSleighNow(4);
      this.fireworkSparks.push(
        ...createFireworkBurst(this.width * 0.24, 52, false, 28),
        ...createFireworkBurst(this.width * 0.72, 46, true, 30)
      );
      this.treeShakeElapsed = 0;
      this.santaInteractElapsed = 0;
      this.reindeerInteractElapsed = 0;
      this.snowmanInteractElapsed = 0;
      this.leftInteractElapsed = 0;
      const tree = getChristmasTreeLayout(this.width);
      const originX = tree.visible ? tree.x : this.width * 0.78;
      this.spawnLootGiftsFromPoint(originX, flatY - 36, 5, tree.scale, -250, 340, -238, -152, "gold");
      this.floatingToasts.push({
        x: centerX,
        y: 52,
        text: "\u2728 Merry Christmas! \u{1F384} \u5723\u8BDE\u5FEB\u4E50 \u2728",
        color: "#ffe8a3",
        glowColor: "rgba(255, 198, 64, 0.95)",
        style: "banner",
        age: 0,
        duration: 6
      });
      return;
    }
    if (spell === "silent-night") {
      this.activeSpellShow = {
        spell,
        age: 0,
        duration: 6.5,
        nextWaveAt: 0.5,
        waveIndex: 1,
        nextLootAt: 1.6,
        lootWave: 1
      };
      this.launchSleighNow(3);
      this.leftInteractElapsed = 0;
      this.moonInteractElapsed = 0;
      this.reindeerInteractElapsed = 0;
      this.spawnWishShootingStar(this.width * 0.84, 34);
      this.spawnWishShootingStar(this.width * 0.56, 28);
      this.fireworkSparks.push(...createFireworkBurst(this.width * 0.64, 48, false, 24));
      this.spawnLootGiftsFromPoint(this.width * 0.62, 44, 4, 1, -130, 260, -85, -28, "gold");
      this.floatingToasts.push({
        x: centerX,
        y: 52,
        text: "\u{1F319} \u5E73\u5B89\u559C\u4E50 \xB7 Silent Night \u2728",
        color: "#fff3c4",
        glowColor: "rgba(255, 214, 118, 0.92)",
        style: "banner",
        age: 0,
        duration: 5.8
      });
      return;
    }
    this.activeSpellShow = {
      spell,
      age: 0,
      duration: 6,
      nextWaveAt: 1.65,
      waveIndex: 1,
      nextLootAt: 99,
      lootWave: 1
    };
    this.launchSleighNow(3);
    this.fireSantaHoHoWave(0);
  }
  fireSantaHoHoWave(round) {
    const { effect } = this.options;
    if (!isSnowFamily(effect)) return;
    const flatY = this.height - this.platformRadius;
    const layout = getHolidayStageLayout(this.width, effect);
    const bubbleX = layout.santa.visible ? layout.santa.x : layout.tree.x - 32;
    const bubbleY = flatY - (layout.santa.visible ? 62 : 70);
    const lines = ["Ho Ho Ho! \u{1F385}", "\u793C\u7269\u7BA1\u591F\uFF01\u{1F381}", "Merry Christmas! \u2728"];
    const line = lines[round % lines.length];
    this.santaInteractElapsed = 0;
    this.treeShakeElapsed = 0;
    this.reindeerInteractElapsed = 0;
    this.fireworkSparks.push(
      ...createFireworkBurst(
        Math.max(80, bubbleX - rand(10, 90)),
        rand(42, 60),
        round === 2,
        24
      )
    );
    this.spawnLootGiftsFromPoint(
      bubbleX,
      flatY - 30,
      round === 2 ? 6 : 4,
      layout.scale,
      -230,
      320,
      -230,
      -148,
      round === 2 ? "rainbow" : round === 1 ? "red" : "gold"
    );
    this.floatingToasts.push({
      x: Math.max(72, Math.min(this.width - 72, bubbleX)),
      y: Math.max(36, bubbleY),
      text: line,
      color: "#ffe699",
      glowColor: "rgba(239, 68, 68, 0.82)",
      style: "bubble",
      age: 0,
      duration: 1.65
    });
  }
  stepSpellShow(dt) {
    const show = this.activeSpellShow;
    if (!show) return;
    show.age += dt;
    if (show.age >= show.duration) {
      this.activeSpellShow = null;
      return;
    }
    const flatY = this.height - this.platformRadius;
    if (show.spell === "merry-christmas") {
      if (show.age >= show.nextWaveAt && show.age < show.duration - 1) {
        const fx = rand(this.width * 0.14, this.width * 0.86);
        const fy = rand(38, 66);
        const isRainbow = show.waveIndex % 3 === 0;
        this.fireworkSparks.push(...createFireworkBurst(fx, fy, isRainbow, isRainbow ? 30 : 24));
        show.waveIndex += 1;
        show.nextWaveAt = show.age + rand(0.52, 0.72);
      }
      if (show.age >= show.nextLootAt && show.lootWave <= 2) {
        const originX = show.lootWave === 1 ? this.width * 0.48 : this.width * 0.78;
        const guaranteed = show.lootWave === 1 ? "red" : "rainbow";
        this.treeShakeElapsed = 0;
        this.santaInteractElapsed = 0;
        this.snowmanInteractElapsed = 0;
        this.spawnLootGiftsFromPoint(originX, flatY - 40, 5, 1, -210, 340, -230, -148, guaranteed);
        show.lootWave += 1;
        show.nextLootAt = show.age + 1.85;
      }
      return;
    }
    if (show.spell === "silent-night") {
      if (show.age >= show.nextWaveAt && show.age < show.duration - 0.95) {
        this.spawnWishShootingStar(rand(this.width * 0.42, this.width * 0.96), rand(26, 56));
        if (show.waveIndex % 2 === 0) {
          this.moonInteractElapsed = 0;
          this.leftInteractElapsed = 0;
        }
        show.waveIndex += 1;
        show.nextWaveAt = show.age + rand(0.46, 0.66);
      }
      if (show.age >= show.nextLootAt && show.lootWave <= 2) {
        const guaranteed = show.lootWave === 1 ? "purple" : "rainbow";
        this.spawnLootGiftsFromPoint(rand(this.width * 0.35, this.width * 0.75), 44, 4, 1, -130, 260, -80, -25, guaranteed);
        show.lootWave += 1;
        show.nextLootAt = show.age + 2;
      }
      return;
    }
    if (show.age >= show.nextWaveAt && show.waveIndex <= 2) {
      this.fireSantaHoHoWave(show.waveIndex);
      show.waveIndex += 1;
      show.nextWaveAt = show.age + 1.75;
    }
  }
  /** Clicking 5 times within 4 seconds triggers a hidden Rainbow Jackpot Fever burst! */
  recordJackpotCombo(originX, originY) {
    const now = performance.now();
    this.comboTimestamps.push(now);
    this.comboTimestamps = this.comboTimestamps.filter((ts) => now - ts <= 4e3);
    if (this.comboTimestamps.length < 5) return false;
    this.comboTimestamps = [];
    this.treeShakeElapsed = 0;
    this.santaInteractElapsed = 0;
    this.fireworkSparks.push(
      ...createFireworkBurst(originX - 24, Math.max(36, originY - 22), true, 24),
      ...createFireworkBurst(originX + 12, Math.max(34, originY - 28), true, 18)
    );
    this.spawnLootGiftsFromPoint(originX, originY, 8, 1, -245, 340, -238, -155, "rainbow");
    this.spawnSnowPuff(originX, originY - 6, 14, true);
    this.floatingToasts.push({
      x: Math.max(96, Math.min(this.width - 96, originX - 42)),
      y: Math.max(36, originY - 26),
      text: "\u{1F308} \u5723\u8BDE\u6B27\u7687\u5927\u7206\u4ED3\uFF01",
      color: "#fff3c4",
      glowColor: "rgba(236, 72, 153, 0.9)",
      style: "banner",
      age: 0,
      duration: 2.5
    });
    return true;
  }
  spawnWishShootingStar(startX, startY) {
    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: -rand(210, 270),
      vy: rand(34, 58),
      age: 0,
      maxAge: 1.05,
      trail: []
    });
  }
  launchSleighNow(drops = 2) {
    if (this.sleigh.active || this.width < 280) return;
    const s = this.sleigh;
    s.direction = Math.random() < 0.5 ? 1 : -1;
    s.x = s.direction === 1 ? -68 : this.width + 68;
    s.baseY = rand(52, 64);
    s.arcAmp = rand(8, 13);
    s.y = s.baseY;
    s.speed = rand(105, 128);
    s.dropsLeft = drops;
    s.nextDropX = rand(this.width * 0.22, this.width * 0.75);
    s.sparkleTimer = 0;
    s.pitch = 0;
    s.active = true;
  }
  /** Clicking Rudolph reindeer triggers a cheerful prance, glowing red nose flash & golden jingle sparkles! */
  triggerReindeerInteract() {
    const { effect } = this.options;
    if (!isChristmasEffect(effect) || this.options.sceneProps === false) return;
    const layout = getHolidayStageLayout(this.width, effect);
    if (!layout.reindeer.visible) return;
    this.reindeerInteractElapsed = 0;
    const baseY = this.platformY(layout.reindeer.x) - (this.cornerTaper(layout.reindeer.x) > 0 ? this.samplePileAt(layout.reindeer.x) : 0);
    this.spawnLootGiftsFromPoint(
      layout.reindeer.x + 6,
      baseY - 20 * layout.reindeer.scale,
      Math.random() < 0.5 ? 2 : 1,
      layout.reindeer.scale,
      -110,
      190,
      -175,
      -120
    );
    for (let i = 0; i < 10; i++) {
      const p = this.spawn(false);
      p.x = layout.reindeer.x + rand(-10, 14);
      p.y = baseY - rand(14, 30) * layout.reindeer.scale;
      p.vx = rand(-55, 65);
      p.vy = rand(-92, -30);
      p.size = rand(1.6, 2.7);
      p.color = i % 3 === 0 ? "#ff5252" : pick(this.options.dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT);
      p.leafVariant = 1;
      p.burst = true;
      p.life = 0;
      p.maxLife = rand(0.55, 0.95);
      this.particles.push(p);
    }
  }
  /** Clicking the left holiday prop (Eve lantern/apple or Christmas gingerbread) triggers a festive reaction. */
  triggerLeftPropInteract() {
    const { effect } = this.options;
    if (!isChristmasEffect(effect) || this.options.sceneProps === false) return;
    const layout = getHolidayStageLayout(this.width, effect);
    if (!layout.leftCluster.visible) return;
    this.leftInteractElapsed = 0;
    const lx = layout.leftCluster.x;
    const baseY = this.platformY(lx) - (this.cornerTaper(lx) > 0 ? this.samplePileAt(lx) : 0);
    const count = effect === "christmas" ? 12 : 10;
    for (let i = 0; i < count; i++) {
      const p = this.spawn(false);
      p.x = lx + rand(-14, 14);
      p.y = baseY - rand(12, 34) * layout.leftCluster.scale;
      p.vx = rand(-64, 72);
      p.vy = rand(-98, -32);
      p.size = rand(1.6, 2.8);
      p.color = effect === "christmas" ? pick(this.options.dark ? XMAS_ACCENT_COLORS_DARK : XMAS_ACCENT_COLORS_LIGHT) : pick(this.options.dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT);
      p.leafVariant = 1;
      p.burst = true;
      p.life = 0;
      p.maxLife = rand(0.55, 0.98);
      this.particles.push(p);
    }
  }
  /** Clicking Santa's flying sleigh drops 3–4 bonus assorted Christmas treasures + golden stardust! */
  tryClickSleigh(localX, localY) {
    if (!this.sleigh.active || this.options.sceneProps === false) return false;
    if (Math.abs(localX - this.sleigh.x) <= 58 && Math.abs(localY - this.sleigh.y) <= 26) {
      const count = 3 + Math.floor(Math.random() * 2);
      this.spawnLootGiftsFromPoint(this.sleigh.x, this.sleigh.y + 4, count, 1, -135, 270, -95, -25);
      this.spawnSnowPuff(this.sleigh.x, this.sleigh.y, 14, true);
      return true;
    }
    return false;
  }
  spawnLootGiftsFromPoint(originX, originY, giftCount, scale, vxStart, vxSpan, vyMin = -225, vyMax = -148, guaranteedRarity) {
    const festive = isChristmasEffect(this.options.effect);
    const baubleColors = ["#ef4444", "#38bdf8", "#facc15", "#22c55e", "#d946ef"];
    const guaranteedIndex = guaranteedRarity ? Math.floor(Math.random() * giftCount) : -1;
    for (let i = 0; i < giftCount; i++) {
      const t = giftCount === 1 ? 0.5 : i / (giftCount - 1);
      const vx = vxStart + t * vxSpan + rand(-20, 20);
      const vy = rand(vyMin, vyMax);
      const w = rand(8.4, 11.2) * scale;
      const h = rand(7.4, 9.8) * scale;
      this.burstGifts.push({
        x: originX + rand(-8, 8) * scale,
        y: originY + rand(-10, 6) * scale,
        vx,
        vy,
        w,
        h,
        rotation: rand(-0.4, 0.4),
        targetRotation: rand(-0.1, 0.1),
        spin: (vx < 0 ? -1 : 1) * rand(4.5, 9.5),
        palette: pick(BURST_GIFT_PALETTES),
        kind: rollHolidayLootKind(festive),
        accentColor: pick(baubleColors),
        rarity: i === guaranteedIndex && guaranteedRarity ? guaranteedRarity : rollLootRarity(),
        trail: [],
        bouncesLeft: Math.random() < 0.5 ? 1 : 2,
        landed: false,
        sinkOffset: 0,
        restElapsed: 0,
        stayDuration: rand(1, 2),
        fadeDuration: 0.42,
        alpha: 1,
        sparklePhase: rand(0, Math.PI * 2)
      });
    }
    while (this.burstGifts.length > MAX_BURST_GIFTS) {
      this.burstGifts.shift();
    }
  }
  spawnSnowPuff(x, y, count, withGold = false) {
    for (let i = 0; i < count; i++) {
      const p = this.spawn(false);
      p.x = x + rand(-12, 12);
      p.y = y + rand(-6, 4);
      p.vx = rand(-72, 72);
      p.vy = rand(-95, -26);
      p.size = rand(1.4, 2.6);
      p.color = withGold && i % 3 === 0 ? "#ffe082" : this.options.dark ? "#f0f8ff" : "#7ea7d8";
      p.burst = true;
      p.life = 0;
      p.maxLife = rand(0.45, 0.85);
      this.particles.push(p);
    }
  }
  /**
   * Subtle tactile feedback while typing: triggers 3–4 pseudo-random well-distributed spots
   * across the composer top edge simultaneously, popping particles upward and clearing the pile
   * within ~4–5 keypresses.
   */
  triggerTypingStep() {
    const { effect } = this.options;
    const count = this.pileHeights.length;
    const zones = [
      [0.07, 0.27],
      [0.29, 0.49],
      [0.51, 0.71],
      [0.73, 0.93]
    ];
    for (let i = zones.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = zones[i];
      zones[i] = zones[j];
      zones[j] = tmp;
    }
    const spotCount = Math.random() < 0.5 ? 3 : 4;
    const spots = [];
    for (let s = 0; s < spotCount; s++) {
      this.typingSeed = (this.typingSeed + 0.61803398875 + Math.random() * 0.12) % 1;
      const [zMin, zMax] = zones[s];
      spots.push(zMin + this.typingSeed * (zMax - zMin));
    }
    this.idleSeconds = 0;
    this.grassIdleClock = Math.max(0, this.grassIdleClock - 15);
    if (effect === "rain") {
      for (const ratio of spots) {
        const x = ratio * this.width;
        const center = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)));
        const surfaceY = this.platformY(x) - this.waterLevel * this.cornerTaper(x);
        if (center > 1 && center < this.waterVel.length - 2) {
          this.waterVel[center] += 15;
          this.waterVel[center - 1] += 7;
          this.waterVel[center + 1] += 7;
        }
        if (this.splashes.length < 36) {
          this.splashes.push({
            x,
            y: surfaceY,
            radius: 1.3,
            maxRadius: rand(7, 13),
            alpha: 0.68,
            kind: "ring"
          });
        }
        for (let i = 0; i < 2; i++) {
          const p = this.spawn(false);
          p.x = x + rand(-8, 8);
          p.y = surfaceY - 1;
          p.vx = rand(-28, 28);
          p.vy = rand(-54, -22);
          p.size = rand(1.1, 1.75);
          p.burst = true;
          p.life = 0;
          p.maxLife = rand(0.32, 0.56);
          this.particles.push(p);
        }
      }
      const waterExcess = this.waterLevel - 2.2;
      this.waterLevel = waterExcess < 0.25 ? 2.2 : this.waterLevel - Math.max(0.45, waterExcess * 0.4);
      return;
    }
    if (effect === "firefly") {
      this.grassGrowthStopped = false;
      for (const b of this.grassBlades) {
        const excess = b.currentHeight - b.baseHeight;
        if (excess > 0.05) {
          let nearSpot = false;
          for (const ratio of spots) {
            if (Math.abs(b.xRatio - ratio) * this.width < 46) {
              nearSpot = true;
              break;
            }
          }
          const drop = Math.max(excess * (nearSpot ? 0.54 : 0.36), 1.4);
          b.currentHeight = excess < 0.6 ? b.baseHeight : Math.max(b.baseHeight, b.currentHeight - drop);
        }
      }
      for (const ratio of spots) {
        const x = ratio * this.width;
        const p = this.spawn(false);
        p.x = x + rand(-10, 10);
        p.y = this.platformY(x) - rand(4, 10);
        p.vx = rand(-18, 18);
        p.vy = rand(-42, -18);
        p.size = rand(1.35, 2.2);
        p.burst = true;
        p.life = 0;
        p.maxLife = rand(0.5, 0.88);
        this.particles.push(p);
      }
      return;
    }
    const sprayPerSpot = isSnowFamily(effect) ? 3 : 2;
    const spotCenters = [];
    for (const ratio of spots) {
      const x = ratio * this.width;
      spotCenters.push(Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX))));
      const localH = this.samplePileAt(x);
      const surfaceY = this.platformY(x) - localH;
      for (let i = 0; i < sprayPerSpot; i++) {
        const p = this.spawn(false);
        p.x = x + rand(-12, 12);
        p.y = surfaceY - rand(0, 2);
        p.vx = rand(-34, 34);
        p.vy = rand(-68, -26);
        p.burst = true;
        p.life = 0;
        p.maxLife = rand(0.4, 0.74);
        this.particles.push(p);
      }
    }
    for (let idx = 0; idx < count; idx++) {
      const excess = this.pileHeights[idx] - this.baseHeights[idx];
      if (excess > 0.05) {
        let localBoost = 0;
        for (const c of spotCenters) {
          const distBuckets = Math.abs(idx - c);
          if (distBuckets < 12) {
            localBoost = Math.max(localBoost, (1 - distBuckets / 12) * 0.24);
          }
        }
        const drop = Math.max(excess * (0.36 + localBoost), 1.35);
        this.pileHeights[idx] = excess < 0.55 ? this.baseHeights[idx] : Math.max(this.baseHeights[idx], this.pileHeights[idx] - drop);
      }
    }
    const minSettled = effect === "autumn" ? 8 : 10;
    if (this.settled.length > minSettled) {
      const toRemove = Math.max(2, Math.ceil((this.settled.length - minSettled) * 0.45));
      this.settled.splice(this.settled.length - toRemove, toRemove);
    }
  }
  getMaxPileHeight() {
    if (this.options.effect === "firefly") {
      let maxH = 0;
      for (const b of this.grassBlades) {
        if (b.currentHeight > maxH) maxH = b.currentHeight;
      }
      return maxH;
    }
    if (this.options.effect === "rain") {
      return this.waterLevel;
    }
    let max = 0;
    for (let i = 0; i < this.pileHeights.length; i++) {
      if (this.pileHeights[i] > max) max = this.pileHeights[i];
    }
    return max;
  }
  get platformRadius() {
    const raw = this.options.platformRadius ?? 16;
    return Math.max(8, Math.min(28, raw));
  }
  get platformCornerExponent() {
    const raw = this.options.platformCornerExponent ?? 2;
    return Math.max(1, Math.min(8, raw));
  }
  getEffectiveRadius() {
    return Math.max(0, Math.min(this.platformRadius, this.width * 0.15));
  }
  getEdgeInset() {
    return Math.max(2, this.getEffectiveRadius() * 0.14);
  }
  buildEdgeSampleXs() {
    const count = this.pileHeights.length;
    const r = this.getEffectiveRadius();
    const inset = this.getEdgeInset();
    const maxX = Math.max(inset, this.width - inset);
    const leftDenseEnd = Math.min(maxX, r + 2);
    const rightDenseStart = Math.max(inset, this.width - r - 2);
    const xs = [];
    const pushX = (val) => {
      if (xs.length === 0 || val - xs[xs.length - 1] > 0.25) {
        xs.push(val);
      }
    };
    for (let x = inset; x < leftDenseEnd; x += 1) {
      pushX(x);
    }
    pushX(leftDenseEnd);
    for (let i = 0; i < count; i++) {
      const x = Math.min(this.width, i * BUCKET_PX);
      if (x > leftDenseEnd + 0.25 && x < rightDenseStart - 0.25) {
        pushX(x);
      }
    }
    for (let x = rightDenseStart; x < maxX; x += 1) {
      pushX(x);
    }
    pushX(maxX);
    return xs;
  }
  /**
   * Exact outer-border Y coordinate of the composer card at horizontal position `x`.
   * Matches CSS `border-radius` + `corner-shape` (e.g. `superellipse(1.5)` -> n = 2^1.5) 1:1.
   */
  platformY(x) {
    const r = this.getEffectiveRadius();
    const flatY = this.height - this.platformRadius;
    if (r <= 0) return flatY;
    const inset = this.getEdgeInset();
    const n = this.platformCornerExponent;
    if (x < r) {
      const u = Math.min(1, Math.max(0, (r - Math.max(inset, x)) / r));
      const v = Math.pow(Math.max(0, 1 - Math.pow(u, n)), 1 / n);
      return flatY + r * (1 - v);
    }
    if (x > this.width - r) {
      const u = Math.min(1, Math.max(0, (Math.min(this.width - inset, x) - (this.width - r)) / r));
      const v = Math.pow(Math.max(0, 1 - Math.pow(u, n)), 1 / n);
      return flatY + r * (1 - v);
    }
    return flatY;
  }
  /** Smoothly tapers accumulation thickness only inside the actual rounded corner arc. */
  cornerTaper(x) {
    const fadeEnd = this.getEdgeInset();
    const fadeStart = this.getEffectiveRadius();
    if (x <= fadeEnd || x >= this.width - fadeEnd) return 0;
    if (x < fadeStart) {
      const t = (x - fadeEnd) / Math.max(1, fadeStart - fadeEnd);
      return t * t * (3 - 2 * t);
    }
    if (x > this.width - fadeStart) {
      const t = (this.width - fadeEnd - x) / Math.max(1, fadeStart - fadeEnd);
      return t * t * (3 - 2 * t);
    }
    return 1;
  }
  pickAutumnLayerColor(layer) {
    const { dark } = this.options;
    if (layer === 0) return pick(dark ? AUTUMN_AO_DARK : AUTUMN_AO_LIGHT);
    if (layer === 1) return pick(dark ? AUTUMN_MID_DARK : AUTUMN_MID_LIGHT);
    return pick(dark ? AUTUMN_TOP_DARK : AUTUMN_TOP_LIGHT);
  }
  createSettledItem(effect, xRatio, yOffset, layer, size, rotation, color, leafVariant) {
    const variantRoll = Math.random();
    const defaultSize = effect === "sakura" ? rand(4.8, 7.8) : layer === 0 ? rand(7.4, 9.8) : layer === 1 ? rand(6.8, 9.6) : rand(7, 10.4);
    return {
      xRatio: Math.max(0.025, Math.min(0.975, xRatio)),
      yOffset: Math.min(HARD_CAP[effect], yOffset),
      size: size ?? defaultSize,
      rotation: rotation ?? rand(-Math.PI, Math.PI),
      scaleX: effect === "sakura" ? rand(0.84, 1.06) : rand(0.86, 1.08),
      scaleY: effect === "sakura" ? rand(0.76, 1) : rand(0.78, 1),
      color: color ?? (effect === "autumn" ? this.pickAutumnLayerColor(layer) : this.pickColor(effect)),
      alpha: layer === 0 ? rand(0.84, 0.94) : layer === 1 ? rand(0.88, 0.96) : rand(0.92, 1),
      layer,
      leafVariant: leafVariant ?? (variantRoll < 0.5 ? 0 : variantRoll < 0.8 ? 1 : 2)
    };
  }
  initGrass() {
    this.grassBlades = [];
    this.grassIdleClock = 0;
    this.grassGrowthStopped = false;
    this.grassStopRatio = rand(0.3, 0.45);
    const layers = [
      { layer: 0, spacingPx: 3.1, baseMin: 2.6, baseMax: 5, maxMin: 7.2, maxMax: 11.4, widthMin: 1.4, widthMax: 2.3 },
      { layer: 1, spacingPx: 4.4, baseMin: 3.2, baseMax: 6.2, maxMin: 9, maxMax: 13.6, widthMin: 1.15, widthMax: 1.8 },
      { layer: 2, spacingPx: 7.5, baseMin: 3.6, baseMax: 6.8, maxMin: 10.2, maxMax: HARD_CAP.firefly, widthMin: 0.95, widthMax: 1.45 }
    ];
    for (const cfg of layers) {
      const count = Math.max(40, Math.round(this.width / cfg.spacingPx));
      for (let i = 0; i < count; i++) {
        const xRatio = (i + rand(0.08, 0.92)) / count;
        const x = xRatio * this.width;
        const taper = this.cornerTaper(x);
        if (taper < 0.12) continue;
        const baseH = rand(cfg.baseMin, cfg.baseMax) * taper;
        const maxH = Math.max(baseH + 1.2, rand(cfg.maxMin, cfg.maxMax) * taper);
        this.grassBlades.push({
          xRatio,
          layer: cfg.layer,
          isSprout: false,
          baseHeight: baseH,
          currentHeight: baseH,
          maxHeight: maxH,
          growthRate: rand(0.06, 0.24),
          growthDelay: rand(0, 12),
          lean: rand(-4.8, 4.8),
          curve: rand(-2.8, 2.8),
          width: rand(cfg.widthMin, cfg.widthMax),
          phase: rand(0, Math.PI * 2),
          swaySpeed: rand(1, 2.2),
          tone: Math.random()
        });
      }
    }
    const sproutCount = Math.max(32, Math.round(this.width / 11));
    for (let i = 0; i < sproutCount; i++) {
      const xRatio = (i + rand(0.1, 0.9)) / sproutCount;
      const x = xRatio * this.width;
      const taper = this.cornerTaper(x);
      if (taper < 0.16) continue;
      this.grassBlades.push({
        xRatio,
        layer: 2,
        isSprout: true,
        baseHeight: 0,
        currentHeight: 0,
        maxHeight: rand(6.5, HARD_CAP.firefly - 0.5) * taper,
        growthRate: rand(0.1, 0.3),
        growthDelay: rand(1.5, 22),
        lean: rand(-3.6, 3.6),
        curve: rand(-2.2, 2.2),
        width: rand(0.95, 1.4),
        phase: rand(0, Math.PI * 2),
        swaySpeed: rand(1.2, 2.4),
        tone: rand(0.55, 1)
      });
    }
  }
  initAccumulation() {
    const count = Math.max(16, Math.ceil(this.width / BUCKET_PX) + 1);
    this.baseHeights = new Float32Array(count);
    this.maxDriftHeights = new Float32Array(count);
    this.pileHeights = new Float32Array(count);
    this.waterDisp = new Float32Array(count);
    this.waterVel = new Float32Array(count);
    this.waterLevel = 2.2;
    this.settled = [];
    const effect = this.options.effect;
    const cap = HARD_CAP[effect];
    const baseThickness = isSnowFamily(effect) ? 1.9 : effect === "sakura" || effect === "autumn" ? 2.2 : effect === "rain" ? 1.4 : 2;
    for (let i = 0; i < count; i++) {
      const x = Math.min(this.width, i * BUCKET_PX);
      const t = i / (count - 1);
      const taper = this.cornerTaper(x);
      const fineGrain = rand(-0.45, 0.65) + Math.sin(i * 2.1 + 0.4) * 0.35;
      const baseWave = Math.sin(t * Math.PI * 7.2 + 0.6) * 0.38 + Math.sin(t * Math.PI * 16.3 + 1.9) * 0.26 + 0.45;
      const h = Math.max(0.25, (baseThickness + baseWave * 0.7 + fineGrain) * taper);
      this.baseHeights[i] = h;
      this.pileHeights[i] = h;
      const driftWave = Math.sin(t * Math.PI * 4.1 + 0.8) * 1.6 + Math.sin(t * Math.PI * 9.8 + 2.1) * 0.95 + rand(-0.55, 0.65);
      const localCap = Math.min(cap, Math.max(h + 1.2, (cap - 1.6 + driftWave) * taper));
      this.maxDriftHeights[i] = localCap;
    }
    if (effect === "firefly") {
      this.initGrass();
      return;
    }
    if (effect === "autumn" || effect === "sakura") {
      const initialCount = effect === "autumn" ? 10 : 12;
      for (let i = 0; i < initialCount; i++) {
        const xRatio = Math.max(0.05, Math.min(0.95, (i + rand(0.2, 0.8)) / initialCount));
        const x = xRatio * this.width;
        const taper = this.cornerTaper(x);
        if (taper < 0.25) continue;
        const pileH = this.samplePileAt(x);
        const item = this.createSettledItem(effect, xRatio, Math.max(1.2, pileH * 0.9), 2);
        item.rotation = rand(-0.65, 0.65);
        item.scaleY = rand(0.42, 0.72);
        item.scaleX = rand(0.9, 1.12);
        this.settled.push(item);
      }
    }
  }
  resampleAccumulation() {
    const oldPile = this.pileHeights;
    const oldLen = oldPile.length;
    const prevIdle = this.idleSeconds;
    const prevSettled = this.settled;
    this.initAccumulation();
    this.idleSeconds = prevIdle;
    if (prevSettled.length > 0) {
      this.settled = prevSettled;
    }
    if (oldLen < 2) return;
    const newLen = this.pileHeights.length;
    for (let i = 0; i < newLen; i++) {
      const ratio = i / (newLen - 1);
      const oldIdx = Math.min(oldLen - 1, Math.round(ratio * (oldLen - 1)));
      this.pileHeights[i] = Math.max(
        this.baseHeights[i],
        Math.min(this.maxDriftHeights[i], oldPile[oldIdx])
      );
    }
  }
  samplePileAt(x) {
    if (this.pileHeights.length === 0) return 0;
    const idx = Math.max(
      0,
      Math.min(this.pileHeights.length - 1, Math.round(x / BUCKET_PX))
    );
    return this.pileHeights[idx];
  }
  depositAt(x, amount, particle) {
    const speedMult = GROWTH_SPEED_MULTIPLIER[this.options.growthSpeed];
    if (this.clearing || speedMult <= 0 || this.pileHeights.length === 0) return false;
    const count = this.pileHeights.length;
    const center = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)));
    const idleBoost = 1 + Math.min(1.4, this.idleSeconds / 55);
    const weights = [0.2, 0.52, 1, 0.52, 0.2];
    for (let offset = -2; offset <= 2; offset++) {
      const idx = center + offset;
      if (idx < 0 || idx >= count) continue;
      const bx = Math.min(this.width, idx * BUCKET_PX);
      const taper = this.cornerTaper(bx);
      const added = amount * speedMult * weights[offset + 2] * idleBoost * taper;
      this.pileHeights[idx] = Math.min(this.maxDriftHeights[idx], this.pileHeights[idx] + added);
    }
    for (let pass = -2; pass <= 2; pass++) {
      const idx = center + pass;
      if (idx <= 1 || idx >= count - 2) continue;
      const smoothed = this.pileHeights[idx - 1] * 0.2 + this.pileHeights[idx] * 0.6 + this.pileHeights[idx + 1] * 0.2;
      this.pileHeights[idx] = Math.min(this.maxDriftHeights[idx], smoothed);
    }
    if (particle && (this.options.effect === "sakura" || this.options.effect === "autumn")) {
      const cap = HARD_CAP[this.options.effect];
      const pileH = this.pileHeights[center];
      if (pileH < cap - 0.3 && Math.random() < 0.22) {
        const xRatio = Math.max(0.04, Math.min(0.96, x / this.width));
        const slope = (this.pileHeights[Math.min(count - 1, center + 2)] - this.pileHeights[Math.max(0, center - 2)]) / (BUCKET_PX * 4);
        const item = this.createSettledItem(
          this.options.effect,
          xRatio,
          Math.max(1.2, Math.min(cap - 0.3, pileH * rand(0.82, 1.02))),
          2,
          particle.size * 0.92,
          Math.atan(-slope) + rand(-0.55, 0.55),
          particle.color,
          particle.leafVariant
        );
        item.scaleY = rand(0.42, 0.72);
        item.scaleX = rand(0.9, 1.1);
        this.settled.push(item);
        if (this.settled.length > MAX_SETTLED_ITEMS) {
          this.settled.shift();
        }
        return true;
      }
      return false;
    }
    return false;
  }
  targetCount() {
    const widthScale = Math.min(1.5, Math.max(0.65, this.width / 680));
    return Math.max(
      6,
      Math.round(BASE_COUNT[this.options.effect] * DENSITY_MULTIPLIER[this.options.density] * widthScale)
    );
  }
  pickColor(effect) {
    const { dark, nightBoost } = this.options;
    switch (effect) {
      case "snow":
        return dark ? "#eef6ff" : pick(SNOW_COLORS_LIGHT);
      case "christmas-eve":
        return Math.random() < 0.28 ? pick(dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT) : dark ? "#eef6ff" : pick(SNOW_COLORS_LIGHT);
      case "christmas":
        return Math.random() < 0.28 ? pick(dark ? XMAS_ACCENT_COLORS_DARK : XMAS_ACCENT_COLORS_LIGHT) : dark ? "#eef6ff" : pick(SNOW_COLORS_LIGHT);
      case "rain":
        return dark ? "#9ecbff" : "#4a80bf";
      case "sakura":
        return pick(dark ? SAKURA_COLORS_DARK : SAKURA_COLORS_LIGHT);
      case "firefly":
        return pick(nightBoost || dark ? FIREFLY_COLORS_NIGHT : FIREFLY_COLORS_DAY);
      case "autumn":
        return pick(dark ? AUTUMN_TOP_DARK : AUTUMN_TOP_LIGHT);
    }
  }
  spawn(randomY) {
    const { effect, windFactor } = this.options;
    const w = this.width;
    const flatY = this.height - this.platformRadius;
    const y = randomY ? rand(0, flatY - 8) : rand(-24, -4);
    const color = this.pickColor(effect);
    switch (effect) {
      case "snow":
      case "christmas-eve":
      case "christmas": {
        const isHolidayAccent = effect !== "snow" && color !== "#eef6ff" && !SNOW_COLORS_LIGHT.includes(color);
        return {
          x: rand(0, w),
          y,
          vx: rand(-7, 9) * windFactor,
          vy: effect === "christmas-eve" ? rand(11, 24) : rand(14, 30),
          // Tiny delicate snow specks matching Antigravity reference; slightly larger festive sparkles
          size: isHolidayAccent ? rand(1.5, 2.7) : rand(0.9, 2),
          alpha: isHolidayAccent ? rand(0.62, 0.96) : rand(0.42, 0.88),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.8, 1.6),
          rotation: rand(0, Math.PI * 2),
          spin: isHolidayAccent ? rand(-1.8, 1.8) : 0,
          tilt: 0,
          tiltSpeed: 0,
          color,
          life: 0,
          maxLife: 1,
          // 0 = regular snowflake, 1 = 4-point twinkling Eve gold star / Christmas sparkle star
          leafVariant: isHolidayAccent ? 1 : 0
        };
      }
      case "rain":
        return {
          x: rand(-20, w + 40),
          y: randomY ? rand(0, flatY - 4) : rand(-36, -6),
          vx: -38 * windFactor,
          vy: rand(240, 360),
          size: rand(10, 18),
          alpha: rand(0.28, 0.62),
          phase: 0,
          speed: 1,
          rotation: 0,
          spin: 0,
          tilt: 0,
          tiltSpeed: 0,
          color,
          life: 0,
          maxLife: 1,
          leafVariant: 0
        };
      case "sakura":
        return {
          x: rand(-10, w + 10),
          y,
          vx: rand(-8, 22) * windFactor,
          vy: rand(20, 40),
          size: rand(4.5, 8),
          alpha: rand(0.6, 0.95),
          phase: rand(0, Math.PI * 2),
          speed: rand(1.1, 2.2),
          rotation: rand(0, Math.PI * 2),
          spin: rand(-1.8, 1.8),
          tilt: rand(0, Math.PI * 2),
          tiltSpeed: rand(1.4, 3),
          color,
          life: 0,
          maxLife: 1,
          leafVariant: 0
        };
      case "firefly": {
        const maxLife = rand(10, 18);
        return {
          x: rand(14, w - 14),
          y: rand(16, flatY - 12),
          vx: rand(-3.5, 3.5),
          vy: rand(-2.4, 2.4),
          size: rand(1.8, 3.2),
          alpha: rand(0.45, 0.96),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.5, 1.05),
          rotation: 0,
          spin: 0,
          tilt: rand(0, Math.PI * 2),
          tiltSpeed: rand(0.18, 0.42),
          color,
          life: randomY ? rand(0, maxLife) : 0,
          maxLife,
          leafVariant: 0
        };
      }
      case "autumn": {
        const roll = Math.random();
        return {
          x: rand(-10, w + 10),
          y,
          vx: rand(-14, 24) * windFactor,
          vy: rand(22, 46),
          size: rand(6.4, 9.8),
          alpha: rand(0.78, 0.98),
          phase: rand(0, Math.PI * 2),
          speed: rand(1, 2),
          rotation: rand(0, Math.PI * 2),
          spin: rand(-2.2, 2.2),
          tilt: rand(0, Math.PI * 2),
          tiltSpeed: rand(1.2, 2.6),
          color,
          life: 0,
          maxLife: 1,
          leafVariant: roll < 0.5 ? 0 : roll < 0.8 ? 1 : 2
        };
      }
    }
  }
  rebuild() {
    const count = this.targetCount();
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(this.spawn(true));
    }
  }
  syncCount() {
    const target = this.targetCount();
    const regularCount = this.particles.filter((p) => !p.burst).length;
    for (let i = regularCount; i < target; i++) {
      this.particles.push(this.spawn(true));
    }
    if (regularCount > target) {
      let toRemove = regularCount - target;
      for (let i = this.particles.length - 1; i >= 0 && toRemove > 0; i--) {
        if (!this.particles[i].burst) {
          this.particles.splice(i, 1);
          toRemove--;
        }
      }
    }
  }
  step(dt) {
    const clampedDt = Math.min(dt, 0.05);
    this.elapsed += clampedDt;
    const { effect, windFactor, growthSpeed } = this.options;
    const speedMult = GROWTH_SPEED_MULTIPLIER[growthSpeed];
    const w = this.width;
    const flatY = this.height - this.platformRadius;
    if (this.clearing) {
      let settledBack = true;
      const rate = 6.5 * clampedDt;
      if (this.waterLevel > 2.25) {
        this.waterLevel = Math.max(2.2, this.waterLevel - (this.waterLevel - 2.2) * Math.min(1, rate));
        settledBack = false;
      }
      for (let i = 0; i < this.pileHeights.length; i++) {
        const diff = this.pileHeights[i] - this.baseHeights[i];
        if (diff > 0.15) {
          this.pileHeights[i] -= diff * Math.min(1, rate);
          settledBack = false;
        } else {
          this.pileHeights[i] = this.baseHeights[i];
        }
      }
      for (const b of this.grassBlades) {
        const diff = b.currentHeight - b.baseHeight;
        if (diff > 0.15) {
          b.currentHeight -= diff * Math.min(1, rate);
          settledBack = false;
        } else {
          b.currentHeight = b.baseHeight;
        }
      }
      const baselineSettled = effect === "autumn" ? 40 : 28;
      if (this.settled.length > baselineSettled) {
        this.settled.splice(baselineSettled, Math.min(10, this.settled.length - baselineSettled));
        settledBack = false;
      }
      if (settledBack) {
        this.clearing = false;
      }
    } else {
      this.idleSeconds += clampedDt * speedMult;
      if (effect === "firefly" && !this.grassGrowthStopped && speedMult > 0 && this.grassBlades.length > 0) {
        this.grassIdleClock += clampedDt * speedMult;
        let reachedCount = 0;
        for (const b of this.grassBlades) {
          if (this.grassIdleClock > b.growthDelay && b.currentHeight < b.maxHeight) {
            b.currentHeight = Math.min(
              b.maxHeight,
              b.currentHeight + b.growthRate * speedMult * clampedDt
            );
          }
          if (b.currentHeight >= b.maxHeight - 0.15) {
            reachedCount++;
          }
        }
        if (reachedCount / this.grassBlades.length >= this.grassStopRatio) {
          this.grassGrowthStopped = true;
        }
      }
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.burst) {
        p.life += clampedDt;
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vy += 135 * clampedDt;
        p.rotation += p.spin * clampedDt;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
        continue;
      }
      if (effect === "firefly") {
        p.life += clampedDt;
        p.phase += p.speed * clampedDt;
        p.tilt += p.tiltSpeed * clampedDt;
        const idlePull = Math.min(2.2, this.idleSeconds * 0.03);
        p.x += (p.vx + Math.sin(p.tilt) * 4.5 * windFactor) * clampedDt;
        p.y += (p.vy + Math.cos(p.tilt * 0.8) * 3.2 + idlePull * 0.12) * clampedDt;
        const floorY = this.platformY(p.x) - 8;
        if (p.x < 10) p.vx = Math.abs(p.vx);
        if (p.x > w - 10) p.vx = -Math.abs(p.vx);
        if (p.y < 14) p.vy = Math.abs(p.vy);
        if (p.y > floorY) p.vy = -Math.abs(p.vy);
        if (p.life >= p.maxLife) {
          this.particles[i] = this.spawn(false);
        }
        continue;
      }
      if (effect === "rain") {
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        const idx = Math.max(0, Math.min(this.waterDisp.length - 1, Math.round(p.x / BUCKET_PX)));
        const surfaceY2 = this.platformY(p.x) - this.waterLevel * this.cornerTaper(p.x) + (this.waterDisp[idx] || 0);
        if (p.y >= surfaceY2) {
          if (!this.clearing && speedMult > 0) {
            this.waterLevel = Math.min(HARD_CAP.rain, this.waterLevel + 4e-3 * speedMult);
          }
          if (idx > 1 && idx < this.waterVel.length - 2) {
            this.waterVel[idx] += 13;
            this.waterVel[idx - 1] += 6;
            this.waterVel[idx + 1] += 6;
          }
          if (Math.random() < 0.58 && this.splashes.length < 32) {
            this.splashes.push({
              x: p.x,
              y: surfaceY2,
              radius: 1.1,
              maxRadius: rand(6.5, 12.5),
              alpha: 0.62,
              kind: "ring"
            });
          }
          this.particles[i] = this.spawn(false);
        } else if (p.x < -30) {
          p.x = w + 15;
        }
        continue;
      }
      if (p.fading) {
        p.vx *= Math.max(0, 1 - 6 * clampedDt);
        p.spin *= Math.max(0, 1 - 6 * clampedDt);
        p.x += p.vx * clampedDt;
        const snowLike2 = isSnowFamily(effect);
        p.y += (snowLike2 ? 2.2 : 3.2) * clampedDt;
        p.rotation += p.spin * clampedDt;
        p.alpha -= (snowLike2 ? 1.85 : 0.92) * clampedDt;
        if (p.alpha <= 0.02) {
          this.particles[i] = this.spawn(false);
        }
        continue;
      }
      const snowLike = isSnowFamily(effect);
      p.phase += p.speed * clampedDt;
      p.rotation += p.spin * clampedDt;
      p.tilt += p.tiltSpeed * clampedDt;
      const sway = snowLike ? Math.sin(p.phase) * 14 : Math.sin(p.phase) * 24;
      p.x += (p.vx + sway) * clampedDt;
      p.y += p.vy * clampedDt;
      const surfaceY = this.platformY(p.x) - this.samplePileAt(p.x);
      if (p.y >= surfaceY) {
        const depositAmount = snowLike ? p.size * 0.045 : effect === "sakura" ? 0.6 : 0.68;
        const settledInPlace = this.depositAt(p.x, depositAmount, p);
        if (snowLike && Math.random() < 0.25 && this.splashes.length < 16) {
          this.splashes.push({
            x: p.x,
            y: surfaceY,
            radius: p.size * 0.75,
            maxRadius: p.size * 1.15,
            alpha: p.alpha * 0.5,
            kind: "melt"
          });
        }
        if (settledInPlace) {
          this.particles[i] = this.spawn(false);
        } else {
          p.fading = true;
        }
      } else if (p.x < -24) {
        p.x = w + 16;
      } else if (p.x > w + 24) {
        p.x = -16;
      } else if (p.y > flatY + this.platformRadius + 8) {
        this.particles[i] = this.spawn(false);
      }
    }
    if (effect === "rain" && this.waterDisp.length > 4) {
      const len = this.waterDisp.length;
      const tension = 95;
      const damping = 4.2;
      const spread = 0.24;
      for (let i = 1; i < len - 1; i++) {
        const accel = -tension * this.waterDisp[i] - damping * this.waterVel[i];
        this.waterVel[i] += accel * clampedDt;
        this.waterDisp[i] += this.waterVel[i] * clampedDt;
        if (this.waterDisp[i] > 1.6) this.waterDisp[i] = 1.6;
        if (this.waterDisp[i] < -1.6) this.waterDisp[i] = -1.6;
      }
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < len - 1; i++) {
          const leftD = spread * (this.waterDisp[i] - this.waterDisp[i - 1]);
          const rightD = spread * (this.waterDisp[i] - this.waterDisp[i + 1]);
          this.waterVel[i - 1] += leftD * 22 * clampedDt;
          this.waterVel[i + 1] += rightD * 22 * clampedDt;
        }
      }
      this.waterDisp[0] = 0;
      this.waterDisp[len - 1] = 0;
    }
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      if (s.kind === "ring") {
        s.radius += 26 * clampedDt;
        s.alpha -= 1.8 * clampedDt;
      } else {
        s.alpha -= 1.35 * clampedDt;
      }
      if (s.alpha <= 0.01 || s.radius >= s.maxRadius) {
        this.splashes.splice(i, 1);
      }
    }
    this.stepTreeBurst(clampedDt);
  }
  stepTreeBurst(dt) {
    if (this.treeShakeElapsed !== null) {
      this.treeShakeElapsed += dt;
      if (this.treeShakeElapsed >= 0.72) {
        this.treeShakeElapsed = null;
      }
    }
    if (this.snowmanInteractElapsed !== null) {
      this.snowmanInteractElapsed += dt;
      if (this.snowmanInteractElapsed >= 0.94) {
        this.snowmanInteractElapsed = null;
      }
    }
    if (this.santaInteractElapsed !== null) {
      this.santaInteractElapsed += dt;
      if (this.santaInteractElapsed >= 0.8) {
        this.santaInteractElapsed = null;
      }
    }
    if (this.reindeerInteractElapsed !== null) {
      this.reindeerInteractElapsed += dt;
      if (this.reindeerInteractElapsed >= 0.88) {
        this.reindeerInteractElapsed = null;
      }
    }
    if (this.leftInteractElapsed !== null) {
      this.leftInteractElapsed += dt;
      if (this.leftInteractElapsed >= 0.95) {
        this.leftInteractElapsed = null;
      }
    }
    if (this.moonInteractElapsed !== null) {
      this.moonInteractElapsed += dt;
      if (this.moonInteractElapsed >= 1.05) {
        this.moonInteractElapsed = null;
      }
    }
    this.stepSleigh(dt);
    this.stepSpellShow(dt);
    stepEasterEggVisuals(dt, this.floatingToasts, this.shootingStars, this.fireworkSparks);
    if (this.burstGifts.length === 0) return;
    const inset = this.getEdgeInset();
    const thickSnowThreshold = HARD_CAP.snow * 0.5;
    for (let i = this.burstGifts.length - 1; i >= 0; i--) {
      const g = this.burstGifts[i];
      const minX = inset + g.w * 0.65;
      const maxX = Math.max(minX, this.width - inset - g.w * 0.65);
      const localSnow = this.cornerTaper(g.x) > 0 ? this.samplePileAt(g.x) : 0;
      const groundY = this.platformY(g.x) - localSnow + 0.5;
      const maxTrailAge = g.landed ? 0.2 : 0.32;
      for (let ti = g.trail.length - 1; ti >= 0; ti--) {
        g.trail[ti].age += dt;
        if (g.trail[ti].age >= maxTrailAge) {
          g.trail.splice(ti, 1);
        }
      }
      if (!g.landed) {
        const cx = g.x;
        const cy = g.y - g.h * 0.5;
        const last = g.trail[g.trail.length - 1];
        if (!last || Math.hypot(cx - last.x, cy - last.y) >= 1.8) {
          g.trail.push({ x: cx, y: cy, age: 0 });
        }
        g.vy += 460 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.rotation += g.spin * dt;
        if (g.x < minX) {
          g.x = minX;
          g.vx = Math.abs(g.vx) * 0.55;
        } else if (g.x > maxX) {
          g.x = maxX;
          g.vx = -Math.abs(g.vx) * 0.55;
        }
        const landSnow = this.cornerTaper(g.x) > 0 ? this.samplePileAt(g.x) : 0;
        const landY = this.platformY(g.x) - landSnow + 0.5;
        if (g.vy > 0 && g.y >= landY) {
          if (landSnow >= thickSnowThreshold) {
            g.landed = true;
            g.bouncesLeft = 0;
            g.vx = 0;
            g.vy = 0;
            g.spin = 0;
            g.sinkOffset = Math.min(2.2, landSnow * 0.25);
            g.y = landY + g.sinkOffset;
            g.targetRotation = Math.max(-0.16, Math.min(0.16, Math.sin(g.rotation) * 0.14));
            this.spawnSnowPuff(g.x, landY, 3, false);
            this.onGiftLandedEasterEgg(g, landY);
          } else if (g.bouncesLeft > 0 && Math.abs(g.vy) > 42) {
            g.y = landY;
            g.vy = -g.vy * (g.bouncesLeft === 2 ? 0.44 : 0.34);
            g.vx *= 0.56;
            g.spin *= 0.45;
            g.bouncesLeft -= 1;
            this.spawnSnowPuff(g.x, landY, 2, false);
          } else {
            g.landed = true;
            g.vx = 0;
            g.vy = 0;
            g.spin = 0;
            g.y = landY;
            g.targetRotation = Math.max(-0.14, Math.min(0.14, Math.sin(g.rotation) * 0.12));
            this.onGiftLandedEasterEgg(g, landY);
          }
        }
      } else {
        g.y = groundY + g.sinkOffset;
        g.rotation += (g.targetRotation - g.rotation) * Math.min(1, 14 * dt);
        g.restElapsed += dt;
        if (g.restElapsed > g.stayDuration) {
          const fadeProgress = (g.restElapsed - g.stayDuration) / g.fadeDuration;
          g.alpha = Math.max(0, 1 - fadeProgress);
          if (g.alpha <= 0.01) {
            this.burstGifts.splice(i, 1);
          }
        }
      }
    }
  }
  drawLeafShape(ctx, r, variant, dark, layer) {
    const buildPath = () => {
      ctx.beginPath();
      if (variant === 0) {
        ctx.moveTo(0, r * 0.52);
        ctx.bezierCurveTo(r * 0.25, r * 0.58, r * 0.58, r * 0.65, r * 0.72, r * 0.48);
        ctx.bezierCurveTo(r * 0.55, r * 0.34, r * 0.42, r * 0.25, r * 0.34, r * 0.16);
        ctx.bezierCurveTo(r * 0.62, r * 0.18, r * 0.92, -r * 0.04, r * 1.05, -r * 0.26);
        ctx.bezierCurveTo(r * 0.78, -r * 0.34, r * 0.5, -r * 0.24, r * 0.28, -r * 0.16);
        ctx.bezierCurveTo(r * 0.34, -r * 0.55, r * 0.18, -r * 0.92, 0, -r * 1.18);
        ctx.bezierCurveTo(-r * 0.18, -r * 0.92, -r * 0.34, -r * 0.55, -r * 0.28, -r * 0.16);
        ctx.bezierCurveTo(-r * 0.5, -r * 0.24, -r * 0.78, -r * 0.34, -r * 1.05, -r * 0.26);
        ctx.bezierCurveTo(-r * 0.92, -r * 0.04, -r * 0.62, r * 0.18, -r * 0.34, r * 0.16);
        ctx.bezierCurveTo(-r * 0.42, r * 0.25, -r * 0.55, r * 0.34, -r * 0.72, r * 0.48);
        ctx.bezierCurveTo(-r * 0.58, r * 0.65, -r * 0.25, r * 0.58, 0, r * 0.52);
        ctx.closePath();
      } else if (variant === 1) {
        ctx.moveTo(0, -r * 1.08);
        ctx.bezierCurveTo(r * 0.66, -r * 0.5, r * 0.64, r * 0.28, 0, r * 0.78);
        ctx.bezierCurveTo(-r * 0.64, r * 0.28, -r * 0.66, -r * 0.5, 0, -r * 1.08);
        ctx.closePath();
      } else {
        ctx.moveTo(0, r * 0.68);
        ctx.bezierCurveTo(r * 0.85, r * 0.18, r * 0.95, -r * 0.48, r * 0.55, -r * 0.78);
        ctx.bezierCurveTo(r * 0.28, -r * 0.94, r * 0.08, -r * 0.72, 0, -r * 0.32);
        ctx.bezierCurveTo(-r * 0.08, -r * 0.72, -r * 0.28, -r * 0.94, -r * 0.55, -r * 0.78);
        ctx.bezierCurveTo(-r * 0.95, -r * 0.48, -r * 0.85, r * 0.18, 0, r * 0.68);
        ctx.closePath();
      }
    };
    if (layer === 1 || layer === 2) {
      ctx.save();
      ctx.translate(0, 1.3);
      ctx.fillStyle = dark ? "rgba(12, 6, 4, 0.52)" : "rgba(65, 22, 8, 0.26)";
      buildPath();
      ctx.fill();
      ctx.restore();
    }
    buildPath();
    ctx.fill();
    if (layer !== void 0) {
      ctx.strokeStyle = layer === 2 ? dark ? "rgba(255, 232, 180, 0.32)" : "rgba(95, 36, 12, 0.26)" : dark ? "rgba(18, 8, 4, 0.48)" : "rgba(85, 32, 10, 0.3)";
      ctx.lineWidth = 0.72;
      ctx.stroke();
    }
    if (layer !== 0) {
      ctx.strokeStyle = dark ? "rgba(255, 238, 205, 0.34)" : "rgba(85, 28, 8, 0.28)";
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      if (variant === 0) {
        ctx.moveTo(0, r * 0.48);
        ctx.lineTo(0, -r * 0.82);
        ctx.moveTo(0, r * 0.3);
        ctx.lineTo(r * 0.68, -r * 0.18);
        ctx.moveTo(0, r * 0.3);
        ctx.lineTo(-r * 0.68, -r * 0.18);
        ctx.moveTo(0, r * 0.48);
        ctx.quadraticCurveTo(r * 0.08, r * 0.82, r * 0.18, r * 1.05);
      } else {
        ctx.moveTo(0, -r * 0.72);
        ctx.lineTo(0, r * 0.98);
      }
      ctx.stroke();
    }
  }
  drawSakuraPetal(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.bezierCurveTo(r * 0.85, -r * 0.95, r * 0.95, r * 0.45, 0, r);
    ctx.bezierCurveTo(-r * 0.95, r * 0.45, -r * 0.85, -r * 0.95, 0, -r * 0.85);
    ctx.closePath();
    ctx.fill();
  }
  renderGrass(ctx) {
    if (this.grassBlades.length === 0) return;
    const { dark, nightBoost, windFactor } = this.options;
    const count = this.pileHeights.length;
    if (count >= 2) {
      const xs = this.buildEdgeSampleXs();
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i];
        const turfH = 2.4 * this.cornerTaper(x);
        const y = this.platformY(x) - turfH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = xs.length - 1; i >= 0; i--) {
        const x = xs[i];
        ctx.lineTo(x, this.platformY(x) + 0.5);
      }
      ctx.closePath();
      ctx.fillStyle = dark ? "rgba(18, 38, 22, 0.92)" : "rgba(34, 72, 38, 0.72)";
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.lineCap = "round";
    for (let pass = 0; pass <= 2; pass = pass + 1) {
      for (const b of this.grassBlades) {
        if (b.layer !== pass || b.currentHeight < 0.35) continue;
        const x = b.xRatio * this.width;
        const baseY = this.platformY(x);
        const bladeH = b.currentHeight;
        const growthFrac = (bladeH - b.baseHeight) / Math.max(1, b.maxHeight - b.baseHeight);
        const swayAmp = (0.7 + growthFrac * 1.9) * (pass === 0 ? 0.55 : pass === 1 ? 0.85 : 1.15);
        const sway = Math.sin(this.elapsed * b.swaySpeed + b.phase) * swayAmp * windFactor;
        const tipX = x + b.lean + sway;
        const tipY = baseY - bladeH;
        const ctrlX = x + (b.lean + sway) * 0.45 + b.curve * 0.35;
        const ctrlY = baseY - bladeH * 0.56;
        const hue = b.isSprout ? 96 + b.tone * 16 : 114 + b.tone * 22 - pass * 4;
        const sat = b.isSprout ? dark ? 54 + b.tone * 14 : 58 + b.tone * 14 : dark ? 32 + pass * 7 + b.tone * 14 : 38 + pass * 8 + b.tone * 14;
        const light = b.isSprout ? dark ? 34 + b.tone * 14 : 40 + b.tone * 12 : dark ? pass === 0 ? 12 + b.tone * 6 : pass === 1 ? 18 + b.tone * 9 : (nightBoost ? 28 : 26) + b.tone * 11 : pass === 0 ? 20 + b.tone * 7 : pass === 1 ? 28 + b.tone * 9 : 36 + b.tone * 10;
        ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, ${pass === 0 ? 0.95 : pass === 1 ? 0.9 : 0.88})`;
        ctx.lineWidth = b.width;
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  renderAccumulation(ctx) {
    const count = this.pileHeights.length;
    if (count < 2) return;
    const { effect, dark } = this.options;
    if (effect === "firefly") {
      this.renderGrass(ctx);
      return;
    }
    if (effect === "rain") {
      const xs2 = this.buildEdgeSampleXs();
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < xs2.length; i++) {
        const x = xs2[i];
        const idx = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)));
        const taper = this.cornerTaper(x);
        const wave = (this.waterDisp[idx] || 0) * taper;
        const y = this.platformY(x) - this.waterLevel * taper + wave;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = xs2.length - 1; i >= 0; i--) {
        const x = xs2[i];
        ctx.lineTo(x, this.platformY(x) + 0.5);
      }
      ctx.closePath();
      const flatY2 = this.height - this.platformRadius;
      const grad = ctx.createLinearGradient(0, flatY2 - this.waterLevel - 2, 0, flatY2 + this.platformRadius);
      grad.addColorStop(0, dark ? "rgba(166, 210, 255, 0.42)" : "rgba(98, 154, 218, 0.38)");
      grad.addColorStop(1, dark ? "rgba(110, 170, 245, 0.16)" : "rgba(110, 162, 222, 0.14)");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < xs2.length; i++) {
        const x = xs2[i];
        const idx = Math.max(0, Math.min(count - 1, Math.round(x / BUCKET_PX)));
        const taper = this.cornerTaper(x);
        const wave = (this.waterDisp[idx] || 0) * taper;
        const y = this.platformY(x) - this.waterLevel * taper + wave;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = dark ? "rgba(214, 236, 255, 0.55)" : "rgba(255, 255, 255, 0.65)";
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (isSnowFamily(effect)) {
      const xs2 = this.buildEdgeSampleXs();
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < xs2.length; i++) {
        const x = xs2[i];
        const taper = this.cornerTaper(x);
        const y = this.platformY(x) - this.samplePileAt(x) * (taper > 0 ? 1 : 0);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = xs2.length - 1; i >= 0; i--) {
        const x = xs2[i];
        ctx.lineTo(x, this.platformY(x) + 0.5);
      }
      ctx.closePath();
      const flatY2 = this.height - this.platformRadius;
      const maxH2 = Math.max(4, this.getMaxPileHeight());
      const grad = ctx.createLinearGradient(0, flatY2 - maxH2 - 2, 0, flatY2 + this.platformRadius);
      if (dark) {
        grad.addColorStop(0, "rgba(246, 251, 255, 0.95)");
        grad.addColorStop(0.55, "rgba(220, 237, 255, 0.88)");
        grad.addColorStop(1, "rgba(188, 216, 245, 0.82)");
      } else {
        grad.addColorStop(0, "rgba(204, 226, 250, 0.96)");
        grad.addColorStop(0.55, "rgba(186, 214, 246, 0.95)");
        grad.addColorStop(1, "rgba(164, 198, 236, 0.94)");
      }
      ctx.fillStyle = grad;
      ctx.fill();
      if (!dark) {
        ctx.beginPath();
        for (let i = 0; i < xs2.length; i++) {
          const x = xs2[i];
          const taper = this.cornerTaper(x);
          const y = this.platformY(x) - this.samplePileAt(x) * (taper > 0 ? 1 : 0);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(112, 158, 216, 0.84)";
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    const xs = this.buildEdgeSampleXs();
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      const taper = this.cornerTaper(x);
      const jitter = Math.sin(i * 3.7) * 0.65;
      const h = taper > 0 ? Math.max(0.2 * taper, this.samplePileAt(x) + jitter * taper) : 0;
      const y = this.platformY(x) - h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = xs.length - 1; i >= 0; i--) {
      const x = xs[i];
      ctx.lineTo(x, this.platformY(x) + 0.5);
    }
    ctx.closePath();
    const flatY = this.height - this.platformRadius;
    const maxH = Math.max(4, this.getMaxPileHeight());
    const moundGrad = ctx.createLinearGradient(0, flatY - maxH - 2, 0, flatY + this.platformRadius);
    if (effect === "autumn") {
      moundGrad.addColorStop(0, dark ? "rgba(196, 86, 36, 0.88)" : "rgba(198, 90, 36, 0.86)");
      moundGrad.addColorStop(1, dark ? "rgba(132, 48, 22, 0.86)" : "rgba(148, 56, 26, 0.84)");
    } else {
      moundGrad.addColorStop(0, dark ? "rgba(244, 178, 208, 0.86)" : "rgba(242, 150, 188, 0.86)");
      moundGrad.addColorStop(1, dark ? "rgba(192, 114, 150, 0.8)" : "rgba(212, 108, 150, 0.8)");
    }
    ctx.fillStyle = moundGrad;
    ctx.fill();
    ctx.clip();
    const fleckPalette = effect === "autumn" ? dark ? ["#ff9c42", "#f7c852", "#e05d2c", "#b5461e", "#ffd573"] : ["#eb882a", "#e8ac2c", "#d6552c", "#b0441e", "#f2be54"] : dark ? ["#ffe4ef", "#ffb7d2", "#f39bbf", "#ffd1e3", "#e282aa"] : ["#ffd6e7", "#f48fb1", "#ec6d9a", "#f8bbd0", "#df6290"];
    const fleckStep = 5;
    for (let fx = 8; fx < this.width - 8; fx += fleckStep) {
      const localH = this.samplePileAt(fx);
      if (localH < 1.2) continue;
      const py = this.platformY(fx);
      const rows = Math.max(1, Math.min(4, Math.ceil(localH / 3.2)));
      for (let r = 0; r < rows; r++) {
        const h1 = Math.sin(fx * 12.9898 + r * 78.233) * 43758.5453;
        const frac1 = h1 - Math.floor(h1);
        const h2 = Math.sin(fx * 39.346 + r * 11.135) * 24634.6345;
        const frac2 = h2 - Math.floor(h2);
        const cx = fx + (frac1 - 0.5) * 4.5;
        const cy = py - frac2 * localH;
        const rx = 1.6 + frac1 * 2.4;
        const ry = 0.85 + frac2 * 1.15;
        const rot = (frac1 - 0.5) * 1.6;
        ctx.fillStyle = fleckPalette[Math.floor((frac1 + frac2) * 5) % fleckPalette.length];
        ctx.globalAlpha = 0.55 + frac2 * 0.4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
    if (this.settled.length > 0) {
      for (const item of this.settled) {
        const x = item.xRatio * this.width;
        const localH = this.samplePileAt(x);
        const y = this.platformY(x) - Math.max(item.yOffset, localH * 0.85);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(item.rotation);
        ctx.scale(item.scaleX, item.scaleY);
        ctx.globalAlpha = item.alpha;
        ctx.fillStyle = item.color;
        const drawSize = item.size * this.options.leafScale;
        if (effect === "sakura") {
          this.drawSakuraPetal(ctx, drawSize);
          ctx.strokeStyle = dark ? "rgba(30, 12, 22, 0.28)" : "rgba(180, 75, 115, 0.22)";
          ctx.lineWidth = 0.65;
          ctx.stroke();
        } else {
          this.drawLeafShape(ctx, drawSize, item.leafVariant, dark, item.layer);
        }
        ctx.restore();
      }
    }
  }
  onGiftLandedEasterEgg(g, landY) {
    if (g.rarity === "rainbow" && this.options.lootBeams !== false) {
      this.fireworkSparks.push(...createFireworkBurst(g.x, landY - 14, true, 16));
      this.floatingToasts.push({
        x: Math.max(46, Math.min(this.width - 46, g.x)),
        y: Math.max(26, landY - 58),
        text: "\u2728 1% \u6B27\u7687!",
        color: "#fff3c4",
        glowColor: "rgba(236, 72, 153, 0.92)",
        style: "badge",
        age: 0,
        duration: 1.9
      });
    }
  }
  stepSleigh(dt) {
    const { effect } = this.options;
    const enabled = (effect === "christmas-eve" || effect === "christmas") && this.options.sceneProps !== false;
    if (!enabled || this.width < 280) {
      this.sleigh.active = false;
      return;
    }
    const s = this.sleigh;
    if (!s.active) {
      s.cooldown -= dt;
      if (s.cooldown <= 0) {
        s.direction = Math.random() < 0.5 ? 1 : -1;
        s.x = s.direction === 1 ? -68 : this.width + 68;
        s.baseY = rand(56, 68);
        s.arcAmp = rand(8, 13);
        s.y = s.baseY;
        s.speed = effect === "christmas-eve" ? rand(86, 108) : rand(100, 126);
        s.dropsLeft = Math.random() < 0.55 ? 2 : 1;
        s.nextDropX = rand(this.width * 0.24, this.width * 0.72);
        s.sparkleTimer = 0;
        s.pitch = 0;
        s.active = true;
      }
      return;
    }
    const prevY = s.y;
    s.x += s.direction * s.speed * dt;
    const progress = Math.max(0, Math.min(1, s.x / Math.max(1, this.width)));
    s.y = s.baseY - Math.sin(progress * Math.PI) * s.arcAmp + Math.sin(this.elapsed * 3.4) * 2.2;
    const dy = (s.y - prevY) / Math.max(1e-3, dt);
    s.pitch = Math.max(-0.22, Math.min(0.22, dy / s.speed * 0.45 * s.direction));
    s.sparkleTimer += dt;
    if (s.sparkleTimer >= 0.045) {
      s.sparkleTimer = 0;
      const p = this.spawn(false);
      p.x = s.x - s.direction * rand(18, 30);
      p.y = s.y + rand(-3, 6);
      p.vx = -s.direction * rand(12, 32);
      p.vy = rand(-10, 18);
      p.size = rand(1.4, 2.5);
      p.color = pick(this.options.dark ? EVE_STAR_COLORS_DARK : EVE_STAR_COLORS_LIGHT);
      p.leafVariant = 1;
      p.burst = true;
      p.life = 0;
      p.maxLife = rand(0.65, 1.15);
      this.particles.push(p);
    }
    const passedDrop = s.direction === 1 && s.x >= s.nextDropX || s.direction === -1 && s.x <= s.nextDropX;
    if (s.dropsLeft > 0 && passedDrop) {
      s.dropsLeft -= 1;
      this.spawnLootGiftsFromPoint(s.x - s.direction * 14, s.y + 4, 1, 0.92, s.direction * 25, 0, -55, -20);
      s.nextDropX = s.direction === 1 ? Math.min(this.width * 0.82, s.x + rand(75, 150)) : Math.max(this.width * 0.18, s.x - rand(75, 150));
    }
    if (s.direction === 1 && s.x > this.width + 95 || s.direction === -1 && s.x < -95) {
      s.active = false;
      s.cooldown = effect === "christmas-eve" ? rand(5.5, 8.5) : rand(6.5, 9.5);
    }
  }
  renderBurstGifts(ctx, dark) {
    if (this.burstGifts.length === 0) return;
    for (const g of this.burstGifts) {
      if (g.trail.length >= 1) {
        const headX = g.x;
        const headY = g.y - g.h * 0.5;
        const pts = g.landed ? g.trail : [...g.trail, { x: headX, y: headY, age: 0 }];
        if (pts.length >= 2) {
          ctx.save();
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          const maxAge = g.landed ? 0.2 : 0.32;
          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1];
            const p1 = pts[i];
            const life = Math.max(0, 1 - p1.age / maxAge);
            if (life <= 0.01) continue;
            ctx.globalAlpha = g.alpha * life * (dark ? 0.36 : 0.42);
            ctx.strokeStyle = dark ? "#ffffff" : "#bfe0ff";
            ctx.lineWidth = Math.max(1.2, life * 5.8);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
            ctx.globalAlpha = g.alpha * life * (dark ? 0.88 : 0.92);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = Math.max(0.7, life * 2.5);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      if (this.options.lootBeams !== false && g.landed && g.alpha > 0.02) {
        const riseT = Math.min(1, g.restElapsed / 0.22);
        const riseEase = 1 - Math.pow(1 - riseT, 3);
        const pulse = 0.84 + 0.16 * Math.sin(this.elapsed * 5.8 + g.sparklePhase);
        const isRainbow = g.rarity === "rainbow";
        const baseStyle = g.rarity === "rainbow" ? null : RARITY_BEAM_STYLE[g.rarity];
        const beamH = (isRainbow ? 92 : baseStyle.height) * riseEase;
        const beamW = isRainbow ? 14 : baseStyle.width;
        const baseY = g.y - 1;
        ctx.save();
        ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
        ctx.globalAlpha = g.alpha * pulse * (dark ? 0.92 : 0.78);
        const outerGrad = ctx.createLinearGradient(g.x, baseY, g.x, baseY - beamH);
        if (isRainbow) {
          const shift = (this.elapsed * 160 + g.sparklePhase * 60) % 360;
          outerGrad.addColorStop(0, `hsla(${shift % 360}, 95%, 68%, 0.72)`);
          outerGrad.addColorStop(0.28, `hsla(${(shift + 72) % 360}, 95%, 66%, 0.54)`);
          outerGrad.addColorStop(0.56, `hsla(${(shift + 150) % 360}, 95%, 66%, 0.36)`);
          outerGrad.addColorStop(0.82, `hsla(${(shift + 235) % 360}, 95%, 68%, 0.16)`);
          outerGrad.addColorStop(1, `hsla(${(shift + 300) % 360}, 95%, 70%, 0)`);
        } else {
          outerGrad.addColorStop(0, baseStyle.mid);
          outerGrad.addColorStop(0.55, baseStyle.mid.replace(/[\d.]+\)$/, "0.22)"));
          outerGrad.addColorStop(1, baseStyle.glow);
        }
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.moveTo(g.x - beamW * 0.55, baseY);
        ctx.lineTo(g.x - beamW * 0.24, baseY - beamH);
        ctx.lineTo(g.x + beamW * 0.24, baseY - beamH);
        ctx.lineTo(g.x + beamW * 0.55, baseY);
        ctx.closePath();
        ctx.fill();
        const coreW = beamW * 0.24;
        const coreGrad = ctx.createLinearGradient(g.x, baseY, g.x, baseY - beamH * 0.88);
        coreGrad.addColorStop(0, isRainbow ? "rgba(255, 255, 255, 0.96)" : baseStyle.core);
        coreGrad.addColorStop(0.65, isRainbow ? "rgba(255, 255, 255, 0.38)" : baseStyle.mid);
        coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = coreGrad;
        ctx.fillRect(g.x - coreW * 0.5, baseY - beamH * 0.88, coreW, beamH * 0.88);
        const haloR = beamW * (0.95 + (1 - riseT) * 0.65);
        const haloGrad = ctx.createRadialGradient(g.x, baseY - 2, 0, g.x, baseY - 2, haloR);
        if (isRainbow) {
          const shift = this.elapsed * 200 % 360;
          haloGrad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
          haloGrad.addColorStop(0.45, `hsla(${shift}, 95%, 68%, 0.48)`);
          haloGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        } else {
          haloGrad.addColorStop(0, baseStyle.core);
          haloGrad.addColorStop(0.45, baseStyle.mid);
          haloGrad.addColorStop(1, baseStyle.glow);
        }
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.ellipse(g.x, baseY - 2, haloR, haloR * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        const moteCount = g.rarity === "rainbow" ? 5 : g.rarity === "red" || g.rarity === "gold" ? 3 : g.rarity === "purple" ? 2 : 0;
        for (let m = 0; m < moteCount; m++) {
          const cycle = (this.elapsed * 0.95 + g.sparklePhase + m * 0.31) % 1;
          const my = baseY - 4 - cycle * beamH * 0.85;
          const mx = g.x + Math.sin(this.elapsed * 4 + m * 2.1 + g.sparklePhase) * (beamW * 0.34);
          const moteAlpha = Math.sin(cycle * Math.PI) * g.alpha;
          ctx.globalAlpha = moteAlpha;
          ctx.fillStyle = isRainbow ? `hsl(${(this.elapsed * 240 + m * 70) % 360}, 95%, 74%)` : baseStyle.core;
          ctx.beginPath();
          ctx.arc(mx, my, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = g.alpha;
      ctx.translate(g.x, g.y);
      ctx.translate(0, -g.h * 0.5);
      ctx.rotate(g.rotation);
      ctx.translate(0, g.h * 0.5);
      if (g.kind === "gift") {
        drawGiftBoxSprite(ctx, g.w, g.h, g.palette, dark, g.landed);
      } else {
        drawHolidayLootItem(ctx, g.kind, Math.max(g.w, g.h), g.accentColor, dark, g.landed);
      }
      ctx.restore();
    }
  }
  render(ctx) {
    ctx.clearRect(0, 0, this.width, this.height);
    const { effect, dark, nightBoost } = this.options;
    if (this.activeSpellShow) {
      const backdrop = {
        spell: this.activeSpellShow.spell,
        age: this.activeSpellShow.age,
        duration: this.activeSpellShow.duration
      };
      renderSpellBackdrop(ctx, this.width, this.height, this.elapsed, dark, backdrop);
    }
    this.renderAccumulation(ctx);
    if (isSnowFamily(effect) && this.options.sceneProps !== false) {
      if (this.sleigh.active) {
        const s = this.sleigh;
        const sleighScale = this.width < 380 ? 0.92 : 1.12;
        drawSantaSleigh(ctx, s.x, s.y, sleighScale, s.direction, s.pitch, this.elapsed, dark);
      }
      renderSceneProps(ctx, {
        effect,
        width: this.width,
        elapsed: this.elapsed,
        dark,
        surfaceY: (x) => this.platformY(x) - (this.cornerTaper(x) > 0 ? this.samplePileAt(x) : 0),
        treeShakeElapsed: this.treeShakeElapsed,
        snowmanInteractElapsed: this.snowmanInteractElapsed,
        santaInteractElapsed: this.santaInteractElapsed,
        reindeerInteractElapsed: this.reindeerInteractElapsed,
        leftInteractElapsed: this.leftInteractElapsed,
        moonInteractElapsed: this.moonInteractElapsed
      });
      this.renderBurstGifts(ctx, dark);
    }
    for (const p of this.particles) {
      if (isSnowFamily(effect)) {
        ctx.save();
        if (p.leafVariant === 1) {
          const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 5.2 + p.phase);
          const r = p.size * (dark ? 1.35 : 1.45);
          ctx.globalAlpha = Math.min(1, p.alpha * twinkle);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          if (dark) {
            const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
            halo.addColorStop(0, p.color);
            halo.addColorStop(1, "rgba(255, 224, 130, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
          ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
          ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
          ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          continue;
        }
        if (dark) {
          ctx.globalAlpha = p.alpha;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const r = p.size * 1.12;
          ctx.globalAlpha = Math.min(0.95, p.alpha * 1.05 + 0.14);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.25);
          grad.addColorStop(0, p.color);
          grad.addColorStop(0.62, p.color);
          grad.addColorStop(1, "rgba(130, 174, 224, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }
      if (effect === "rain") {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        if (p.burst) {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const dx = p.vx * 0.042;
          const dy = p.size;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.15;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + dx, p.y + dy);
          ctx.stroke();
        }
        ctx.restore();
        continue;
      }
      if (effect === "firefly") {
        const fadeIn = Math.min(1, p.life / 2.2);
        const fadeOut = Math.min(1, Math.max(0, (p.maxLife - p.life) / 2.4));
        const smoothIn = fadeIn * fadeIn * (3 - 2 * fadeIn);
        const smoothOut = fadeOut * fadeOut * (3 - 2 * fadeOut);
        const lifeEnvelope = smoothIn * smoothOut;
        if (lifeEnvelope <= 5e-3) continue;
        const pulse = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(p.phase * 1.6));
        const boost = nightBoost ? 1.25 : 0.78;
        const alpha = Math.min(1, p.alpha * pulse * boost * lifeEnvelope);
        const glowRadius = p.size * (nightBoost ? 4.6 : 3.2);
        ctx.save();
        ctx.globalAlpha = alpha;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        grad.addColorStop(0, p.color);
        grad.addColorStop(0.35, dark ? "rgba(232,255,122,0.45)" : "rgba(245,196,65,0.4)");
        grad.addColorStop(1, "rgba(232,255,122,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = Math.min(1, alpha * 0.9);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      if (effect === "sakura") {
        const scaleY = 0.42 + 0.58 * Math.abs(Math.cos(p.tilt));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, scaleY);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        this.drawSakuraPetal(ctx, p.size * this.options.leafScale);
        ctx.restore();
        continue;
      }
      const scaleX = 0.45 + 0.55 * Math.abs(Math.cos(p.tilt));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(scaleX, 1);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      this.drawLeafShape(ctx, p.size * this.options.leafScale, p.leafVariant, dark);
      ctx.restore();
    }
    for (const s of this.splashes) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.alpha);
      if (s.kind === "ring") {
        ctx.strokeStyle = dark ? "#b8dcff" : "#5b8ec9";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (s.radius > 3.2) {
          ctx.globalAlpha = Math.max(0, s.alpha * 0.5);
          ctx.beginPath();
          ctx.ellipse(s.x, s.y, s.radius * 0.55, s.radius * 0.16, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = dark ? "#eef6ff" : "#9ab9db";
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.radius * 1.4, s.radius * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    renderEasterEggVisuals(ctx, dark, this.elapsed, this.floatingToasts, this.shootingStars, this.fireworkSparks);
  }
};

// src/client/SeasonalOverlay.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function isDarkBackground(bg) {
  const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (!m) return null;
  const alpha = m[4] !== void 0 ? parseFloat(m[4]) : 1;
  if (alpha < 0.1) return null;
  const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
  return lum < 0.5;
}
function readDarkTheme() {
  if (typeof document === "undefined") return false;
  const bodyAttr = document.body?.getAttribute("data-ds-dark-theme");
  if (bodyAttr !== null) {
    return bodyAttr !== "false" && bodyAttr !== "0";
  }
  const htmlAttr = document.documentElement?.getAttribute("data-ds-dark-theme");
  if (htmlAttr !== null) {
    return htmlAttr !== "false" && htmlAttr !== "0";
  }
  if (typeof getComputedStyle === "function" && document.body) {
    const bodyDark = isDarkBackground(getComputedStyle(document.body).backgroundColor);
    if (bodyDark !== null) return bodyDark;
    const htmlDark = isDarkBackground(getComputedStyle(document.documentElement).backgroundColor);
    if (htmlDark !== null) return htmlDark;
  }
  return false;
}
function readReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function parseCornerExponent(rawShape) {
  const shape = rawShape.trim().toLowerCase();
  if (!shape || shape === "round" || shape === "initial" || shape === "inherit") return 2;
  if (shape === "squircle") return 4;
  if (shape === "bevel") return 1;
  const match = shape.match(/superellipse\(\s*([+-]?\d*\.?\d+)\s*\)/);
  if (match) {
    const k = parseFloat(match[1]);
    if (Number.isFinite(k) && k > 0) {
      return Math.max(1, Math.min(8, Math.pow(2, k)));
    }
  }
  return 2;
}
function findComposerCard(stage) {
  let el = stage.parentElement;
  for (let depth = 0; depth < 5 && el; depth++) {
    const cs = getComputedStyle(el);
    const radius = parseFloat(cs.borderTopLeftRadius || "0");
    const hasBg = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
    const hasBorder = parseFloat(cs.borderTopWidth || "0") > 0;
    if (radius >= 10 && (hasBg || hasBorder)) {
      return el;
    }
    el = el.parentElement;
  }
  return stage.parentElement?.parentElement ?? stage.parentElement;
}
function createSeasonalOverlay(store) {
  return function SeasonalOverlay(props) {
    const snap = (0, import_react4.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
    const canvasRef = (0, import_react4.useRef)(null);
    const stageRef = (0, import_react4.useRef)(null);
    const engineRef = (0, import_react4.useRef)(null);
    const prevSessionIdRef = (0, import_react4.useRef)(props.sessionId);
    const [cardMetrics, setCardMetrics] = (0, import_react4.useState)({
      height: 92,
      radius: 16,
      cornerExponent: 2
    });
    const [stageWidth, setStageWidth] = (0, import_react4.useState)(640);
    const [dark, setDark] = (0, import_react4.useState)(readDarkTheme);
    const [reducedMotion, setReducedMotion] = (0, import_react4.useState)(readReducedMotion);
    (0, import_react4.useEffect)(() => {
      const stage = stageRef.current;
      if (!stage) return;
      const card = findComposerCard(stage);
      if (!card) return;
      const updateMetrics = () => {
        const rect = card.getBoundingClientRect();
        const cs = getComputedStyle(card);
        const h = Math.round(rect.height);
        const r = Math.round(parseFloat(cs.borderTopLeftRadius || "16")) || 16;
        const cornerExponent = parseCornerExponent(cs.getPropertyValue("corner-shape") || "");
        if (h > 36) {
          setCardMetrics(
            (prev) => prev.height === h && prev.radius === r && Math.abs(prev.cornerExponent - cornerExponent) < 0.01 ? prev : { height: h, radius: r, cornerExponent }
          );
        }
      };
      updateMetrics();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateMetrics) : null;
      ro?.observe(card);
      return () => ro?.disconnect();
    }, [snap.resolved.effect, snap.prefs.cornerDecor, props.sessionId]);
    (0, import_react4.useEffect)(() => {
      if (prevSessionIdRef.current !== props.sessionId) {
        prevSessionIdRef.current = props.sessionId;
        engineRef.current?.resetAccumulation(false);
      }
    }, [props.sessionId]);
    (0, import_react4.useEffect)(() => {
      const stage = stageRef.current;
      if (!stage) return;
      const composerRoot = findComposerCard(stage);
      if (!composerRoot) return;
      let lastTypePopAt = 0;
      const triggerStep = () => {
        const now = performance.now();
        if (now - lastTypePopAt < 75) return;
        lastTypePopAt = now;
        engineRef.current?.triggerTypingStep();
      };
      const onInput = (e) => {
        triggerStep();
        const target = e.target;
        const text = typeof target?.value === "string" ? target.value : target?.textContent || "";
        const spell = matchHolidaySpell(text);
        if (spell) {
          engineRef.current?.triggerSpell(spell);
        }
      };
      const onKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
          engineRef.current?.resetAccumulation(true);
          return;
        }
        if (e.key !== "Shift" && e.key !== "Control" && e.key !== "Alt" && e.key !== "Meta" && e.key !== "CapsLock" && e.key !== "Escape") {
          triggerStep();
        }
      };
      const onClick = (e) => {
        const target = e.target;
        const btn = target?.closest("button");
        if (!btn || btn.classList.contains("dsh-sfx-trigger") || btn.closest(".dsh-sfx-popover")) {
          return;
        }
        const label = (btn.getAttribute("aria-label") || btn.title || btn.textContent || "").toLowerCase();
        if (label.includes("send") || label.includes("\u53D1\u9001") || label.includes("\u6392\u961F") || label.includes("\u63D2\u8BDD")) {
          engineRef.current?.resetAccumulation(true);
        }
      };
      composerRoot.addEventListener("input", onInput, true);
      composerRoot.addEventListener("keydown", onKeyDown, true);
      composerRoot.addEventListener("click", onClick, true);
      const onDocPointerDown = (e) => {
        if (e.button !== 0 || !stageRef.current || !engineRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        if (lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height) {
          engineRef.current.tryClickSleigh(lx, ly);
        }
      };
      document.addEventListener("pointerdown", onDocPointerDown, true);
      return () => {
        composerRoot.removeEventListener("input", onInput, true);
        composerRoot.removeEventListener("keydown", onKeyDown, true);
        composerRoot.removeEventListener("click", onClick, true);
        document.removeEventListener("pointerdown", onDocPointerDown, true);
      };
    }, [snap.resolved.effect]);
    (0, import_react4.useEffect)(() => {
      if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
      const syncTheme = () => setDark(readDarkTheme());
      syncTheme();
      const observer = new MutationObserver(syncTheme);
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["data-ds-dark-theme", "data-theme", "class", "style"]
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-ds-dark-theme", "data-theme", "class", "style"]
      });
      const mq = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
      mq?.addEventListener?.("change", syncTheme);
      return () => {
        observer.disconnect();
        mq?.removeEventListener?.("change", syncTheme);
      };
    }, []);
    (0, import_react4.useEffect)(() => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      const onChange = () => setReducedMotion(mq.matches);
      onChange();
      mq.addEventListener?.("change", onChange);
      return () => mq.removeEventListener?.("change", onChange);
    }, []);
    const activeEffect = snap.resolved.effect;
    (0, import_react4.useEffect)(() => {
      if (!activeEffect || reducedMotion) {
        engineRef.current = null;
        return;
      }
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      if (!canvas || !stage) return;
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) return;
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
        platformCornerExponent: cardMetrics.cornerExponent
      };
      if (!engineRef.current) {
        engineRef.current = new SeasonalParticleEngine(options);
      } else {
        engineRef.current.setOptions(options);
      }
      const syncSize = () => {
        const rect = stage.getBoundingClientRect();
        const width = Math.max(120, Math.round(rect.width));
        const height = Math.max(60, Math.round(rect.height));
        setStageWidth((prev) => prev === width ? prev : width);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        engineRef.current?.resize(width, height);
      };
      syncSize();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncSize) : null;
      ro?.observe(stage);
      let rafId = 0;
      let lastTime = performance.now();
      let lastAttrUpdate = 0;
      const tick = (now) => {
        if (!document.hidden && engineRef.current) {
          const dt = (now - lastTime) / 1e3;
          engineRef.current.step(dt);
          engineRef.current.render(ctx2d);
          if (now - lastAttrUpdate > 400) {
            lastAttrUpdate = now;
            stage.dataset.pileHeight = engineRef.current.getMaxPileHeight().toFixed(1);
          }
        }
        lastTime = now;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(rafId);
        ro?.disconnect();
      };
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
      cardMetrics.cornerExponent
    ]);
    if (!activeEffect || reducedMotion) return null;
    const propsEnabled = snap.prefs.sceneProps ?? true;
    const stageLayout = isWinterSceneEffect(activeEffect) && propsEnabled ? getHolidayStageLayout(stageWidth, activeEffect) : null;
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "div",
        {
          ref: stageRef,
          className: "dsh-sfx-stage",
          style: { bottom: `calc(100% - ${cardMetrics.radius}px)` },
          "data-seasonal-effect": activeEffect,
          "data-seasonal-source": snap.resolved.source,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("canvas", { ref: canvasRef, className: "dsh-sfx-canvas", "aria-hidden": "true" }),
            stageLayout?.moon.visible && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-sfx-tree-hitbox",
                title: "\u70B9\u4E00\u70B9\u5E73\u5B89\u591C\u5F2F\u6708\u8BB8\u613F",
                "aria-label": "\u70B9\u51FB\u5E73\u5B89\u591C\u5F2F\u6708\u53EC\u5524\u8BB8\u613F\u6D41\u661F",
                style: {
                  left: Math.round(stageLayout.moon.x - stageLayout.moon.r),
                  top: Math.round(stageLayout.moon.y - stageLayout.moon.r),
                  width: stageLayout.moon.r * 2,
                  height: stageLayout.moon.r * 2
                },
                onClick: () => engineRef.current?.triggerMoonInteract()
              }
            ),
            stageLayout?.leftCluster.visible && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-sfx-tree-hitbox",
                title: activeEffect === "christmas-eve" ? "\u70B9\u4EAE\u5E73\u5B89\u591C\u5C0F\u706F\u7B3C" : "\u9017\u4E00\u9017\u59DC\u997C\u4EBA",
                "aria-label": activeEffect === "christmas-eve" ? "\u70B9\u51FB\u5E73\u5B89\u591C\u706F\u7B3C\u4E0E\u5E73\u5B89\u679C" : "\u70B9\u51FB\u5723\u8BDE\u59DC\u997C\u4EBA",
                style: {
                  left: Math.round(stageLayout.leftCluster.x - stageLayout.leftCluster.hitWidth / 2),
                  bottom: cardMetrics.radius,
                  width: stageLayout.leftCluster.hitWidth,
                  height: stageLayout.leftCluster.hitHeight
                },
                onClick: () => engineRef.current?.triggerLeftPropInteract()
              }
            ),
            stageLayout?.reindeer.visible && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-sfx-tree-hitbox",
                title: "\u6478\u4E00\u6478\u7EA2\u9F3B\u5C0F\u9A6F\u9E7F\u9C81\u9053\u592B",
                "aria-label": "\u70B9\u51FB\u7EA2\u9F3B\u5C0F\u9A6F\u9E7F\u4E92\u52A8",
                style: {
                  left: Math.round(stageLayout.reindeer.x - stageLayout.reindeer.hitWidth / 2),
                  bottom: cardMetrics.radius,
                  width: stageLayout.reindeer.hitWidth,
                  height: stageLayout.reindeer.hitHeight
                },
                onClick: () => engineRef.current?.triggerReindeerInteract()
              }
            ),
            stageLayout?.santa.visible && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-sfx-tree-hitbox",
                title: "\u627E\u5723\u8BDE\u8001\u4EBA\u9886\u5723\u8BDE\u5B9D\u7269",
                "aria-label": "\u70B9\u51FB\u5723\u8BDE\u8001\u4EBA\u6492\u51FA\u5723\u8BDE\u5B9D\u7269",
                style: {
                  left: Math.round(stageLayout.santa.x - stageLayout.santa.hitWidth / 2),
                  bottom: cardMetrics.radius,
                  width: stageLayout.santa.hitWidth,
                  height: stageLayout.santa.hitHeight
                },
                onClick: () => engineRef.current?.triggerSantaInteract()
              }
            ),
            stageLayout?.snowman.visible && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-sfx-tree-hitbox",
                title: "\u6478\u4E00\u6478\u5C0F\u96EA\u4EBA",
                "aria-label": "\u70B9\u51FB\u5C0F\u96EA\u4EBA\u4E92\u52A8",
                style: {
                  left: Math.round(stageLayout.snowman.x - stageLayout.snowman.hitWidth / 2),
                  bottom: cardMetrics.radius,
                  width: stageLayout.snowman.hitWidth,
                  height: stageLayout.snowman.hitHeight
                },
                onClick: () => engineRef.current?.triggerSnowmanInteract()
              }
            ),
            stageLayout?.tree.visible && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-sfx-tree-hitbox",
                title: "\u70B9\u4E00\u70B9\u5723\u8BDE\u6811",
                "aria-label": "\u70B9\u51FB\u5723\u8BDE\u6811\u6492\u51FA\u5723\u8BDE\u5B9D\u7269",
                style: {
                  left: Math.round(stageLayout.tree.x - stageLayout.tree.hitWidth / 2),
                  bottom: cardMetrics.radius,
                  width: stageLayout.tree.hitWidth,
                  height: stageLayout.tree.hitHeight
                },
                onClick: () => engineRef.current?.triggerTreeBurst()
              }
            )
          ]
        }
      ),
      snap.prefs.cornerDecor && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "div",
        {
          className: "dsh-sfx-corners-wrap",
          style: { height: cardMetrics.height, borderRadius: cardMetrics.radius },
          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ComposerCornerDecor, { effect: activeEffect, dark })
        }
      )
    ] });
  };
}

// src/client/season.ts
var DEFAULT_ACTIVITY_WINDOWS = [
  ...FESTIVAL_ACTIVITY_WINDOWS,
  {
    id: "winter-snow",
    label: "\u51AC\u5B63\u98D8\u96EA\u5B63",
    kind: "season",
    effect: "snow",
    startsAt: "12-01",
    expiresAt: "01-15"
  },
  {
    id: "spring-sakura",
    label: "\u6625\u65E5\u6A31\u82B1\u5B63",
    kind: "season",
    effect: "sakura",
    startsAt: "03-15",
    expiresAt: "04-30"
  },
  {
    id: "summer-firefly",
    label: "\u590F\u591C\u8424\u706B\u5B63",
    kind: "season",
    effect: "firefly",
    startsAt: "06-20",
    expiresAt: "08-25"
  },
  {
    id: "autumn-leaves",
    label: "\u6DF1\u79CB\u843D\u53F6\u5B63",
    kind: "season",
    effect: "autumn",
    startsAt: "10-01",
    expiresAt: "11-20"
  }
];
var EFFECT_LABELS = {
  snow: "\u98D8\u96EA",
  "christmas-eve": "\u5E73\u5B89\u591C",
  christmas: "\u5723\u8BDE\u8282",
  rain: "\u7EC6\u96E8",
  sakura: "\u6A31\u82B1",
  firefly: "\u8424\u706B",
  autumn: "\u843D\u53F6"
};
var DEFAULT_PREFS = {
  mode: "auto",
  density: "medium",
  growthSpeed: "slow",
  leafScale: 1,
  cornerDecor: true,
  sceneProps: true,
  lootBeams: true,
  city: "",
  weatherEnabled: true,
  expiresAt: ""
};
var MS_PER_DAY = 864e5;
function startOfLocalDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
function parseIsoDate(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return d.getTime();
}
function parseMonthDay(raw) {
  const match = /^(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { month, day };
}
function matchActivityWindow(window2, now) {
  const today = startOfLocalDay(now);
  const fixedStart = parseIsoDate(window2.startsAt);
  const fixedEnd = parseIsoDate(window2.expiresAt);
  if (fixedStart !== null && fixedEnd !== null) {
    if (today >= fixedStart && today <= fixedEnd) {
      return { daysRemaining: Math.round((fixedEnd - today) / MS_PER_DAY) };
    }
    return null;
  }
  const mdStart = parseMonthDay(window2.startsAt);
  const mdEnd = parseMonthDay(window2.expiresAt);
  if (!mdStart || !mdEnd) return null;
  const year = now.getFullYear();
  const startThisYear = new Date(year, mdStart.month - 1, mdStart.day).getTime();
  const endThisYear = new Date(year, mdEnd.month - 1, mdEnd.day).getTime();
  if (startThisYear <= endThisYear) {
    if (today >= startThisYear && today <= endThisYear) {
      return { daysRemaining: Math.round((endThisYear - today) / MS_PER_DAY) };
    }
    return null;
  }
  if (today >= startThisYear) {
    const endNextYear = new Date(year + 1, mdEnd.month - 1, mdEnd.day).getTime();
    return { daysRemaining: Math.round((endNextYear - today) / MS_PER_DAY) };
  }
  if (today <= endThisYear) {
    return { daysRemaining: Math.round((endThisYear - today) / MS_PER_DAY) };
  }
  return null;
}
function mapWeatherToEffect(weather) {
  if (!weather) return null;
  if (weather.condition === "snow") return "snow";
  if (weather.condition === "rain" || weather.condition === "storm") return "rain";
  return null;
}
function computeWindFactor(weather) {
  const kmh = weather?.windSpeedKmh;
  if (typeof kmh !== "number" || Number.isNaN(kmh)) return 1;
  if (kmh <= 8) return 0.75;
  if (kmh >= 35) return 1.65;
  return 0.75 + (kmh - 8) / 27 * 0.9;
}
function computeNightBoost(now, weather) {
  if (weather && typeof weather.isDay === "boolean") {
    return !weather.isDay;
  }
  const hour = now.getHours();
  return hour >= 19 || hour < 6;
}
function resolveSeasonalEffect(prefs, now = /* @__PURE__ */ new Date(), weather = null) {
  const nightBoost = computeNightBoost(now, weather);
  const windFactor = computeWindFactor(weather);
  if (prefs.mode === "off") {
    return {
      effect: null,
      source: "manual-off",
      nightBoost,
      windFactor,
      summary: "\u5DF2\u624B\u52A8\u5173\u95ED\u7279\u6548"
    };
  }
  if (prefs.mode !== "auto") {
    return {
      effect: prefs.mode,
      source: "manual",
      nightBoost,
      windFactor,
      summary: `\u624B\u52A8\u9009\u62E9 \xB7 ${EFFECT_LABELS[prefs.mode]}`
    };
  }
  const globalExpiry = parseIsoDate(prefs.expiresAt);
  let globalDaysRemaining;
  if (globalExpiry !== null) {
    const today = startOfLocalDay(now);
    if (today > globalExpiry) {
      return {
        effect: null,
        source: "expired",
        nightBoost,
        windFactor,
        summary: `\u5DF2\u4E8E ${prefs.expiresAt} \u5230\u671F\u81EA\u52A8\u5173\u95ED`
      };
    }
    globalDaysRemaining = Math.round((globalExpiry - today) / MS_PER_DAY);
  }
  const allWindows = [
    ...prefs.customWindows ?? [],
    ...DEFAULT_ACTIVITY_WINDOWS
  ];
  for (const w of allWindows) {
    if (w.kind !== "holiday") continue;
    const match = matchActivityWindow(w, now);
    if (match) {
      const daysRemaining = globalDaysRemaining !== void 0 ? Math.min(match.daysRemaining, globalDaysRemaining) : match.daysRemaining;
      return {
        effect: w.effect,
        source: "holiday",
        window: w,
        daysRemaining,
        nightBoost,
        windFactor,
        summary: `${w.label} \xB7 ${EFFECT_LABELS[w.effect]}\uFF08\u5269\u4F59 ${daysRemaining} \u5929\uFF09`
      };
    }
  }
  if (prefs.weatherEnabled && weather) {
    const weatherEffect = mapWeatherToEffect(weather);
    if (weatherEffect) {
      const dayLabel = weather.isDay ? "\u663C" : "\u591C";
      return {
        effect: weatherEffect,
        source: "weather",
        daysRemaining: globalDaysRemaining,
        nightBoost,
        windFactor,
        summary: `${weather.resolvedName} \xB7 ${weather.description}\uFF08${dayLabel}\uFF09\u2192 ${EFFECT_LABELS[weatherEffect]}`
      };
    }
  }
  for (const w of allWindows) {
    if (w.kind !== "season") continue;
    const match = matchActivityWindow(w, now);
    if (match) {
      const daysRemaining = globalDaysRemaining !== void 0 ? Math.min(match.daysRemaining, globalDaysRemaining) : match.daysRemaining;
      const weatherNote = prefs.weatherEnabled && weather ? ` \xB7 ${weather.resolvedName}${weather.description}` : "";
      const nightNote = w.effect === "firefly" && nightBoost ? " \xB7 \u591C\u95F4\u589E\u4EAE" : "";
      return {
        effect: w.effect,
        source: "season",
        window: w,
        daysRemaining,
        nightBoost,
        windFactor,
        summary: `${w.label}${weatherNote}${nightNote}\uFF08\u5269\u4F59 ${daysRemaining} \u5929\uFF09`
      };
    }
  }
  return {
    effect: null,
    source: "out-of-window",
    daysRemaining: globalDaysRemaining,
    nightBoost,
    windFactor,
    summary: "\u5F53\u524D\u975E\u5B63\u8282/\u8282\u65E5\u6D3B\u52A8\u671F\uFF08\u5DF2\u81EA\u52A8\u9759\u9ED8\uFF09"
  };
}

// src/client/weather.ts
var WEATHER_CACHE_KEY = "dsh-seasonal-fx:weather-cache:v1";
var WEATHER_TTL_MS = 30 * 60 * 1e3;
function describeWmoCode(code) {
  if (code === 0) return { condition: "clear", description: "\u6674" };
  if (code === 1 || code === 2) return { condition: "cloudy", description: "\u591A\u4E91" };
  if (code === 3) return { condition: "cloudy", description: "\u9634" };
  if (code === 45 || code === 48) return { condition: "cloudy", description: "\u96FE" };
  if (code >= 51 && code <= 57) return { condition: "rain", description: "\u6BDB\u6BDB\u96E8" };
  if (code >= 61 && code <= 65) return { condition: "rain", description: "\u96E8" };
  if (code === 66 || code === 67) return { condition: "rain", description: "\u51BB\u96E8" };
  if (code >= 71 && code <= 77) return { condition: "snow", description: "\u96EA" };
  if (code >= 80 && code <= 82) return { condition: "rain", description: "\u9635\u96E8" };
  if (code === 85 || code === 86) return { condition: "snow", description: "\u9635\u96EA" };
  if (code >= 95 && code <= 99) return { condition: "storm", description: "\u96F7\u9635\u96E8" };
  return { condition: "cloudy", description: "\u591A\u4E91" };
}
function readCachedWeather(city) {
  if (typeof localStorage === "undefined" || !city.trim()) return null;
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.city.toLowerCase() === city.trim().toLowerCase() && Date.now() - parsed.fetchedAt < WEATHER_TTL_MS) {
      return parsed;
    }
  } catch {
  }
  return null;
}
function writeCachedWeather(snapshot) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
  }
}
async function fetchCityWeather(city, options = {}) {
  const trimmed = city.trim();
  if (!trimmed) {
    throw new Error("\u8BF7\u5148\u8F93\u5165\u57CE\u5E02\u540D\u79F0");
  }
  if (!options.force) {
    const cached = readCachedWeather(trimmed);
    if (cached) return cached;
  }
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=zh&format=json`;
  const geoRes = await fetch(geoUrl, { signal: options.signal });
  if (!geoRes.ok) {
    throw new Error(`\u5730\u533A\u67E5\u8BE2\u5931\u8D25 (${geoRes.status})`);
  }
  const geoJson = await geoRes.json();
  const place = geoJson.results?.[0];
  if (!place) {
    throw new Error(`\u672A\u627E\u5230\u5730\u533A\u300C${trimmed}\u300D`);
  }
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,is_day,weather_code,wind_speed_10m&timezone=auto`;
  const weatherRes = await fetch(weatherUrl, { signal: options.signal });
  if (!weatherRes.ok) {
    throw new Error(`\u5929\u6C14\u83B7\u53D6\u5931\u8D25 (${weatherRes.status})`);
  }
  const weatherJson = await weatherRes.json();
  const current = weatherJson.current;
  const weatherCode = typeof current?.weather_code === "number" ? current.weather_code : 0;
  const { condition, description } = describeWmoCode(weatherCode);
  const snapshot = {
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
    fetchedAt: Date.now()
  };
  writeCachedWeather(snapshot);
  return snapshot;
}

// src/client/store.ts
var PREFS_STORAGE_KEY = "dsh-seasonal-fx:prefs:v1";
var WEATHER_REFRESH_INTERVAL_MS = 30 * 60 * 1e3;
var DATE_CHECK_INTERVAL_MS = 5 * 60 * 1e3;
function loadInitialPrefs(overrides) {
  const base = { ...DEFAULT_PREFS, ...overrides };
  if (typeof localStorage === "undefined") return base;
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed
    };
  } catch {
    return base;
  }
}
function savePrefs(prefs) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
  }
}
var SeasonalFxStore = class {
  prefs;
  weather = null;
  weatherLoading = false;
  weatherError = null;
  snapshot;
  listeners = /* @__PURE__ */ new Set();
  abortController = null;
  weatherTimer = null;
  dateTimer = null;
  constructor(overrides) {
    this.prefs = loadInitialPrefs(overrides);
    if (this.prefs.city) {
      this.weather = readCachedWeather(this.prefs.city);
    }
    this.snapshot = this.buildSnapshot();
  }
  start() {
    if (this.prefs.weatherEnabled && this.prefs.city.trim()) {
      void this.refreshWeather(false);
    }
    this.weatherTimer = setInterval(() => {
      if (this.prefs.weatherEnabled && this.prefs.city.trim()) {
        void this.refreshWeather(false);
      }
    }, WEATHER_REFRESH_INTERVAL_MS);
    this.dateTimer = setInterval(() => {
      this.emit();
    }, DATE_CHECK_INTERVAL_MS);
    return () => {
      if (this.weatherTimer) clearInterval(this.weatherTimer);
      if (this.dateTimer) clearInterval(this.dateTimer);
      this.abortController?.abort();
      this.weatherTimer = null;
      this.dateTimer = null;
    };
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  updatePrefs(patch) {
    const prevCity = this.prefs.city.trim();
    const prevWeatherEnabled = this.prefs.weatherEnabled;
    this.prefs = { ...this.prefs, ...patch };
    savePrefs(this.prefs);
    const nextCity = this.prefs.city.trim();
    if (!nextCity) {
      this.weather = null;
      this.weatherError = null;
      this.weatherLoading = false;
    } else if (nextCity !== prevCity || this.prefs.weatherEnabled && !prevWeatherEnabled) {
      this.weather = readCachedWeather(nextCity);
      if (this.prefs.weatherEnabled) {
        void this.refreshWeather(nextCity !== prevCity);
      }
    }
    this.emit();
  }
  async refreshWeather(force = true) {
    const city = this.prefs.city.trim();
    if (!city) {
      this.weather = null;
      this.weatherError = null;
      this.weatherLoading = false;
      this.emit();
      return;
    }
    this.abortController?.abort();
    const controller = new AbortController();
    this.abortController = controller;
    this.weatherLoading = true;
    this.weatherError = null;
    this.emit();
    try {
      const snapshot = await fetchCityWeather(city, { force, signal: controller.signal });
      if (controller.signal.aborted) return;
      this.weather = snapshot;
      this.weatherLoading = false;
      this.weatherError = null;
      this.emit();
    } catch (err) {
      if (controller.signal.aborted) return;
      this.weatherLoading = false;
      this.weatherError = err instanceof Error ? err.message : "\u5929\u6C14\u83B7\u53D6\u5931\u8D25";
      this.emit();
    }
  }
  buildSnapshot() {
    return {
      prefs: this.prefs,
      weather: this.weather,
      weatherLoading: this.weatherLoading,
      weatherError: this.weatherError,
      resolved: resolveSeasonalEffect(this.prefs, /* @__PURE__ */ new Date(), this.weather)
    };
  }
  emit() {
    this.snapshot = this.buildSnapshot();
    for (const listener of this.listeners) {
      listener();
    }
  }
};

// src/client/styles.ts
var STYLE_ID = "dsh-seasonal-fx/styles";
var CSS_TEXT = `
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
`;
function mountPluginStyles() {
  if (typeof document === "undefined") return () => {
  };
  let tag = document.querySelector(`style[data-plugin-css=${JSON.stringify(STYLE_ID)}]`);
  if (!tag) {
    tag = document.createElement("style");
    tag.dataset.plugin = "dsh-seasonal-fx";
    tag.dataset.pluginCss = STYLE_ID;
    tag.textContent = CSS_TEXT;
    document.head.appendChild(tag);
  }
  return () => {
    tag?.remove();
  };
}

// src/client/index.ts
var name = "dsh-seasonal-fx";
var inject = ["slots"];
function apply(ctx, config) {
  const slots = ctx.slots;
  if (!slots) return;
  const store = new SeasonalFxStore(config);
  ctx.effect(() => mountPluginStyles());
  ctx.effect(() => store.start());
  const SeasonalOverlay = createSeasonalOverlay(store);
  const SeasonalControl = createSeasonalControl(store);
  slots.inject(
    "conversation.input.overlay",
    () => slots.register(
      {
        name: "conversation.input.overlay",
        id: "seasonal-fx-overlay",
        order: 5
      },
      SeasonalOverlay
    )
  );
  slots.inject(
    "conversation.input.right",
    () => slots.register(
      {
        name: "conversation.input.right",
        id: "seasonal-fx-control",
        order: 15
      },
      SeasonalControl
    )
  );
}

		return module.exports;
	}
});
