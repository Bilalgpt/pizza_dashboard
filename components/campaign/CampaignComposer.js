"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X, Users, ArrowRight, ArrowLeft, Send, Sparkles, Check,
  MessageCircle, Eye, Ticket, Wallet, PartyPopper, Loader2,
} from "lucide-react";
import { segments, formatMoney, formatNum } from "@/lib/data";
import { useCampaigns } from "@/components/providers/CampaignProvider";
import { useBrand } from "@/components/providers/BrandProvider";
import { useToast } from "@/components/providers/ToastProvider";
import CountUp from "@/components/CountUp";
import PhonePreview from "@/components/campaign/PhonePreview";

// audience list = real segments + an "everyone" option
const audiences = [
  ...segments.map((s) => ({ key: s.key, label: s.label, who: s.who, count: s.count, color: s.color, message: s.message })),
  { key: "all", label: "All opted-in customers", who: "Your entire opted-in list", count: 11200, color: "rgb(var(--wa-green))", message: "A little something from us — {discount} off your next order with code {code}." },
];

const STEPS = ["segment", "compose", "sending", "done"];
const randCode = () =>
  "WA" + Math.floor(100 + Math.random() * 900);

function simulate(sent) {
  const read = Math.round(sent * (0.6 + Math.random() * 0.14));
  const redeemed = Math.round(sent * (0.09 + Math.random() * 0.05));
  const avg = 1050 + Math.round(Math.random() * 320);
  return { sent, read, redeemed, revenue: redeemed * avg };
}

