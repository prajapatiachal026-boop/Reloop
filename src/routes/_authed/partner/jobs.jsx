import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, Play, Wrench } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { updateJobStatus } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import PartnerStatusNotice from "@/components/partner/PartnerStatusNotice";
import { usePartnerProfile } from "@/components/partner/usePartnerProfile";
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
import { bookingStatusTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/partner/jobs")({
  component: PartnerJobsPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function PartnerJobsPage() {
  const { profile } = usePartnerProfile();
  const changeStatus = useServerFn(updateJobStatus);
  const [requests, setRequests] = useState([]);
  const [busy, setBusy] = useState("");
  const [active, setActive] = useState(null);
  const [completion, setCompletion] = useState({ finalAmount: "", partsUsed: "", notes: "" });

  const load = async () => {
    const list = await base44.entities.ServiceRequest.list("-created_date");
    setRequests(asList(list));
  };

  useEffect(() => {
    load().catch(() => setRequests([]));
  }, []);

  const activeJobs = requests.filter((r) => ["Approved", "In Progress"].includes(r.status));
  const completed = requests.filter((r) => r.status === "Completed");

  const startJob = async (request) => {
    setBusy(request.id);
    try {
      await changeStatus({ data: { requestId: request.id, status: "In Progress" } });
      toast.success("Job marked as in progress");
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not update the job");
    } finally {
      setBusy("");
    }
  };

  const completeJob = async (e) => {
    e.preventDefault();
    if (!active) return;
    setBusy("complete");
    try {
      await changeStatus({
        data: {
          requestId: active.id,
          status: "Completed",
          finalAmount: completion.finalAmount === "" ? undefined : Number(completion.finalAmount),
          partsUsed: completion.partsUsed,
          notes: completion.notes,
        },
      });
      toast.success("Job completed and added to the product history");
      setActive(null);
      setCompletion({ finalAmount: "", partsUsed: "", notes: "" });
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not complete the job");
    } finally {
      setBusy("");
    }
  };

  const approved = profile?.status === "Approved";

  return (
    <DashboardShell
      role="partner"
      active="/partner/jobs"
      title="Active jobs"
      description="Work approved by the customer, ready to be carried out and closed."
    >
      {!approved ? (
        <PartnerStatusNotice profile={profile} />
      ) : (
        <div className="space-y-5">
          <div className="space-y-3">
            {activeJobs.length === 0 && (
              <p className="rl-surface p-6 text-sm text-muted-foreground">
                No active jobs. When a customer approves your quotation, the job moves here.
              </p>
            )}
            {activeJobs.map((r) => (
              <div key={r.id} className="rl-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-semibold text-primary">{r.product_name}</p>
                      <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.customer_name || "Customer"} · {[r.address, r.city, r.pincode].filter(Boolean).join(", ")}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Approved amount {inr(r.quoted_amount)} · Preferred {formatDate(r.preferred_date)} ({r.time_slot})
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {r.status === "Approved" && (
                      <Button size="sm" className="rounded-full" onClick={() => startJob(r)} disabled={busy === r.id}>
                        <Play className="mr-1.5 h-3.5 w-3.5" /> Start job
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => {
                        setActive(r);
                        setCompletion({ finalAmount: r.quoted_amount || "", partsUsed: "", notes: "" });
                      }}
                    >
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Complete
                    </Button>
                  </div>
                </div>
                <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-foreground/80">
                  {r.description}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
              <Wrench className="h-4 w-4" /> Completed jobs
            </h2>
            {completed.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No completed jobs yet.</p>
            ) : (
              <div className="rl-surface mt-3 divide-y divide-border/70">
                {completed.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">{r.product_name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {r.customer_name} · completed {formatDate(r.completed_at || r.created_date)}
                        {r.parts_used ? ` · ${r.parts_used}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-heading text-sm font-semibold text-primary">
                        {inr(r.final_amount || r.quoted_amount)}
                      </span>
                      <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete job</DialogTitle>
            <DialogDescription>
              {active?.product_name} · closing the job writes the service into the product&apos;s history.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={completeJob} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="j-final">Final amount (₹)</Label>
              <Input
                id="j-final"
                type="number"
                min="0"
                value={completion.finalAmount}
                onChange={(e) => setCompletion((p) => ({ ...p, finalAmount: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="j-parts">Parts replaced</Label>
              <Input
                id="j-parts"
                value={completion.partsUsed}
                onChange={(e) => setCompletion((p) => ({ ...p, partsUsed: e.target.value }))}
                placeholder="Battery, display assembly…"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="j-notes">Work summary</Label>
              <Textarea
                id="j-notes"
                rows={3}
                value={completion.notes}
                onChange={(e) => setCompletion((p) => ({ ...p, notes: e.target.value }))}
                placeholder="What was done and anything the customer should know."
              />
            </div>
            <Button type="submit" className="w-full rounded-full" disabled={busy === "complete"}>
              {busy === "complete" ? "Saving…" : "Mark as completed"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}