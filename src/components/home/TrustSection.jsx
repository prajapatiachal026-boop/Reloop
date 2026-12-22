import Reveal from "@/components/ui/Reveal";
import { ClipboardList, Handshake, ReceiptText, Sprout } from "lucide-react";

const features = [
  {
    icon: ClipboardList,
    title: "One Digital Product Passport",
    body: "Purchase details, warranty, services and ownership changes held together under a single RELOOP product ID.",
    meta: "Lifetime record",
  },
  {
    icon: Handshake,
    title: "Verified Service Partners",
    body: "Every technician, reseller and recycler is document-checked before a single request reaches them.",
    meta: "Document checked",
  },
  {
    icon: ReceiptText,
    title: "Transparent Service Experience",
    body: "Inspect first, quote second, approve third. Nothing proceeds and nothing is charged without your approval.",
    meta: "Approve before work",
  },
  {
    icon: Sprout,
    title: "Sustainable Product Lifecycle",
    body: "Longer life, smarter resale and authorised end-of-life handling — the value stays in circulation.",
    meta: "Circular by design",
  },
];

export default function TrustSection() {
  return (
    <section className="rl-container rl-section" aria-labelledby="trust-heading">
      <Reveal className="max-w-2xl">
        <p className="rl-eyebrow rl-eyebrow-dot">Why RELOOP</p>
        <h2 id="trust-heading" className="mt-4 text-[2rem] font-semibold leading-[1.1] text-primary sm:text-[2.6rem]">
          One platform. Every stage of your product&rsquo;s journey.
        </h2>
        <p className="mt-4 max-w-xl text-[0.975rem] leading-relaxed text-muted-foreground">
          A repair booking is a moment. RELOOP is built for the years around it — the servicing you forget,
          the warranty you lose track of and the resale value nobody tells you about.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, body, meta }, index) => (
          <Reveal
            key={title}
            delay={index * 70}
            className="group rl-card relative flex flex-col overflow-hidden p-6"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-secondary/50 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
            />
            <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground transition-transform duration-500 group-hover:-translate-y-0.5">
              <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.7} />
            </span>
            <h3 className="relative mt-6 font-heading text-[1.0625rem] font-semibold leading-snug text-foreground">
              {title}
            </h3>
            <p className="relative mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
            <p className="relative mt-5 border-t border-border/70 pt-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/80">
              {meta}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}