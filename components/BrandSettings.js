"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Palette, RotateCcw, Check, Store } from "lucide-react";
import { useBrand, ACCENTS } from "@/components/providers/BrandProvider";

const CURRENCIES = ["Rs.", "$", "£", "€", "₹", "AED", "﷼", "₦"];

export default function BrandSettings({ open, onClose }) {
  const brand = useBrand();
  // local draft so typing doesn't remount the page mid-edit
  const [draft, setDraft] = useState(brand);

  useEffect(() => {
    if (open) setDraft({ name: brand.name, agency: brand.agency, currency: brand.currency, accent: brand.accent, customHex: brand.customHex });
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // live-apply accent while picking (name/currency applied on Save to avoid remount churn)
  function pickAccent(patch) {
    const next = { ...draft, ...patch };
    setDraft(next);
    brand.update({ accent: next.accent, customHex: next.customHex });
  }

  function save() {
    brand.update({
      name: draft.name.trim() || "Pizza Max",
      agency: draft.agency.trim() || "GrowthWave Agency",
      currency: draft.currency,
      accent: draft.accent,
      customHex: draft.customHex,
    });
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[115] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            className="glass relative z-10 w-full max-w-md overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-wa-green to-wa-teal">
                  <Palette className="h-4 w-4 text-black" strokeWidth={2.4} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">White-label this demo</div>
                  <div className="text-[11px] text-ink-muted">Personalise it for your prospect</div>
                </div>
              </div>
              <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl text-ink-muted transition hover:bg-white/10 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              {/* restaurant name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">Restaurant / brand name</label>
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-wa-mint" />
                  <input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="e.g. Tony's Pizzeria"
                    className="h-10 w-full rounded-xl border border-white/8 bg-white/5 px-3.5 text-sm text-white placeholder:text-ink-muted outline-none focus:border-wa-green/40"
                  />
                </div>
              </div>

              {/* agency name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">Your agency name (footer)</label>
                <input
                  value={draft.agency}
                  onChange={(e) => setDraft({ ...draft, agency: e.target.value })}
                  placeholder="Your agency"
                  className="h-10 w-full rounded-xl border border-white/8 bg-white/5 px-3.5 text-sm text-white placeholder:text-ink-muted outline-none focus:border-wa-green/40"
                />
              </div>

              {/* currency */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">Currency</label>
                <div className="flex flex-wrap gap-2">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setDraft({ ...draft, currency: c })}
                      className={`min-w-[44px] rounded-lg px-3 py-2 text-sm font-medium transition ${
                        draft.currency === c ? "bg-wa-green/20 text-wa-mint ring-1 ring-wa-green/40" : "bg-white/5 text-ink-secondary hover:text-white"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* accent */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">Accent colour</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {Object.entries(ACCENTS).map(([key, a]) => (
                    <button
                      key={key}
                      onClick={() => pickAccent({ accent: key })}
                      title={a.label}
                      className={`grid h-9 w-9 place-items-center rounded-full ring-2 transition ${
                        draft.accent === key ? "ring-white" : "ring-transparent hover:ring-white/40"
                      }`}
                      style={{ background: a.swatch }}
                    >
                      {draft.accent === key && <Check className="h-4 w-4 text-black/80" />}
                    </button>
                  ))}

                  {/* custom color */}
                  <label
                    className={`relative grid h-9 w-9 cursor-pointer place-items-center overflow-hidden rounded-full ring-2 transition ${
                      draft.accent === "custom" ? "ring-white" : "ring-transparent hover:ring-white/40"
                    }`}
                    style={{ background: draft.accent === "custom" ? draft.customHex : "conic-gradient(red,orange,yellow,lime,aqua,blue,magenta,red)" }}
                    title="Custom colour"
                  >
                    <input
                      type="color"
                      value={draft.customHex}
                      onChange={(e) => pickAccent({ accent: "custom", customHex: e.target.value })}
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                    {draft.accent === "custom" && <Check className="h-4 w-4 text-white mix-blend-difference" />}
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/8 px-6 py-4">
              <button
                onClick={() => { brand.reset(); onClose(); }}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2.5 text-sm text-ink-secondary transition hover:border-white/25 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
              <button
                onClick={save}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-wa-green to-wa-teal px-4 py-2.5 text-sm font-semibold text-black shadow-glow transition hover:brightness-110"
              >
                <Check className="h-4 w-4" /> Apply branding
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
