import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { BadgeCheck, FileText, Store, XCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { reviewPartnerApplication } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import AdminGuard from "@/components/dash/AdminGuard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { partnerStatusTone } from "@/lib/status";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/partners")({
  component: AdminPartnersPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const FILTERS = ["Pending", "Approved", "Rejected", "All"];

function AdminPartnersPage() {
  const { user } = useAuth();
  const review = useServerFn(reviewPartnerApplication);
  const [partners, setPartners] = useState(null);
  const [filter, setFilter] = useState("Pending");
  const [action, setAction] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const list = await base44.entities.PartnerProfile.list("-created_date");
    setPartners(asList(list));
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    load().catch(() => setPartners([]));
  }, [user]);

  const submitReview = async () => {
    if (!action) return;
    setBusy(true);
    try {
      await review({ data: { partnerProfileId: action.partner.id, status: action.status, note } });
      toast.success(action.status === "Approved" ? "Partner approved" : "Application rejected");
      setAction(null);
      setNote("");
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not update this application");
    } finally {
      setBusy(false);
    }
  };

  const openDocument = async (uri) => {
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      window.open(signed_url, "_blank", "noopener");
    } catch {
      toast.error("Could not open the document");
    }
  };

  const visible = (partners ?? []).filter((p) => filter === "All" || p.status === filter);

  return (
    <DashboardShell
      role="admin"
      active="/admin/partners"
      title="Service partners"
      description="Verify documents and approve the businesses that work on RELOOP customer products."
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
              {f === "Pending" && partners
                ? ` (${partners.filter((p) => p.status === "Pending").length})`
                : ""}
            </button>
          ))}
        </div>

        {partners === null ? (
          <div className="mt-4 space-y-3">{[1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />)}</div>
        ) : visible.length === 0 ? (
          <p className="rl-surface mt-4 p-6 text-sm text-muted-foreground">No partners in this view.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {visible.map((partner) => (
              <div key={partner.id} className="rl-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-semibold text-primary">{partner.business_name}</p>
                      <StatusBadge status={partner.status} tone={partnerStatusTone[partner.status]} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {partner.owner_name} · {partner.mobile} · {partner.email}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[partner.address, partner.city, partner.pincode].filter(Boolean).join(", ")}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Services: {(partner.services || []).join(", ") || "—"} · Categories:{" "}
                      {(partner.categories || []).join(", ") || "All"} · {partner.years_experience || 0} yrs experience
                    </p>
                    {partner.registration_info && (
                      <p className="mt-1 text-[11px] text-muted-foreground">Registration: {partner.registration_info}</p>
                    )}
                    <p className="mt-1 text-[11px] text-muted-foreground">Applied {formatDate(partner.created_date)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {partner.status !== "Approved" && (
                      <Button size="sm" className="rounded-full" onClick={() => setAction({ partner, status: "Approved" })}>
                        <BadgeCheck className="mr-1.5 h-3.5 w-3.5" /> Approve
                      </Button>
                    )}
                    {partner.status !== "Rejected" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full text-destructive"
                        onClick={() => setAction({ partner, status: "Rejected" })}
                      >
                        <XCircle className="mr-1.5 h-3.5 w-3.5" /> Reject
                      </Button>
                    )}
                  </div>
                </div>

                {(partner.certificate_uris || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border/70 pt-3">
                    {partner.certificate_uris.map((uri, index) => (
                      <Button key={uri} size="sm" variant="outline" className="rounded-full" onClick={() => openDocument(uri)}>
                        <FileText className="mr-1.5 h-3.5 w-3.5" /> Document {index + 1}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </AdminGuard>

      <Dialog open={!!action} onOpenChange={(open) => !open && setAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action?.status === "Approved" ? "Approve partner" : "Reject application"}
            </DialogTitle>
            <DialogDescription>
              {action?.partner.business_name} · the partner is notified immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="review-note">
              {action?.status === "Approved" ? "Internal note (optional)" : "Reason for rejection"}
            </Label>
            <Textarea
              id="review-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={action?.status === "Approved" ? "Documents verified" : "What needs to be corrected before reapplying?"}
            />
            <Button className="w-full rounded-full" onClick={submitReview} disabled={busy}>
              {busy ? "Saving…" : action?.status === "Approved" ? "Approve partner" : "Reject application"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}