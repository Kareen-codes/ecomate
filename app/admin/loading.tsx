import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import type { JSX } from "react";

export default function AdminLoading(): JSX.Element {
  return <ProtectedPageLoading kind="admin-content" />;
}