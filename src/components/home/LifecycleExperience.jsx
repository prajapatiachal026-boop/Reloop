import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardList,
  Recycle,
  RefreshCcw,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const stages = [
  {
    key: "register",
    label: "Register",
    icon: ClipboardList,
    title: "It starts with a passport",
    body: "Add the brand, model, purchase date and warranty. RELOOP creates a unique product ID that carries the product's entire story — and belongs to you.",
    cta: "Create a passport",
    to: "/register",
  },
  {
    key: "maintain",
    label: "Maintain",
    icon: ShieldCheck,
    title: "Care keeps it performing",
    body: "Scheduled servicing, warranty reminders and partner matches by product category and city. The small things that quietly extend a product's life.",
    cta: "Schedule maintenance",
    to: "/book-service",
    search: { type: "maintenance" },
  },
  {
    key: "repair",
    label: "Repair",
    icon: Wrench,
    title: "Problems get fixed properly",
    body: "Describe the fault, attach photos and pick a verified partner. Inspect, quote, approve — every step recorded on the product, not in a lost WhatsApp thread.",
    cta: "Book a repair",
    to: "/book-service",
    search: { type: "repair" },
  },
  {
    key: "resell",
    label: "Resell",
    icon: RefreshCcw,
    title: "Value moves forward",
    body: "Request a valuation, review the partner offer and hand over with the full service history attached. Whoever owns it next starts with the truth.",
    cta: "Request a valuation",
    to: "/resale",
  },
  {
    key: "recycle",
    label: "Recycle",
    icon: Recycle,
    title: "It retires responsibly",
    body: "When a product cannot serve any longer, RELOOP routes it to an authorised recycler, confirms collection and closes the loop on the record.",
    cta: "Recycle responsibly",
    to: "/recycling",
  },
];

const RADIUS = 41;

export default function LifecycleExperience() {
  const [activeKey, setActiveKey] = useState("repair");
  const active = stages.find((stage) => stage.key === activeKey) ?? stages[0];
  const activeIndex = stages.findIndex((stage) => stage.key === active.key);
  const ActiveIcon = active.icon;

  return (
    <section className="relative overflow-hidden border-y border-border/60 bg-card/70" id="lifecycle">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(166,201,139,0.28),transparent_75%)]"
      />
      <div className="rl-container rl-section relative">
        <Reveal className="max-w-2xl">
          <p className="rl-eyebrow rl-eyebrow-dot">The RELOOP loop</p>
          <h2 className="mt-4 text-[2rem] font-semibold leading-[1.1] text-primary sm:text-[2.6rem]">
            Register, maintain, repair, resell, recycle.
          </h2>
          <p className="mt-4 max-w-xl text-[0.975rem] leading-relaxed text-muted-foreground">
            One registered product, five connected stages. Pick a stage to see what RELOOP records there —
            and what it saves you from losing.
          </p>
        </Reveal>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          {/* Interactive ring — desktop */}
          <Reveal className="relative mx-auto hidden aspect-square w-full max-w-[27rem] lg:block">
            <span className="absolute inset-[4%] rounded-full border border-dashed border-primary/20" />
            <span className="absolute inset-[16%] rounded-full border border-primary/[0.09]" />
            <span className="absolute inset-[30%] rounded-full bg-secondary/35" />

            <div className="absolute inset-[30%] grid place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_30px_60px_-34px_rgba(24,62,53,0.9)]">
              <span className="text-center">
                <ActiveIcon className="mx-auto h-6 w-6" strokeWidth={1.6} />
                <span className="mt-2 block px-3 font-heading text-[0.8125rem] font-medium leading-tight">
                  {active.label}
                </span>
                <span className="mt-1 block text-[10px] uppercase tracking-[0.18em] text-primary-foreground/60">
                  {String(activeIndex + 1).padStart(2, "0")} / 05
                </span>
              </span>
            </div>

            {stages.map((stage, index) => {
              const angle = (-90 + index * (360 / stages.length)) * (Math.PI / 180);
              const left = 50 + RADIUS * Math.cos(angle);
              const top = 50 + RADIUS * Math.sin(angle);
              const isActive = stage.key === active.key;
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setActiveKey(stage.key)}
                  onMouseEnter={() => setActiveKey(stage.key)}
                  onFocus={() => setActiveKey(stage.key)}
                  style={{ left: `${left}%`, top: `${top}%` }}
                  aria-pressed={isActive}
                  className={cn(
                    "absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition-all duration-300",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground shadow-[0_16px_30px_-18px_rgba(24,62,53,0.9)] scale-[1.04]"
                      : "border-border bg-card text-primary hover:-translate-y-[calc(50%+2px)] hover:border-primary/40",
                  )}
                >
                  <stage.icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                  {stage.label}
                </button>
              );
            })}
          </Reveal>

          <div>
            {/* Stage selector — compact screens */}
            <div className="mb-5 flex flex-wrap gap-2 lg:hidden">
              {stages.map((stage) => (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setActiveKey(stage.key)}
                  aria-pressed={stage.key === active.key}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition",
                    stage.key === active.key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-primary",
                  )}
                >
                  <stage.icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                  {stage.label}
                </button>
              ))}
            </div>

            <Reveal className="rl-surface overflow-hidden">
              <div key={active.key} className="rl-anim-rise p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-primary">
                    <ActiveIcon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Stage {String(activeIndex + 1).padStart(2, "0")} · {active.label}
                    </p>
                    <p className="font-heading text-lg font-semibold leading-snug text-primary">
                      {active.title}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-[0.9375rem] leading-relaxed text-foreground/80">{active.body}</p>

                <div className="mt-6 flex items-center gap-3">
                  <Link
                    to={active.to}
                    search={active.search}
                    className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                  >
                    {active.cta}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/how-it-works"
                    className="text-sm font-semibold text-primary/80 transition hover:text-primary"
                  >
                    How it works
                  </Link>
                </div>
              </div>

              <div className="flex items-center gap-1.5 border-t border-border/70 bg-muted/40 px-6 py-3.5">
                {stages.map((stage, index) => (
                  <span
                    key={stage.key}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-colors duration-300",
                      index <= activeIndex ? "bg-primary/70" : "bg-primary/15",
                    )}
                  />
                ))}
                <span className="ml-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Lifecycle
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}