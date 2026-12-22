import { Link } from "@tanstack/react-router";
import { Clock, ShieldX, Store } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown on partner pages until the admin has approved the business. */
export default function PartnerStatusNotice({ profile }) {
  if (profile === undefined) {
    return <div className="rl-surface h-40 animate-pulse" />;
  }

  if (!profile) {
    return (
      <div className="rl-surface p-8">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/[0.07] text-primary">
          <Store className="h-5 w-5" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-semibold text-primary">Become a RELOOP partner</h2>
        <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Apply as a repair, maintenance, resale or recycling partner. Our team verifies your documents before any
          customer requests are assigned to you.
        </p>
        <Button asChild className="mt-5 rounded-full">
          <Link to="/partner-apply">Start partner application</Link>
        </Button>
      </div>
    );
  }

  const pending = profile.status === "Pending";
  const rejected = profile.status === "Rejected";

  return (
    <div className="rl-surface p-8">
      <span
        className={`grid h-11 w-11 place-items-center rounded-2xl ${
          rejected ? "bg-destructive/10 text-destructive" : "bg-[#faf1d8] text-[#6d5210]"
        }`}
      >
        {rejected ? <ShieldX className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
      </span>
      <h2 className="mt-4 font-heading text-lg font-semibold text-primary">
        {pending ? "Your application is under review" : "Your application was not approved"}
      </h2>
      <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted-foreground">
        {pending
          ? `${profile.business_name} has been submitted to the RELOOP team. You will be notified once your documents are verified.`
          : profile.review_note || "Please contact support if you would like to discuss the decision."}
      </p>
      <Button asChild variant="outline" className="mt-5 rounded-full">
        <Link to="/partner/profile">View business profile</Link>
      </Button>
    </div>
  );
}