"use client";

import { SignOutButton, UserButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronLeft, ChevronRight, Ellipsis, Leaf, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { EcoPointsAmount } from "@/components/shared/EcoPointsAmount";
import { ErrorState } from "@/components/shared/ErrorState";
import { ShellLoading } from "@/components/layout/ShellLoading";
import { OfflineBanner } from "@/components/layout/OfflineBanner";
import { useSessionStart } from "@/hooks/useSessionStart";
import { usePostHogIdentity } from "@/hooks/usePostHogIdentity";
import { useWallet } from "@/hooks/useWallet";
import {
  getUserNavigation,
  isNavigationItemActive,
  splitMobileNavigation,
  type UserNavItem,
} from "@/components/layout/navigation";
import { MeApiError, useMe } from "@/hooks/useMe";
import { signInUrl } from "@/shared/auth/redirects";

type AppShellProps = Readonly<{
  children: ReactNode;
}>;

type UserNavigationLinkProps = Readonly<{
  item: UserNavItem;
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}>;

function UserNavigationLink({
  item,
  pathname,
  collapsed = false,
  onNavigate,
}: UserNavigationLinkProps) {
  const Icon = item.icon;
  const active = isNavigationItemActive(pathname, item.href);

  return (
    <Link
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={`flex h-10 shrink-0 cursor-pointer items-center gap-3 rounded-lg px-3 text-body font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"} ${collapsed ? "justify-center px-0" : ""}`}
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </Link>
  );
}

function EcoPointsChip({ balance }: Readonly<{ balance: number | null }>) {
  if (balance === null) {
    return null;
  }

  return (
    <Link
      className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-accent px-3 text-accent-foreground transition-colors duration-150 ease-out hover:bg-accent/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      href="/wallet"
    >
      <span className="flex size-5 items-center justify-center rounded-full bg-warning-subtle text-warning">
        <Leaf aria-hidden="true" className="size-3.5" />
      </span>
      <EcoPointsAmount amount={balance} className="text-accent-foreground" />
      <span className="font-mono text-body font-medium tabular-nums">EP</span>
    </Link>
  );
}

function NotificationLink({ unreadCount }: Readonly<{ unreadCount: number }>) {
  return (
    <Link
      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
      className="relative inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      href="/notifications"
    >
      <Bell aria-hidden="true" className="size-5" />
      {unreadCount > 0 ? (
        <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-subtle px-1 text-caption font-medium text-danger">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      ) : null}
    </Link>
  );
}

function UserShellFallback({
  children,
  description,
  onRetry,
}: Readonly<{
  children: ReactNode;
  description: string;
  onRetry: () => void;
}>) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState description={description} onRetry={onRetry} />
      </div>
      <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pb-24 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export function AppShell({ children }: AppShellProps) {
  const profile = useMe();
  const router = useRouter();
  const walletEnabled =
    profile.data?.role === "USER" &&
    Boolean(profile.data.onboardedAt) &&
    profile.data.capabilities.includes("wallet");
  const wallet = useWallet(walletEnabled);
  usePostHogIdentity(profile.data);
  useSessionStart(profile.data);
  const pathname = usePathname() ?? "/home";
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (profile.error instanceof MeApiError && profile.error.status === 401) {
      router.replace(signInUrl(pathname === "/log" ? "/log" : undefined));
    }
  }, [pathname, profile.error, router]);

  if (profile.isPending) {
    return (
      <>
        <OfflineBanner />
        <ShellLoading kind="user">{children}</ShellLoading>
      </>
    );
  }

  if (profile.error instanceof MeApiError && profile.error.status === 401) {
    return (
      <>
        <OfflineBanner />
        <ShellLoading kind="user">{children}</ShellLoading>
      </>
    );
  }

  if (profile.isError || !profile.data) {
    return (
      <>
        <OfflineBanner />
        <UserShellFallback
          description="We couldn’t load your EcoMate account. Check your connection and try again."
          onRetry={() => void profile.refetch()}
        >
          {children}
        </UserShellFallback>
      </>
    );
  }

  if (profile.data.role !== "USER") {
    return (
      <>
        <OfflineBanner />
        <UserShellFallback
          description="Open the area available to your account and try again."
          onRetry={() => void profile.refetch()}
        >
          {children}
        </UserShellFallback>
      </>
    );
  }

  const member = profile.data;
  const walletBalance = member.capabilities.includes("wallet")
    ? (wallet.data?.pages[0]?.balance ?? null)
    : null;
  const navItems = getUserNavigation(member.capabilities);
  const { primaryItems, moreItems } = splitMobileNavigation(navItems);
  const hasMoreItems = moreItems.length > 0;
  const pageTitle = navItems.find((item) => isNavigationItemActive(pathname, item.href))?.label ?? "EcoMate";

  return (
    <>
      <OfflineBanner />
      <div className={`min-h-dvh bg-background ${sidebarCollapsed ? "lg:pl-16" : "lg:pl-60"}`}>
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-card transition-[width] duration-150 ease-out lg:flex ${sidebarCollapsed ? "w-16" : "w-60"}`}
      >
        <div
          className={`flex h-14 items-center justify-between border-b border-border ${sidebarCollapsed ? "gap-1 px-1" : "gap-2 px-3"}`}
        >
          <Link aria-label="EcoMate home" className="flex min-w-0 items-center gap-2" href="/home">
            <span
              className={`flex shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground ${sidebarCollapsed ? "size-6" : "size-8"}`}
            >
              <Leaf aria-hidden="true" className={sidebarCollapsed ? "size-4" : "size-5"} />
            </span>
            {!sidebarCollapsed ? <span className="truncate text-h3 font-semibold text-foreground">EcoMate</span> : null}
          </Link>
          <Button
            aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
            className={sidebarCollapsed ? "size-7" : "shrink-0"}
            size="icon-sm"
            variant="ghost"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          >
            {sidebarCollapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}
          </Button>
        </div>

        <nav className="min-h-0 flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {navItems.map((item) => (
            <UserNavigationLink
              key={item.href}
              collapsed={sidebarCollapsed}
              item={item}
              pathname={pathname}
            />
          ))}
        </nav>

        <div className="flex shrink-0 flex-col gap-2 border-t border-border p-3">
          <div className="flex items-center gap-3">
            <UserButton />
            {!sidebarCollapsed ? (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-body font-semibold text-foreground">
                  {member.displayName ?? "EcoMate member"}
                </span>
                <span className="text-caption text-muted-foreground">Account and settings</span>
              </div>
            ) : null}
          </div>
          <SignOutButton redirectUrl="/">
            <Button
              aria-label={sidebarCollapsed ? "Log out" : undefined}
              className={`w-full ${sidebarCollapsed ? "justify-center px-0" : "justify-start"}`}
              size={sidebarCollapsed ? "icon" : "sm"}
              variant="ghost"
            >
              <LogOut aria-hidden="true" />
              {!sidebarCollapsed ? <span>Log out</span> : null}
            </Button>
          </SignOutButton>
        </div>
      </aside>

      <div>
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6 lg:px-8">
          <Link aria-label="EcoMate home" className="inline-flex items-center gap-2 lg:hidden" href="/home">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Leaf aria-hidden="true" className="size-5" />
            </span>
            <span className="text-h3 font-semibold text-foreground">EcoMate</span>
          </Link>
          <h2 className="hidden min-w-0 flex-1 truncate text-body font-semibold text-foreground lg:block">
            {pageTitle}
          </h2>
          <div className="flex shrink-0 items-center gap-2">
            <EcoPointsChip balance={walletBalance} />
            <NotificationLink unreadCount={member.unreadCount} />
            <span className="lg:hidden">
              <UserButton />
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-6 pb-24 sm:px-6 md:py-8 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>

      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-20 flex h-16 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {primaryItems.map((item) => {
          const Icon = item.icon;
          const active = isNavigationItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-1 text-caption transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "text-foreground" : "text-muted-foreground"}`}
              href={item.href}
            >
              <span className={`flex size-8 items-center justify-center rounded-full ${active ? "bg-accent text-accent-foreground" : ""}`}>
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
        {hasMoreItems ? (
          <button
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            aria-label="More navigation"
            className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-1 text-caption transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${moreItems.some((item) => isNavigationItemActive(pathname, item.href)) ? "text-foreground" : "text-muted-foreground"}`}
            type="button"
            onClick={() => setMoreOpen(true)}
          >
            <span className="flex size-8 items-center justify-center rounded-full">
              <Ellipsis aria-hidden="true" className="size-5" />
            </span>
            <span>More</span>
          </button>
        ) : null}
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom">
          <SheetHeader className="p-4">
            <SheetTitle>More</SheetTitle>
          </SheetHeader>
          <nav aria-label="More navigation" className="flex flex-col gap-1 px-4 pb-4">
            {moreItems.map((item) => (
              <UserNavigationLink
                key={item.href}
                item={item}
                pathname={pathname}
                onNavigate={() => setMoreOpen(false)}
              />
            ))}
          </nav>
        </SheetContent>
      </Sheet>
      </div>
    </>
  );
}