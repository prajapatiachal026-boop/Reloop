import { Boxes, FileText, Pencil, ShieldCheck } from "lucide-react";
import StatusBadge from "@/components/dash/StatusBadge";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { conditionTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";

const CONDITION_OPTIONS = ["Excellent", "Good", "Fair", "Poor"];
const selectClass =
  "flex h-9 rounded-full border border-input bg-white px-3.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

function Field({ label, value, mono }) {
  return (
    <div>
      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
      <dd className={`mt-1 text-[0.875rem] text-foreground ${mono ? "font-mono text-xs" : ""}`}>{value}</dd>
    </div>
  );
}

export default function PassportIdentity({
  product,
  warrantyDays,
  ownerName,
  onConditionChange,
  onEdit,
  onOpenInvoice,
}) {
  return (
    <section className="rl-surface overflow-hidden" aria-label="Product identity">
      <div className="relative h-60 w-full overflow-hidden bg-muted/40 sm:h-64">
        {product.image_url ? (
          <Image src={product.image_url} alt={product.name} className="h-full w-full" fittingType="fill" />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground">
            <Boxes className="h-10 w-10 opacity-40" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent" />
        <div className="absolute left-5 top-5 flex flex-wrap gap-1.5">
          <StatusBadge status={product.condition} tone={conditionTone[product.condition] || "gray"} />
          <StatusBadge
            status={product.status || "Active"}
            tone={product.status === "Recycled" ? "gray" : product.status === "Resold" ? "purple" : "green"}
          />
        </div>
        <p className="absolute bottom-4 left-5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/85">
          {product.reloop_id || "RELOOP ID pending"}
        </p>
      </div>

      <div className="p-6">
        <h2 className="font-heading text-xl font-semibold leading-tight text-primary">
          {[product.brand, product.model].filter(Boolean).join(" ") || product.name}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{product.category}</p>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border/70 pt-5 sm:grid-cols-3">
          <Field label="Registered" value={formatDate(product.created_date)} />
          <Field label="Purchased" value={formatDate(product.purchase_date)} />
          <Field label="Purchase price" value={inr(product.purchase_price)} />
          <Field
            label="Warranty"
            value={
              product.warranty_expiry
                ? `${formatDate(product.warranty_expiry)}${warrantyDays !== null ? ` · ${warrantyDays > 0 ? `${warrantyDays}d left` : "expired"}` : ""}`
                : "Not recorded"
            }
          />
          <Field label="Serial number" value={product.serial_number || "—"} mono />
          <Field label="Current owner" value={ownerName} />
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
          <label htmlFor="passport-condition" className="sr-only">
            Update product condition
          </label>
          <select
            id="passport-condition"
            className={selectClass}
            value={product.condition}
            onChange={(event) => onConditionChange(event.target.value)}
          >
            {CONDITION_OPTIONS.map((condition) => (
              <option key={condition} value={condition}>
                {condition}
              </option>
            ))}
          </select>
          <Button variant="outline" size="sm" className="rounded-full" onClick={onEdit}>
            <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit details
          </Button>
          {product.invoice_uri && (
            <Button variant="outline" size="sm" className="rounded-full" onClick={onOpenInvoice}>
              <FileText className="mr-1.5 h-3.5 w-3.5" /> Invoice
            </Button>
          )}
          <span className="ml-auto inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary/60" /> Verified record
          </span>
        </div>
      </div>
    </section>
  );
}