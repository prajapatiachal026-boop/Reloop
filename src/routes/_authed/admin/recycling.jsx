import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Recycle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { updateRecyclingRequest } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import AdminGuard from "@/components/dash/AdminGuard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { recyclingStatusTone } from "@/lib/status";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/recycling")({
  component: AdminRecyclingPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const STATUSES = [
  "Collection Scheduled",
  "Collected",
  "Received by Partner",
  "Processing",
  "Completed",
  "Cancelled",
];
const selectClass = "flex h-10 w-full rounded-md border border-input bg-white px-3 text-sm";

function AdminRecyclingPage() {
  const { user } = useAuth();
  const update = useServerFn(updateRecyclingRequest);
  const [records, setRecords] = useState(null);
  const [partners, setPartners] = useState([]);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ status: "Collection Scheduled", partnerProfileId: "", notes: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [list, profiles] = await Promise.all([
      base44.entities.RecyclingRequest.list("-created_date"),
      base44.entities.PartnerProfile.filter({ status: "Approved" }),
    ]);
    setRecords(asList(list));
    setPartners(asList(profiles).filter((p) => (p.services || []).some((s) => /recycl/i.test(s))));
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    load().catch(() => setRecords([]));
  }, [user]);

  const openFor = (record) => {
    setActive(record);
    setForm({
      status: record.status === "Request Submitted" ? "Collection Scheduled" : record.status,
      partnerProfileId: record.partner_profile_id || "",
      notes: record.notes || "",
    });
  };

  const save = async () => {
    if (!active) return;
    const partner = partners.find((p) => p.id === form.partnerProfileId);
    setBusy(true);
    try {
      await update({
        data: {
          recyclingId: active.id,
          status: form.status,
          partnerProfileId: form.partnerProfileId || undefined,
          partnerName: partner?.business_name || active.partner_name || "",
          notes: form.notes,
        },
      });
      toast.success("Recycling request updated");
      setActive(null);
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not update the request");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell
      role="admin"
      active="/admin/recycling"
      title="Recycling requests"
      description="Route e-waste to authorised recyclers and track each request through to completion."
    >
      <AdminGuard user={user}>
        {records === null ? (
          <div className="space-y-2">{[1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />)}</div>
        ) : records.length === 0 ? (
          <p className="rl-surface p-6 text-sm text-muted-foreground">No recycling requests yet.</p>
        ) : (
          <div className="space-y-3">
            {records.map((r) => (
              <div key={r.id} className="rl-surface flex flex-wrap items-start justify-between gap-3 p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-sm font-semibold text-primary">{r.product_name}</p>
                    <StatusBadge status={r.status} tone={recyclingStatusTone[r.status]} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {r.customer_name || "Customer"} · {r.method} · {[r.address, r.city, r.pincode].filter(Boolean).join(", ")}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {r.partner_name ? `Partner: ${r.partner_name}` : "No recycler assigned"} · Requested{" "}
                    {formatDate(r.created_date)}
                    {r.completed_at ? ` · Completed ${formatDate(r.completed_at)}` : ""}
                  </p>
                  {r.notes && <p className="mt-2 text-xs text-muted-foreground">{r.notes}</p>}
                </div>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => openFor(r)}>
                  <Recycle className="mr-1.5 h-3.5 w-3.5" /> Update status
                </Button>
              </div>
            ))}
          </div>
        )}
      </AdminGuard>

      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update recycling request</DialogTitle>
            <DialogDescription>{active?.product_name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <select className={selectClass} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Authorised recycling partner</Label>
              <select
                className={selectClass}
                value={form.partnerProfileId}
                onChange={(e) => setForm((p) => ({ ...p, partnerProfileId: e.target.value }))}
              >
                <option value="">Keep current / assign later</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.business_name} · {p.city}
                  </option>
                ))}
              </select>
              {partners.length === 0 && (
                <p className="text-[11px] text-muted-foreground">
                  No approved recycling partner yet — approve one under Service Partners first.
                </p>
              )}
            </div>
            <Button className="w-full rounded-full" onClick={save} disabled={busy}>
              {busy ? "Saving…" : "Save update"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}