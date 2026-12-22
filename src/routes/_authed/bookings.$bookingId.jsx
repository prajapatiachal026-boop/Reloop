import { useEffect, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  ArrowLeft,
  BadgeCheck,
  CreditCard,
  Download,
  LifeBuoy,
  Loader2,
  MapPin,
  Star,
  XCircle,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { recordDemoPayment, respondToQuotation } from "@/lib/server-fns";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { bookingStatusTone } from "@/lib/status";
import { formatDate, formatDateTime, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/bookings/$bookingId")({
  component: BookingDetailPage,
});

const FLOW = ["Requested", "Partner Assigned", "Inspection Pending", "Quote Sent", "Approved", "In Progress", "Completed"];

function BookingDetailPage() {
  const { bookingId } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const acceptQuote = useServerFn(respondToQuotation);
  const payDemo = useServerFn(recordDemoPayment);

  const [request, setRequest] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [busy, setBusy] = useState("");
  const [payOpen, setPayOpen] = useState(false);
  const [method, setMethod] = useState("UPI");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = async () => {
    const [req, quotes, pays, revs] = await Promise.all([
      base44.entities.ServiceRequest.get(bookingId),
      base44.entities.Quotation.filter({ request_id: bookingId }),
      base44.entities.Payment.filter({ request_id: bookingId }),
      base44.entities.Review.filter({ request_id: bookingId }),
    ]);
    setRequest(req);
    setQuotations(Array.isArray(quotes) ? quotes : quotes?.items ?? []);
    setPayments(Array.isArray(pays) ? pays : pays?.items ?? []);
    setReviews(Array.isArray(revs) ? revs : revs?.items ?? []);
  };

  useEffect(() => {
    if (!user) return;
    load().catch(() => setRequest(null));
  }, [user, bookingId]);

  const answerQuotation = async (quotation, action) => {
    setBusy(action);
    try {
      await acceptQuote({ data: { quotationId: quotation.id, action } });
      toast.success(action === "accept" ? "Quotation approved" : "Quotation declined");
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not update the quotation");
    } finally {
      setBusy("");
    }
  };

  const payNow = async () => {
    setBusy("pay");
    try {
      const result = await payDemo({ data: { requestId: bookingId, method } });
      toast.success(`Demo payment recorded · ${result.receiptNo}`);
      setPayOpen(false);
      await load();
    } catch (err) {
      toast.error(err?.message || "Could not record the payment");
    } finally {
      setBusy("");
    }
  };

  const cancelBooking = async () => {
    setBusy("cancel");
    try {
      await base44.entities.ServiceRequest.update(bookingId, {
        status: "Cancelled",
        cancel_reason: "Cancelled by customer",
      });
      toast.success("Booking cancelled");
      await load();
    } catch {
      toast.error("Could not cancel this booking");
    } finally {
      setBusy("");
    }
  };

  const submitReview = async () => {
    setBusy("review");
    try {
      await base44.entities.Review.create({
        request_id: bookingId,
        service_type: request.type,
        customer_user_id: user.id,
        customer_name: user.full_name || "",
        partner_user_id: request.partner_user_id || "",
        partner_name: request.partner_name || "",
        rating: Number(rating),
        comment: comment.trim(),
        hidden: false,
      });
      toast.success("Thanks for reviewing your service");
      setReviewOpen(false);
      setComment("");
      await load();
    } catch {
      toast.error("Could not save the review");
    } finally {
      setBusy("");
    }
  };

  if (!request) {
    return (
      <DashboardShell role="customer" active="/bookings" title="Booking details">
        <Skeleton className="h-72 rounded-[1.75rem]" />
      </DashboardShell>
    );
  }

  const quotation = quotations.find((q) => q.status === "Pending") || quotations[0];
  const payment = payments[0];
  const review = reviews[0];
  const cancelled = request.status === "Cancelled";
  const currentIndex = FLOW.indexOf(request.status);
  const canPay = ["Approved", "In Progress", "Completed"].includes(request.status) && !payment;
  const canReview = request.status === "Completed" && !review;

  return (
    <DashboardShell
      role="customer"
      active="/bookings"
      title={request.product_name}
      description={`${request.type === "repair" ? "Repair" : "Maintenance"} request · ${request.product_brand || ""} ${request.product_model || ""}`}
      actions={
        <Button variant="outline" className="rounded-full" asChild>
          <Link to="/bookings">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> All bookings
          </Link>
        </Button>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <div className="rl-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge status={request.status} tone={bookingStatusTone[request.status]} />
              <p className="font-heading text-lg font-semibold text-primary">
                {request.final_amount || request.quoted_amount ? inr(request.final_amount || request.quoted_amount) : "Awaiting quotation"}
              </p>
            </div>

            {cancelled ? (
              <p className="mt-4 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
                This booking was cancelled. {request.cancel_reason ? `Reason: ${request.cancel_reason}` : ""}
              </p>
            ) : (
              <ol className="mt-6 space-y-4">
                {FLOW.map((step, i) => {
                  const done = currentIndex >= i;
                  const isCurrent = currentIndex === i;
                  return (
                    <li key={step} className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                          done
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground",
                        )}
                      >
                        {done ? "✓" : i + 1}
                      </span>
                      <div>
                        <p className={cn("text-sm", isCurrent ? "font-semibold text-primary" : done ? "text-foreground" : "text-muted-foreground")}>
                          {step}
                        </p>
                        {step === "Quote Sent" && request.quoted_amount && (
                          <p className="text-[11px] text-muted-foreground">Quotation {inr(request.quoted_amount)}</p>
                        )}
                        {step === "Partner Assigned" && request.partner_name && (
                          <p className="text-[11px] text-muted-foreground">{request.partner_name}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="mt-6 grid gap-4 border-t border-border/70 pt-5 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {request.type === "repair" ? "Issue" : "Maintenance type"}
                </p>
                <p className="mt-0.5 text-foreground">
                  {request.type === "repair" ? request.issue_category || "—" : request.maintenance_type || "—"}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Partner</p>
                <p className="mt-0.5 text-foreground">{request.partner_name || "Not assigned yet"}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Preferred slot</p>
                <p className="mt-0.5 text-foreground">
                  {formatDate(request.preferred_date)} · {request.time_slot}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Requested on</p>
                <p className="mt-0.5 text-foreground">{formatDate(request.created_date)}</p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-muted/60 p-4">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Description</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/85">{request.description}</p>
              <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {[request.address, request.city, request.pincode].filter(Boolean).join(", ")}
              </p>
              {request.parts_used && (
                <p className="mt-2 text-xs text-muted-foreground">Parts used: {request.parts_used}</p>
              )}
            </div>

            {!["Completed", "Cancelled"].includes(request.status) && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={cancelBooking}
                disabled={busy === "cancel"}
              >
                <XCircle className="mr-1.5 h-4 w-4" /> Cancel this booking
              </Button>
            )}
          </div>

          {request.inspection_notes && (
            <div className="rl-surface p-6">
              <h2 className="font-heading text-base font-semibold text-primary">Partner notes</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{request.inspection_notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="rl-surface p-6">
            <h2 className="font-heading text-base font-semibold text-primary">Quotation</h2>
            {!quotation ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The partner will inspect your product and send a quotation. You approve the amount before any work
                begins — nothing is confirmed automatically.
              </p>
            ) : (
              <div className="mt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-muted-foreground">{quotation.partner_name}</p>
                  <StatusBadge status={quotation.status} tone={quotation.status === "Accepted" ? "green" : quotation.status === "Rejected" ? "red" : "yellow"} />
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Parts</dt>
                    <dd>{inr(quotation.parts_cost)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Labour</dt>
                    <dd>{inr(quotation.labour_cost)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Platform fee</dt>
                    <dd>{inr(quotation.platform_fee)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Taxes</dt>
                    <dd>{inr(quotation.tax)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-border/70 pt-2 font-semibold text-primary">
                    <dt>Total</dt>
                    <dd>{inr(quotation.total)}</dd>
                  </div>
                </dl>
                {quotation.notes && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{quotation.notes}</p>}
                {quotation.valid_until && (
                  <p className="mt-2 text-[11px] text-muted-foreground">Valid until {formatDate(quotation.valid_until)}</p>
                )}

                {quotation.status === "Pending" && (
                  <div className="mt-4 flex gap-2">
                    <Button
                      className="flex-1 rounded-full"
                      onClick={() => answerQuotation(quotation, "accept")}
                      disabled={busy === "accept"}
                    >
                      {busy === "accept" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <BadgeCheck className="mr-1.5 h-4 w-4" />}
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 rounded-full"
                      onClick={() => answerQuotation(quotation, "reject")}
                      disabled={busy === "reject"}
                    >
                      Decline
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="rl-surface p-6">
            <h2 className="font-heading text-base font-semibold text-primary">Payment</h2>
            {payment ? (
              <div className="mt-3">
                <div className="flex items-center justify-between">
                  <p className="font-heading text-lg font-semibold text-primary">{inr(payment.total)}</p>
                  <StatusBadge status={payment.status} tone={payment.status === "Paid" ? "green" : "yellow"} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Receipt {payment.receipt_no} · {payment.method} · {formatDateTime(payment.paid_at || payment.created_date)}
                </p>
                {payment.status === "Demo paid" && (
                  <p className="mt-3 rounded-xl bg-[#faf1d8] p-3 text-[11px] leading-relaxed text-[#6d5210]">
                    This is a demo payment. No payment gateway is connected yet, so no real money was transferred.
                  </p>
                )}
                <Button
                  variant="outline"
                  className="mt-4 w-full rounded-full"
                  onClick={async () => {
                    const { downloadReceipt } = await import("@/lib/receipt");
                    downloadReceipt({
                      payment,
                      request,
                      customerName: user?.full_name || request.customer_name,
                    });
                  }}
                >
                  <Download className="mr-1.5 h-4 w-4" /> Download receipt
                </Button>
              </div>
            ) : canPay ? (
              <div className="mt-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Payable amount {inr(request.final_amount || request.quoted_amount)}. Online payments are not live
                  yet — you can record a clearly labelled demo payment to test the flow.
                </p>
                <Button className="mt-4 w-full rounded-full" onClick={() => setPayOpen(true)}>
                  <CreditCard className="mr-1.5 h-4 w-4" /> Demo payment
                </Button>
              </div>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Payment becomes available once you approve the quotation.
              </p>
            )}
          </div>

          <div className="rl-surface p-6">
            <h2 className="font-heading text-base font-semibold text-primary">Review</h2>
            {review ? (
              <div className="mt-2">
                <p className="flex items-center gap-1 text-primary">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={cn("h-4 w-4", i < review.rating ? "fill-current" : "opacity-25")} />
                  ))}
                </p>
                {review.comment && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>}
              </div>
            ) : canReview ? (
              <div className="mt-2">
                <p className="text-sm text-muted-foreground">How did the service go? Your review helps other customers.</p>
                <Button variant="outline" className="mt-3 w-full rounded-full" onClick={() => setReviewOpen(true)}>
                  <Star className="mr-1.5 h-4 w-4" /> Write a review
                </Button>
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Reviews open once the service is completed.</p>
            )}
          </div>

          <Link
            to="/support"
            className="rl-surface flex items-center gap-3 p-5 transition hover:border-primary/30"
          >
            <LifeBuoy className="h-5 w-5 text-primary" />
            <span>
              <span className="block text-sm font-medium text-foreground">Need help with this booking?</span>
              <span className="text-xs text-muted-foreground">Raise a support ticket and our team will step in.</span>
            </span>
          </Link>
        </div>
      </div>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Demo payment</DialogTitle>
            <DialogDescription>
              This records a test payment against your booking. No real money is charged and no gateway is
              connected yet.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Payment method</Label>
            <div className="grid grid-cols-3 gap-2">
              {["UPI", "Card", "Net banking"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMethod(option)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                    method === option ? "border-primary bg-primary/[0.06] text-primary" : "border-border text-muted-foreground",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
            <div className="flex justify-between rounded-xl bg-muted/60 p-3 text-sm">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold text-primary">{inr(request.final_amount || request.quoted_amount)}</span>
            </div>
            <Button className="w-full rounded-full" onClick={payNow} disabled={busy === "pay"}>
              {busy === "pay" ? "Recording…" : "Record demo payment"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review your service</DialogTitle>
            <DialogDescription>Your feedback is shared with {request.partner_name || "the partner"}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Rating</Label>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star`}>
                    <Star className={cn("h-7 w-7 text-primary", n <= rating ? "fill-current" : "opacity-25")} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="review-comment">Comment</Label>
              <Textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Was the work explained clearly? Would you book again?"
              />
            </div>
            <Button className="w-full rounded-full" onClick={submitReview} disabled={busy === "review"}>
              {busy === "review" ? "Saving…" : "Submit review"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}