import { ArtFeatureSection } from "@/components/landing/ArtFeatureSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { IntroSection } from "@/components/landing/IntroSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { PartnersSection } from "@/components/landing/PartnersSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import type { JSX } from "react";

export default function Home(): JSX.Element {
  return (
    <>
      <LandingHeader />
      <main className="flex-1">
        <HeroSection />
        <IntroSection />
        <ArtFeatureSection />
        <BenefitsSection />
        <PartnersSection />
        <TestimonialsSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </>
  );
}
