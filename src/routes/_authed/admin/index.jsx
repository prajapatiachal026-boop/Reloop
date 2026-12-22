import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Boxes,
  CalendarCheck,
  ClipboardList,
  IndianRupee,
  Recycle,
  RefreshCcw,
  Store,
  Users,
  XCircle,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import StatCard from "@/components/dash/StatCard";
import StatusBadge from "@/components/dash/StatusBadge";
import AdminGuard from "@/components/dash/AdminGuard";
import { bookingStatusTone } from "@/lib/status";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminOverview,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function AdminOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    Promise.all([
      base44.entities.User.list(),
      base44.entities.Product.count(),
      base44.entities.PartnerProfile.count(),
      base44.entities.PartnerProfile.count({ status: "Pending" }),
      base44.entities.ServiceRequest.count(),
      base44.entities.ServiceRequest.count({ status: "Completed" }),
      base44.entities.ServiceRequest.count({ status: "Cancelled" }),
      base44.entities.ResaleRequest.count(),
      base44.entities.RecyclingRequest.count(),
      base44.entities.Payment.list("-created_date"),
      base44.entities.ServiceRequest.list("-created_date", 6),
    ])
      .then(([users, products, partners, pendingPartners, bookings, completed, cancelled, resale, recycling, payments, recentRequests]) => {
        const paymentList = asList(payments);
        const paid = paymentList.filter((p) => p.status === "Paid").reduce((s, p) => s + Number(p.total || 0), 0);
        const demo = paymentList.filter((p) => p.status === "Demo paid").reduce((s, p) => s + Number(p.total || 0), 0);
        setStats({
          customers: asList(users).length,
          products,
          partners,
          pendingPartners,
          bookings,
          completed,
          cancelled,
          resale,
          recycling,
          paidRevenue: paid,
          demoPayments: demo,
        });
        setRecent(asList(recentRequests));
      })
      .catch(() => setStats(null));
  }, [user]);

  return (
    <DashboardShell
      role="admin"
      active="/admin"
      title="Platform overview"
      description="Live counts from RELOOP records — nothing here is estimated."
    >
      <AdminGuard user={user}>
        {!stats ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-[1.75rem] bg-muted" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Registered customers" value={stats.customers} icon={Users} hint="All platform accounts" />
              <StatCard label="Registered products" value={stats.products} icon={Boxes} tone="accent" hint="Digital passports created" />
              <StatCard label="Service partners" value={stats.partners} icon={Store} hint={`${stats.pendingPartners} awaiting approval`} />
              <StatCard label="Total bookings" value={stats.bookings} icon={ClipboardList} tone="accent" hint="Repairs and maintenance" />
              <StatCard label="Completed services" value={stats.completed} icon={CalendarCheck} hint="Recorded on product history" />
              <StatCard label="Cancelled services" value={stats.cancelled} icon={XCircle} tone="accent" hint="Includes declined quotations" />
              <StatCard label="Resale requests" value={stats.resale} icon={RefreshCcw} hint="Submitted by customers" />
              <StatCard label="Recycling requests" value={stats.recycling} icon={Recycle} tone="accent" hint="E-waste collection" />
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
              <div className="rl-surface p-6">
                <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
                  <IndianRupee className="h-4 w-4" /> Payments recorded
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">Verified revenue</p>
                    <p className="mt-1 font-heading text-xl font-semibold text-primary">{inr(stats.paidRevenue)}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">Payments marked Paid</p>
                  </div>
                  <div>
                    <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">Demo payments</p>
                    <p className="mt-1 font-heading text-xl font-semibold text-primary">{inr(stats.demoPayments)}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">Test only — not real revenue</p>
                  </div>
                </div>
                <p className="mt-4 rounded-xl bg-muted/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
                  No payment gateway is connected yet. Demo payments are recorded separately and excluded from revenue.
                </p>
              </div>

              <div className="rl-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-base font-semibold text-primary">Latest bookings</h2>
                  <Link to="/admin/bookings" className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Manage <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-3 divide-y divide-border/70">
                  {recent.length === 0 && <p className="py-3 text-sm text-muted-foreground">No bookings yet.</p>}
                  {recent.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-foreground">{r.product_name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {r.customer_name || "Customer"} · {r.city} · {formatDate(r.created_date)}
                        </p>
                      </div>
                      <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </AdminGuard>
    </DashboardShell>
  );
}