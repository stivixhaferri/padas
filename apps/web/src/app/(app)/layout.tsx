import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Padas dashboard", template: "%s — Padas dashboard" },
  robots: { index: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <div className="dashboard contents">{children}</div>;
}
