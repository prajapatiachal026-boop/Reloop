import {
  ClipboardList,
  FileText,
  Recycle,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";

const EVENT = {
  registered: { icon: ClipboardList, tone: "bg-muted text-muted-foreground" },
  repair: { icon: Wrench, tone: "bg-[#e8f0f6] text-[#1f4a63]" },
  maintenance: { icon: ShieldCheck, tone: "bg-[#e6f2e4] text-[#2c5b2f]" },
  resale: { icon: RefreshCcw, tone: "bg-[#efe9f6] text-[#513575]" },
  recycle: { icon: Recycle, tone: "bg-[#faf1d8] text-[#6d5210]" },
  condition: { icon: Sparkles, tone: "bg-[#fbe9ef] text-[#7d2c46]" },
  ownership: { icon: Users, tone: "bg-[#e8f0f6] text-[#1f4a63]" },
  note: { icon: FileText, tone: "bg-muted text-muted-foreground" },
};

export default function PassportJourney({ events = [] }) {
  if (!events.length) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Nothing recorded yet. Registering a service, resale or recycling request adds the first entries to this
        product&rsquo;s journey.
      </p>
    );
  }

  return (
    <ol className="relative mt-5 space-y-5">
      <span aria-hidden="true" className="absolute bottom-4 left-[15px] top-4 w-px bg-border" />
      {events.map((event) => {
        const config = EVENT[event.event_type] || EVENT.registered;
        const Icon = config.icon;
        return (
          <li key={event.id} className="relative flex gap-3.5">
            <span
              className={cn(
                "relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ring-4 ring-card",
                config.tone,
              )}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
            </span>
            <div className="min-w-0 pb-0.5">
              <p className="font-heading text-[0.875rem] font-semibold leading-snug text-foreground">
                {event.title}
              </p>
              {event.description && (
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">{event.description}</p>
              )}
              <p className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
                {formatDate(event.event_date || event.created_date)}
                {event.event_type ? ` · ${event.event_type}` : ""}
                {event.recorded_by_name ? ` · ${event.recorded_by_name}` : ""}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}