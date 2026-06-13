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

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <div className="overflow-x-clip" style={{ background: "var(--space-950)" }}>
        <MarketingHeader />
        <main>
          {/* ① Dark hero with product artifact */}
          <Hero />

          {/* ② Pinned scroll storytelling — 600vh, 6 acts */}
          <div id="story">
            <ScrollStory />
          </div>

          {/* ③ 8-card horizontal features — dark, 700vh */}
          <div id="features">
            <FeaturesScroll />
          </div>

          {/* ④ Platform — Telegram + Web dark split */}
          <Platform />

          {/* ⑤ How it works — light section */}
          <HowItWorks />

          {/* ⑥ FAQ */}
          <FAQ />

          {/* ⑦ Pricing + cinematic dark CTA */}
          <FinalCTA />
        </main>
        <MarketingFooter />
      </div>
    </SmoothScrollProvider>
  );
}
