import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Bell, CheckCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import EmptyState from "@/components/dash/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authed/notifications")({
  component: NotificationsPage,
});

function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);

  const load = async () => {
    const list = await base44.entities.Notification.list("-created_date", 60);
    setItems(Array.isArray(list) ? list : list?.items ?? []);
  };

  useEffect(() => {
    if (!user) return;
    load().catch(() => setItems([]));
  }, [user]);

  const markAll = async () => {
    const unread = (items ?? []).filter((n) => !n.read);
    if (!unread.length) return;
    try {
      await base44.entities.Notification.bulkUpdate(unread.map((n) => ({ id: n.id, read: true })));
      toast.success("All notifications marked as read");
      await load();
    } catch {
      toast.error("Could not update notifications");
    }
  };

  const markOne = async (item) => {
    if (item.read) return;
    try {
      await base44.entities.Notification.update(item.id, { read: true });
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    } catch {
      toast.error("Could not update this notification");
    }
  };

  const unreadCount = (items ?? []).filter((n) => !n.read).length;

  return (
    <DashboardShell
      role="customer"
      active="/notifications"
      title="Notifications"
      description="Service updates, quotations, resale offers, recycling progress and reminders."
      actions={
        <Button variant="outline" className="rounded-full" onClick={markAll} disabled={!unreadCount}>
          <CheckCheck className="mr-1.5 h-4 w-4" /> Mark all read
        </Button>
      }
    >
      {items === null ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          body="Updates about your bookings, quotations and requests will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => {
            const body = (
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    n.read ? "bg-transparent" : "bg-primary",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm", n.read ? "text-foreground/80" : "font-semibold text-foreground")}>
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                    {formatDateTime(n.created_date)}
                  </p>
                </div>
              </div>
            );

            return n.link ? (
              <Link
                key={n.id}
                to={n.link}
                onClick={() => markOne(n)}
                className={cn(
                  "rl-surface block p-5 transition hover:border-primary/30",
                  !n.read && "border-primary/25",
                )}
              >
                {body}
              </Link>
            ) : (
              <button
                key={n.id}
                type="button"
                onClick={() => markOne(n)}
                className={cn(
                  "rl-surface block w-full p-5 text-left transition hover:border-primary/30",
                  !n.read && "border-primary/25",
                )}
              >
                {body}
              </button>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}