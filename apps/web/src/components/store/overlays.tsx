"use client";

import { createContext, use, useEffect, useState } from "react";

import { CartDrawer } from "./cart-drawer";
import { SearchDrawer } from "./search-drawer";

type Panel = "cart" | "search" | null;

const OverlayContext = createContext<{
  openPanel: (panel: Panel) => void;
  plainHeader: boolean;
  setPlainHeader: (plain: boolean) => void;
}>({ openPanel: () => {}, plainHeader: false, setPlainHeader: () => {} });

export const useOpenPanel = () => use(OverlayContext).openPanel;
export const useIsPlainHeader = () => use(OverlayContext).plainHeader;

/** Forces the dark-on-white header while the calling page is mounted. */
export function usePlainHeader() {
  const { setPlainHeader } = use(OverlayContext);
  useEffect(() => {
    setPlainHeader(true);
    return () => setPlainHeader(false);
  }, [setPlainHeader]);
}

export function StoreOverlays({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [plainHeader, setPlainHeader] = useState(false);
  return (
    <OverlayContext value={{ openPanel: setPanel, plainHeader, setPlainHeader }}>
      {children}
      <CartDrawer open={panel === "cart"} onOpenChange={(o) => setPanel(o ? "cart" : null)} />
      <SearchDrawer open={panel === "search"} onOpenChange={(o) => setPanel(o ? "search" : null)} />
    </OverlayContext>
  );
}
