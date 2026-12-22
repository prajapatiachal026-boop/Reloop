import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import PartnerStatusNotice from "@/components/partner/PartnerStatusNotice";
import { usePartnerProfile } from "@/components/partner/usePartnerProfile";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/partner/reviews")({
  component: PartnerReviewsPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function PartnerReviewsPage() {
  const { user } = useAuth();
  const { profile } = usePartnerProfile();
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (!user) return;
    base44.entities.Review.filter({ partner_user_id: user.id })
      .then((list) => setReviews(asList(list)))
      .catch(() => setReviews([]));
  }, [user]);

  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
    : "—";

  return (
    <DashboardShell
      role="partner"
      active="/partner/reviews"
      title="Customer reviews"
      description="Feedback from customers whose jobs you completed."
    >
      {profile?.status !== "Approved" ? (
        <PartnerStatusNotice profile={profile} />
      ) : (
        <>
          <div className="rl-surface flex items-center gap-4 p-6">
            <p className="font-heading text-3xl font-semibold text-primary">{average}</p>
            <div>
              <div className="flex gap-1 text-primary">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={cn("h-4 w-4", Number(average) >= n ? "fill-current" : "opacity-25")}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {reviews.length} review{reviews.length === 1 ? "" : "s"} from completed services
              </p>
            </div>
          </div>

          {reviews.length === 0 ? (
            <p className="rl-surface mt-4 p-6 text-sm text-muted-foreground">
              No reviews yet. Customers can review a service once the job is marked completed.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {reviews.map((review) => (
                <div key={review.id} className="rl-surface p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{review.customer_name || "RELOOP customer"}</p>
                    <div className="flex gap-0.5 text-primary">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={cn("h-3.5 w-3.5", n <= review.rating ? "fill-current" : "opacity-25")} />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>
                  )}
                  <p className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                    {review.service_type === "repair" ? "Repair" : "Maintenance"} · {formatDate(review.created_date)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}