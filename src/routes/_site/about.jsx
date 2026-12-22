import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Compass, Handshake, Leaf } from "lucide-react";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About RELOOP — Product Lifecycle Management for India" },
      {
        name: "description",
        content:
          "RELOOP is building a circular economy for consumer technology in India — one digital product record, verified service partners and responsible end-of-life care.",
      },
    ],
  }),
  component: AboutPage,
});

const pillars = [
  {
    icon: Compass,
    title: "A record, not a receipt",
    body: "Consumers lose invoices, warranties and service history within a year of buying. RELOOP makes that history permanent and portable.",
  },
  {
    icon: Handshake,
    title: "Verified partners, matched fairly",
    body: "Repair shops, service centres, resellers and recyclers apply to join. Only document-verified businesses are approved, and customers choose who works on their product.",
  },
  {
    icon: Leaf,
    title: "Second life by default",
    body: "Repair and maintenance come before replacement. Resale comes before disposal. Recycling is the final, responsible step — never the first.",
  },
];

function AboutPage() {
  return (
    <>
      <section className="border-b border-border/60 bg-card/50">
        <div className="rl-container py-16 sm:py-24">
          <p className="rl-eyebrow">About us</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.1] text-primary sm:text-5xl">
            We are building the missing layer between buying a product and living with it.
          </h1>
          <p className="mt-6 max-w-2xl text-[0.975rem] leading-relaxed text-muted-foreground">
            RELOOP is a product lifecycle platform. We connect customers, verified service partners and
            authorised recyclers around one shared, structured record of every product — so that repair,
            maintenance, resale and recycling stop being separate errands and become one continuous
            system.
          </p>
        </div>
      </section>

      <section className="rl-container py-20 sm:py-24">
        <div className="grid gap-5 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rl-surface p-8">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/[0.07] text-primary">
                <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.8} />
              </span>
              <h2 className="mt-6 font-heading text-lg font-semibold text-primary">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rl-surface p-8 sm:p-10">
            <h2 className="font-heading text-xl font-semibold text-primary">How we work</h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
              <p>
                Every customer gets a private account. Products, service requests, quotations, resale
                offers and recycling records are stored against your account and only visible to you,
                the assigned partner and RELOOP administrators.
              </p>
              <p>
                Partners see only the jobs assigned to them — never another customer&apos;s history. Our
                administrators review partner applications, verify documents and monitor service quality.
              </p>
              <p>
                Quotations always require your approval. Payments are shown with full breakdowns, and no
                transaction is marked paid unless a real payment has been recorded.
              </p>
            </div>
          </div>
          <div className="rl-surface flex flex-col justify-between bg-primary p-8 text-primary-foreground sm:p-10">
            <div>
              <h2 className="font-heading text-xl font-semibold">Work with RELOOP</h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">
                Repair businesses, service centres, resale partners and authorised recyclers can apply to
                join the network. Applications are reviewed before activation.
              </p>
            </div>
            <Link
              to="/register-partner"
              className="mt-8 inline-flex w-fit items-center gap-1.5 rounded-full bg-background px-5 py-3 text-sm font-semibold text-primary transition hover:bg-background/90"
            >
              Partner application <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}