import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import type { JSX } from "react";

export default function SurveyLoading(): JSX.Element {
  return <ProtectedPageLoading />;
}