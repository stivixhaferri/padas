"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Blocks,
  ChevronsUpDown,
  CircleDollarSign,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { PadasLogo } from "@/components/store/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { queryClient, trpc } from "@/utils/trpc";

import { TypeIcon } from "./type-icon";
import { useDashboardUser } from "./user";

function NavItem({ href, label, icon, badge }: { href: string; label: string; icon: ReactNode; badge?: number }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const active = href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={label}
        isActive={active}
        className="h-9 rounded-full px-3 data-active:bg-primary data-active:text-primary-foreground data-active:hover:bg-primary data-active:hover:text-primary-foreground"
        render={<Link href={href as Route} onClick={() => setOpenMobile(false)} />}
      >
        {icon}
        <span>{label}</span>
      </SidebarMenuButton>
      {badge !== undefined && <SidebarMenuBadge className="top-2! right-2 font-normal text-muted-foreground peer-hover/menu-button:text-muted-foreground peer-data-active/menu-button:text-primary-foreground/70">{badge}</SidebarMenuBadge>}
    </SidebarMenuItem>
  );
}

export function DashboardSidebar() {
  const user = useDashboardUser();
  const router = useRouter();
  const types = useQuery(trpc.cms.types.list.queryOptions());
  const isAdmin = user.role === "admin";
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <Link href="/dashboard" className="mb-2 flex h-20 items-center px-3 group-data-[collapsible=icon]:hidden">
          <PadasLogo className="h-16 w-auto" />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <NavItem href="/dashboard" label="Overview" icon={<LayoutDashboard />} />
              <NavItem href="/dashboard/prices" label="Prices" icon={<CircleDollarSign />} />
              <NavItem href="/dashboard/media" label="Media" icon={<Images />} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Content</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {types.data
                ? types.data.map((t) => (
                    <NavItem
                      key={t.id}
                      href={`/dashboard/content/${t.slug}`}
                      label={t.name}
                      icon={<TypeIcon name={t.icon} />}
                      badge={t.entries}
                    />
                  ))
                : Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="mx-2 my-1 h-6" />)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Setup</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <NavItem href="/dashboard/fields" label="Content types & fields" icon={<Blocks />} />
                <NavItem href="/dashboard/team" label="Team" icon={<Users />} />
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="View the shop"
              className="h-9 rounded-full px-3"
              render={<a href="/" target="_blank" rel="noreferrer" />}
            >
              <ExternalLink />
              <span>View the shop</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="rounded-full pr-3" />}>
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary text-xs text-primary-foreground">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground capitalize">{user.role}</span>
                </span>
                <ChevronsUpDown className="ml-auto" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="min-w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={async () => {
                    await authClient.signOut();
                    queryClient.clear();
                    router.push("/login");
                    router.refresh();
                  }}
                >
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
