import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ClipboardList, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { submitQuotation, updateJobStatus } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import PartnerStatusNotice from "@/components/partner/PartnerStatusNotice";
import { usePartnerProfile } from "@/components/partner/usePartnerProfile";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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

export const Route = createFileRoute("/_authed/partner/requests")({
  component: PartnerRequestsPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const INBOX = ["Requested", "Partner Assigned", "Inspection Pending", "Quote Sent"];

function PartnerRequestsPage() {
  const { profile } = usePartnerProfile();
  const sendQuote = useServerFn(submitQuotation);
  const changeStatus = useServerFn(updateJobStatus);

  const [requests, setRequests] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [active, setActive] = useState(null);
  const [busy, setBusy] = useState("");
  const [quote, setQuote] = useState({ partsCost: "", labourCost: "", additionalCharges: "", notes: "" });

  const load = async () => {
    const [reqs, quotes] = await Promise.all([
      base44.entities.ServiceRequest.list("-created_date"),
      base44.entities.Quotation.list("-created_date"),
    ]);
    setRequests(asList(reqs));
    setQuotations(asList(quotes));
  };

  useEffect(() => {
    load().catch(() => setRequests([]));
  }, []);

  const inbox = requests.filter((r) => INBOX.includes(r.status));

  const acceptJob = async (request) => {
    setBusy(request.id);
    try {
      await changeStatus({ data: { requestId: request.id, status: "Inspection Pending" } });
      toast.success("Job accepted — inspection stage started");
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not accept the job");
    } finally {
      setBusy("");
    }
  };

  const declineJob = async (request) => {
    setBusy(request.id);
    try {
      await changeStatus({
        data: { requestId: request.id, status: "Cancelled", notes: "Declined by service partner" },
      });
      toast.success("Job declined");
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not decline the job");
    } finally {
      setBusy("");
    }
  };

  const submitQuote = async (e) => {
    e.preventDefault();
    if (!active) return;
    const parts = Number(quote.partsCost || 0);
    const labour = Number(quote.labourCost || 0);
    const additional = Number(quote.additionalCharges || 0);
    if (!parts && !labour) return toast.error("Add a parts or labour amount");
    setBusy("quote");
    try {
      await sendQuote({
        data: {
          requestId: active.id,
          partsCost: parts,
          labourCost: labour,
          additionalCharges: additional,
          notes: quote.notes,
        },
      });
      toast.success("Quotation sent to the customer");
      setActive(null);
      setQuote({ partsCost: "", labourCost: "", additionalCharges: "", notes: "" });
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not send the quotation");
    } finally {
      setBusy("");
    }
  };

  const approved = profile?.status === "Approved";

  return (
    <DashboardShell
      role="partner"
      active="/partner/requests"
      title="New requests"
      description="Accept assigned jobs, record your inspection and send an itemised quotation."
    >
      {!approved ? (
        <PartnerStatusNotice profile={profile} />
      ) : (
        <>
          <div className="space-y-3">
            {inbox.length === 0 && (
              <p className="rl-surface p-6 text-sm text-muted-foreground">
                No new requests right now. RELOOP assigns jobs that match your city and service categories.
              </p>
            )}
            {inbox.map((r) => {
              const quoteForRequest = quotations.find((q) => q.request_id === r.id);
              return (
                <div key={r.id} className="rl-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-heading text-sm font-semibold text-primary">{r.product_name}</p>
                        <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {r.type === "repair" ? `Repair · ${r.issue_category || "General"}` : `Maintenance · ${r.maintenance_type || "Servicing"}`} ·{" "}
                        {r.product_brand} {r.product_model}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {r.customer_name || "Customer"} · {[r.city, r.pincode].filter(Boolean).join(" ")} · Preferred{" "}
                        {formatDate(r.preferred_date)} ({r.time_slot})
                      </p>
                    </div>
                    {quoteForRequest && (
                      <div className="text-right">
                        <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">Your quotation</p>
                        <p className="font-heading text-sm font-semibold text-primary">{inr(quoteForRequest.total)}</p>
                        <StatusBadge
                          status={quoteForRequest.status}
                          tone={quoteForRequest.status === "Accepted" ? "green" : quoteForRequest.status === "Rejected" ? "red" : "yellow"}
                        />
                      </div>
                    )}
                  </div>

                  <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-foreground/80">
                    {r.description}
                  </p>

                  {r.status === "Partner Assigned" && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" className="rounded-full" onClick={() => acceptJob(r)} disabled={busy === r.id}>
                        Accept job
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-full" onClick={() => declineJob(r)} disabled={busy === r.id}>
                        Decline
                      </Button>
                    </div>
                  )}

                  {["Inspection Pending", "Partner Assigned"].includes(r.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-3 rounded-full"
                      onClick={() => {
                        setActive(r);
                        setQuote({ partsCost: "", labourCost: "", additionalCharges: "", notes: "" });
                      }}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" /> Send quotation
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-7">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
              <ClipboardList className="h-4 w-4" /> Quotations sent
            </h2>
            {quotations.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">You have not sent any quotations yet.</p>
            ) : (
              <div className="rl-surface mt-3 divide-y divide-border/70">
                {quotations.map((q) => (
                  <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">{q.product_name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {q.customer_name} · {formatDate(q.created_date)}
                        {q.valid_until ? ` · valid until ${formatDate(q.valid_until)}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-heading text-sm font-semibold text-primary">{inr(q.total)}</span>
                      <StatusBadge status={q.status} tone={q.status === "Accepted" ? "green" : q.status === "Rejected" ? "red" : "yellow"} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send quotation</DialogTitle>
            <DialogDescription>
              {active?.product_name} · the customer approves this amount before the job can start.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitQuote} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="q-parts">Parts cost (₹)</Label>
                <Input
                  id="q-parts"
                  type="number"
                  min="0"
                  value={quote.partsCost}
                  onChange={(e) => setQuote((p) => ({ ...p, partsCost: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="q-labour">Labour cost (₹)</Label>
                <Input
                  id="q-labour"
                  type="number"
                  min="0"
                  value={quote.labourCost}
                  onChange={(e) => setQuote((p) => ({ ...p, labourCost: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-extra">Additional charges (₹)</Label>
              <Input
                id="q-extra"
                type="number"
                min="0"
                value={quote.additionalCharges}
                onChange={(e) => setQuote((p) => ({ ...p, additionalCharges: e.target.value }))}
                placeholder="Travel, consumables, taxes"
              />
            </div>
            <div className="rounded-xl bg-muted/60 p-3 text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="float-right font-semibold text-primary">
                {inr(
                  Number(quote.partsCost || 0) + Number(quote.labourCost || 0) + Number(quote.additionalCharges || 0),
                )}
              </span>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-notes">Inspection notes</Label>
              <Textarea
                id="q-notes"
                rows={3}
                value={quote.notes}
                onChange={(e) => setQuote((p) => ({ ...p, notes: e.target.value }))}
                placeholder="What the inspection found and what will be replaced."
              />
            </div>
            <Button type="submit" className="w-full rounded-full" disabled={busy === "quote"}>
              {busy === "quote" ? "Sending…" : "Send quotation"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}