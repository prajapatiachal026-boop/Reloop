import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Leaf, PackageCheck, Recycle, RefreshCcw, Wrench } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const figure = (value) => (typeof value === "number" ? value.toLocaleString("en-IN") : "—");

export default function SustainabilitySection({ stats }) {
  const data = stats ?? {};
  const counters = [
    { icon: PackageCheck, label: "Products registered", value: data.products },
    { icon: Wrench, label: "Services completed", value: data.services },
    { icon: RefreshCcw, label: "Products resold", value: data.resold },
    { icon: Recycle, label: "Products recycled", value: data.recycled },
  ];
  const total = counters.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground" aria-labelledby="sustain-heading">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(42% 46% at 12% 6%, rgba(166,201,139,0.26) 0%, transparent 70%), radial-gradient(38% 40% at 92% 92%, rgba(166,201,139,0.18) 0%, transparent 72%)",
        }}
      />
      <div className="rl-container rl-section relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-16">
          <Reveal>
            <p className="rl-eyebrow text-primary-foreground/60">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#A6C98B]" /> Sustainability
            </p>
            <h2 id="sustain-heading" className="mt-4 text-[2rem] font-semibold leading-[1.08] sm:text-[2.7rem]">
              Technology That Keeps Value in Circulation.
            </h2>
            <p className="mt-5 max-w-lg text-[0.975rem] leading-relaxed text-primary-foreground/75">
              Every repair delays a replacement. Every resale passes on a working product. Every kilogram
              recycled keeps hazardous material out of a landfill. RELOOP makes each of those choices the
              easy one.
            </p>

            <ul className="mt-8 space-y-4">
              {[
                {
                  icon: Wrench,
                  title: "Longer product lifespans",
                  body: "Condition tracking and service records make an old product worth keeping — and worth trusting.",
                },
                {
                  icon: RefreshCcw,
                  title: "Reuse instead of replacement",
                  body: "Pre-owned devices change hands with their full history attached, so buyers know what they get.",
                },
                {
                  icon: Recycle,
                  title: "Responsible recycling",
                  body: "Collected through authorised recyclers, with the handover confirmed on the product record.",
                },
              ].map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-3.5">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-primary-foreground/20 bg-primary-foreground/10">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="font-heading text-[0.9375rem] font-medium">{title}</p>
                    <p className="mt-0.5 max-w-sm text-sm leading-relaxed text-primary-foreground/65">{body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              to="/sustainability"
              className="mt-9 inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/25 px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:border-primary-foreground/60 hover:bg-primary-foreground/10"
            >
              Our approach to sustainability <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-[1.75rem] border border-primary-foreground/15 bg-primary-foreground/[0.07] p-6 backdrop-blur-sm sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-primary-foreground/55">
                    Live platform figures
                  </p>
                  <p className="mt-2 font-heading text-lg font-medium leading-snug">
                    Counted from real RELOOP records
                  </p>
                </div>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#A6C98B]/20 text-[#DCECC8]">
                  <Leaf className="h-4 w-4" strokeWidth={1.9} />
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {counters.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-primary-foreground/12 bg-primary-foreground/[0.06] p-4 transition hover:border-primary-foreground/25 hover:bg-primary-foreground/[0.1]"
                  >
                    <Icon className="h-4 w-4 text-[#C6DFAE]" strokeWidth={1.9} />
                    <p className="rl-num mt-3 font-heading text-[1.9rem] font-semibold leading-none">
                      {figure(value)}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-primary-foreground/60">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-5 border-t border-primary-foreground/15 pt-4 text-xs leading-relaxed text-primary-foreground/55">
                {total === 0
                  ? "Our counters start at zero. Every product registered, serviced, resold or recycled moves them."
                  : "These figures update as products are registered, serviced, resold and recycled across RELOOP."}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}