"use client";

import { createContext, useContext, useState } from "react";
import BrandProvider, { useBrand } from "@/components/providers/BrandProvider";
import ToastProvider from "@/components/providers/ToastProvider";
import CampaignProvider from "@/components/providers/CampaignProvider";
import CampaignComposer from "@/components/campaign/CampaignComposer";
import BrandSettings from "@/components/BrandSettings";

const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

function Shell({ children }) {
  const { rev } = useBrand();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <UICtx.Provider value={{ openSettings: () => setSettingsOpen(true) }}>
      {/* key={rev} remounts the app chrome + page when name/currency change,
          so formatMoney() and the brand name refresh everywhere at once.
          display:contents keeps the flex layout intact. */}
      <div key={rev} style={{ display: "contents" }}>
        {children}
      </div>

      {/* global overlays — kept outside the keyed subtree so they survive re-brands */}
      <CampaignComposer />
      <BrandSettings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </UICtx.Provider>
  );
}

export default function AppProviders({ children }) {
  return (
    <BrandProvider>
      <ToastProvider>
        <CampaignProvider>
          <Shell>{children}</Shell>
        </CampaignProvider>
      </ToastProvider>
    </BrandProvider>
  );
}
