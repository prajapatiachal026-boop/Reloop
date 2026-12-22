import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  ClipboardList,
  Recycle,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import ProductFormDialog from "@/components/products/ProductFormDialog";
import PassportIdentity from "@/components/passport/PassportIdentity";
import PassportLifecycle from "@/components/passport/PassportLifecycle";
import PassportJourney from "@/components/passport/PassportJourney";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { bookingStatusTone, recyclingStatusTone, resaleStatusTone } from "@/lib/status";
import { daysUntil, formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/products/$productId")({
  component: ProductPassportPage,
});

const MANAGE_ACTIONS = [
  { label: "Book a repair", icon: Wrench, to: "/book-service", type: "repair" },
  { label: "Schedule maintenance", icon: ShieldCheck, to: "/book-service", type: "maintenance" },
  { label: "Request resale valuation", icon: RefreshCcw, to: "/resale" },
  { label: "Recycle product", icon: Recycle, to: "/recycling" },
];

function ProductPassportPage() {
  const { productId } = Route.useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [events, setEvents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [resales, setResales] = useState([]);
  const [recycling, setRecycling] = useState([]);
  const [editOpen, setEditOpen] = useState(false);

  const load = async () => {
    const [item, eventList, requestList, resaleList, recycleList] = await Promise.all([
      base44.entities.Product.get(productId),
      base44.entities.ProductEvent.filter({ product_id: productId }),
      base44.entities.ServiceRequest.filter({ product_id: productId }),
      base44.entities.ResaleRequest.filter({ product_id: productId }),
      base44.entities.RecyclingRequest.filter({ product_id: productId }),
    ]);
    setProduct(item);
    setEvents(Array.isArray(eventList) ? eventList : eventList?.items ?? []);
    setRequests(Array.isArray(requestList) ? requestList : requestList?.items ?? []);
    setResales(Array.isArray(resaleList) ? resaleList : resaleList?.items ?? []);
    setRecycling(Array.isArray(recycleList) ? recycleList : recycleList?.items ?? []);
  };

  useEffect(() => {
    if (!user) return;
    load().catch(() => setProduct(null));
  }, [user, productId]);

  const updateCondition = async (value) => {
    try {
      await base44.entities.Product.update(productId, { condition: value });
      await base44.entities.ProductEvent.create({
        product_id: productId,
        customer_id: user.id,
        event_type: "condition",
        title: `Condition updated to ${value}`,
        description: "Recorded from the product passport",
        event_date: new Date().toISOString().slice(0, 10),
      });
      toast.success("Condition updated");
      await load();
    } catch {
      toast.error("Could not update the condition");
    }
  };

  const openInvoice = async () => {
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: product.invoice_uri });
      window.open(signed_url, "_blank", "noopener");
    } catch {
      toast.error("Could not open the invoice");
    }
  };

  if (!product) {
    return (
      <DashboardShell role="customer" active="/products" title="Digital product passport">
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-[1.75rem]" />
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <Skeleton className="h-96 rounded-[1.5rem]" />
            <Skeleton className="h-96 rounded-[1.5rem]" />
          </div>
        </div>
      </DashboardShell>
    );
  }

  const warrantyDays = daysUntil(product.warranty_expiry);
  const serviceHistory = requests.filter((r) => ["Completed", "In Progress", "Approved"].includes(r.status));
  const activeRequest = requests.find((r) => !["Completed", "Cancelled"].includes(r.status));
  const repairDone = requests.some((r) => r.type === "repair" && r.status === "Completed");
  const maintenanceDone = requests.some((r) => r.type === "maintenance" && r.status === "Completed");

  const statusChips = [
    {
      label:
        warrantyDays === null
          ? "Warranty not recorded"
          : warrantyDays > 0
            ? `Warranty active · ${warrantyDays}d`
            : "Warranty expired",
      tone: warrantyDays === null ? "gray" : warrantyDays > 0 ? "green" : "red",
    },
    activeRequest ? { label: `${activeRequest.type === "repair" ? "Repair" : "Service"} pending`, tone: "yellow" } : null,
    repairDone ? { label: "Repair completed", tone: "blue" } : null,
    product.status === "Resold" ? { label: "Resold", tone: "purple" } : null,
    product.status === "Recycled" ? { label: "Recycled", tone: "gray" } : null,
  ].filter(Boolean);

  return (
    <DashboardShell
      role="customer"
      active="/products"
      title="Digital product passport"
      description="The complete RELOOP record for this product — identity, warranty, services, resale and recycling."
      actions={
        <Button variant="outline" className="rounded-full" asChild>
          <Link to="/products">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> All products
          </Link>
        </Button>
      }
    >
      <section className="relative overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,#123329_0%,#1c4a3e_55%,#2a5a4a_100%)] px-6 py-7 text-primary-foreground sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#A6C98B]/25 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-primary-foreground/60">
              <Sparkles className="h-3.5 w-3.5" /> Product passport
            </p>
            <h2 className="mt-2 truncate font-heading text-2xl font-semibold leading-tight sm:text-[1.9rem]">
              {product.name}
            </h2>
            <p className="mt-1 text-sm text-primary-foreground/70">
              {[product.brand, product.model, product.category].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-3 inline-flex rounded-full border border-primary-foreground/25 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-primary-foreground/85">
              {product.reloop_id || "RELOOP ID pending"}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 lg:max-w-sm lg:justify-end">
            {statusChips.map((chip) => (
              <StatusBadge key={chip.label} status={chip.label} tone={chip.tone} />
            ))}
          </div>
        </div>

        <div className="relative mt-6 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.07] p-4 backdrop-blur-sm">
          <PassportLifecycleDark
            completed={{
              registered: true,
              maintained: maintenanceDone,
              repaired: repairDone,
              resold: product.status === "Resold",
              recycled: product.status === "Recycled",
            }}
          />
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <PassportIdentity
          product={product}
          warrantyDays={warrantyDays}
          ownerName={user?.full_name || "You"}
          onConditionChange={updateCondition}
          onEdit={() => setEditOpen(true)}
          onOpenInvoice={openInvoice}
        />

        <div className="space-y-5">
          <section className="rl-surface p-6">
            <h2 className="font-heading text-base font-semibold text-primary">Manage this product</h2>
            <p className="mt-1 text-sm text-muted-foreground">Every action is added to the passport timeline.</p>
            <div className="mt-4 grid gap-2">
              {MANAGE_ACTIONS.map((action) => (
                <Button key={action.label} asChild variant="outline" className="justify-start rounded-xl">
                  <Link to={action.to} search={{ product: product.id, type: action.type }}>
                    <action.icon className="mr-2 h-4 w-4" /> {action.label}
                  </Link>
                </Button>
              ))}
            </div>
          </section>

          <section className="rl-surface p-6">
            <h2 className="font-heading text-base font-semibold text-primary">Lifecycle status</h2>
            <div className="mt-4">
              <PassportLifecycle
                completed={{
                  registered: true,
                  maintained: maintenanceDone,
                  repaired: repairDone,
                  resold: product.status === "Resold",
                  recycled: product.status === "Recycled",
                }}
              />
            </div>

            <div className="mt-6 border-t border-border/70 pt-4">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Service history
              </h3>
              {serviceHistory.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No completed services yet.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {serviceHistory.map((request) => (
                    <li key={request.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate text-foreground/80">
                        {request.type === "repair" ? "Repair" : "Maintenance"} ·{" "}
                        {request.partner_name || "Partner pending"}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {inr(request.final_amount || request.quoted_amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {(resales.length > 0 || recycling.length > 0) && (
              <div className="mt-5 space-y-2 border-t border-border/70 pt-4 text-sm">
                {resales.map((resale) => (
                  <p key={resale.id} className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Resale</span>
                    <StatusBadge status={resale.status} tone={resaleStatusTone[resale.status]} />
                  </p>
                ))}
                {recycling.map((item) => (
                  <p key={item.id} className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Recycling</span>
                    <StatusBadge status={item.status} tone={recyclingStatusTone[item.status]} />
                  </p>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rl-surface p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-semibold text-primary">Product journey</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Every event recorded on this passport</p>
            </div>
            <span className="rl-chip">{events.length} events</span>
          </div>
          <PassportJourney
            events={events
              .slice()
              .sort((a, b) => new Date(b.event_date || b.created_date) - new Date(a.event_date || a.created_date))}
          />
        </section>

        <section className="rl-surface p-6">
          <h2 className="font-heading text-base font-semibold text-primary">All service requests</h2>
          {requests.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No service requests raised for this product.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border/70">
              {requests.map((request) => (
                <li key={request.id} className="py-3">
                  <Link
                    to="/bookings/$bookingId"
                    params={{ bookingId: request.id }}
                    className="group flex items-center justify-between gap-3"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-sm text-foreground/85">
                      <ClipboardList className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">
                        {request.type === "repair"
                          ? request.issue_category || "Repair"
                          : request.maintenance_type || "Maintenance"}
                      </span>
                    </span>
                    <StatusBadge status={request.status} tone={bookingStatusTone[request.status]} />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 rounded-2xl bg-muted/50 p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Ownership
            </p>
            <p className="mt-1.5 text-sm text-foreground/80">
              Currently held by <span className="font-medium">{user?.full_name || "you"}</span> since{" "}
              {formatDate(product.created_date)}.
            </p>
          </div>
        </section>
      </div>

      <ProductFormDialog open={editOpen} onOpenChange={setEditOpen} product={product} onSaved={load} />
    </DashboardShell>
  );
}

/* Lifecycle indicator tuned for the dark passport banner. */
function PassportLifecycleDark({ completed }) {
  const stages = [
    { key: "registered", label: "Registered" },
    { key: "maintained", label: "Maintained" },
    { key: "repaired", label: "Repaired" },
    { key: "resold", label: "Resold" },
    { key: "recycled", label: "Recycled" },
  ];

  return (
    <ol className="flex items-center gap-1.5 sm:gap-3">
      {stages.map((stage, index) => {
        const done = Boolean(completed?.[stage.key]);
        return (
          <li key={stage.key} className="flex flex-1 items-center gap-1.5 sm:gap-2">
            <span
              className={`h-1.5 flex-1 rounded-full ${done ? "bg-[#A6C98B]" : "bg-primary-foreground/20"}`}
              aria-hidden="true"
            />
            <span
              className={`whitespace-nowrap text-[9.5px] font-semibold uppercase tracking-[0.12em] ${
                done ? "text-[#DCECC8]" : "text-primary-foreground/45"
              }`}
            >
              {stage.label}
            </span>
            {index === stages.length - 1 && (
              <span className="hidden h-1.5 flex-1 rounded-full bg-transparent sm:block" aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}