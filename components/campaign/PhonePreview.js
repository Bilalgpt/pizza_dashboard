"use client";

import { MessageCircle, Phone, Video, MoreVertical, Check } from "lucide-react";

// Renders a WhatsApp-style chat mockup so the prospect sees exactly what
// lands on their customer's phone. `message` may contain {name} {branch} {code}.
export default function PhonePreview({ brandName, message, code, sample }) {
  const s = sample || { name: "Ayesha", branch: "Gulberg" };
  const rendered = (message || "")
    .replaceAll("{name}", s.name)
    .replaceAll("{branch}", s.branch)
    .replaceAll("{code}", code || "WA20");

  return (
    <div className="mx-auto w-full max-w-[300px]">
      <div className="relative rounded-[2.2rem] border border-white/10 bg-black p-2 shadow-2xl">
        {/* notch */}
        <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
        <div className="overflow-hidden rounded-[1.7rem] bg-[#0b141a]">
          {/* chat header */}
          <div className="flex items-center gap-2.5 bg-[#1f2c33] px-3 py-2.5 pt-6">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-wa-green to-wa-teal">
              <MessageCircle className="h-4 w-4 text-black/80" strokeWidth={2.4} />
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-[13px] font-semibold text-white">{brandName}</div>
              <div className="text-[10px] text-emerald-300/80">online · Business</div>
            </div>
            <Video className="h-4 w-4 text-white/60" />
            <Phone className="h-4 w-4 text-white/60" />
            <MoreVertical className="h-4 w-4 text-white/60" />
          </div>

          {/* chat body */}
          <div
            className="min-h-[300px] space-y-2 px-3 py-4"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          >
            <div className="mx-auto w-max rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-white/50">
              Today
            </div>

            {/* incoming business bubble */}
            <div className="relative max-w-[88%] rounded-lg rounded-tl-none bg-[#1f2c33] px-3 py-2 text-[12.5px] leading-relaxed text-white shadow">
              <p className="whitespace-pre-wrap break-words">
                {rendered || "Your message preview appears here…"}
              </p>
              {code && (
                <div className="mt-2 rounded-md border border-dashed border-wa-green/50 bg-wa-green/10 px-2 py-1 text-center">
                  <div className="text-[9px] uppercase tracking-wide text-wa-mint/80">Promo code</div>
                  <div className="font-mono text-sm font-bold tracking-wider text-wa-mint">{code}</div>
                </div>
              )}
              <div className="mt-1 text-right text-[9px] text-white/40">
                {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>

            {/* customer reply bubble */}
            <div className="ml-auto flex max-w-[70%] items-center gap-1 rounded-lg rounded-tr-none bg-[#005c4b] px-3 py-2 text-[12.5px] text-white shadow">
              <span>Order now 🍕</span>
              <Check className="h-3 w-3 shrink-0 text-sky-300" />
              <Check className="-ml-2.5 h-3 w-3 shrink-0 text-sky-300" />
            </div>
          </div>

          {/* input bar */}
          <div className="flex items-center gap-2 bg-[#1f2c33] px-3 py-2">
            <div className="h-7 flex-1 rounded-full bg-[#2a3942]" />
            <div className="grid h-8 w-8 place-items-center rounded-full bg-wa-green">
              <MessageCircle className="h-4 w-4 text-black" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
