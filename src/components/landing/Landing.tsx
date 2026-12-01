import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { FeaturedCatalog } from "./FeaturedCatalog";
import { Brands } from "./Brands";
import { CoreCapabilities } from "./CoreCapabilities";
import { Features } from "./Features";
import { HowItWorks } from "./HowItWorks";
import { Testimonials } from "./Testimonials";
import { Pricing } from "./Pricing";
import { CtaBanner } from "./CtaBanner";
import { Footer } from "./Footer";

export function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main>
        <Hero />
        <FeaturedCatalog />
        <Brands />
        <CoreCapabilities />
        <Features />
        <HowItWorks />
        <Testimonials />
        <Pricing />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
