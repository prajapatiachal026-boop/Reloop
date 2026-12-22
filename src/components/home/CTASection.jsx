import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

export default function CTASection() {
  return (
    <section className="rl-container rl-section">
      <Reveal className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#123329_0%,#1c4a3e_48%,#2c5c4c_100%)] px-7 py-14 text-primary-foreground sm:px-14 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#A6C98B]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full border border-primary-foreground/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full border border-primary-foreground/[0.07]"
        />

        <div className="relative flex flex-col items-start gap-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary-foreground/80">
              <Sparkles className="h-3.5 w-3.5" /> Free to start
            </span>
            <h2 className="mt-6 text-[2rem] font-semibold leading-[1.1] sm:text-[2.85rem]">
              Your Next Product Journey Starts Here.
            </h2>
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-primary-foreground/75">
              Join RELOOP and make every product purchase a smarter long-term investment.
            </p>
          </div>

          <Link
            to="/register"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-background px-7 py-4 text-sm font-semibold text-primary transition hover:bg-background/90 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.7)]"
          >
            Get Started Today
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}