import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, ClipboardCheck, Handshake, IndianRupee, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/register-partner")({
  head: () => ({
    meta: [
      { title: "Partner with RELOOP — Repair, Maintenance, Resale & Recycling" },
      {
        name: "description",
        content:
          "Join the RELOOP partner network as a verified repair, maintenance, resale or recycling business. Applications are reviewed before activation.",
      },
    ],
  }),
  component: RegisterPartnerPage,
});

const benefits = [
  {
    icon: ClipboardCheck,
    title: "Qualified jobs, assigned to you",
    body: "Requests arrive with the product, issue description, photos and location already captured.",
  },
  {
    icon: IndianRupee,
    title: "Clear quotations and records",
    body: "Send itemised quotations, record parts used and close jobs — all from one dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Verified partner badge",
    body: "Document verification tells customers your business is accountable, not anonymous.",
  },
  {
    icon: Handshake,
    title: "Own your customer reviews",
    body: "Customers rate completed jobs, building a track record that is visible to your business.",
  },
];

function RegisterPartnerPage() {
  return (
    <>
      <section className="border-b border-border/60 bg-card/50">
        <div className="rl-container py-16 sm:py-24">
          <p className="rl-eyebrow">Partner programme</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.1] text-primary sm:text-5xl">
            Grow your service business with RELOOP.
          </h1>
          <p className="mt-5 max-w-xl text-[0.975rem] leading-relaxed text-muted-foreground">
            Repair shops, service centres, resale partners and authorised recyclers apply to join. Every application is
            reviewed by our team before any customer request is assigned.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild className="rounded-full px-6">
              <Link to="/partner-apply">Start your application</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-6">
              <Link to="/services">See what we offer customers</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="rl-container py-16 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2">
          {benefits.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rl-surface p-7">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/[0.07] text-primary">
                <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.8} />
              </span>
              <h2 className="mt-5 font-heading text-lg font-semibold text-primary">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="rl-surface p-8">
            <h2 className="font-heading text-xl font-semibold text-primary">What we ask for</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {[
                "Business name, owner and contact details",
                "Registered business address, city and PIN code",
                "Services offered and product categories you support",
                "Business registration information",
                "Certificates or licences (uploaded privately)",
                "Years of experience",
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rl-surface bg-primary p-8 text-primary-foreground">
            <h2 className="font-heading text-xl font-semibold">How approval works</h2>
            <ol className="mt-4 space-y-3 text-sm text-primary-foreground/80">
              <li>1. Create your RELOOP account and submit the application.</li>
              <li>2. Our team reviews your documents within a few working days.</li>
              <li>3. Once approved, requests matching your city and categories appear in your dashboard.</li>
              <li>4. You accept jobs, quote, complete them and build your review record.</li>
            </ol>
            <Button asChild className="mt-6 rounded-full bg-background text-primary hover:bg-background/90">
              <Link to="/partner-apply">Apply now</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}