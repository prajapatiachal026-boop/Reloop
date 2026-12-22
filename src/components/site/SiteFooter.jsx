import { Link } from "@tanstack/react-router";
import { Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import WhatsAppButton from "@/components/site/WhatsAppButton";

const columns = [
  {
    title: "Services",
    links: [
      { label: "Repair", to: "/services" },
      { label: "Maintenance", to: "/services" },
      { label: "Resale & trade-in", to: "/services" },
      { label: "Recycling", to: "/services" },
    ],
  },
  {
    title: "Customer support",
    links: [
      { label: "How it works", to: "/how-it-works" },
      { label: "Contact us", to: "/contact" },
      { label: "Support centre", to: "/contact" },
      { label: "Partner with RELOOP", to: "/register-partner" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About RELOOP", to: "/about" },
      { label: "Sustainability", to: "/sustainability" },
      { label: "Privacy policy", to: "/privacy" },
      { label: "Terms & conditions", to: "/terms" },
    ],
  },
];

const socials = [
  { label: "Instagram", href: "https://www.instagram.com/", icon: Instagram },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: Linkedin },
  { label: "YouTube", href: "https://www.youtube.com/", icon: Youtube },
];

export default function SiteFooter() {
  return (
    <footer className="mt-4 bg-primary text-primary-foreground">
      <div className="rl-container py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2.2fr]">
          <div>
            <Link to="/" className="inline-flex" aria-label="RELOOP home">
              <span className="rounded-2xl bg-primary-foreground/95 px-3 py-2">
                <Logo />
              </span>
            </Link>
            <p className="mt-5 max-w-xs font-heading text-lg font-medium leading-snug text-primary-foreground">
              Every product deserves a second life.
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-foreground/70">
              RELOOP is a product lifecycle platform built for India — one digital record, verified
              service partners and responsible end-of-life care for everything you own.
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-primary-foreground/25 text-primary-foreground/80 transition hover:border-primary-foreground/60 hover:text-primary-foreground"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
            <WhatsAppButton variant="secondary" className="mt-4" />
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary-foreground/60">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-primary-foreground/80 transition hover:text-primary-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-4 border-t border-primary-foreground/15 pt-8 text-sm text-primary-foreground/75 sm:grid-cols-3">
          <p className="flex items-center gap-2">
            <Mail className="h-4 w-4 shrink-0" /> support@reloop.in
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0" /> +91 80 4000 0000
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" /> Bengaluru, Karnataka, India
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} RELOOP. All rights reserved.</p>
          <div className="flex gap-5">
            <Link to="/privacy" className="transition hover:text-primary-foreground">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition hover:text-primary-foreground">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}