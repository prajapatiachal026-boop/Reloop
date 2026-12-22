import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check, RefreshCcw, Recycle, Settings2, Wrench } from "lucide-react";

export const Route = createFileRoute("/_site/services")({
  head: () => ({
    meta: [
      { title: "RELOOP Services — Repair, Maintenance, Resale & Recycling" },
      {
        name: "description",
        content:
          "Book verified repairs and maintenance, request a resale valuation or recycle responsibly. Every service is recorded on your product's digital passport.",
      },
    ],
  }),
  component: ServicesPage,
});

const serviceList = [
  {
    icon: Wrench,
    title: "Repair",
    lead: "Give your damaged products a second life.",
    included: [
      "Issue categories: screen, battery, charging, software, hardware and water damage",
      "Photo upload and issue description at booking",
      "Inspection notes and transparent quotation before approval",
      "Replaced parts recorded on the product's history",
    ],
    cta: "Book a repair",
    to: "/book-service",
  },
  {
    icon: Settings2,
    title: "Maintenance",
    lead: "Keep your products performing at their best.",
    included: [
      "Routine servicing, deep cleaning and health checks",
      "Preferred date and time slot selection",
      "Last service date and next recommended date",
      "In-app reminders before maintenance is due",
    ],
    cta: "Schedule maintenance",
    to: "/book-service",
  },
  {
    icon: RefreshCcw,
    title: "Resale & trade-in",
    lead: "Turn unused products into value.",
    included: [
      "Submit condition, battery health, photos and accessories",
      "An indicative estimate clearly labelled as a guide, not a guarantee",
      "Offer review and accept or reject control",
      "Ownership transfer recorded after a completed transaction",
    ],
    cta: "Start a resale request",
    to: "/resale",
  },
  {
    icon: Recycle,
    title: "Recycling",
    lead: "Dispose responsibly and reduce electronic waste.",
    included: [
      "Collection or drop-off, based on partner availability in your city",
      "Only authorised, RELOOP-verified recycling partners",
      "Status tracking from submission to completion",
      "Completion confirmation stored on the product record",
    ],
    cta: "Recycle responsibly",
    to: "/recycling",
  },
];

function ServicesPage() {
  return (
    <>
      <section className="border-b border-border/60 bg-card/50">
        <div className="rl-container py-16 sm:py-24">
          <p className="rl-eyebrow">Services</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.1] text-primary sm:text-5xl">
            Everything your product needs, at every stage.
          </h1>
          <p className="mt-5 max-w-xl text-[0.975rem] leading-relaxed text-muted-foreground">
            One record, four services. Whatever the condition of your device, there is a next step that
            keeps it in use — or retires it safely.
          </p>
        </div>
      </section>

      <section className="rl-container py-20 sm:py-24">
        <div className="grid gap-5 lg:grid-cols-2">
          {serviceList.map(({ icon: Icon, title, lead, included, cta, to }) => (
            <article key={title} className="rl-surface flex flex-col p-8 sm:p-10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Icon className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <h2 className="mt-6 font-heading text-xl font-semibold text-primary">{title}</h2>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-foreground/80">{lead}</p>
              <ul className="mt-6 space-y-2.5">
                {included.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to={to}
                className="mt-8 inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/20 px-5 py-2.5 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                {cta} <ArrowUpRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-[1.75rem] border border-primary/12 bg-card p-8 sm:p-10">
          <h2 className="font-heading text-xl font-semibold text-primary">
            Every service is added to the product passport
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Service dates, partner details, quotations and outcomes stay with the product — so the next
            owner, the next technician or your own insurance claim has the full picture.
          </p>
        </div>
      </section>
    </>
  );
}