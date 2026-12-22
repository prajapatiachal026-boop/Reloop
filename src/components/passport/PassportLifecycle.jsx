import { Check, ClipboardList, Recycle, RefreshCcw, ShieldCheck, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  { key: "registered", label: "Registered", icon: ClipboardList },
  { key: "maintained", label: "Maintained", icon: ShieldCheck },
  { key: "repaired", label: "Repaired", icon: Wrench },
  { key: "resold", label: "Resold", icon: RefreshCcw },
  { key: "recycled", label: "Recycled", icon: Recycle },
];

export default function PassportLifecycle({ completed }) {
  const done = STAGES.map((stage) => Boolean(completed?.[stage.key]));
  const lastDone = done.lastIndexOf(true);

  return (
    <div>
      <ol className="flex items-start justify-between gap-1">
        {STAGES.map((stage, index) => {
          const isDone = done[index];
          const isCurrent = index === lastDone;
          return (
            <li key={stage.key} className="relative flex flex-1 flex-col items-center text-center">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-[-50%] right-[50%] top-[15px] h-px",
                    isDone ? "bg-primary/60" : "bg-border",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative z-10 grid h-8 w-8 place-items-center rounded-full border text-[11px] font-semibold transition-colors",
                  isDone
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground",
                  isCurrent && "ring-4 ring-primary/10",
                )}
              >
                {isDone ? <Check className="h-3.5 w-3.5" strokeWidth={2.6} /> : <stage.icon className="h-3.5 w-3.5" />}
              </span>
              <span
                className={cn(
                  "mt-2 text-[10.5px] font-semibold uppercase tracking-[0.1em]",
                  isDone ? "text-primary" : "text-muted-foreground/80",
                )}
              >
                {stage.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export { STAGES };