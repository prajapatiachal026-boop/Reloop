import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { toneClass } from "@/lib/status";

const eventTone = {
  registered: "gray",
  repair: "blue",
  maintenance: "green",
  resale: "purple",
  recycle: "yellow",
  condition: "pink",
  ownership: "blue",
  note: "gray",
};

export default function ActivityTimeline({ events = [], limit = 6, compact = false }) {
  if (!events.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Activity will appear here as your products are serviced, resold or recycled.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4">
      <span aria-hidden="true" className="absolute bottom-2 left-[6px] top-2 w-px bg-border" />
      {events.slice(0, limit).map((event) => (
        <li key={event.id} className="relative pl-6">
          <span
            className={cn(
              "absolute left-0 top-1.5 h-3 w-3 rounded-full ring-4 ring-card",
              toneClass(eventTone[event.event_type] || "gray"),
            )}
            aria-hidden="true"
          />
          <p className="text-[0.8125rem] font-semibold leading-snug text-foreground">{event.title}</p>
          {event.description && !compact && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{event.description}</p>
          )}
          <p className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted-foreground/80">
            {formatDate(event.event_date || event.created_date)}
            {event.event_type ? ` · ${event.event_type}` : ""}
          </p>
        </li>
      ))}
    </ol>
  );
}