export default function CampaignComposer() {
  const { composer, closeComposer, addCampaign } = useCampaigns();
  const { name: brandName } = useBrand();
  const { toast } = useToast();

  const [step, setStep] = useState("segment");
  const [segKey, setSegKey] = useState(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [code, setCode] = useState("WA20");
  const [sentNow, setSentNow] = useState(0);
  const results = useRef(null);
  const taRef = useRef(null);
  const firedDone = useRef(false);

  const segment = audiences.find((a) => a.key === segKey) || null;

  // initialise each time the modal opens
  useEffect(() => {
    if (!composer.open) return;
    const preset = composer.segmentKey
      ? audiences.find((a) => a.key === composer.segmentKey)
      : null;
    setSegKey(preset?.key || null);
    setName(preset ? `${preset.label} offer` : "");
    setMessage(preset?.message || "");
    setCode(randCode());
    setSentNow(0);
    results.current = null;
    firedDone.current = false;
    setStep(preset ? "compose" : "segment");
  }, [composer.open, composer.segmentKey]);

  // sending animation
  useEffect(() => {
    if (step !== "sending" || !results.current) return;
    const target = results.current.sent;
    const dur = 1900;
    let start, raf;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setSentNow(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setStep("done"), 400);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  // commit the campaign once when we land on "done"
  useEffect(() => {
    if (step !== "done" || firedDone.current || !results.current || !segment) return;
    firedDone.current = true;
    const r = results.current;
    addCampaign({
      code,
      name: name || `${segment.label} offer`,
      type: "WhatsApp blast",
      segment: segment.label,
      sent: r.sent,
      read: r.read,
      redeemed: r.redeemed,
      revenue: r.revenue,
      status: "live",
      isNew: true,
    });
    toast({
      title: "Campaign sent 🎉",
      body: `${formatNum(r.sent)} customers reached · code ${code} is now live.`,
    });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  function insertVar(token) {
    setMessage((m) => `${m}${m && !m.endsWith(" ") ? " " : ""}${token}`);
    taRef.current?.focus();
  }

  function startSend() {
    results.current = simulate(segment.count);
    setSentNow(0);
    setStep("sending");
  }

  const stepIndex = STEPS.indexOf(step);
  const canCompose = segment && message.trim().length > 0 && code.trim().length > 0;

  return (
    <AnimatePresence>
      {composer.open && (
        <motion.div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={step === "sending" ? undefined : closeComposer}
          />

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            className="glass relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
          >
            {/* header */}
            <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-wa-green to-wa-teal">
                  <Send className="h-4 w-4 text-black" strokeWidth={2.4} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">New WhatsApp campaign</div>
                  <div className="text-[11px] text-ink-muted">
                    {step === "segment" && "Step 1 · Choose who to reach"}
                    {step === "compose" && "Step 2 · Write your message"}
                    {step === "sending" && "Sending…"}
                    {step === "done" && "Campaign is live"}
                  </div>
                </div>
              </div>
              <button
                onClick={closeComposer}
                disabled={step === "sending"}
                className="grid h-9 w-9 place-items-center rounded-xl text-ink-muted transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* progress */}
            <div className="flex gap-1.5 px-6 pt-4">
              {STEPS.map((s, i) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                    i <= stepIndex ? "bg-gradient-to-r from-wa-green to-wa-mint" : "bg-white/10"
                  }`}
                />
              ))}
            </div>

            {/* body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <AnimatePresence mode="wait">
                {/* ── STEP 1: segment ── */}
                {step === "segment" && (
                  <motion.div key="segment" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {audiences.map((a) => {
                        const active = segKey === a.key;
                        return (
                          <button
                            key={a.key}
                            onClick={() => setSegKey(a.key)}
                            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                              active
                                ? "border-wa-green/50 bg-wa-green/10 shadow-glow"
                                : "border-white/8 bg-white/[0.03] hover:border-white/20"
                            }`}
                          >
                            <div
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                              style={{ background: `${a.color}22`, color: a.color }}
                            >
                              <Users className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-white">{a.label}</div>
                              <div className="truncate text-[11px] text-ink-muted">{a.who}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-bold tabular-nums text-white">{formatNum(a.count)}</div>
                              <div className="text-[10px] text-ink-muted">people</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 2: compose ── */}
                {step === "compose" && segment && (
                  <motion.div key="compose" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-ink-secondary">Campaign name</label>
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Friday night deal"
                          className="h-10 w-full rounded-xl border border-white/8 bg-white/5 px-3.5 text-sm text-white placeholder:text-ink-muted outline-none focus:border-wa-green/40"
                        />
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label className="text-xs font-medium text-ink-secondary">Message</label>
                          <span className="text-[11px] tabular-nums text-ink-muted">{message.length} chars</span>
                        </div>
                        <textarea
                          ref={taRef}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          rows={5}
                          placeholder="Write the WhatsApp message your customers will receive…"
                          className="w-full resize-none rounded-xl border border-white/8 bg-white/5 p-3.5 text-sm leading-relaxed text-white placeholder:text-ink-muted outline-none focus:border-wa-green/40"
                        />
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {["{name}", "{branch}", "{code}"].map((v) => (
                            <button
                              key={v}
                              onClick={() => insertVar(v)}
                              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-wa-mint transition hover:border-wa-green/40 hover:bg-wa-green/10"
                            >
                              + {v}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-ink-secondary">Promo code</label>
                        <div className="flex items-center gap-2">
                          <Ticket className="h-4 w-4 text-wa-mint" />
                          <input
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ""))}
                            className="h-10 w-full rounded-xl border border-white/8 bg-white/5 px-3.5 font-mono text-sm tracking-wider text-wa-mint outline-none focus:border-wa-green/40"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-ink-muted">
                          Every order with this code is auto-attributed to this campaign.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-[11px] text-ink-secondary">
                        <Users className="h-4 w-4 shrink-0 text-wa-mint" />
                        Reaching <b className="text-white">{formatNum(segment.count)}</b> customers in <b className="text-white">{segment.label}</b>.
                      </div>
                    </div>

                    <div className="flex items-start justify-center">
                      <PhonePreview brandName={brandName} message={message} code={code} />
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 3: sending ── */}
                {step === "sending" && results.current && (
                  <motion.div key="sending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="relative mb-6 grid h-20 w-20 place-items-center">
                      <span className="absolute inset-0 animate-ping rounded-full bg-wa-green/30" />
                      <div className="relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-wa-green to-wa-teal">
                        <Send className="h-8 w-8 text-black" strokeWidth={2.2} />
                      </div>
                    </div>
                    <div className="text-3xl font-bold tabular-nums text-white">
                      {formatNum(sentNow)}
                    </div>
                    <div className="mt-1 text-sm text-ink-secondary">messages delivered…</div>
                    <div className="mt-5 h-1.5 w-64 max-w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-wa-green to-wa-mint transition-[width] duration-100"
                        style={{ width: `${(sentNow / results.current.sent) * 100}%` }}
                      />
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-muted">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending via official WhatsApp API
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 4: done ── */}
                {step === "done" && results.current && (
                  <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
                    <div className="mb-5 flex flex-col items-center text-center">
                      <div className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-wa-green/15">
                        <PartyPopper className="h-7 w-7 text-wa-mint" />
                      </div>
                      <div className="text-lg font-bold text-white">Your campaign is live</div>
                      <div className="mt-1 text-sm text-ink-secondary">
                        Code <span className="font-mono font-semibold text-wa-mint">{code}</span> is now tracking every order it drives.
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { icon: Send, label: "Delivered", value: results.current.sent, color: "rgb(var(--wa-green))" },
                        { icon: Eye, label: "Read", value: results.current.read, color: "rgb(var(--wa-mint))" },
                        { icon: Ticket, label: "Redeemed", value: results.current.redeemed, color: "#c98500" },
                        { icon: Wallet, label: "Revenue", value: results.current.revenue, money: true, color: "#199e70" },
                      ].map((m, i) => {
                        const Icon = m.icon;
                        return (
                          <div key={m.label} className="glass sheen relative overflow-hidden rounded-2xl p-4 text-center">
                            <Icon className="mx-auto h-5 w-5" style={{ color: m.color }} />
                            <div className="mt-2 text-xl font-bold tabular-nums text-white">
                              <CountUp value={m.value} delay={0.1 + i * 0.12} duration={1.2} format={m.money ? formatMoney : undefined} />
                            </div>
                            <div className="mt-0.5 text-[11px] text-ink-muted">{m.label}</div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 rounded-xl border border-wa-green/20 bg-wa-green/[0.06] p-3 text-center text-[12px] text-ink-secondary">
                      Projected return: <b className="text-wa-mint">{formatMoney(results.current.revenue)}</b> from a single WhatsApp message — at near-zero send cost.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* footer controls */}
            {step !== "sending" && (
              <div className="flex items-center justify-between gap-3 border-t border-white/8 px-6 py-4">
                {step === "compose" ? (
                  <button
                    onClick={() => setStep("segment")}
                    className="flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2.5 text-sm text-ink-secondary transition hover:border-white/25 hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                ) : (
                  <span className="text-[11px] text-ink-muted">
                    {step === "segment" && "No real messages are sent — this is a demo."}
                    {step === "done" && "Added to your campaigns list."}
                  </span>
                )}

                {step === "segment" && (
                  <button
                    onClick={() => segment && (setName((n) => n || `${segment.label} offer`), setMessage((m) => m || segment.message), setStep("compose"))}
                    disabled={!segment}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-wa-green to-wa-teal px-4 py-2.5 text-sm font-semibold text-black shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                {step === "compose" && (
                  <button
                    onClick={startSend}
                    disabled={!canCompose}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-wa-green to-wa-teal px-4 py-2.5 text-sm font-semibold text-black shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" /> Send to {formatNum(segment.count)}
                  </button>
                )}
                {step === "done" && (
                  <button
                    onClick={closeComposer}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-wa-green to-wa-teal px-4 py-2.5 text-sm font-semibold text-black shadow-glow transition hover:brightness-110"
                  >
                    <Check className="h-4 w-4" /> Done
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
