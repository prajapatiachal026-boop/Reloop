import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  PlayCircle,
  Recycle,
  RefreshCcw,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import "./hero.css";

const products = [
  {
    key: "phone",
    className: "rl-stage-product p-phone",
    alt: "Smartphone registered on RELOOP",
    src: "https://media.base44.com/images/public/6af40ce6dda02c51013d5581/ba3682bde_generated_image.png",
  },
  {
    key: "laptop",
    className: "rl-stage-product p-laptop",
    alt: "Laptop registered on RELOOP",
    src: "https://media.base44.com/images/public/6af40ce6dda02c51013d5581/dae791966_generated_image.png",
  },
  {
    key: "home",
    className: "rl-stage-product p-home",
    alt: "Home appliance registered on RELOOP",
    src: "https://media.base44.com/images/public/6af40ce6dda02c51013d5581/2d3109a4b_generated_image.png",
  },
];

const nodes = [
  { label: "Register", icon: ClipboardList, style: { left: "50%", top: "6%" } },
  { label: "Maintain", icon: ShieldCheck, style: { left: "88%", top: "31%" } },
  { label: "Repair", icon: Wrench, style: { left: "79%", top: "79%" }, active: true },
  { label: "Resell", icon: RefreshCcw, style: { left: "21%", top: "79%" } },
  { label: "Recycle", icon: Recycle, style: { left: "12%", top: "31%" } },
];

const proof = [
  { icon: BadgeCheck, label: "Verified partners" },
  { icon: ClipboardList, label: "One digital passport" },
  { icon: ShieldCheck, label: "No work without approval" },
];

export default function Hero() {
  return (
    <section className="rl-hero" aria-label="RELOOP — every product deserves a second life">
      <div className="rl-container rl-hero-inner">
        <div className="rl-hero-copy">
          <span className="rl-hero-eyebrow">
            <span className="rl-hero-dot" />
            Product lifecycle platform · India
          </span>

          <h1 className="rl-hero-title">
            Give Every Product a <em>Better Tomorrow.</em>
          </h1>

          <p className="rl-hero-lead">
            Repair it. Maintain it. Resell it. Recycle it. RELOOP brings every stage of your product&rsquo;s
            journey together in one intelligent ecosystem.
          </p>

          <div className="rl-hero-actions">
            <Link to="/services" className="rl-cta rl-cta-solid">
              Explore RELOOP
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/how-it-works" className="rl-cta rl-cta-ghost">
              <PlayCircle className="h-4 w-4" />
              Discover How It Works
            </Link>
          </div>

          <div className="rl-hero-proof">
            {proof.map(({ icon: Icon, label }) => (
              <span key={label}>
                <Icon strokeWidth={1.9} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="rl-stage" aria-hidden="true">
          <div className="rl-stage-rings">
            <span className="rl-stage-ring ring-3" />
            <span className="rl-stage-ring ring-1" />
            <span className="rl-stage-ring ring-2" />
          </div>

          <div className="rl-stage-products">
            {products.map((product) => (
              <div key={product.key} className={product.className}>
                <Image src={product.src} alt={product.alt} className="h-full w-full" fittingType="fill" />
              </div>
            ))}
          </div>

          {nodes.map(({ label, icon: Icon, style, active }) => (
            <span
              key={label}
              className={`rl-stage-node${active ? " is-active" : ""}`}
              style={{ ...style, transform: "translate(-50%, -50%)" }}
            >
              <Icon strokeWidth={1.9} />
              {label}
            </span>
          ))}

          <span className="rl-stage-tag">
            <ShieldCheck strokeWidth={2.2} /> Warranty active
          </span>
          <span className="rl-stage-caption">One product · one continuous record</span>
        </div>
      </div>
    </section>
  );
}