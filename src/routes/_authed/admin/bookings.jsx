import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { assignPartner, updateJobStatus } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import AdminGuard from "@/components/dash/AdminGuard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { bookingStatusTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/bookings")({
  component: AdminBookingsPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const FILTERS = ["All", "Unassigned", "Active", "Completed", "Cancelled"];

function AdminBookingsPage() {
  const { user } = useAuth();
  const assign = useServerFn(assignPartner);
  const changeStatus = useServerFn(updateJobStatus);

  const [requests, setRequests] = useState(null);
  const [partners, setPartners] = useState([]);
  const [filter, setFilter] = useState("All");
  const [assignTo, setAssignTo] = useState(null);
  const [partnerId, setPartnerId] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [reqs, profiles] = await Promise.all([
      base44.entities.ServiceRequest.list("-created_date"),
      base44.entities.PartnerProfile.filter({ status: "Approved" }),
    ]);
    setRequests(asList(reqs));
    setPartners(asList(profiles));
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    load().catch(() => setRequests([]));
  }, [user]);

  const doAssign = async () => {
    if (!partnerId) return toast.error("Select an approved partner");
    setBusy(true);
    try {
      await assign({ data: { requestId: assignTo.id, partnerProfileId: partnerId } });
      toast.success("Partner assigned and notified");
      setAssignTo(null);
      setPartnerId("");
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not assign the partner");
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (request, status) => {
    try {
      await changeStatus({ data: { requestId: request.id, status } });
      toast.success(`Booking marked ${status.toLowerCase()}`);
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not update the booking");
    }
  };

  const visible = (requests ?? []).filter((r) => {
    if (filter === "All") return true;
    if (filter === "Unassigned") return !r.partner_user_id;
    if (filter === "Active") return !["Completed", "Cancelled"].includes(r.status);
    return r.status === filter;
  });

  return (
    <DashboardShell
      role="admin"
      active="/admin/bookings"
      title="Service bookings"
      description="Assign verified partners, monitor progress and review quotations across the platform."
    >
      <AdminGuard user={user}>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                filter === f ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary",
              )}
            >
              {f}
            </button>
          ))}
        </div>

        {requests === null ? (
          <div className="mt-4 space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />)}</div>
        ) : visible.length === 0 ? (
          <p className="rl-surface mt-4 p-6 text-sm text-muted-foreground">No bookings in this view.</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {visible.map((r) => (
              <div key={r.id} className="rl-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-semibold text-primary">{r.product_name}</p>
                      <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.customer_name || "Customer"} · {[r.city, r.pincode].filter(Boolean).join(" ")} ·{" "}
                      {r.type === "repair" ? r.issue_category || "Repair" : r.maintenance_type || "Maintenance"}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {r.partner_name ? `Partner: ${r.partner_name}` : "No partner assigned"} · Requested{" "}
                      {formatDate(r.created_date)} · Preferred {formatDate(r.preferred_date)}
                    </p>
                    {r.quoted_amount ? (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Quotation {inr(r.quoted_amount)}
                        {r.final_amount ? ` · Final ${inr(r.final_amount)}` : ""}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => {
                        setAssignTo(r);
                        setPartnerId(r.partner_profile_id || "");
                      }}
                    >
                      <UserPlus className="mr-1.5 h-3.5 w-3.5" /> {r.partner_user_id ? "Reassign" : "Assign"}
                    </Button>
                    <select
                      value=""
                      onChange={(e) => e.target.value && setStatus(r, e.target.value)}
                      className="h-8 rounded-full border border-border bg-white px-3 text-xs text-muted-foreground"
                    >
                      <option value="">Change status…</option>
                      {["Inspection Pending", "In Progress", "Completed", "Cancelled"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-foreground/80">
                  {r.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </AdminGuard>

      <Dialog open={!!assignTo} onOpenChange={(open) => !open && setAssignTo(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign a verified partner</DialogTitle>
            <DialogDescription>
              {assignTo?.product_name} · {[assignTo?.city, assignTo?.pincode].filter(Boolean).join(" ")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Partner</Label>
            <select
              value={partnerId}
              onChange={(e) => setPartnerId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
            >
              <option value="">Select an approved partner</option>
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.business_name} · {p.city} · {(p.services || []).join(", ")}
                </option>
              ))}
            </select>
            <Button className="w-full rounded-full" onClick={doAssign} disabled={busy}>
              {busy ? "Assigning…" : "Assign partner"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}