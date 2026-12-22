import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Fades a block in as it enters the viewport.
 * Server-rendered markup stays visible; only blocks that start below the fold
 * are hidden on mount, so content never depends on JS to be readable.
 */
export default function Reveal({ as: Tag = "div", delay = 0, className, children, ...rest }) {
  const ref = useRef(null);
  const [phase, setPhase] = useState("idle");

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof window === "undefined") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") return;

    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) return;

    setPhase("hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setPhase("in");
            observer.disconnect();
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={cn("rl-reveal", phase === "hidden" && "is-hidden", phase === "in" && "is-in", className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}