import { cn } from "@/lib/utils";
import { toneClass } from "@/lib/status";

export default function StatusBadge({ status, tone = "gray", className }) {
  if (!status) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        toneClass(tone),
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
      {status}
    </span>
  );
}