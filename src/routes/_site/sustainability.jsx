import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, BatteryCharging, Droplets, Recycle, ShieldAlert, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_site/sustainability")({
  head: () => ({
    meta: [
      { title: "Sustainability at RELOOP — Responsible E-Waste in India" },
      {
        name: "description",
        content:
          "Electronic waste is one of the fastest growing waste streams. Learn how RELOOP keeps products in use longer and routes what cannot be repaired to authorised recyclers.",
      },
    ],
  }),
  component: SustainabilityPage,
});

const approach = [
  {
    icon: BatteryCharging,
    title: "Keep it in use",
    body: "Repair and maintenance come first. A battery replacement or a servicing cycle adds years to a device that would otherwise be replaced.",
  },
  {
    icon: Recycle,
    title: "Recover value",
    body: "Resale moves working products to a second owner instead of a cupboard, so the resources already spent in manufacturing keep delivering value.",
  },
  {
    icon: ShieldAlert,
    title: "Handle hazards properly",
    body: "Batteries, circuit boards and screens contain materials that must never enter household waste. Recycling partners are authorised to process them.",
  },
  {
    icon: Trash2,
    title: "Close the loop",
    body: "Every recycling request is tracked from collection to completion, and the outcome is recorded on the product's passport.",
  },
];

const guidelines = [
  "Never put batteries, chargers or circuit boards in household bins.",
  "Delete your personal data and sign out of accounts before handing over a device.",
  "Remove SIM and memory cards, and keep the charger with the device if it is being collected.",
  "Do not puncture, crush or burn batteries — damaged cells are a fire risk.",
  "Use only authorised collection channels; informal dismantling exposes workers to toxic materials.",
];

function SustainabilityPage() {
  return (
    <>
      <section className="border-b border-border/60 bg-card/50">
        <div className="rl-container py-16 sm:py-24">
          <p className="rl-eyebrow">Sustainability</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.1] text-primary sm:text-5xl">
            The most sustainable device is the one you keep using.
          </h1>
          <p className="mt-6 max-w-2xl text-[0.975rem] leading-relaxed text-muted-foreground">
            Electronic waste is one of the fastest-growing waste streams in the world, and a large share of
            it is still handled informally. RELOOP exists to change the default: repair before replace,
            resell before store away, recycle before discard.
          </p>
        </div>
      </section>

      <section className="rl-container py-20 sm:py-24">
        <div className="grid gap-5 sm:grid-cols-2">
          {approach.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rl-surface p-8">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.8} />
              </span>
              <h2 className="mt-6 font-heading text-lg font-semibold text-primary">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="rl-surface p-8 sm:p-10">
            <h2 className="font-heading text-xl font-semibold text-primary">
              How we report our numbers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              RELOOP only reports activity that exists in its own records: products repaired, products
              resold, products recycled and service requests completed. Every figure on this page is
              calculated from completed platform records — never estimated, never invented. Where a number
              is an estimate or a projection, it is labelled as one.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              As the platform grows, this page will show live counts from registered activity, so the
              environmental impact of the RELOOP community is visible to everyone.
            </p>
            <Link
              to="/register"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
            >
              Register a product and start the loop <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rl-surface p-8 sm:p-10">
            <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-primary">
              <Droplets className="h-5 w-5 text-primary/70" /> Before you hand over a device
            </h2>
            <ul className="mt-5 space-y-3">
              {guidelines.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}