import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { Hero } from "@/components/landing/hero";
import { ScrollStory } from "@/components/landing/scroll-story";
import { FeaturesScroll } from "@/components/landing/features-scroll";
import { Platform } from "@/components/landing/platform";
import { HowItWorks } from "@/components/landing/how-it-works";
import { FAQ } from "@/components/landing/faq";
import { FinalCTA } from "@/components/landing/final-cta";
import { SmoothScrollProvider } from "@/components/ui/smooth-scroll";

export default function LandingPage() {
  return (
    <SmoothScrollProvider>
      <div className="overflow-x-clip" style={{ background: "var(--space-950)" }}>
        <MarketingHeader />
        <main>
          <Hero />

          <div id="story">
            <ScrollStory />
          </div>

          <div id="features">
            <FeaturesScroll />
          </div>

          <Platform />

          <HowItWorks />

          <FAQ />

          <FinalCTA />
        </main>
        <MarketingFooter />
      </div>
    </SmoothScrollProvider>
  );
}
