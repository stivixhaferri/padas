import type { Metadata } from "next";

import { MediaLibrary } from "@/components/dashboard/media";
import { DashboardPage } from "@/components/dashboard/page";

export const metadata: Metadata = { title: "Media" };

export default function Page() {
  return (
    <DashboardPage title="Media" description="Every image you can use. Drop files anywhere on the grid to upload them.">
      <MediaLibrary />
    </DashboardPage>
  );
}
