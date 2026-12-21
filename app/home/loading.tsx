import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import type { JSX } from "react";

export default function HomeLoading(): JSX.Element {
  return <ProtectedPageLoading />;
}