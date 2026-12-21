import {
  Camera,
  Gift,
  Gavel,
  House,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type UserNavItem = Readonly<{
  label: string;
  href: string;
  icon: LucideIcon;
  capability?: string;
}>;

export const USER_NAV_ITEMS: readonly UserNavItem[] = [
  { label: "Home", href: "/home", icon: House },
  { label: "Log", href: "/log", icon: Camera, capability: "log" },
  { label: "Challenges", href: "/challenges", icon: Target, capability: "challenges" },
  { label: "Auction", href: "/auction", icon: Gavel, capability: "auction" },
  { label: "Wallet", href: "/wallet", icon: Wallet, capability: "wallet" },
  { label: "Rewards", href: "/rewards", icon: Gift, capability: "rewards" },
];

export function getUserNavigation(capabilities: readonly string[]): UserNavItem[] {
  return USER_NAV_ITEMS.filter(
    (item) => item.capability === undefined || capabilities.includes(item.capability),
  );
}

export function splitMobileNavigation(items: readonly UserNavItem[]): {
  primaryItems: UserNavItem[];
  moreItems: UserNavItem[];
} {
  if (items.length <= 5) {
    return { primaryItems: [...items], moreItems: [] };
  }

  return { primaryItems: items.slice(0, 4), moreItems: items.slice(4) };
}

export function isNavigationItemActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/home" && pathname.startsWith(`${href}/`));
}