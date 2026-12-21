import type { Metadata } from "next";

import { TypeList } from "@/components/dashboard/type-list";

export const metadata: Metadata = { title: "Content types & fields" };

export default function Page() {
  return <TypeList />;
}
