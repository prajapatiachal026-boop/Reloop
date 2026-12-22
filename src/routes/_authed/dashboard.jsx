import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BellRing,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileText,
  Plus,
  Recycle,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import StatCard from "@/components/dash/StatCard";
import StatusBadge from "@/components/dash/StatusBadge";
import ActivityTimeline from "@/components/dash/ActivityTimeline";
import EmptyState from "@/components/dash/EmptyState";
import ProductPassportCard from "@/components/products/ProductPassportCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { bookingStatusTone } from "@/lib/status";
import { daysUntil, formatDate } from "@/lib/format";
import { syncMaintenanceReminders } from "@/lib/reminder-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/dashboard")({
  component: CustomerDashboard,
});

const MAINTENANCE_INTERVAL_DAYS = 180;

const QUICK_ACTIONS = [
  { to: "/book-service", label: "Book a repair", icon: Wrench },
  { to: "/book-service", label: "Schedule maintenance", icon: ShieldCheck, search: { type: "maintenance" } },
  { to: "/resale", label: "Request resale", icon: RefreshCcw },
  { to: "/recycling", label: "Recycle a product", icon: Recycle },
];

function CustomerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState(null);
  const [requests, setRequests] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const syncReminders = useServerFn(syncMaintenanceReminders);

  // Maintenance reminders that became due are persisted as notifications.
  useEffect(() => {
    if (!user) return;
    syncReminders()
      .then(() => base44.entities.Notification.list("-created_date", 4))
      .then((list) => setNotifications(Array.isArray(list) ? list : list?.items ?? []))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      base44.entities.Product.list("-created_date"),
      base44.entities.ServiceRequest.list("-created_date"),
      base44.entities.ProductEvent.list("-created_date", 8),
      base44.entities.Notification.list("-created_date", 4),
      base44.entities.Quotation.list("-created_date"),
    ])
      .then(([productList, requestList, eventList, notificationList, quotationList]) => {
        setProducts(Array.isArray(productList) ? productList : productList?.items ?? []);
        setRequests(Array.isArray(requestList) ? requestList : requestList?.items ?? []);
        setEvents(Array.isArray(eventList) ? eventList : eventList?.items ?? []);
        setNotifications(Array.isArray(notificationList) ? notificationList : notificationList?.items ?? []);
        setQuotations(Array.isArray(quotationList) ? quotationList : quotationList?.items ?? []);
      })
      .catch(() => setProducts([]));
  }, [user]);

  const activeRequests = requests.filter((r) => !["Completed", "Cancelled"].includes(r.status));
  const completed = requests.filter((r) => r.status === "Completed");
  const pendingQuotes = quotations.filter((q) => q.status === "Pending");

  const maintenanceInfo = (products ?? []).map((product) => {
    const lastMaintenance = requests
      .filter((r) => r.product_id === product.id && r.type === "maintenance" && r.status === "Completed")
      .sort((a, b) => new Date(b.completed_at || b.created_date) - new Date(a.completed_at || a.created_date))[0];
    const base = lastMaintenance
      ? new Date(lastMaintenance.completed_at || lastMaintenance.created_date)
      : product.purchase_date
        ? new Date(product.purchase_date)
        : null;
    const nextDue = base ? new Date(base.getTime() + MAINTENANCE_INTERVAL_DAYS * 86400000) : null;
    const dueIn = nextDue ? Math.ceil((nextDue.getTime() - Date.now()) / 86400000) : null;
    return { product, lastMaintenance, nextDue, dueIn };
  });

  const dueSoon = maintenanceInfo.filter((m) => m.dueIn !== null && m.dueIn <= 30 && m.product.status !== "Recycled");
  const warrantyAlerts = (products ?? []).filter((p) => {
    const d = daysUntil(p.warranty_expiry);
    return d !== null && d > 0 && d <= 90;
  });

  const recommendations = [];
  (products ?? []).slice(0, 4).forEach((product) => {
    const info = maintenanceInfo.find((m) => m.product.id === product.id);
    if (info && (info.dueIn === null || info.dueIn <= 0)) {
      recommendations.push({
        key: `${product.id}-maint`,
        product,
        icon: ShieldCheck,
        title: "Maintenance recommended",
        body: `${product.name} has no recent service record. A check-up keeps performance steady.`,
        cta: "Schedule maintenance",
        search: { product: product.id, type: "maintenance" },
        to: "/book-service",
      });
    }
    if (["Fair", "Poor"].includes(product.condition)) {
      recommendations.push({
        key: `${product.id}-repair`,
        product,
        icon: Wrench,
        title: "Condition needs attention",
        body: `${product.name} is marked ${product.condition.toLowerCase()}. A repair assessment can prevent a bigger failure.`,
        cta: "Book a repair",
        search: { product: product.id, type: "repair" },
        to: "/book-service",
      });
    }
  });

  const lifecycle = [
    { label: "Registered", value: (products ?? []).length },
    {
      label: "Maintained",
      value: completed.filter((r) => r.type === "maintenance").length,
    },
    { label: "Repaired", value: completed.filter((r) => r.type === "repair").length },
    { label: "Resold", value: (products ?? []).filter((p) => p.status === "Resold").length },
    { label: "Recycled", value: (products ?? []).filter((p) => p.status === "Recycled").length },
  ];
  const lifecycleMax = Math.max(1, ...lifecycle.map((item) => item.value));

  const firstName = (user?.full_name || "there").split(" ")[0];

  return (
    <DashboardShell
      role="customer"
      active="/dashboard"
      title={`Welcome back, ${firstName}.`}
      description="Here is where every registered product stands today — services, warranty and what needs attention next."
      actions={
        <>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/products">
              <Plus className="mr-1.5 h-4 w-4" /> Register product
            </Link>
          </Button>
          <Button asChild className="rounded-full">
            <Link to="/book-service">Book a service</Link>
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Registered products"
          value={products === null ? "—" : products.length}
          icon={Boxes}
          hint="Each with its own digital passport"
        />
        <StatCard
          label="Active requests"
          value={activeRequests.length}
          icon={ClipboardList}
          tone="accent"
          hint="Repairs and maintenance in progress"
        />
        <StatCard
          label="Completed services"
          value={completed.length}
          icon={CheckCircle2}
          tone="accent"
          hint="Recorded on product history"
        />
        <StatCard
          label="Pending quotations"
          value={pendingQuotes.length}
          icon={FileText}
          hint="Awaiting your approval"
        />
        <StatCard label="Maintenance due" value={dueSoon.length} icon={CalendarClock} hint="Within the next 30 days" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.map((action) => (
          <Link
            key={action.label}
            to={action.to}
            search={action.search}
            className="group flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/70 p-4 text-sm font-semibold text-primary transition hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card hover:shadow-[var(--shadow-card)]"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/[0.07] text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
              <action.icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <span className="flex-1">{action.label}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-40 transition group-hover:opacity-100" />
          </Link>
        ))}
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
        <div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary">Your products</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Open a passport to see services, resale and recycling history.
              </p>
            </div>
            <Link to="/products" className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {products === null ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-80 rounded-[1.5rem]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={Boxes}
                title="No products yet"
                body="Register your first product to start its digital passport — repairs, maintenance, resale and recycling all live there."
                action={
                  <Button asChild className="rounded-full">
                    <Link to="/products">Register a product</Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {products.slice(0, 4).map((product) => (
                <ProductPassportCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-7 flex items-end justify-between gap-3">
            <h2 className="font-heading text-lg font-semibold text-primary">Recommendations</h2>
            <span className="text-[11px] text-muted-foreground">Based on your product records</span>
          </div>
          <div className="mt-3 space-y-3">
            {recommendations.length === 0 ? (
              <p className="rl-surface p-5 text-sm leading-relaxed text-muted-foreground">
                Nothing needs attention right now. We will surface maintenance and warranty reminders as they
                approach.
              </p>
            ) : (
              recommendations.slice(0, 3).map((rec) => (
                <div
                  key={rec.key}
                  className="rl-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex gap-3">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                      <rec.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-heading text-sm font-semibold text-foreground">{rec.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{rec.body}</p>
                    </div>
                  </div>
                  <Button asChild size="sm" variant="outline" className="shrink-0 rounded-full">
                    <Link to={rec.to} search={rec.search}>
                      {rec.cta}
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </div>

          {activeRequests.length > 0 && (
            <div className="mt-7">
              <div className="flex items-end justify-between gap-3">
                <h2 className="font-heading text-lg font-semibold text-primary">Active requests</h2>
                <Link to="/bookings" className="text-xs font-semibold text-primary">
                  Track bookings
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {activeRequests.slice(0, 4).map((r) => (
                  <Link
                    key={r.id}
                    to="/bookings/$bookingId"
                    params={{ bookingId: r.id }}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3.5 transition hover:border-primary/30 hover:shadow-[var(--shadow-soft)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{r.product_name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {r.type === "repair" ? "Repair" : "Maintenance"} · {r.partner_name || "Partner pending"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={r.status} tone={bookingStatusTone[r.status]} />
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition group-hover:text-primary" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rl-surface p-5">
            <h2 className="font-heading text-base font-semibold text-primary">Lifecycle overview</h2>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">Counted from your own records</p>
            <ul className="mt-4 space-y-3">
              {lifecycle.map((item) => (
                <li key={item.label} className="flex items-center gap-3">
                  <span className="w-[5.4rem] shrink-0 text-[11px] font-medium text-muted-foreground">
                    {item.label}
                  </span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary/10">
                    <span
                      className={cn(
                        "block h-full rounded-full bg-primary/70 transition-[width] duration-700",
                        item.value === 0 && "bg-primary/20",
                      )}
                      style={{ width: `${Math.max(4, (item.value / lifecycleMax) * 100)}%` }}
                    />
                  </span>
                  <span className="rl-num w-6 shrink-0 text-right text-xs font-semibold text-primary">
                    {item.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rl-surface p-5">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
              <Sparkles className="h-4 w-4" /> Warranty &amp; maintenance
            </h2>
            {warrantyAlerts.length === 0 && dueSoon.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                No warranty or maintenance alerts in the next 30 days.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {warrantyAlerts.map((p) => (
                  <li key={`w-${p.id}`} className="flex items-start gap-2.5 text-sm">
                    <BellRing className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
                    <span className="text-muted-foreground">
                      <span className="font-medium text-foreground">{p.name}</span> warranty ends{" "}
                      {formatDate(p.warranty_expiry)}
                    </span>
                  </li>
                ))}
                {dueSoon.map((m) => (
                  <li key={`m-${m.product.id}`} className="flex items-start gap-2.5 text-sm">
                    <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
                    <span className="text-muted-foreground">
                      <span className="font-medium text-foreground">{m.product.name}</span> maintenance due{" "}
                      {m.nextDue ? formatDate(m.nextDue) : "now"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rl-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-primary">Recent activity</h2>
              <Link to="/notifications" className="text-xs font-semibold text-primary">
                Alerts
              </Link>
            </div>
            <div className="mt-3">
              <ActivityTimeline events={events} limit={5} compact />
            </div>
          </div>

          <div className="rl-surface p-5">
            <h2 className="font-heading text-base font-semibold text-primary">Latest updates</h2>
            {notifications.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">You have no notifications.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {notifications.map((n) => (
                  <li key={n.id} className="text-sm">
                    <p className={n.read ? "text-muted-foreground" : "font-medium text-foreground"}>{n.title}</p>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">{n.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}