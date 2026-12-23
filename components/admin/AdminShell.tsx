"use client";

import { SignOutButton, UserButton } from "@clerk/nextjs";
import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Leaf, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ShellLoading } from "@/components/layout/ShellLoading";
import { ADMIN_NAV_GROUPS, isAdminNavigationItemActive, type AdminNavItem } from "@/components/admin/navigation";
import { useAdminSummary } from "@/hooks/useAdminSummary";
import { useMe } from "@/hooks/useMe";
import { usePostHogIdentity } from "@/hooks/usePostHogIdentity";
import type { AdminSummary } from "@/shared/schemas/admin";

type AdminShellProps = Readonly<{
  children: ReactNode;
}>;

type AdminShellFallbackProps = Readonly<{
  children: ReactNode;
  description: string;
  onRetry: () => void;
}>;

type AdminNavigationLinkProps = Readonly<{
  item: AdminNavItem;
  summary: AdminSummary;
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}>;

function getBadgeCount(item: AdminNavItem, summary: AdminSummary): number | undefined {
  if (item.badge === "reviewQueue") {
    return summary.reviewPendingCount + summary.auditPendingCount;
  }

  if (item.badge === "appeals") {
    return summary.openAppealCount;
  }

  return undefined;
}

function AdminNavigationLink({
  item,
  summary,
  pathname,
  collapsed = false,
  onNavigate,
}: AdminNavigationLinkProps) {
  const Icon = item.icon;
  const active = isAdminNavigationItemActive(pathname, item.href);
  const badgeCount = getBadgeCount(item, summary);

  return (
    <Link
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={`relative flex h-10 cursor-pointer items-center gap-3 rounded-lg px-3 text-body font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"} ${collapsed ? "justify-center px-0" : ""}`}
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
      {badgeCount !== undefined && badgeCount > 0 ? (
        <span
          aria-label={`${badgeCount} pending`}
          className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1 text-caption font-medium text-secondary-foreground ${collapsed ? "absolute top-0 right-0" : "ml-auto"}`}
        >
          {badgeCount > 99 ? "99+" : badgeCount}
        </span>
      ) : null}
    </Link>
  );
}

function AdminNavigation({
  summary,
  pathname,
  collapsed = false,
  onNavigate,
}: Readonly<{
  summary: AdminSummary;
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}>) {
  return (
    <nav aria-label="Admin navigation" className="flex flex-col gap-5">
      {ADMIN_NAV_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          {!collapsed ? (
            <h2 className="px-3 pb-1 text-caption font-medium text-muted-foreground">{group.label}</h2>
          ) : null}
          {group.items.map((item) => (
            <AdminNavigationLink
              key={item.href}
              collapsed={collapsed}
              item={item}
              pathname={pathname}
              summary={summary}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ))}
    </nav>
  );
}

function AdminSignOut({ collapsed = false }: Readonly<{ collapsed?: boolean }>) {
  return (
    <SignOutButton redirectUrl="/">
      <Button
        aria-label={collapsed ? "Log out" : undefined}
        className={`w-full ${collapsed ? "justify-center px-0" : "justify-start"}`}
        size={collapsed ? "icon" : "sm"}
        variant="ghost"
      >
        <LogOut aria-hidden="true" />
        {!collapsed ? <span>Log out</span> : null}
      </Button>
    </SignOutButton>
  );
}

function AdminShellFallback({
  children,
  description,
  onRetry,
}: AdminShellFallbackProps) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState description={description} onRetry={onRetry} />
      </div>
      <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pb-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export function AdminShell({ children }: AdminShellProps) {
  const profile = useMe();
  usePostHogIdentity(profile.data);
  const summaryQuery = useAdminSummary();
  const pathname = usePathname() ?? "/admin";
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (profile.isPending || summaryQuery.isPending) {
    return <ShellLoading kind="admin">{children}</ShellLoading>;
  }

  if (profile.isError || summaryQuery.isError || !profile.data || !summaryQuery.data) {
    return (
      <AdminShellFallback
        description="Reload the page to try loading the admin workspace again."
        onRetry={() => void Promise.all([profile.refetch(), summaryQuery.refetch()])}
      >
        {children}
      </AdminShellFallback>
    );
  }

  if (profile.data.role !== "ADMIN") {
    return (
      <AdminShellFallback
        description="Open the area available to your account and try again."
        onRetry={() => void profile.refetch()}
      >
        {children}
      </AdminShellFallback>
    );
  }

  const member = profile.data;
  const summary = summaryQuery.data;
  const pageTitle = ADMIN_NAV_GROUPS.flatMap((group) => group.items).find((item) =>
    isAdminNavigationItemActive(pathname, item.href),
  )?.label ?? "Admin";

  return (
    <div className={`min-h-dvh bg-background ${sidebarCollapsed ? "lg:pl-16" : "lg:pl-60"}`}>
      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-card transition-[width] duration-150 ease-out lg:flex ${sidebarCollapsed ? "w-16" : "w-60"}`}
      >
        <div className="flex h-14 items-center justify-between gap-2 border-b border-border px-3">
          <Link aria-label="EcoMate home" className="flex min-w-0 items-center gap-2" href="/admin">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Leaf aria-hidden="true" className="size-5" />
            </span>
            {!sidebarCollapsed ? <span className="truncate text-h3 font-semibold text-foreground">EcoMate</span> : null}
          </Link>
          <Button
            aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
            className="shrink-0"
            size="icon-sm"
            variant="ghost"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          >
            {sidebarCollapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <AdminNavigation
            collapsed={sidebarCollapsed}
            pathname={pathname}
            summary={summary}
          />
        </div>

        <div className="flex flex-col gap-3 border-t border-border p-3">
          {!sidebarCollapsed ? <StatusBadge kind="study" value={summary.phase} /> : null}
          <AdminSignOut collapsed={sidebarCollapsed} />
        </div>
      </aside>

      <div>
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              aria-label="Open admin navigation"
              className="lg:hidden"
              size="icon"
              variant="ghost"
              onClick={() => setMenuOpen(true)}
            >
              <Menu aria-hidden="true" />
            </Button>
            <h2 className="truncate text-body font-semibold text-foreground">{pageTitle}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden max-w-48 truncate rounded-full bg-muted px-3 py-1 text-caption text-secondary-foreground sm:inline-flex">
              {member.displayName ?? "Administrator"}
            </span>
            <UserButton />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
          {children}
        </main>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent className="p-4" side="left">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle>Admin navigation</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto py-4">
            <AdminNavigation
              pathname={pathname}
              summary={summary}
              onNavigate={() => setMenuOpen(false)}
            />
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <StatusBadge kind="study" value={summary.phase} />
            <AdminSignOut />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}