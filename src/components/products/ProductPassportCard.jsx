import { Link } from "@tanstack/react-router";
import { ArrowRight, Boxes, Recycle, RefreshCcw, ShieldCheck, Wrench } from "lucide-react";
import StatusBadge from "@/components/dash/StatusBadge";
import { Image } from "@/components/ui/image";
import { conditionTone } from "@/lib/status";
import { daysUntil, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const quickActions = [
  { key: "repair", label: "Repair", icon: Wrench, to: "/book-service", searchKey: "repair" },
  { key: "maintenance", label: "Maintain", icon: ShieldCheck, to: "/book-service", searchKey: "maintenance" },
  { key: "resale", label: "Resell", icon: RefreshCcw, to: "/resale", searchKey: null },
  { key: "recycling", label: "Recycle", icon: Recycle, to: "/recycling", searchKey: null },
];

function warrantyState(product) {
  const days = daysUntil(product.warranty_expiry);
  if (days === null) return { label: "Warranty not recorded", tone: "text-muted-foreground" };
  if (days > 0) return { label: `In warranty · ${days} days left`, tone: "text-primary" };
  return { label: "Warranty expired", tone: "text-destructive" };
}

export default function ProductPassportCard({ product, className }) {
  const warranty = warrantyState(product);

  return (
    <article className={cn("group rl-card flex flex-col overflow-hidden", className)}>
      <div className="relative h-40 overflow-hidden bg-muted/40">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            fittingType="fill"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground">
            <Boxes className="h-8 w-8 opacity-40" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <StatusBadge status={product.condition} tone={conditionTone[product.condition] || "gray"} />
          {product.status && product.status !== "Active" && (
            <StatusBadge status={product.status} tone={product.status === "Recycled" ? "gray" : "purple"} />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="truncate font-heading text-[0.975rem] font-semibold text-primary">
          <Link to="/products/$productId" params={{ productId: product.id }} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {[product.brand, product.model].filter(Boolean).join(" · ") || product.category}
        </p>

        <div className="mt-3.5 space-y-1.5 text-[11.5px]">
          <p className={cn("flex items-center gap-1.5 font-medium", warranty.tone)}>
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            {warranty.label}
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Boxes className="h-3.5 w-3.5 shrink-0" />
            Registered {formatDate(product.created_date)}
          </p>
        </div>

        <p className="mt-3 truncate font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground/80">
          {product.reloop_id || "RELOOP ID pending"}
        </p>

        <div className="mt-4 flex items-center gap-1.5 border-t border-border/70 pt-3.5">
          {quickActions.map((action) => (
            <Link
              key={action.key}
              to={action.to}
              search={action.searchKey ? { product: product.id, type: action.searchKey } : { product: product.id }}
              aria-label={`${action.label} ${product.name}`}
              title={action.label}
              className="grid h-8 w-8 place-items-center rounded-lg border border-border/80 text-primary/75 transition hover:border-primary/40 hover:bg-primary hover:text-primary-foreground"
            >
              <action.icon className="h-3.5 w-3.5" strokeWidth={1.9} />
            </Link>
          ))}
          <span className="ml-auto text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
            Quick actions
          </span>
        </div>

        <Link
          to="/products/$productId"
          params={{ productId: product.id }}
          className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary/[0.06] px-4 py-2.5 text-[0.8125rem] font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground"
        >
          View Digital Product Passport <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}