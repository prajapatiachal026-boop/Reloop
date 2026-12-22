import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Boxes,
  CalendarPlus,
  ChevronRight,
  ClipboardList,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  Recycle,
  RefreshCcw,
  Store,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { initialsOf } from "@/lib/format";

const NAV = {
  customer: [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/products", label: "My Products", icon: Boxes },
    { to: "/book-service", label: "Book a Service", icon: CalendarPlus },
    { to: "/bookings", label: "My Bookings", icon: ClipboardList },
    { to: "/resale", label: "Resale", icon: RefreshCcw },
    { to: "/recycling", label: "Recycling", icon: Recycle },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/profile", label: "My Profile", icon: Users },
    { to: "/support", label: "Support", icon: Headphones },
  ],
  partner: [
    { to: "/partner", label: "Overview", icon: LayoutDashboard },
    { to: "/partner/requests", label: "New Requests", icon: ClipboardList },
    { to: "/partner/jobs", label: "Active Jobs", icon: Wrench },
    { to: "/partner/reviews", label: "Customer Reviews", icon: Store },
    { to: "/partner/profile", label: "Business Profile", icon: Users },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/partners", label: "Service Partners", icon: Store },
    { to: "/admin/bookings", label: "Service Bookings", icon: ClipboardList },
    { to: "/admin/resale", label: "Resale Requests", icon: RefreshCcw },
    { to: "/admin/recycling", label: "Recycling", icon: Recycle },
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/support", label: "Support", icon: Headphones },
  ],
};

const roleLabel = { customer: "Customer workspace", partner: "Partner workspace", admin: "Admin console" };

export default function DashboardShell({ role = "customer", active, title, description, actions, children }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user?.id || role !== "customer") return;
    base44.entities.Notification.count({ user_id: user.id, read: false })
      .then(setUnread)
      .catch(() => setUnread(0));
  }, [user?.id, role]);

  const items = NAV[role] || NAV.customer;

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/" className="px-2" aria-label="RELOOP home">
        <Logo wordmarkClassName="text-primary-foreground" />
      </Link>

      <p className="mt-5 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-primary-foreground/45">
        {roleLabel[role]}
      </p>

      <nav className="mt-3 flex-1 space-y-1 overflow-y-auto" aria-label="Workspace">
        {items.map((item) => {
          const isActive = active === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-300",
                isActive
                  ? "bg-primary-foreground/14 text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  : "text-primary-foreground/65 hover:bg-primary-foreground/[0.08] hover:text-primary-foreground",
              )}
            >
              <item.icon
                className={cn("h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-105", isActive && "text-[#C6DFAE]")}
                strokeWidth={1.8}
              />
              <span className="flex-1">{item.label}</span>
              {item.label === "Notifications" && unread > 0 && (
                <span className="rounded-full bg-[#A6C98B] px-1.5 py-0.5 text-[10px] font-bold text-[#123329]">
                  {unread}
                </span>
              )}
              {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#A6C98B]" />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-primary-foreground/12 pt-4">
        <div className="flex items-center gap-2.5 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#A6C98B] text-[11px] font-bold text-[#123329]">
            {initialsOf(user?.full_name, user?.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.8125rem] font-medium text-primary-foreground">
              {user?.full_name || "RELOOP user"}
            </p>
            <p className="truncate text-[11px] text-primary-foreground/50">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[0.8125rem] font-medium text-primary-foreground/55 transition hover:bg-destructive/25 hover:text-primary-foreground"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[17rem] shrink-0 bg-[linear-gradient(180deg,#123329_0%,#183E35_58%,#143a30_100%)] px-4 py-6 lg:block">
        {sidebar}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border/70 bg-background/85 px-4 py-3 backdrop-blur-xl lg:hidden">
          <Button variant="outline" size="icon" className="rounded-full" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-4 w-4" />
          </Button>
          <Logo markClassName="h-7 w-7" />
          <div className="ml-auto flex items-center gap-2">
            {role === "customer" && (
              <Link
                to="/notifications"
                className="relative grid h-9 w-9 place-items-center rounded-full border border-border bg-card"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4 text-primary" />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />}
              </Link>
            )}
          </div>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-[17.5rem] bg-[linear-gradient(180deg,#123329_0%,#183E35_100%)] px-4 py-5 shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="mb-2 ml-auto flex h-8 w-8 items-center justify-center rounded-full border border-primary-foreground/25 text-primary-foreground"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebar}
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-7 lg:px-10 lg:py-9">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="font-heading text-[1.6rem] font-semibold leading-tight text-primary sm:text-[1.9rem]">
                {title}
              </h1>
              {description && (
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>

          <div className="mt-7">{children}</div>

          <Link
            to="/"
            className="mt-10 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-primary"
          >
            Back to reloop.in <ChevronRight className="h-3 w-3" />
          </Link>
        </main>
      </div>
    </div>
  );
}