import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/terms")({
  head: () => ({
    meta: [{ title: "Terms & Conditions — RELOOP" }],
  }),
  component: TermsPage,
});

const sections = [
  {
    title: "About these terms",
    body: "RELOOP is a platform that connects customers with independent, verified service partners for repair, maintenance, resale and recycling. By creating an account you agree to these terms.",
  },
  {
    title: "Your account",
    body: "You are responsible for the accuracy of the information you provide and for keeping your login secure. Accounts are personal; do not share your credentials.",
  },
  {
    title: "Product records",
    body: "The serial number, purchase details and images you provide must be accurate and belong to you. A RELOOP product ID is an internal reference and does not by itself prove ownership.",
  },
  {
    title: "Quotations and approvals",
    body: "A partner inspection produces a quotation. Work only begins after you approve it. Quotations may change if additional faults are found during repair, and any change requires your approval again.",
  },
  {
    title: "Resale",
    body: "Indicative estimates shown on submission are guidance only and are not guaranteed prices. A binding offer is issued by a resale partner after review. Ownership transfer is recorded only after a completed transaction.",
  },
  {
    title: "Recycling",
    body: "Recycling is carried out by authorised partners. Please remove personal data and accessories not intended for recycling before handover.",
  },
  {
    title: "Payments",
    body: "Amounts shown on a quotation include any applicable platform fee and taxes where configured. Where an online payment gateway is not yet active, the booking is marked as unpaid in the platform and settlement happens directly with the partner.",
  },
  {
    title: "Reviews and conduct",
    body: "Reviews are published for completed services only. RELOOP may remove content that is abusive, false or unrelated to a service.",
  },
  {
    title: "Liability",
    body: "Service partners are independent businesses responsible for the work they perform. RELOOP verifies documents and monitors quality, but does not itself perform repairs, resale or recycling.",
  },
];

function TermsPage() {
  return (
    <section className="rl-container max-w-3xl py-16 sm:py-24">
      <p className="rl-eyebrow">Legal</p>
      <h1 className="mt-4 text-4xl font-semibold text-primary">Terms &amp; Conditions</h1>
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