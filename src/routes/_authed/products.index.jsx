import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Boxes, Plus, Search, ShieldCheck, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import StatCard from "@/components/dash/StatCard";
import EmptyState from "@/components/dash/EmptyState";
import ProductFormDialog from "@/components/products/ProductFormDialog";
import ProductPassportCard from "@/components/products/ProductPassportCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { daysUntil } from "@/lib/format";

export const Route = createFileRoute("/_authed/products/")({
  component: ProductsPage,
});

const selectClass =
  "flex h-9 rounded-md border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

const CATEGORIES = ["Smartphones", "Laptops", "Tablets", "Smartwatches", "Home Appliances", "Electronics", "Other"];

function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const load = async () => {
    const list = await base44.entities.Product.list("-created_date");
    setProducts(Array.isArray(list) ? list : list?.items ?? []);
  };

  useEffect(() => {
    if (!user) return;
    load().catch(() => setProducts([]));
  }, [user]);

  const filtered = (products ?? []).filter((p) => {
    const matchesQuery =
      !query || `${p.name} ${p.brand} ${p.model} ${p.reloop_id}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (category === "all" || p.category === category);
  });

  const inWarranty = (products ?? []).filter((p) => (daysUntil(p.warranty_expiry) ?? -1) > 0).length;

  return (
    <DashboardShell
      role="customer"
      active="/products"
      title="My Products"
      description="Every registered product, with its digital passport and full service history."
      actions={
        <Button onClick={() => setOpen(true)} className="rounded-full">
          <Plus className="mr-1.5 h-4 w-4" /> Register product
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Registered products" value={products?.length ?? "—"} icon={Boxes} />
        <StatCard label="In warranty" value={inWarranty} icon={ShieldCheck} tone="accent" />
        <StatCard
          label="Total purchase value"
          value={
            products
              ? `₹${products.reduce((sum, p) => sum + Number(p.purchase_price || 0), 0).toLocaleString("en-IN")}`
              : "—"
          }
          icon={Sparkles}
          tone="accent"
        />
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, brand or RELOOP ID"
            className="pl-9"
          />
        </div>
        <select className={selectClass} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {products === null ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-[1.75rem]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Boxes}
            title={products.length ? "No products match your filters" : "No products registered yet"}
            body={
              products.length
                ? "Try a different search term or category."
                : "Register your first product to unlock repairs, maintenance, resale and recycling in one place."
            }
            action={
              products.length ? null : (
                <Button onClick={() => setOpen(true)} className="rounded-full">
                  Register a product
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductPassportCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <ProductFormDialog open={open} onOpenChange={setOpen} onSaved={load} />
    </DashboardShell>
  );
}