import type { Metadata } from "next";

import { PriceEditor } from "@/components/dashboard/prices";

export const metadata: Metadata = { title: "Prices" };

export default function Page() {
  return <PriceEditor />;
}
