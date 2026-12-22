import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import TrustSection from "@/components/home/TrustSection";
import LifecycleExperience from "@/components/home/LifecycleExperience";
import ServicesPreview from "@/components/home/ServicesPreview";
import HowItWorks from "@/components/home/HowItWorks";
import SustainabilitySection from "@/components/home/SustainabilitySection";
import CTASection from "@/components/home/CTASection";
import { getPlatformImpact } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  loader: () => getPlatformImpact(),
  head: () => ({
    meta: [
      { title: "RELOOP — Every Product Deserves a Second Life" },
      {
        name: "description",
        content:
          "Repair it. Maintain it. Resell it. Recycle it. RELOOP brings every stage of your product's journey together in one intelligent ecosystem.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const stats = Route.useLoaderData();
  return (
    <>
      <Hero />
      <TrustSection />
      <LifecycleExperience />
      <ServicesPreview />
      <HowItWorks />
      <SustainabilitySection stats={stats} />
      <CTASection />
    </>
  );
}