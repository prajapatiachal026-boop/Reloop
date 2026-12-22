import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Plus, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import EmptyState from "@/components/dash/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { bookingStatusTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/bookings/")({
  component: BookingsPage,
});

const FILTERS = ["All", "Open", "Completed", "Cancelled"];
const closedStatuses = ["Completed", "Cancelled"];

function BookingsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState(null);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!user) return;
    base44.entities.ServiceRequest.list("-created_date")
      .then((list) => setRequests(Array.isArray(list) ? list : list?.items ?? []))
      .catch(() => setRequests([]));
  }, [user]);

  const visible = (requests ?? []).filter((r) => {
    const matchesFilter =
      filter === "All" || (filter === "Open" ? !closedStatuses.includes(r.status) : r.status === filter);
    const matchesQuery =
      !query ||
      `${r.product_name} ${r.partner_name} ${r.issue_category} ${r.maintenance_type}`
        .toLowerCase()
        .includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <DashboardShell
      role="customer"
      active="/bookings"
      title="My Bookings"
      description="Track every repair and maintenance request from quotation to completion."
      actions={
        <Button asChild className="rounded-full">
          <Link to="/book-service">
            <Plus className="mr-1.5 h-4 w-4" /> New booking
          </Link>
        </Button>
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                filter === f ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary",
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search bookings" className="pl-9" />
        </div>
      </div>

      {requests === null ? (
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={ClipboardList}
            title={requests.length ? "No bookings match this view" : "No service bookings yet"}
            body={requests.length ? "Try another filter or search term." : "Book a repair or schedule maintenance for one of your products."}
            action={
              requests.length ? null : (
                <Button asChild className="rounded-full">
                  <Link to="/book-service">Book a service</Link>
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {visible.map((r) => (
            <Link
              key={r.id}
              to="/bookings/$bookingId"
              params={{ bookingId: r.id }}
              className="rl-surface rl-lift flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-heading text-[0.95rem] font-semibold text-primary">{r.product_name}</p>
                  <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.type === "repair" ? `Repair · ${r.issue_category || "General"}` : `Maintenance · ${r.maintenance_type || "Servicing"}`}
                  {r.partner_name ? ` · ${r.partner_name}` : " · Partner pending"}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Requested {formatDate(r.created_date)} · Preferred {formatDate(r.preferred_date)} · {r.time_slot}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-heading text-base font-semibold text-primary">
                  {r.final_amount || r.quoted_amount ? inr(r.final_amount || r.quoted_amount) : "Quote pending"}
                </p>
                <p className="text-[11px] text-muted-foreground">View details</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}