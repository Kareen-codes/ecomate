import Link from "next/link";
import type { JSX } from "react";
import { BrandMark } from "@/components/landing/BrandMark";

const links = [
  { href: "#challenges", label: "Challenges" },
  { href: "#art", label: "Art Auction" },
  { href: "#partners", label: "Partners" },
];

export function LandingFooter(): JSX.Element {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row lg:px-8">
        <Link aria-label="EcoMate home" href="/">
          <BrandMark />
        </Link>
        <p className="text-caption font-medium text-foreground">
          Every action counts. Built for a cleaner planet.
        </p>
        <nav aria-label="Footer navigation" className="flex items-center gap-4">
          {links.map((link) => (
            <Link
              className="text-caption text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href={link.href}
              key={link.label}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}