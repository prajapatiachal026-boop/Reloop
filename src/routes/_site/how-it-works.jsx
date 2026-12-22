import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check, PackagePlus } from "lucide-react";
import { howItWorksSteps } from "@/components/home/HowItWorks";

export const Route = createFileRoute("/_site/how-it-works")({
  head: () => ({
    meta: [
      { title: "How RELOOP Works — From Registration to Recycling" },
      {
        name: "description",
        content:
          "Register a product, choose a service, connect with a verified partner, approve the quotation and track the entire history on RELOOP.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const details = [
  [
    "Add your product once",
    "Brand, model, serial number, purchase date, price, warranty and invoice — stored against a unique RELOOP ID.",
  ],
  [
    "Pick what it needs",
    "Repair with an issue category, scheduled maintenance, a resale valuation, or responsible recycling.",
  ],
  [
    "Verified partners only",
    "Partners are approved by the RELOOP team and matched by city, product category and service offered.",
  ],
  [
    "You approve the money",
    "The partner inspects and quotes. Nothing moves forward — and no payment is taken — until you approve.",
  ],
  [
    "History stays with the product",
    "Every repair, part replacement, service date and ownership change is logged on the passport.",
  ],
];

function HowItWorksPage() {
  return (
    <>
      <section className="border-b border-border/60 bg-card/50">
        <div className="rl-container py-16 sm:py-24">
          <p className="rl-eyebrow">How it works</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.1] text-primary sm:text-5xl">
            A single loop for the whole life of your product.
          </h1>
          <p className="mt-5 max-w-xl text-[0.975rem] leading-relaxed text-muted-foreground">
            RELOOP is built so that the moment after you buy something is as organised as the moment you
            need to get it fixed.
          </p>
        </div>
      </section>

      <section className="rl-container py-20 sm:py-24">
        <div className="space-y-4">
          {howItWorksSteps.map(({ icon: Icon, title, body }, i) => (
            <article key={title} className="rl-surface grid gap-6 p-7 sm:grid-cols-[auto_1fr_1fr] sm:items-start sm:p-9">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/[0.07] text-primary">
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <span className="font-heading text-xs font-semibold tracking-[0.2em] text-muted-foreground">
                  STEP {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h2 className="font-heading text-xl font-semibold text-primary">{title}</h2>
              <div>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-foreground/80">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
                  {details[i][1]}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <div className="rl-surface p-8">
            <h3 className="font-heading text-lg font-semibold text-primary">For customers</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Create an account, register your products and book your first service in minutes.
            </p>
            <Link
              to="/register"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
            >
              Create your account <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="rl-surface p-8">
            <h3 className="font-heading text-lg font-semibold text-primary">For service partners</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Apply to join as a verified repair, maintenance or recycling partner. Applications are
              reviewed by the RELOOP team.
            </p>
            <Link
              to="/register-partner"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
            >
              Apply as a partner <PackagePlus className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}