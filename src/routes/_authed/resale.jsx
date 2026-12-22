import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Camera, Check, Loader2, RefreshCcw, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { createResaleRequest } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import EmptyState from "@/components/dash/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { resaleStatusTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/resale")({
  validateSearch: (search) => ({ product: search.product || undefined }),
  component: ResalePage,
});

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

function ResalePage() {
  const search = Route.useSearch();
  const { user } = useAuth();
  const submitResale = useServerFn(createResaleRequest);

  const [products, setProducts] = useState([]);
  const [requests, setRequests] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    productId: search.product || "",
    purchaseYear: new Date().getFullYear() - 1,
    originalPrice: "",
    condition: "Good",
    batteryHealth: "",
    accessories: "",
    description: "",
    photoUrls: [],
  });

  const load = async () => {
    const list = await base44.entities.ResaleRequest.list("-created_date");
    setRequests(Array.isArray(list) ? list : list?.items ?? []);
  };

  useEffect(() => {
    if (!user) return;
    base44.entities.Product.list("-created_date")
      .then((list) => {
        const items = Array.isArray(list) ? list : list?.items ?? [];
        setProducts(items);
        setForm((prev) => {
          if (prev.productId) return prev;
          const first = items.find((p) => p.status !== "Recycled");
          return first
            ? {
                ...prev,
                productId: first.id,
                originalPrice: first.purchase_price || "",
                purchaseYear: first.purchase_date
                  ? new Date(first.purchase_date).getFullYear()
                  : new Date().getFullYear() - 1,
                condition: first.condition || "Good",
              }
            : prev;
        });
      })
      .catch(() => setProducts([]));
    load().catch(() => setRequests([]));
  }, [user]);

  const selectedProduct = products.find((p) => p.id === form.productId);

  const uploadPhotos = async (event) => {
    const files = Array.from(event.target.files || []).slice(0, 4);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [...form.photoUrls];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        urls.push(file_url);
      }
      setForm((prev) => ({ ...prev, photoUrls: urls }));
      toast.success("Photos attached");
    } catch {
      toast.error("Could not upload the photos");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.productId) return toast.error("Select a product to list for resale");
    if (!form.originalPrice) return toast.error("Add the original purchase price");
    setSaving(true);
    try {
      const result = await submitResale({
        data: {
          productId: form.productId,
          purchaseYear: Number(form.purchaseYear),
          originalPrice: Number(form.originalPrice),
          condition: form.condition,
          batteryHealth: form.batteryHealth,
          photoUrls: form.photoUrls,
          accessories: form.accessories,
          description: form.description,
        },
      });
      toast.success(`Resale request submitted · indicative estimate ${inr(result.indicative)}`);
      setForm((prev) => ({ ...prev, description: "", photoUrls: [], accessories: "", batteryHealth: "" }));
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not submit the resale request");
    } finally {
      setSaving(false);
    }
  };

  const answerOffer = async (record, accept) => {
    try {
      await base44.entities.ResaleRequest.update(record.id, {
        status: accept ? "Accepted" : "Rejected",
      });
      toast.success(accept ? "Offer accepted — the partner will contact you to complete the transfer" : "Offer declined");
      await load();
    } catch {
      toast.error("Could not update the offer");
    }
  };

  return (
    <DashboardShell
      role="customer"
      active="/resale"
      title="Resale & trade-in"
      description="Turn products you no longer use into value, with the full service history attached."
    >
      <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <form onSubmit={submit} className="rl-surface p-6">
          <h2 className="font-heading text-base font-semibold text-primary">List a product for resale</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            An indicative estimate is calculated from your purchase price, age and condition. It is a guide only —
            a resale partner reviews the product and sends the actual offer.
          </p>

          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label>Product</Label>
              <select
                className={selectClass}
                value={form.productId}
                onChange={(e) => {
                  const product = products.find((p) => p.id === e.target.value);
                  setForm((prev) => ({
                    ...prev,
                    productId: e.target.value,
                    originalPrice: product?.purchase_price || prev.originalPrice,
                    purchaseYear: product?.purchase_date
                      ? new Date(product.purchase_date).getFullYear()
                      : prev.purchaseYear,
                    condition: product?.condition || prev.condition,
                  }));
                }}
              >
                <option value="">Select a product</option>
                {products
                  .filter((p) => p.status !== "Recycled")
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.brand}
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="r-year">Purchase year</Label>
                <Input
                  id="r-year"
                  type="number"
                  min="1990"
                  max={new Date().getFullYear()}
                  value={form.purchaseYear}
                  onChange={(e) => setForm((p) => ({ ...p, purchaseYear: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-price">Original price (₹)</Label>
                <Input
                  id="r-price"
                  type="number"
                  min="0"
                  value={form.originalPrice}
                  onChange={(e) => setForm((p) => ({ ...p, originalPrice: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Condition</Label>
                <select
                  className={selectClass}
                  value={form.condition}
                  onChange={(e) => setForm((p) => ({ ...p, condition: e.target.value }))}
                >
                  {["Excellent", "Good", "Fair", "Poor"].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-battery">Battery health</Label>
                <Input
                  id="r-battery"
                  value={form.batteryHealth}
                  onChange={(e) => setForm((p) => ({ ...p, batteryHealth: e.target.value }))}
                  placeholder="e.g. 87%"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="r-acc">Accessories available</Label>
              <Input
                id="r-acc"
                value={form.accessories}
                onChange={(e) => setForm((p) => ({ ...p, accessories: e.target.value }))}
                placeholder="Original box, charger, case"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="r-desc">Description</Label>
              <Textarea
                id="r-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Anything a buyer should know — scratches, repairs, usage."
              />
            </div>

            <div className="space-y-2">
              <Label>Product photographs ({form.photoUrls.length}/4)</Label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-3 py-3 text-sm text-muted-foreground hover:border-primary/40">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                Add photos
                <input type="file" accept="image/*" multiple className="hidden" onChange={uploadPhotos} />
              </label>
            </div>

            {selectedProduct && (
              <p className="rounded-xl bg-accent/60 p-3 text-[11px] leading-relaxed text-primary">
                {selectedProduct.name} will stay on your dashboard until a resale is completed. Ownership transfer is
                recorded only after the transaction.
              </p>
            )}

            <Button type="submit" className="w-full rounded-full" disabled={saving}>
              {saving ? "Submitting…" : "Submit resale request"}
            </Button>
          </div>
        </form>

        <div>
          <h2 className="font-heading text-base font-semibold text-primary">My resale requests</h2>
          {requests === null ? (
            <div className="mt-3 space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
          ) : requests.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                icon={RefreshCcw}
                title="No resale requests yet"
                body="Submit a product to receive an indicative estimate and a partner offer."
              />
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {requests.map((r) => (
                <div key={r.id} className="rl-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-heading text-sm font-semibold text-primary">{r.product_name}</p>
                    <StatusBadge status={r.status} tone={resaleStatusTone[r.status]} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {[r.brand, r.model].filter(Boolean).join(" · ")} · {r.condition} · Purchased {r.purchase_year}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">Indicative estimate</p>
                      <p className="text-foreground">{inr(r.indicative_estimate)}</p>
                    </div>
                    <div>
                      <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">Partner offer</p>
                      <p className={r.offer_amount ? "font-semibold text-primary" : "text-muted-foreground"}>
                        {r.offer_amount ? inr(r.offer_amount) : "Awaiting review"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Submitted {formatDate(r.created_date)}
                    {r.partner_name ? ` · ${r.partner_name}` : ""}
                  </p>
                  {r.offer_notes && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{r.offer_notes}</p>}

                  {r.status === "Offer Sent" && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" className="flex-1 rounded-full" onClick={() => answerOffer(r, true)}>
                        <Check className="mr-1.5 h-3.5 w-3.5" /> Accept offer
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 rounded-full" onClick={() => answerOffer(r, false)}>
                        <X className="mr-1.5 h-3.5 w-3.5" /> Decline
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}