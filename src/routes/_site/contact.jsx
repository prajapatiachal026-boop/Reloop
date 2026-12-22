import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Mail, MapPin, MessageSquare, Phone, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact RELOOP — Support, Complaints & Partnerships" },
      {
        name: "description",
        content:
          "Questions about a repair, a booking, a resale offer or a recycling pickup? Contact the RELOOP support team.",
      },
    ],
  }),
  component: ContactPage,
});

const faqs = [
  {
    q: "How do I book a repair?",
    a: "Create a free account, register the product once, then choose Book a Service. Describe the issue, pick a partner near you and wait for the quotation — you approve the amount before any work begins.",
  },
  {
    q: "Is the resale estimate a guaranteed price?",
    a: "No. The estimate shown when you submit a product is indicative only. A resale partner reviews the product and sends an actual offer, which you can accept or reject.",
  },
  {
    q: "Who can see my product history?",
    a: "Only you, the partner assigned to a specific job, and RELOOP administrators. Partners never get access to another customer's data.",
  },
  {
    q: "Do you charge for registering a product?",
    a: "Registration is free. You only pay for a service after you approve a partner's quotation.",
  },
  {
    q: "How do payments work today?",
    a: "Quotations show the full breakdown — parts, labour, platform fee and taxes. Online payment gateways are being connected; until then, approved bookings can be settled directly with the partner and are clearly marked as unpaid in your dashboard.",
  },
];

const emptyForm = { name: "", email: "", phone: "", subject: "", category: "General", message: "" };

function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please add your name, email and a short message.");
      return;
    }
    setSaving(true);
    try {
      await base44.entities.SupportTicket.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim() || "General enquiry",
        category: form.category,
        message: form.message.trim(),
        status: "Open",
      });
      toast.success("Message sent. Our team will get back to you by email.");
      setForm(emptyForm);
    } catch {
      toast.error("We could not send your message. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className="border-b border-border/60 bg-card/50">
        <div className="rl-container py-16 sm:py-20">
          <p className="rl-eyebrow">Contact</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.1] text-primary sm:text-5xl">
            Talk to the RELOOP team.
          </h1>
          <p className="mt-5 max-w-xl text-[0.975rem] leading-relaxed text-muted-foreground">
            Bookings, quotations, resale offers, recycling pickups or partnership enquiries — send us a
            message and we will respond by email.
          </p>
        </div>
      </section>

      <section className="rl-container grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr]">
        <form onSubmit={submit} className="rl-surface p-7 sm:p-9">
          <h2 className="font-heading text-xl font-semibold text-primary">Send a message</h2>
          <p className="mt-1 text-sm text-muted-foreground">We reply to every message within two working days.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={form.name} onChange={update("name")} placeholder="Your name" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Mobile number</Label>
              <Input id="phone" value={form.phone} onChange={update("phone")} placeholder="10-digit mobile" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">Topic</Label>
              <select
                id="category"
                value={form.category}
                onChange={update("category")}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="General">General enquiry</option>
                <option value="Booking">Service booking</option>
                <option value="Resale">Resale or trade-in</option>
                <option value="Recycling">Recycling</option>
                <option value="Complaint">Complaint</option>
                <option value="Partnership">Partnership</option>
              </select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" value={form.subject} onChange={update("subject")} placeholder="How can we help?" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                rows={5}
                value={form.message}
                onChange={update("message")}
                placeholder="Tell us what you need help with."
              />
            </div>
          </div>

          <Button type="submit" disabled={saving} className="mt-6 w-full rounded-full sm:w-auto">
            <Send className="mr-2 h-4 w-4" />
            {saving ? "Sending…" : "Send message"}
          </Button>
        </form>

        <div className="space-y-5">
          <div className="rl-surface p-7">
            <h2 className="font-heading text-lg font-semibold text-primary">Reach us directly</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-primary/70" /> support@reloop.in
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-primary/70" /> +91 80 4000 0000
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-primary/70" /> Bengaluru, Karnataka, India
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="h-4 w-4 text-primary/70" /> Mon–Sat, 10:00–19:00 IST
              </li>
            </ul>
            <WhatsAppButton className="mt-5 w-full" />
          </div>

          <div className="rl-surface p-7">
            <h2 className="font-heading text-lg font-semibold text-primary">Frequently asked</h2>
            <Accordion type="single" collapsible className="mt-3">
              {faqs.map((item) => (
                <AccordionItem key={item.q} value={item.q} className="border-border/70">
                  <AccordionTrigger className="text-left text-sm font-medium text-foreground">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </>
  );
}