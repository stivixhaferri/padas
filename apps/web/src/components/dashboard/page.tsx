import type { Route } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { ModeToggle } from "@/components/mode-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

/** Top bar, title and actions shared by every dashboard screen. */
export function DashboardPage({
  title,
  description,
  parents = [],
  actions,
  hero,
  children,
}: {
  title: string;
  description?: string;
  parents?: { label: string; href: string }[];
  actions?: ReactNode;
  /** Replaces the title and actions. */
  hero?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 rounded-t-2xl bg-background/85 px-4 backdrop-blur-md md:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4! self-center!" />
        <Breadcrumb className="min-w-0 flex-1">
          <BreadcrumbList className="flex-nowrap">
            {parents.map((p) => (
              <Fragment key={p.href}>
                <BreadcrumbItem className="max-sm:hidden">
                  <BreadcrumbLink render={<Link href={p.href as Route} />}>{p.label}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="max-sm:hidden" />
              </Fragment>
            ))}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <ModeToggle />
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 pb-12 md:gap-8 md:px-8 md:pt-4">
        {hero ?? (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate pb-1 text-3xl font-medium tracking-[-0.03em] md:text-4xl">{title}</h1>
            {description && <p className="mt-1 max-w-prose text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        )}
        {children}
      </div>
    </>
  );
}
