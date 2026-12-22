import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { asList, fail, logProductEvent } from "@/lib/records.server";

const CATEGORY_CODE = {
  Smartphones: "PH",
  Laptops: "LP",
  Tablets: "TB",
  Smartwatches: "SW",
  "Home Appliances": "HA",
  Electronics: "EL",
  Other: "PR",
};

const ProductInput = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(120),
  category: z.enum(["Smartphones", "Laptops", "Tablets", "Smartwatches", "Home Appliances", "Electronics", "Other"]),
  brand: z.string().min(1).max(80),
  model: z.string().max(120).optional().default(""),
  serial_number: z.string().max(120).optional().default(""),
  purchase_date: z.string().max(40).optional().default(""),
  purchase_price: z.number().min(0).max(10000000).optional().default(0),
  warranty_expiry: z.string().max(40).optional().default(""),
  condition: z.enum(["Excellent", "Good", "Fair", "Poor"]).optional().default("Good"),
  notes: z.string().max(2000).optional().default(""),
  image_url: z.string().max(1000).optional().default(""),
  invoice_uri: z.string().max(1000).optional().default(""),
});

/** Registers a new product or updates one the caller owns, and logs the passport event. */
export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(ProductInput)
  .handler(async ({ data, context }) => {
    const db = context.getBase44();
    const { id, ...rest } = data;
    const payload = { ...rest, serial_number: rest.serial_number.trim() };

    if (payload.serial_number) {
      const duplicates = asList(await db.entities.Product.filter({ serial_number: payload.serial_number })).filter(
        (product) => product.id !== id,
      );
      if (duplicates.length) throw fail(400, "A product with this serial number is already registered");
    }

    if (id) {
      let product;
      try {
        product = await db.entities.Product.get(id);
      } catch {
        throw fail(404, "Product not found");
      }
      if (product.created_by_id !== context.user.id) throw fail(403, "This product is not in your account");
      const updated = await db.entities.Product.update(id, payload);
      return { id: updated.id, reloopId: updated.reloop_id };
    }

    const reloopId = `RL-${CATEGORY_CODE[payload.category] || "PR"}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const created = await db.entities.Product.create({ ...payload, reloop_id: reloopId, status: "Active" });

    await logProductEvent(context, {
      productId: created.id,
      customerId: context.user.id,
      eventType: "registered",
      title: "Product registered",
      description: `${payload.brand} ${payload.model}`.trim() + ` added to RELOOP · ${reloopId}`,
    });

    return { id: created.id, reloopId };
  });