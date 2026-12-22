import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, IndianRupee, Star, Wrench } from "lucide-react";
import { base44 } from "@/api/base44Client";
import DashboardShell from "@/components/dash/DashboardShell";
import StatCard from "@/components/dash/StatCard";
import StatusBadge from "@/components/dash/StatusBadge";
import PartnerStatusNotice from "@/components/partner/PartnerStatusNotice";
import { usePartnerProfile } from "@/components/partner/usePartnerProfile";
import { bookingStatusTone, partnerStatusTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/partner/")({
  component: PartnerDashboard,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function PartnerDashboard() {
  const { profile } = usePartnerProfile();
  const [requests, setRequests] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    base44.entities.ServiceRequest.list("-created_date")
      .then((list) => setRequests(asList(list)))
      .catch(() => setRequests([]));
    base44.entities.Review.list("-created_date")
      .then((list) => setReviews(asList(list)))
      .catch(() => setReviews([]));
    base44.entities.Payment.list("-created_date")
      .then((list) => setPayments(asList(list)))
      .catch(() => setPayments([]));
  }, []);

  const approved = profile?.status === "Approved";
  const newRequests = requests.filter((r) => ["Requested", "Partner Assigned", "Inspection Pending"].includes(r.status));
  const activeJobs = requests.filter((r) => ["Approved", "In Progress"].includes(r.status));
  const completed = requests.filter((r) => r.status === "Completed");
  const earnings = payments
    .filter((p) => ["Paid", "Demo paid"].includes(p.status))
    .reduce((sum, p) => sum + Number(p.total || 0), 0);
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
    : "—";

  return (
    <DashboardShell
      role="partner"
      active="/partner"
      title={`Welcome, ${(profile?.business_name || "partner").split(" ")[0]}`}
      description="Your assigned jobs, quotations and business performance."
      actions={
        profile && (
          <StatusBadge status={profile.status} tone={partnerStatusTone[profile.status]} className="px-3 py-1.5 text-xs" />
        )
      }
    >
      {!approved ? (
        <PartnerStatusNotice profile={profile} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="New requests" value={newRequests.length} icon={Wrench} hint="Awaiting your response" />
            <StatCard label="Active jobs" value={activeJobs.length} icon={BadgeCheck} tone="accent" hint="Approved and in progress" />
            <StatCard label="Completed jobs" value={completed.length} icon={ArrowUpRight} tone="accent" hint="Recorded on product history" />
            <StatCard label="Recorded earnings" value={inr(earnings)} icon={IndianRupee} hint="From recorded payments" />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold text-primary">Latest requests</h2>
                <Link to="/partner/requests" className="text-xs font-semibold text-primary">
                  View all
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {requests.slice(0, 5).map((r) => (
                  <div key={r.id} className="rl-surface flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{r.product_name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {r.type === "repair" ? `Repair · ${r.issue_category || "General"}` : `Maintenance · ${r.maintenance_type || "Servicing"}`} ·{" "}
                        {r.city}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                      <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(r.created_date)}</p>
                    </div>
                  </div>
                ))}
                {requests.length === 0 && (
                  <p className="rl-surface p-5 text-sm text-muted-foreground">
                    No requests yet. New jobs assigned to your business will appear here.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rl-surface p-5">
                <h2 className="font-heading text-base font-semibold text-primary">Reputation</h2>
                <div className="mt-3 flex items-center gap-3">
                  <p className="flex items-center gap-1 font-heading text-2xl font-semibold text-primary">
                    {avgRating} <Star className="h-4 w-4 fill-current" />
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {reviews.length} review{reviews.length === 1 ? "" : "s"} from completed jobs
                  </p>
                </div>
                <div className="mt-4 space-y-2 border-t border-border/70 pt-3 text-sm">
                  <p className="flex justify-between text-muted-foreground">
                    <span>Services offered</span>
                    <span className="text-right text-foreground">{(profile.services || []).join(", ")}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>Cities</span>
                    <span className="text-foreground">{profile.city}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>Experience</span>
                    <span className="text-foreground">{profile.years_experience || 0} years</span>
                  </p>
                </div>
                <Link to="/partner/reviews" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Read reviews <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="rl-surface p-5">
                <h2 className="font-heading text-base font-semibold text-primary">Reminders</h2>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Quotations must be sent from the Requests page. Customers approve the amount before a job moves to
                  Approved, and only then can you start work.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}