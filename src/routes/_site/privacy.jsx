import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/privacy")({
  head: () => ({
    meta: [{ title: "Privacy Policy — RELOOP" }],
  }),
  component: PrivacyPage,
});

const sections = [
  {
    title: "What we collect",
    body: "Account details you provide (name, email, mobile number, city and PIN code), the products you register, service and resale requests you create, files you upload such as invoices and product photos, and the messages you send us through support.",
  },
  {
    title: "Why we collect it",
    body: "To operate your account, match you with verified service partners, keep a product's service history, produce quotations and receipts, contact you about your bookings, and meet legal and accounting requirements.",
  },
  {
    title: "Who can see your data",
    body: "You; the service partner assigned to a specific job (limited to the details needed to complete it); and RELOOP administrators who manage the platform. Partners cannot see another customer's records, and customers cannot see each other's records.",
  },
  {
    title: "Uploaded documents",
    body: "Invoices, product photos and partner certificates are stored in private storage. They are accessed through time-limited signed links rather than public URLs.",
  },
  {
    title: "Payments",
    body: "Payment records contain amounts, status and a receipt reference. Card, UPI and net-banking credentials are never stored on RELOOP servers — they are handled by the payment gateway once one is connected.",
  },
  {
    title: "Your choices",
    body: "You can update your profile details at any time. To request deletion of your account, contact support. Some records, such as completed service and payment history, may be retained where required for accounting or dispute resolution.",
  },
  {
    title: "Contact",
    body: "For any privacy question, write to support@reloop.in with the subject line \"Privacy request\".",
  },
];

function PrivacyPage() {
  return (
    <section className="rl-container max-w-3xl py-16 sm:py-24">
      <p className="rl-eyebrow">Legal</p>
      <h1 className="mt-4 text-4xl font-semibold text-primary">Privacy Policy</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated 11 November 2026</p>
      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <div key={section.title}>
            <h2 className="font-heading text-lg font-semibold text-primary">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}