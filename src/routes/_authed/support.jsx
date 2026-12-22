import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { LifeBuoy, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/support")({
  component: SupportPage,
});

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

const faqs = [
  {
    q: "How do I approve a quotation?",
    a: "Open the booking from My Bookings. When the partner sends a quotation it appears in the Quotation panel with an Approve and a Decline button. Work only starts after you approve.",
  },
  {
    q: "Why is my partner account pending?",
    a: "Every partner is document-verified by the RELOOP team before activation. You will receive a notification once the review is complete.",
  },
  {
    q: "Is the resale estimate guaranteed?",
    a: "No. It is calculated from your purchase price, age and condition as a guide. A resale partner reviews the product and sends the actual offer, which you can accept or decline.",
  },
  {
    q: "Are payments live?",
    a: "Payment gateway integration is coming. Until then, only a clearly labelled demo payment can be recorded so you can test the flow end to end.",
  },
];

function SupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "General", message: "" });

  const load = async () => {
    const list = await base44.entities.SupportTicket.list("-created_date");
    setTickets(Array.isArray(list) ? list : list?.items ?? []);
  };

  useEffect(() => {
    if (!user) return;
    load().catch(() => setTickets([]));
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || form.message.trim().length < 10) {
      return toast.error("Add a subject and describe the issue in a little more detail");
    }
    setSaving(true);
    try {
      await base44.entities.SupportTicket.create({
        name: user.full_name || user.email,
        email: user.email,
        phone: user.phone || "",
        subject: form.subject.trim(),
        category: form.category,
        message: form.message.trim(),
        status: "Open",
      });
      toast.success("Ticket raised — our team will reply by email");
      setForm({ subject: "", category: "General", message: "" });
      await load();
    } catch {
      toast.error("Could not raise the ticket");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      role="customer"
      active="/support"
      title="Support centre"
      description="Raise a ticket about a booking, resale, recycling or anything else — or check the answers below."
    >
      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <form onSubmit={submit} className="rl-surface p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
            <LifeBuoy className="h-4 w-4" /> Raise a support ticket
          </h2>
          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="s-subject">Subject</Label>
              <Input
                id="s-subject"
                value={form.subject}
                onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                placeholder="Repair delayed for my laptop"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-category">Category</Label>
              <select
                id="s-category"
                className={selectClass}
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {["General", "Booking", "Resale", "Recycling", "Complaint", "Partnership"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-message">Message</Label>
              <Textarea
                id="s-message"
                rows={5}
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                placeholder="Include the product name and what happened."
              />
            </div>
            <Button type="submit" className="w-full rounded-full" disabled={saving}>
              <Send className="mr-1.5 h-4 w-4" /> {saving ? "Sending…" : "Submit ticket"}
            </Button>
          </div>

          <div className="mt-6 border-t border-border/70 pt-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">My tickets</h3>
            {tickets.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No tickets raised yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border/70">
                {tickets.map((t) => (
                  <li key={t.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-foreground">{t.subject}</p>
                      <StatusBadge
                        status={t.status}
                        tone={t.status === "Resolved" ? "green" : t.status === "In progress" ? "blue" : "yellow"}
                      />
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {t.category} · {formatDate(t.created_date)}
                    </p>
                    {t.response && (
                      <p className="mt-2 rounded-lg bg-accent/60 p-2.5 text-xs leading-relaxed text-primary">
                        {t.response}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </form>

        <div className="rl-surface p-6">
          <h2 className="font-heading text-base font-semibold text-primary">Common questions</h2>
          <Accordion type="single" collapsible className="mt-3">
            {faqs.map((item) => (
              <AccordionItem key={item.q} value={item.q} className="border-border/70">
                <AccordionTrigger className="text-left text-sm font-medium text-foreground">{item.q}</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            You can also email support@reloop.in — every message creates a ticket so nothing gets lost.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}