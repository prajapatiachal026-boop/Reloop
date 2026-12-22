import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { RefreshCcw, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { updateResaleRequest } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import AdminGuard from "@/components/dash/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { resaleStatusTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/resale")({
  component: AdminResalePage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function AdminResalePage() {
  const { user } = useAuth();
  const update = useServerFn(updateResaleRequest);
  const [records, setRecords] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ offerAmount: "", partnerName: "", offerNotes: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const list = await base44.entities.ResaleRequest.list("-created_date");
    setRecords(asList(list));
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    load().catch(() => setRecords([]));
  }, [user]);

  const setStatus = async (record, status, extra = {}) => {
    setBusy(record.id);
    try {
      await update({ data: { resaleId: record.id, status, ...extra } });
      toast.success(`Resale request marked ${status.toLowerCase()}`);
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not update the request");
    } finally {
      setBusy("");
    }
  };

  const sendOffer = async () => {
    if (!active) return;
    if (!form.offerAmount) return toast.error("Enter the offer amount");
    await setStatus(active, "Offer Sent", {
      offerAmount: Number(form.offerAmount),
      partnerName: form.partnerName,
      offerNotes: form.offerNotes,
    });
    setActive(null);
    setForm({ offerAmount: "", partnerName: "", offerNotes: "" });
  };

  return (
    <DashboardShell
      role="admin"
      active="/admin/resale"
      title="Resale requests"
      description="Review submissions, issue partner offers and record completed ownership transfers."
    >
      <AdminGuard user={user}>
        {records === null ? (
          <div className="space-y-2">{[1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />)}</div>
        ) : records.length === 0 ? (
          <p className="rl-surface p-6 text-sm text-muted-foreground">No resale requests yet.</p>
        ) : (
          <div className="space-y-3">
            {records.map((r) => (
              <div key={r.id} className="rl-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-semibold text-primary">{r.product_name}</p>
                      <StatusBadge status={r.status} tone={resaleStatusTone[r.status]} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.customer_name || "Customer"} · {r.condition} · Purchased {r.purchase_year} for{" "}
                      {inr(r.original_price)}
                      {r.battery_health ? ` · Battery ${r.battery_health}` : ""}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Indicative {inr(r.indicative_estimate)}
                      {r.offer_amount ? ` · Offer ${inr(r.offer_amount)}` : ""}
                      {r.partner_name ? ` · ${r.partner_name}` : ""} · Submitted {formatDate(r.created_date)}
                    </p>
                    {r.description && (
                      <p className="mt-2 rounded-xl bg-muted/60 p-2.5 text-xs leading-relaxed text-foreground/80">
                        {r.description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["Submitted", "Under Review"].includes(r.status) && (
                      <>
                        {r.status === "Submitted" && (
                          <Button size="sm" variant="outline" className="rounded-full" onClick={() => setStatus(r, "Under Review")} disabled={busy === r.id}>
                            Mark under review
                          </Button>
                        )}
                        <Button size="sm" className="rounded-full" onClick={() => setActive(r)}>
                          <Send className="mr-1.5 h-3.5 w-3.5" /> Send offer
                        </Button>
                      </>
                    )}
                    {r.status === "Accepted" && (
                      <Button size="sm" className="rounded-full" onClick={() => setStatus(r, "Completed")} disabled={busy === r.id}>
                        Record transfer
                      </Button>
                    )}
                    {["Offer Sent"].includes(r.status) && (
                      <span className="text-[11px] text-muted-foreground">Waiting for customer decision</span>
                    )}
                    {r.status === "Rejected" && (
                      <Button size="sm" variant="outline" className="rounded-full" onClick={() => setStatus(r, "Under Review")}>
                        Reopen review
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminGuard>

      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send resale offer</DialogTitle>
            <DialogDescription>{active?.product_name} · the customer can accept or decline.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="o-amount">Offer amount (₹)</Label>
              <Input
                id="o-amount"
                type="number"
                min="0"
                value={form.offerAmount}
                onChange={(e) => setForm((p) => ({ ...p, offerAmount: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="o-partner">Resale partner</Label>
              <Input
                id="o-partner"
                value={form.partnerName}
                onChange={(e) => setForm((p) => ({ ...p, partnerName: e.target.value }))}
                placeholder="Partner business name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="o-notes">Notes for the customer</Label>
              <Textarea
                id="o-notes"
                rows={3}
                value={form.offerNotes}
                onChange={(e) => setForm((p) => ({ ...p, offerNotes: e.target.value }))}
                placeholder="Basis of the offer — condition, demand, accessories."
              />
            </div>
            <Button className="w-full rounded-full" onClick={sendOffer}>
              <RefreshCcw className="mr-1.5 h-4 w-4" /> Send offer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}