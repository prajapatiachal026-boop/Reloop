import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";
import { asList, notify } from "@/lib/records.server";

const DAY = 86400000;
const INTERVAL_DAYS = 180;
const LEAD_DAYS = 30;

const isoDate = (date) => date.toISOString().slice(0, 10);

/**
 * Creates the maintenance reminders that have become due for the signed-in customer.
 * Runs when the dashboard loads; idempotent per product and due month.
 */
export const syncMaintenanceReminders = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = context.getBase44();
    const [productResult, serviceResult, notificationResult] = await Promise.all([
      db.entities.Product.filter({ created_by_id: context.user.id }),
      db.entities.ServiceRequest.filter({ created_by_id: context.user.id, type: "maintenance", status: "Completed" }),
      db.entities.Notification.filter({ user_id: context.user.id }),
    ]);

    const products = asList(productResult).filter((product) => product.status !== "Recycled");
    if (!products.length) return { created: 0 };

    const services = asList(serviceResult);
    const seen = new Set(asList(notificationResult).map((item) => item.dedupe_key).filter(Boolean));
    const today = new Date();
    let created = 0;

    for (const product of products.slice(0, 20)) {
      const due = nextDueDate(product, services);
      if (!due) continue;
      if (Math.ceil((due - today) / DAY) > LEAD_DAYS) continue;

      const key = `maintenance:${product.id}:${due.toISOString().slice(0, 7)}`;
      if (seen.has(key)) continue;

      await notify(context, context.user.id, {
        title: "Maintenance due soon",
        message: `${product.name} — a maintenance service is due by ${isoDate(due)}. Book a slot to keep it running.`,
        type: "maintenance",
        link: `/products/${product.id}`,
        dedupe_key: key,
      });
      seen.add(key);
      created += 1;
    }

    return { created };
  });

/** Service every 180 days from the last completed maintenance, or from purchase. */
function nextDueDate(product, services) {
  const last = services
    .filter((item) => item.product_id === product.id)
    .sort((a, b) => new Date(b.completed_at || b.created_date) - new Date(a.completed_at || a.created_date))[0];
  const base = last
    ? new Date(last.completed_at || last.created_date)
    : product.purchase_date
      ? new Date(product.purchase_date)
      : null;
  if (!base || Number.isNaN(base.getTime())) return null;
  return new Date(base.getTime() + INTERVAL_DAYS * DAY);
}