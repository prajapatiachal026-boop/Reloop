import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Leaf, Recycle, ShieldAlert } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { createRecyclingRequest } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import EmptyState from "@/components/dash/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { recyclingStatusTone, recyclingSteps } from "@/lib/status";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/recycling")({
  validateSearch: (search) => ({ product: search.product || undefined }),
  component: RecyclingPage,
});

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

function RecyclingPage() {
  const search = Route.useSearch();
  const { user } = useAuth();
  const submitRecycling = useServerFn(createRecyclingRequest);

  const [products, setProducts] = useState([]);
  const [partners, setPartners] = useState([]);
  const [requests, setRequests] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    productId: search.product || "",
    method: "Pickup",
    address: "",
    city: "",
    pincode: "",
    preferredDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    partnerProfileId: "",
    notes: "",
  });

  const load = async () => {
    const list = await base44.entities.RecyclingRequest.list("-created_date");
    setRequests(Array.isArray(list) ? list : list?.items ?? []);
  };

  useEffect(() => {
    if (!user) return;
    base44.entities.Product.list("-created_date")
      .then((list) => setProducts(Array.isArray(list) ? list : list?.items ?? []))
      .catch(() => setProducts([]));
    base44.entities.PartnerProfile.filter({ status: "Approved" })
      .then((list) => {
        const items = Array.isArray(list) ? list : list?.items ?? [];
        setPartners(items.filter((p) => (p.services || []).some((s) => /recycl/i.test(s))));
      })
      .catch(() => setPartners([]));
    load().catch(() => setRequests([]));
    setForm((prev) => ({
      ...prev,
      city: prev.city || user.city || "",
      pincode: prev.pincode || user.pincode || "",
    }));
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.productId) return toast.error("Select the product you want to recycle");
    if (form.method === "Pickup" && !form.address.trim()) return toast.error("Add the pickup address");
    setSaving(true);
    try {
      await submitRecycling({
        data: {
          productId: form.productId,
          method: form.method,
          address: form.method === "Pickup" ? form.address : "",
          city: form.city,
          pincode: form.pincode,
          preferredDate: form.preferredDate,
          partnerProfileId: form.partnerProfileId || undefined,
          notes: form.notes,
        },
      });
      toast.success("Recycling request submitted");
      setForm((prev) => ({ ...prev, notes: "", productId: "" }));
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not submit the recycling request");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      role="customer"
      active="/recycling"
      title="Recycling & e-waste"
      description="Retire a product responsibly with authorised recycling partners, tracked from collection to completion."
    >
      <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <form onSubmit={submit} className="rl-surface p-6">
          <h2 className="font-heading text-base font-semibold text-primary">Submit a recycling request</h2>

          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label>Product</Label>
              <select
                className={selectClass}
                value={form.productId}
                onChange={(e) => setForm((p) => ({ ...p, productId: e.target.value }))}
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

            <div className="space-y-1.5">
              <Label>Collection method</Label>
              <div className="grid grid-cols-2 gap-2">
                {["Pickup", "Drop-off"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, method: option }))}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                      form.method === option
                        ? "border-primary bg-primary/[0.06] text-primary"
                        : "border-border text-muted-foreground",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Availability depends on the recycling partner active in your city.
              </p>
            </div>

            {form.method === "Pickup" && (
              <div className="space-y-1.5">
                <Label htmlFor="c-address">Pickup address</Label>
                <Input
                  id="c-address"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Flat / street / landmark"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="c-city">City</Label>
                <Input id="c-city" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-pin">PIN code</Label>
                <Input id="c-pin" value={form.pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-date">Preferred date</Label>
              <Input
                id="c-date"
                type="date"
                value={form.preferredDate}
                onChange={(e) => setForm((p) => ({ ...p, preferredDate: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Recycling partner</Label>
              <select
                className={selectClass}
                value={form.partnerProfileId}
                onChange={(e) => setForm((p) => ({ ...p, partnerProfileId: e.target.value }))}
              >
                <option value="">Let RELOOP assign an authorised recycler</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.business_name} · {p.city}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-notes">Notes</Label>
              <Textarea
                id="c-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Anything the collection team should know"
              />
            </div>

            <div className="rounded-xl bg-[#faf1d8] p-3 text-[11px] leading-relaxed text-[#6d5210]">
              <p className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert className="h-3.5 w-3.5" /> Before handover
              </p>
              Back up and delete your personal data, then remove SIM and memory cards. Only RELOOP-verified partners
              can collect devices.
            </div>

            <Button type="submit" className="w-full rounded-full" disabled={saving}>
              {saving ? "Submitting…" : "Submit recycling request"}
            </Button>
          </div>
        </form>

        <div>
          <h2 className="font-heading text-base font-semibold text-primary">My recycling requests</h2>
          {requests === null ? (
            <div className="mt-3 space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
          ) : requests.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                icon={Recycle}
                title="No recycling requests yet"
                body="When a product cannot be repaired or resold, recycling is the responsible last step."
              />
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {requests.map((r) => {
                const stepIndex = recyclingSteps.indexOf(r.status);
                return (
                  <div key={r.id} className="rl-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-heading text-sm font-semibold text-primary">{r.product_name}</p>
                      <StatusBadge status={r.status} tone={recyclingStatusTone[r.status]} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.method} · {r.city || "—"} {r.pincode ? `· ${r.pincode}` : ""}
                      {r.partner_name ? ` · ${r.partner_name}` : " · Partner assignment pending"}
                    </p>
                    {stepIndex >= 0 && (
                      <div className="mt-3 flex gap-1">
                        {recyclingSteps.map((step, i) => (
                          <span
                            key={step}
                            className={cn("h-1.5 flex-1 rounded-full", i <= stepIndex ? "bg-primary" : "bg-muted")}
                            title={step}
                          />
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      Requested {formatDate(r.created_date)}
                      {r.completed_at ? ` · Completed ${formatDate(r.completed_at)}` : ""}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rl-surface mt-5 p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
              <Leaf className="h-4 w-4" /> Why responsible recycling matters
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Batteries and circuit boards contain materials that are hazardous in landfill and valuable when
              recovered. Informal dismantling exposes workers to those materials, so devices should only move through
              authorised channels — and only after repair and resale have been ruled out.
            </p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}