import { PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export default function EmptyState({ icon: Icon = PackageOpen, title, body, action, className }) {
  return (
    <div className={cn("rl-surface relative overflow-hidden px-6 py-14 text-center", className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(166,201,139,0.28),transparent_72%)]"
      />
      <div className="relative flex flex-col items-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl border border-primary/10 bg-primary text-primary-foreground shadow-[0_18px_34px_-24px_rgba(24,62,53,0.9)]">
          <Icon className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <p className="mt-5 font-heading text-lg font-semibold text-primary">{title}</p>
        {body && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{body}</p>}
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}