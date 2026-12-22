import { cn } from "@/lib/utils";

export default function StatCard({ label, value, hint, icon: Icon, tone = "primary", className }) {
  return (
    <div className={cn("rl-card group relative overflow-hidden p-5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100",
          tone === "primary" ? "bg-secondary/70" : "bg-primary/15",
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-[10.5px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-muted-foreground">
          {label}
        </p>
        {Icon && (
          <span
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-transform duration-500 group-hover:-translate-y-0.5",
              tone === "primary" ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </span>
        )}
      </div>
      <p className="rl-num relative mt-3 font-heading text-[1.9rem] font-semibold leading-none text-primary">
        {value}
      </p>
      {hint && <p className="relative mt-2 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}