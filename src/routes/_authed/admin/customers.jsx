import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import AdminGuard from "@/components/dash/AdminGuard";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/customers")({
  component: AdminCustomersPage,
});

const asList = (r) => (Array.isArray(r) ? r : r?.items ?? []);

function AdminCustomersPage() {
  const { user } = useAuth();
  const [people, setPeople] = useState(null);
  const [products, setProducts] = useState([]);
  const [partners, setPartners] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    Promise.all([
      base44.entities.User.list(),
      base44.entities.Product.list(),
      base44.entities.PartnerProfile.list(),
    ])
      .then(([users, productList, partnerList]) => {
        setPeople(asList(users));
        setProducts(asList(productList));
        setPartners(asList(partnerList));
      })
      .catch(() => setPeople([]));
  }, [user]);

  const visible = (people ?? []).filter((p) =>
    !query || `${p.full_name} ${p.email} ${p.city} ${p.phone}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <DashboardShell
      role="admin"
      active="/admin/customers"
      title="Customers & accounts"
      description="Everyone with a RELOOP account, what they own and which businesses they run."
    >
      <AdminGuard user={user}>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email, city" className="pl-9" />
        </div>

        {people === null ? (
          <div className="mt-4 space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div>
        ) : (
          <div className="rl-surface mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border/70 text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-semibold">Account</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Products</th>
                  <th className="px-4 py-3 font-semibold">Partner</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((person) => {
                  const owned = products.filter((p) => p.created_by_id === person.id).length;
                  const business = partners.find((p) => p.created_by_id === person.id);
                  return (
                    <tr key={person.id} className="border-b border-border/50 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/[0.08] text-[11px] font-semibold text-primary">
                            {(person.full_name || person.email || "R").slice(0, 1).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-medium text-foreground">{person.full_name || "—"}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {person.role === "admin" ? "RELOOP admin" : "Customer"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <p>{person.email}</p>
                        <p>
                          {person.phone || "No mobile"} · {[person.city, person.pincode].filter(Boolean).join(" ")}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-foreground">{owned}</td>
                      <td className="px-4 py-3 text-xs">
                        {business ? (
                          <span className="text-foreground">
                            {business.business_name} · {business.status}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(person.created_date)}</td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                      <Users className="mx-auto mb-2 h-5 w-5 opacity-40" />
                      No accounts match this search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminGuard>
    </DashboardShell>
  );
}