import { auth } from "@shop-app/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ConfirmProvider } from "@/components/dashboard/confirm";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardUser } from "@/components/dashboard/user";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

/** Every API call checks the session again; this only keeps visitors out of the screens. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const { id, name, email, role } = session.user;
  return (
    <DashboardUser user={{ id, name, email, role: role ?? "editor" }}>
      <TooltipProvider>
        <SidebarProvider>
          <DashboardSidebar />
          <SidebarInset className="min-w-0 md:rounded-2xl!">
            <ConfirmProvider>{children}</ConfirmProvider>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </DashboardUser>
  );
}
