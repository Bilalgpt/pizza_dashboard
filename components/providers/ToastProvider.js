"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";

const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (opts) => {
      const id = Math.random().toString(36).slice(2);
      const t = typeof opts === "string" ? { title: opts } : opts;
      setToasts((list) => [...list, { id, kind: "success", ...t }]);
      setTimeout(() => dismiss(id), t.duration || 4200);
    },
    [dismiss]
  );

  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[340px] max-w-[calc(100vw-2.5rem)] flex-col gap-2.5">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = t.kind === "info" ? Info : CheckCircle2;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.9 }}
                transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
                className="glass sheen pointer-events-auto relative overflow-hidden rounded-2xl p-3.5 pr-9"
              >
                <div className="flex gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-wa-green/15">
                    <Icon className="h-5 w-5 text-wa-mint" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">{t.title}</div>
                    {t.body && <div className="mt-0.5 text-xs text-ink-secondary">{t.body}</div>}
                  </div>
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-lg text-ink-muted transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-wa-green to-wa-mint" />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
