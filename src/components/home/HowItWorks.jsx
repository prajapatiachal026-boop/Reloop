import { ClipboardCheck, FileCheck2, PackagePlus, Presentation, Waypoints } from "lucide-react";

export const howItWorksSteps = [
  {
    icon: PackagePlus,
    title: "Register your product",
    body: "Add the brand, model, purchase date and warranty. RELOOP creates a digital passport for it.",
  },
  {
    icon: ClipboardCheck,
    title: "Choose the service",
    body: "Repair, maintenance, resale valuation or recycling — pick what the product needs right now.",
  },
  {
    icon: Waypoints,
    title: "Connect with a partner",
    body: "See verified partners near you who support your product category and the service you need.",
  },
  {
    icon: FileCheck2,
    title: "Approve the quote",
    body: "Review the inspection and quotation first. Nothing proceeds until you approve the amount.",
  },
  {
    icon: Presentation,
    title: "Track the full history",
    body: "Every update is logged on the product passport, from service dates to resale and recycling.",
  },
];

export default function HowItWorks() {
  return (
    <section className="rl-container py-20 sm:py-28">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="rl-eyebrow">How it works</p>
          <h2 className="mt-4 text-3xl font-semibold leading-[1.15] text-primary sm:text-[2.4rem]">
            Five steps from your shelf to a second life.
          </h2>
        </div>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
          No phone calls, no haggling. RELOOP keeps the entire process — and the record of it — in one place.
        </p>
      </div>

      <ol className="relative mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
        <span
          aria-hidden="true"
          className="absolute left-0 right-0 top-[22px] hidden border-t border-dashed border-primary/25 md:block"
        />
        {howItWorksSteps.map(({ icon: Icon, title, body }, i) => (
          <li key={title} className="relative">
            <div className="flex items-center gap-3 md:block">
              <span className="relative z-10 grid h-11 w-11 place-items-center rounded-full border border-primary/15 bg-background text-primary shadow-sm">
                <Icon className="h-[1.05rem] w-[1.05rem]" strokeWidth={1.8} />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground md:mt-4 md:block">
                Step {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-3 font-heading text-[1rem] font-semibold text-foreground md:mt-2">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}