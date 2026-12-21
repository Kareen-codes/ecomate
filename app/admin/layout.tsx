import type { JSX, ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type AdminLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function AdminLayout({ children }: AdminLayoutProps): JSX.Element {
  return <AdminShell>{children}</AdminShell>;
}