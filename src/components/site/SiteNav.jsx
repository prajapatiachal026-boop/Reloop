import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Home", to: "/" },
  { label: "How It Works", to: "/how-it-works" },
  { label: "Services", to: "/services" },
  { label: "About Us", to: "/about" },
  { label: "Sustainability", to: "/sustainability" },
  { label: "Contact", to: "/contact" },
];

export function dashboardPathFor(user) {
  if (!user) return "/dashboard";
  if (user.role === "admin") return "/admin";
  if (user.app_role === "partner") return "/partner";
  return "/dashboard";
}

const linkClass =
  "rl-underline relative rounded-full px-3.5 py-2 text-[0.875rem] font-medium text-foreground/70 transition-colors duration-300 hover:text-primary";

export default function SiteNav() {
  const { user, isAuthenticated, isLoadingAuth, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dashboardTo = dashboardPathFor(user);
  const initials = (user?.full_name || user?.email || "R").slice(0, 1).toUpperCase();

  const handleLogout = async () => {
    setProfileOpen(false);
    setOpen(false);
    await logout("/");
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color,backdrop-filter] duration-500",
        scrolled
          ? "border-border/60 bg-background/85 shadow-[0_12px_34px_-30px_rgba(24,62,53,0.65)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
          : "border-transparent bg-background/0 backdrop-blur-0",
      )}
    >
      <div className="rl-container flex h-[4.5rem] items-center justify-between gap-4">
        <Link to="/" aria-label="RELOOP home" className="group flex items-center">
          <span className="transition-transform duration-500 group-hover:-translate-y-0.5">
            <Logo />
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={linkClass}
              activeProps={{ className: cn(linkClass, "text-primary"), "data-active": "true" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isLoadingAuth ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
          ) : isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-3 text-sm font-medium text-primary shadow-sm transition hover:border-primary/30 hover:shadow-md"
                aria-expanded={profileOpen}
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                  {initials}
                </span>
                <span className="max-w-[8.5rem] truncate">{user?.full_name || "My account"}</span>
                <ChevronDown className={cn("h-3.5 w-3.5 opacity-60 transition-transform", profileOpen && "rotate-180")} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 shadow-2xl">
                  <p className="truncate px-3 py-2 text-xs text-muted-foreground">{user?.email}</p>
                  <Link
                    to={dashboardTo}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
                  >
                    <UserRound className="h-4 w-4" /> My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rl-underline px-2 text-sm font-semibold text-primary transition hover:text-primary/80"
              >
                Login
              </Link>
              <Button asChild className="group rounded-full px-5 shadow-[0_14px_30px_-18px_rgba(24,62,53,0.9)]">
                <Link to="/register">
                  Get Started
                  <span className="ml-0.5 inline-block transition-transform duration-300 group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-primary transition hover:border-primary/30 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        className={cn(
          "overflow-hidden border-border/60 bg-background/95 backdrop-blur-xl transition-[max-height,opacity] duration-500 lg:hidden",
          open ? "max-h-[36rem] border-t opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <div className="rl-container flex flex-col gap-0.5 py-4">
          {NAV.map((item, index) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${index * 40}ms` : "0ms" }}
              className="rounded-xl px-3 py-3 text-[0.9375rem] font-medium text-foreground transition hover:bg-muted"
              activeProps={{ className: "bg-primary/[0.07] text-primary" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-3 flex flex-col gap-2 border-t border-border/70 pt-4">
            {isAuthenticated ? (
              <>
                <Button asChild className="rounded-full">
                  <Link to={dashboardTo} onClick={() => setOpen(false)}>
                    Go to dashboard
                  </Link>
                </Button>
                <Button variant="outline" className="rounded-full" onClick={handleLogout}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/login" onClick={() => setOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button asChild className="rounded-full">
                  <Link to="/register" onClick={() => setOpen(false)}>
                    Get Started
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}