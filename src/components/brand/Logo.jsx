import { cn } from "@/lib/utils";

/** Standalone R-loop symbol — used for small brand placements and app icons. */
export function LogoMark({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label="RELOOP symbol" className={className}>
      <defs>
        <linearGradient id="reloop-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A6C98B" />
          <stop offset="55%" stopColor="#4C7A5E" />
          <stop offset="100%" stopColor="#183E35" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#reloop-mark)" />
      <path
        d="M31.5 12.5a15 15 0 0 0-16 1.2"
        fill="none"
        stroke="#F4F1E8"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16.5 35.5a15 15 0 0 0 16-1.2"
        fill="none"
        stroke="#F4F1E8"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16.5 33.5V14.5h8.2a5.75 5.75 0 0 1 0 11.5h-8.2"
        fill="none"
        stroke="#F4F1E8"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22.6 26.2 30.6 33" fill="none" stroke="#F4F1E8" strokeWidth="3.1" strokeLinecap="round" />
    </svg>
  );
}

/** Horizontal lock-up — logo mark beside the RELOOP wordmark. */
export function Logo({ className, markClassName, wordmarkClassName, showWordmark = true }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={cn("h-9 w-9 shrink-0", markClassName)} />
      {showWordmark && (
        <span
          className={cn(
            "font-heading text-[1.0625rem] font-semibold uppercase tracking-[0.24em] text-primary",
            wordmarkClassName,
          )}
        >
          Reloop
        </span>
      )}
    </span>
  );
}

export default Logo;