import { ClipboardList, FlaskConical, MessageSquare, Target, type LucideIcon } from "lucide-react";

export type AdminNavItem = Readonly<{
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: "reviewQueue" | "appeals";
}>;

export type AdminNavGroup = Readonly<{
  label: string;
  items: readonly AdminNavItem[];
}>;

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    label: "Moderation",
    items: [
      { label: "Review queue", href: "/admin/review", icon: ClipboardList, badge: "reviewQueue" },
      { label: "Appeals", href: "/admin/appeals", icon: MessageSquare, badge: "appeals" },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Challenges", href: "/admin/challenges", icon: Target },
      { label: "Study and export", href: "/admin/study", icon: FlaskConical },
    ],
  },
];

export function isAdminNavigationItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}