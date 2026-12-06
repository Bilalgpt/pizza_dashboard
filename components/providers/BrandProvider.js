"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { brand as DEFAULT_BRAND, setCurrencySymbol } from "@/lib/data";

// ── Accent presets (RGB channels, matching globals.css :root) ──────────
export const ACCENTS = {
  wa:     { label: "WhatsApp", swatch: "#25D366", green: "37 211 102",  mint: "74 222 128",  teal: "18 140 126", deep: "7 94 84" },
  red:    { label: "Pizza Red", swatch: "#E5393B", green: "229 57 59",  mint: "255 112 110", teal: "183 28 28",  deep: "120 20 20" },
  orange: { label: "Mango",    swatch: "#F57C00", green: "245 124 0",   mint: "255 171 64",  teal: "191 90 0",   deep: "120 56 0" },
  blue:   { label: "Ocean",    swatch: "#2F86E5", green: "47 134 229",  mint: "110 178 255", teal: "21 101 192", deep: "13 60 120" },
  purple: { label: "Grape",    swatch: "#8E5BE8", green: "142 91 232",  mint: "185 150 255", teal: "94 48 170",  deep: "56 28 110" },
};

const STORAGE_KEY = "wa-growth-brand";

const DEFAULT_STATE = {
  name: DEFAULT_BRAND.name,
  agency: DEFAULT_BRAND.agency,
  currency: DEFAULT_BRAND.currency,
  accent: "wa",
  customHex: "#25D366",
};

const BrandCtx = createContext(null);
export const useBrand = () => useContext(BrandCtx);

// hex "#rrggbb" → "r g b"
function hexToChannels(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const mix = (c, t, amt) => c.map((v, i) => clamp(v + (t[i] - v) * amt));
const chStr = (c) => `${c[0]} ${c[1]} ${c[2]}`;

function channelsFor({ accent, customHex }) {
  if (accent === "custom") {
    const base = hexToChannels(customHex || "#25D366");
    return {
      green: chStr(base),
      mint: chStr(mix(base, [255, 255, 255], 0.28)), // lighter
      teal: chStr(mix(base, [0, 0, 0], 0.28)),        // darker
      deep: chStr(mix(base, [0, 0, 0], 0.55)),        // darkest
    };
  }
  const a = ACCENTS[accent] || ACCENTS.wa;
  return { green: a.green, mint: a.mint, teal: a.teal, deep: a.deep };
}

function applyAccent(state) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const c = channelsFor(state);
  root.style.setProperty("--wa-green", c.green);
  root.style.setProperty("--wa-mint", c.mint);
  root.style.setProperty("--wa-teal", c.teal);
  root.style.setProperty("--wa-deep", c.deep);
}

export default function BrandProvider({ children }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [rev, setRev] = useState(0); // bumps on name/currency change → remount pages
  const [hydrated, setHydrated] = useState(false);

  // hydrate from localStorage once on mount
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        // set the money symbol synchronously so the remount below formats
        // with the saved currency (effects run after the render).
        if (saved.currency) setCurrencySymbol(saved.currency);
        setState((s) => ({ ...s, ...saved }));
        // A saved name/currency means pages first rendered with defaults
        // (formatMoney reads a module-level symbol). Bump rev once so the
        // page subtree remounts and re-formats with the saved currency.
        if (
          (saved.currency && saved.currency !== DEFAULT_STATE.currency) ||
          (saved.name && saved.name !== DEFAULT_STATE.name) ||
          (saved.agency && saved.agency !== DEFAULT_STATE.agency)
        ) {
          setRev((r) => r + 1);
        }
      }
    } catch {}
    setHydrated(true);
  }, []);

  // apply accent + persist whenever state changes.
  // NOTE: currency is applied *synchronously* in update/hydrate/reset (not
  // here) — doing it in this effect would clobber the synchronous value with
  // stale state during the hydration flush and leave pages formatted wrong.
  useEffect(() => {
    applyAccent(state);
    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {}
    }
  }, [state, hydrated]);

  const update = useCallback((patch) => {
    // apply the money symbol synchronously (before the keyed remount renders)
    if (patch.currency != null) setCurrencySymbol(patch.currency);
    setState((prev) => {
      const next = { ...prev, ...patch };
      // currency / name changes need a content remount to re-run formatMoney
      if (
        (patch.currency != null && patch.currency !== prev.currency) ||
        (patch.name != null && patch.name !== prev.name) ||
        (patch.agency != null && patch.agency !== prev.agency)
      ) {
        setRev((r) => r + 1);
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setCurrencySymbol(DEFAULT_STATE.currency);
    setState(DEFAULT_STATE);
    setRev((r) => r + 1);
  }, []);

  const value = useMemo(
    () => ({ ...state, rev, update, reset }),
    [state, rev, update, reset]
  );

  return <BrandCtx.Provider value={value}>{children}</BrandCtx.Provider>;
}
