/** Shared helpers for RELOOP server functions (server-only). */

export const fail = (status, message) => Object.assign(new Error(message), { status });

export const asList = (result) => (Array.isArray(result) ? result : result?.items ?? []);

export const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

/** Notifications must never block the action that triggered them. */
export async function notify(context, userId, payload) {
  if (!userId) return;
  try {
    await context.getBase44().asServiceRole.entities.Notification.create({
      user_id: userId,
      read: false,
      ...payload,
    });
  } catch {
    /* delivery is best-effort */
  }
}

/** Product history is written server-side only, with the actor recorded. */
export async function logProductEvent(
  context,
  { productId, customerId, eventType, title, description, requestId, componentReplaced },
) {
  try {
    await context.getBase44().asServiceRole.entities.ProductEvent.create({
      product_id: productId,
      customer_id: customerId,
      event_type: eventType,
      title,
      description: description ?? "",
      component_replaced: componentReplaced ?? "",
      event_date: new Date().toISOString().slice(0, 10),
      request_id: requestId ?? "",
      recorded_by_id: context.user?.id ?? "",
      recorded_by_name: context.user?.full_name || context.user?.email || "RELOOP",
    });
  } catch {
    /* history logging is best-effort */
  }
}