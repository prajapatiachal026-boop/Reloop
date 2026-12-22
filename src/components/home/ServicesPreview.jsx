import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Recycle, RefreshCcw, Settings2, Wrench } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { Image } from "@/components/ui/image";

export const services = [
  {
    key: "repair",
    icon: Wrench,
    title: "Repair",
    tagline: "Restore products instead of replacing them.",
    detail: "Screen, battery, charging, software or water damage — handled by verified technicians.",
    cta: "Book a Repair",
    to: "/book-service",
    search: { type: "repair" },
    image: "https://media.base44.com/images/public/6af40ce6dda02c51013d5581/932f8fa0f_generated_image.png",
    alt: "Technician repairing a smartphone with precision tools",
  },
  {
    key: "maintenance",
    icon: Settings2,
    title: "Maintenance",
    tagline: "Keep products working longer.",
    detail: "Scheduled servicing with reminders for the products you rely on every day.",
    cta: "Schedule Maintenance",
    to: "/book-service",
    search: { type: "maintenance" },
    image: "https://media.base44.com/images/public/6af40ce6dda02c51013d5581/607a7a4fb_generated_image.png",
    alt: "Laptop being cleaned and serviced",
  },
  {
    key: "resale",
    icon: RefreshCcw,
    title: "Resale",
    tagline: "Give pre-owned products a new owner.",
    detail: "Submit your product, review the offer and transfer ownership the right way.",
    cta: "Explore Resale",
    to: "/resale",
    image: "https://media.base44.com/images/public/6af40ce6dda02c51013d5581/a15d9ef4f_generated_image.png",
    alt: "Pre-owned devices packed for resale",
  },
  {
    key: "recycling",
    icon: Recycle,
    title: "Recycling",
    tagline: "Make responsible end-of-life decisions.",
    detail: "Collection or drop-off with authorised recycling partners, tracked to completion.",
    cta: "Recycle Responsibly",
    to: "/recycling",
    image: "https://media.base44.com/images/public/6af40ce6dda02c51013d5581/305df3345_generated_image.png",
    alt: "Electronic components sorted for responsible recycling",
  },
];

export default function ServicesPreview() {
  return (
    <section className="rl-container rl-section" aria-labelledby="services-heading">
      <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="rl-eyebrow rl-eyebrow-dot">Services</p>
          <h2 id="services-heading" className="mt-4 text-[2rem] font-semibold leading-[1.1] text-primary sm:text-[2.6rem]">
            Four services. One product record.
          </h2>
        </div>
        <Link
          to="/services"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:gap-2.5"
        >
          Compare all services <ArrowUpRight className="h-4 w-4" />
        </Link>
      </Reveal>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {services.map(({ key, icon: Icon, title, tagline, detail, cta, to, search, image, alt }, index) => (
          <Reveal key={key} delay={index * 70} className="group rl-card flex flex-col overflow-hidden">
            <div className="relative h-44 overflow-hidden bg-muted/40">
              <Image
                src={image}
                alt={alt}
                className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                fittingType="fill"
              />
              <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-xl bg-card/95 text-primary shadow-sm backdrop-blur">
                <Icon className="h-[1.05rem] w-[1.05rem]" strokeWidth={1.8} />
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-heading text-[1.0625rem] font-semibold text-primary">{title}</h3>
              <p className="mt-1.5 text-sm font-medium leading-snug text-foreground/90">{tagline}</p>
              <p className="mt-2 flex-1 text-[0.8125rem] leading-relaxed text-muted-foreground">{detail}</p>
              <Link
                to={to}
                search={search}
                className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/20 px-4 py-2 text-[0.8125rem] font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                {cta} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}