import Link from "next/link";
import type { JSX } from "react";
import { BrandMark } from "@/components/landing/BrandMark";

const navigation = [
  { href: "#challenges", label: "Challenges" },
  { href: "#benefits", label: "EcoPoints" },
  { href: "#art", label: "Art Auction" },
  { href: "#partners", label: "Partners" },
];

export function LandingHeader(): JSX.Element {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link aria-label="EcoMate home" className="shrink-0" href="/">
          <BrandMark />
        </Link>
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {navigation.map((item) => (
            <Link
              className="text-caption font-medium text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href={item.href}
              key={item.label}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-card px-3 text-caption font-medium text-foreground transition-colors duration-150 ease-out hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4"
            href="/sign-in"
          >
            Sign in
          </Link>
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-3 text-caption font-semibold text-primary-foreground transition-colors duration-150 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4"
            href="/sign-up"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}