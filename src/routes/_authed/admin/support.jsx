import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { LifeBuoy, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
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
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/support")({
  component: AdminSupportPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function AdminSupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(null);
  const [active, setActive] = useState(null);
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState("In progress");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const list = await base44.entities.SupportTicket.list("-created_date");
    setTickets(asList(list));
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    load().catch(() => setTickets([]));
  }, [user]);

  const save = async () => {
    if (!active) return;
    setBusy(true);
    try {
      await base44.entities.SupportTicket.update(active.id, { response, status });
      toast.success("Ticket updated");
      setActive(null);
      setResponse("");
      await load();
    } catch {
      toast.error("Could not update the ticket");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell
      role="admin"
      active="/admin/support"
      title="Support tickets"
      description="Complaints and enquiries raised from the website and the customer dashboard."
    >
      <AdminGuard user={user}>
        {tickets === null ? (
          <div className="space-y-2">{[1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />)}</div>
        ) : tickets.length === 0 ? (
          <p className="rl-surface p-6 text-sm text-muted-foreground">No support tickets yet.</p>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className="rl-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-semibold text-primary">{t.subject || "Support request"}</p>
                      <StatusBadge status={t.status} tone={t.status === "Resolved" ? "green" : t.status === "In progress" ? "blue" : "yellow"} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t.name} · {t.email}
                      {t.phone ? ` · ${t.phone}` : ""} · {t.category} · {formatDateTime(t.created_date)}
                    </p>
                    <p className="mt-2 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-foreground/80">{t.message}</p>
                    {t.response && (
                      <p className="mt-2 rounded-xl bg-accent/60 p-3 text-xs leading-relaxed text-primary">
                        Response: {t.response}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => {
                      setActive(t);
                      setResponse(t.response || "");
                      setStatus(t.status === "Open" ? "In progress" : t.status);
                    }}
                  >
                    <LifeBuoy className="mr-1.5 h-3.5 w-3.5" /> Respond
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminGuard>

      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Respond to ticket</DialogTitle>
            <DialogDescription>
              {active?.name} · {active?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
              >
                {["Open", "In progress", "Resolved"].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-response">Response</Label>
              <Textarea
                id="t-response"
                rows={4}
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="What did you tell the customer?"
              />
            </div>
            <Button className="w-full rounded-full" onClick={save} disabled={busy}>
              <Send className="mr-1.5 h-4 w-4" /> {busy ? "Saving…" : "Save response"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}