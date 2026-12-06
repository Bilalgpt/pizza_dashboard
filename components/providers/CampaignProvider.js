"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { campaigns as SEED } from "@/lib/data";

const CampaignCtx = createContext(null);
export const useCampaigns = () => useContext(CampaignCtx);

export default function CampaignProvider({ children }) {
  const [list, setList] = useState(SEED);
  const [composer, setComposer] = useState({ open: false, segmentKey: null });

  const openComposer = useCallback((segmentKey = null) => {
    setComposer({ open: true, segmentKey });
  }, []);
  const closeComposer = useCallback(() => {
    setComposer((c) => ({ ...c, open: false }));
  }, []);

  // Prepend a freshly-"sent" campaign so it shows at the top of the table.
  const addCampaign = useCallback((c) => {
    setList((prev) => [c, ...prev]);
  }, []);

  return (
    <CampaignCtx.Provider
      value={{ list, composer, openComposer, closeComposer, addCampaign }}
    >
      {children}
    </CampaignCtx.Provider>
  );
}
