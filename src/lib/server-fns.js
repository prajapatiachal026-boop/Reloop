import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { asList, fail, logProductEvent, money, notify } from "@/lib/records.server";

export const getServerInfo = createServerFn({ method: "GET" }).handler(async () => ({
  renderedAt: new Date().toISOString(),
}));

/** Public counters for the homepage — real records only, never estimates. */
export const getPlatformImpact = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const db = context.getBase44().asServiceRole;
  const tally = (query) => query.catch(() => 0);
  const [products, services, resold, recycled, partners] = await Promise.all([
    tally(db.entities.Product.count({})),
    tally(db.entities.ServiceRequest.count({ status: "Completed" })),
    tally(db.entities.Product.count({ status: "Resold" })),
    tally(db.entities.Product.count({ status: "Recycled" })),
    tally(db.entities.PartnerProfile.count({ status: "Approved" })),
  ]);
  return { products, services, resold, recycled, partners };
});

async function getOwnedProduct(context, productId) {
  const db = context.getBase44();
  let product;
  try {
    product = await db.entities.Product.get(productId);
  } catch {
    throw fail(404, "Product not found");
  }
  if (product.created_by_id !== context.user.id) {
    throw fail(403, "This product does not belong to your account");
  }
  return product;
}

/* ------------------------------------------------------------------ */
/* Customer: service requests                                          */
/* ------------------------------------------------------------------ */

export const createServiceRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      productId: z.string().min(1),
      type: z.enum(["repair", "maintenance"]),
      issueCategory: z.string().max(120).optional(),
      maintenanceType: z.string().max(120).optional(),
      description: z.string().min(5).max(2000),
      photoUrls: z.array(z.string().max(1000)).max(6).optional(),
      address: z.string().min(4).max(400),
      city: z.string().min(2).max(80),
      pincode: z.string().min(4).max(10),
      preferredDate: z.string().min(4).max(40),
      timeSlot: z.string().min(2).max(40),
      partnerProfileId: z.string().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const product = await getOwnedProduct(context, data.productId);
    const db = context.getBase44();

    let partner = null;
    if (data.partnerProfileId) {
      try {
        partner = await db.entities.PartnerProfile.get(data.partnerProfileId);
      } catch {
        partner = null;
      }
      if (!partner || partner.status !== "Approved") {
        throw fail(400, "The selected partner is not available");
      }
    }

    const request = await db.entities.ServiceRequest.create({
      product_id: product.id,
      product_name: product.name,
      product_brand: product.brand ?? "",
      product_model: product.model ?? "",
      product_category: product.category ?? "",
      type: data.type,
      issue_category: data.issueCategory ?? "",
      maintenance_type: data.maintenanceType ?? "",
      description: data.description,
      photo_urls: data.photoUrls ?? [],
      address: data.address,
      city: data.city,
      pincode: data.pincode,
      preferred_date: data.preferredDate,
      time_slot: data.timeSlot,
      status: partner ? "Partner Assigned" : "Requested",
      partner_profile_id: partner?.id ?? "",
      partner_user_id: partner?.created_by_id ?? "",
      partner_name: partner?.business_name ?? "",
      customer_name: context.user.full_name ?? "",
      customer_phone: context.user.phone ?? "",
    });

    await logProductEvent(context, {
      productId: product.id,
      customerId: context.user.id,
      eventType: data.type,
      title: data.type === "repair" ? "Repair request raised" : "Maintenance scheduled",
      description: data.description.slice(0, 240),
      requestId: request.id,
    });

    await notify(context, context.user.id, {
      title: data.type === "repair" ? "Repair request submitted" : "Maintenance request submitted",
      message: `${product.name} — ${partner ? `request sent to ${partner.business_name}` : "waiting for a RELOOP partner to be assigned"}.`,
      type: "service",
      link: `/bookings/${request.id}`,
    });

    if (partner?.created_by_id) {
      await notify(context, partner.created_by_id, {
        title: "New service request assigned",
        message: `${data.type === "repair" ? "Repair" : "Maintenance"} request for ${product.name} in ${data.city}.`,
        type: "service",
        link: "/partner/requests",
      });
    }

    return { id: request.id };
  });

/* ------------------------------------------------------------------ */
/* Partner: quotation and job progress                                 */
/* ------------------------------------------------------------------ */

export const submitQuotation = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      requestId: z.string().min(1),
      partsCost: z.number().min(0).max(1000000),
      labourCost: z.number().min(0).max(1000000),
      additionalCharges: z.number().min(0).max(1000000).optional(),
      notes: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = context.getBase44();
    let request;
    try {
      request = await db.entities.ServiceRequest.get(data.requestId);
    } catch {
      throw fail(404, "Service request not found");
    }
    if (request.partner_user_id !== context.user.id) {
      throw fail(403, "This request is not assigned to your business");
    }
    if (request.status === "Completed" || request.status === "Cancelled") {
      throw fail(400, "This job is already closed");
    }

    const pending = asList(await db.entities.Quotation.filter({ request_id: request.id, status: "Pending" }));
    if (pending.length) throw fail(400, "A quotation for this job is already awaiting the customer's approval");

    const profiles = asList(await db.entities.PartnerProfile.filter({ created_by_id: context.user.id }));
    const profile = profiles[0];
    if (!profile || profile.status !== "Approved") {
      throw fail(403, "Your partner account is not approved yet");
    }

    const parts = Number(data.partsCost) || 0;
    const labour = Number(data.labourCost) || 0;
    const additional = Number(data.additionalCharges) || 0;
    const total = parts + labour + additional;

    const quotation = await db.entities.Quotation.create({
      request_id: request.id,
      product_name: request.product_name,
      customer_id: request.created_by_id,
      customer_name: request.customer_name ?? "",
      partner_user_id: context.user.id,
      partner_name: profile.business_name,
      parts_cost: parts,
      labour_cost: labour,
      additional_charges: additional,
      platform_fee: 0,
      tax: 0,
      total,
      notes: data.notes ?? "",
      status: "Pending",
      valid_until: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    });

    await db.entities.ServiceRequest.update(request.id, {
      status: "Quote Sent",
      quoted_amount: total,
      inspection_notes: data.notes ?? request.inspection_notes ?? "",
      partner_profile_id: profile.id,
      partner_name: profile.business_name,
    });

    await notify(context, request.created_by_id, {
      title: "Quotation received",
      message: `${profile.business_name} quoted ${money(total)} for ${request.product_name}. Review and approve to continue.`,
      type: "quotation",
      link: `/bookings/${request.id}`,
    });

    return { id: quotation.id, total };
  });

export const updateJobStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      requestId: z.string().min(1),
      status: z.enum(["Inspection Pending", "In Progress", "Completed", "Cancelled"]),
      finalAmount: z.number().min(0).max(1000000).optional(),
      partsUsed: z.string().max(600).optional(),
      notes: z.string().max(1000).optional(),
      scheduledDate: z.string().max(40).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = context.getBase44();
    let request;
    try {
      request = await db.entities.ServiceRequest.get(data.requestId);
    } catch {
      throw fail(404, "Service request not found");
    }
    const isAdmin = context.user.role === "admin";
    if (!isAdmin && request.partner_user_id !== context.user.id) {
      throw fail(403, "You can only update jobs assigned to your business");
    }
    if (request.status === "Cancelled") throw fail(400, "This job was cancelled");

    const patch = { status: data.status };
    if (data.partsUsed) patch.parts_used = data.partsUsed;
    if (data.scheduledDate) patch.scheduled_date = data.scheduledDate;
    if (data.notes) patch.inspection_notes = data.notes;
    if (data.finalAmount !== undefined) patch.final_amount = Number(data.finalAmount);
    if (data.status === "Completed") {
      patch.completed_at = new Date().toISOString();
      if (data.finalAmount === undefined && request.quoted_amount) {
        patch.final_amount = request.quoted_amount;
      }
    }

    await db.entities.ServiceRequest.update(request.id, patch);

    if (data.status === "Completed") {
      await logProductEvent(context, {
        productId: request.product_id,
        customerId: request.created_by_id,
        eventType: request.type === "repair" ? "repair" : "maintenance",
        title: request.type === "repair" ? "Repair completed" : "Maintenance completed",
        description: [request.partner_name, data.partsUsed].filter(Boolean).join(" · "),
        componentReplaced: data.partsUsed,
        requestId: request.id,
      });
      if (data.partsUsed) {
        try {
          const products = asList(await db.asServiceRole.entities.Product.filter({ id: request.product_id }));
          if (products[0]) {
            await db.asServiceRole.entities.Product.update(request.product_id, {
              notes: `${products[0].notes ? products[0].notes + "\n" : ""}${new Date().toISOString().slice(0, 10)} — ${data.partsUsed}`,
            });
          }
        } catch {
          /* product note is best-effort */
        }
      }
    }

    await notify(context, request.created_by_id, {
      title: `Service ${data.status.toLowerCase()}`,
      message: `${request.product_name} — status updated to ${data.status}.`,
      type: "service",
      link: `/bookings/${request.id}`,
    });

    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Customer: quotation response                                        */
/* ------------------------------------------------------------------ */

export const respondToQuotation = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ quotationId: z.string().min(1), action: z.enum(["accept", "reject"]) }))
  .handler(async ({ data, context }) => {
    const db = context.getBase44();
    let quotation;
    try {
      quotation = await db.entities.Quotation.get(data.quotationId);
    } catch {
      throw fail(404, "Quotation not found");
    }
    if (quotation.customer_id !== context.user.id) {
      throw fail(403, "This quotation is not for your account");
    }
    if (quotation.status !== "Pending") throw fail(400, "This quotation has already been answered");

    const accepted = data.action === "accept";
    await db.entities.Quotation.update(quotation.id, { status: accepted ? "Accepted" : "Rejected" });
    await db.entities.ServiceRequest.update(quotation.request_id, {
      status: accepted ? "Approved" : "Cancelled",
      quoted_amount: quotation.total,
      ...(accepted ? {} : { cancel_reason: "Customer declined the quotation" }),
    });

    await notify(context, quotation.partner_user_id, {
      title: accepted ? "Quotation approved" : "Quotation declined",
      message: `${quotation.product_name} — the customer ${accepted ? "approved" : "declined"} your quotation of ${money(quotation.total)}.`,
      type: "quotation",
      link: "/partner/requests",
    });

    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Customer: resale and recycling                                      */
/* ------------------------------------------------------------------ */

const conditionFactor = { Excellent: 0.55, Good: 0.45, Fair: 0.32, Poor: 0.18 };

export const createResaleRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      productId: z.string().min(1),
      purchaseYear: z.number().min(1990).max(2100),
      originalPrice: z.number().min(0).max(10000000),
      condition: z.enum(["Excellent", "Good", "Fair", "Poor"]),
      batteryHealth: z.string().max(20).optional(),
      photoUrls: z.array(z.string().max(1000)).max(6).optional(),
      accessories: z.string().max(300).optional(),
      description: z.string().max(1200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const product = await getOwnedProduct(context, data.productId);
    if (product.status === "Recycled") throw fail(400, "A recycled product cannot be listed for resale");

    const openResales = asList(
      await context.getBase44().entities.ResaleRequest.filter({ product_id: product.id }),
    );
    if (openResales.some((item) => ["Submitted", "Under Review", "Offer Sent"].includes(item.status))) {
      throw fail(400, "A resale request for this product is already open");
    }

    const age = Math.max(0, new Date().getFullYear() - data.purchaseYear);
    const ageFactor = Math.max(0.25, 1 - age * 0.12);
    const factor = conditionFactor[data.condition] ?? 0.3;
    const indicative = Math.round((data.originalPrice * factor * ageFactor) / 100) * 100;

    const record = await context.getBase44().entities.ResaleRequest.create({
      product_id: product.id,
      product_name: product.name,
      brand: product.brand ?? "",
      model: product.model ?? "",
      category: product.category ?? "",
      purchase_year: data.purchaseYear,
      original_price: data.originalPrice,
      condition: data.condition,
      battery_health: data.batteryHealth ?? "",
      photo_urls: data.photoUrls ?? [],
      accessories: data.accessories ?? "",
      description: data.description ?? "",
      indicative_estimate: indicative,
      customer_name: context.user.full_name ?? "",
      customer_phone: context.user.phone ?? "",
      status: "Submitted",
    });

    await notify(context, context.user.id, {
      title: "Resale request submitted",
      message: `${product.name} is under review. You will receive an offer from a resale partner.`,
      type: "resale",
      link: "/resale",
    });

    return { id: record.id, indicative };
  });

export const createRecyclingRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      productId: z.string().min(1),
      method: z.enum(["Pickup", "Drop-off"]),
      address: z.string().max(400).optional(),
      city: z.string().min(2).max(80),
      pincode: z.string().min(4).max(10),
      preferredDate: z.string().max(40).optional(),
      partnerProfileId: z.string().optional(),
      notes: z.string().max(600).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const product = await getOwnedProduct(context, data.productId);
    const db = context.getBase44();

    const openRecycling = asList(await db.entities.RecyclingRequest.filter({ product_id: product.id }));
    if (openRecycling.some((item) => !["Completed", "Cancelled"].includes(item.status))) {
      throw fail(400, "A recycling request for this product is already open");
    }

    let partner = null;
    if (data.partnerProfileId) {
      try {
        partner = await db.entities.PartnerProfile.get(data.partnerProfileId);
      } catch {
        partner = null;
      }
      if (!partner || partner.status !== "Approved") throw fail(400, "Selected recycling partner is unavailable");
    }

    const record = await db.entities.RecyclingRequest.create({
      product_id: product.id,
      product_name: product.name,
      category: product.category ?? "",
      method: data.method,
      address: data.address ?? "",
      city: data.city,
      pincode: data.pincode,
      preferred_date: data.preferredDate ?? "",
      partner_profile_id: partner?.id ?? "",
      partner_name: partner?.business_name ?? "",
      customer_name: context.user.full_name ?? "",
      customer_phone: context.user.phone ?? "",
      notes: data.notes ?? "",
      status: "Request Submitted",
    });

    await notify(context, context.user.id, {
      title: "Recycling request submitted",
      message: `${product.name} — we will confirm collection or drop-off details with a verified partner.`,
      type: "recycling",
      link: "/recycling",
    });

    return { id: record.id };
  });

/* ------------------------------------------------------------------ */
/* Customer: demo payment                                              */
/* ------------------------------------------------------------------ */

export const recordDemoPayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ requestId: z.string().min(1), method: z.enum(["UPI", "Card", "Net banking"]) }))
  .handler(async ({ data, context }) => {
    const db = context.getBase44();
    let request;
    try {
      request = await db.entities.ServiceRequest.get(data.requestId);
    } catch {
      throw fail(404, "Booking not found");
    }
    if (request.created_by_id !== context.user.id) throw fail(403, "This booking is not yours");
    if (!["Approved", "In Progress", "Completed"].includes(request.status)) {
      throw fail(400, "Approve the quotation first");
    }

    const total = Number(request.final_amount || request.quoted_amount || 0);
    if (!total) throw fail(400, "No amount is confirmed for this booking yet");

    const existing = asList(
      await db.entities.Payment.filter({ request_id: request.id, customer_id: context.user.id }),
    );
    if (existing.length) throw fail(400, "A payment receipt already exists for this booking");

    const receiptNo = `RL-${Date.now().toString().slice(-8)}`;
    const payment = await db.asServiceRole.entities.Payment.create({
      request_id: request.id,
      product_name: request.product_name,
      customer_id: context.user.id,
      partner_user_id: request.partner_user_id ?? "",
      partner_name: request.partner_name ?? "",
      parts_cost: Number(request.quoted_amount || total),
      labour_cost: 0,
      platform_fee: 0,
      tax: 0,
      total,
      method: data.method,
      status: "Demo paid",
      receipt_no: receiptNo,
      paid_at: new Date().toISOString(),
      notes: "Demo payment — no real money was moved. Payment gateway not configured.",
    });

    await notify(context, context.user.id, {
      title: "Demo payment recorded",
      message: `${request.product_name} — receipt ${receiptNo} for ${money(total)}. This was a test payment, not a real transaction.`,
      type: "service",
      link: `/bookings/${request.id}`,
    });

    return { id: payment.id, receiptNo };
  });

/* ------------------------------------------------------------------ */
/* Partner application                                                 */
/* ------------------------------------------------------------------ */

export const applyAsPartner = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      businessName: z.string().min(2).max(160),
      ownerName: z.string().min(2).max(120),
      email: z.string().max(160),
      mobile: z.string().min(6).max(20),
      address: z.string().min(4).max(400),
      city: z.string().min(2).max(80),
      pincode: z.string().min(4).max(10),
      services: z.array(z.string().max(40)).min(1).max(6),
      categories: z.array(z.string().max(40)).max(10),
      registrationInfo: z.string().max(300).optional(),
      yearsExperience: z.number().min(0).max(80).optional(),
      certificateUris: z.array(z.string().max(1000)).max(5).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = context.getBase44();
    const existing = asList(await db.entities.PartnerProfile.filter({ created_by_id: context.user.id }));
    if (existing.length) throw fail(400, "You have already submitted a partner application");

    const profile = await db.entities.PartnerProfile.create({
      business_name: data.businessName,
      owner_name: data.ownerName,
      email: data.email || context.user.email,
      mobile: data.mobile,
      address: data.address,
      city: data.city,
      pincode: data.pincode,
      services: data.services,
      categories: data.categories,
      registration_info: data.registrationInfo ?? "",
      certificate_uris: data.certificateUris ?? [],
      years_experience: data.yearsExperience ?? 0,
      status: "Pending",
      jobs_completed: 0,
    });

    await notify(context, context.user.id, {
      title: "Partner application received",
      message: "Our team is reviewing your documents. You will be notified once your account is approved.",
      type: "system",
      link: "/partner/profile",
    });

    return { id: profile.id };
  });

/* ------------------------------------------------------------------ */
/* Admin: partner approval and assignment                              */
/* ------------------------------------------------------------------ */

export const reviewPartnerApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      partnerProfileId: z.string().min(1),
      status: z.enum(["Approved", "Rejected"]),
      note: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw fail(403, "Admin access required");
    const db = context.getBase44();
    let profile;
    try {
      profile = await db.entities.PartnerProfile.get(data.partnerProfileId);
    } catch {
      throw fail(404, "Partner not found");
    }

    await db.entities.PartnerProfile.update(profile.id, {
      status: data.status,
      review_note: data.note ?? "",
    });

    await notify(context, profile.created_by_id, {
      title: data.status === "Approved" ? "Partner account approved" : "Partner application update",
      message:
        data.status === "Approved"
          ? `${profile.business_name} is now a verified RELOOP partner. New requests will appear in your dashboard.`
          : `${profile.business_name} could not be approved. ${data.note ?? "Please contact support for details."}`,
      type: "system",
      link: "/partner/profile",
    });

    return { ok: true };
  });

export const assignPartner = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ requestId: z.string().min(1), partnerProfileId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw fail(403, "Admin access required");
    const db = context.getBase44();
    let request;
    let profile;
    try {
      request = await db.entities.ServiceRequest.get(data.requestId);
      profile = await db.entities.PartnerProfile.get(data.partnerProfileId);
    } catch {
      throw fail(404, "Booking or partner not found");
    }
    if (profile.status !== "Approved") throw fail(400, "Only approved partners can be assigned");

    await db.entities.ServiceRequest.update(request.id, {
      partner_profile_id: profile.id,
      partner_user_id: profile.created_by_id,
      partner_name: profile.business_name,
      status: "Partner Assigned",
    });

    await notify(context, profile.created_by_id, {
      title: "New job assigned",
      message: `${request.type === "repair" ? "Repair" : "Maintenance"} — ${request.product_name} in ${request.city}.`,
      type: "service",
      link: "/partner/requests",
    });
    await notify(context, request.created_by_id, {
      title: "Partner assigned",
      message: `${profile.business_name} will handle ${request.product_name}. You will receive a quotation after inspection.`,
      type: "service",
      link: `/bookings/${request.id}`,
    });

    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Admin: resale and recycling management                              */
/* ------------------------------------------------------------------ */

export const updateResaleRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      resaleId: z.string().min(1),
      status: z.enum(["Under Review", "Offer Sent", "Accepted", "Rejected", "Completed"]),
      offerAmount: z.number().min(0).max(10000000).optional(),
      offerNotes: z.string().max(600).optional(),
      partnerName: z.string().max(160).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw fail(403, "Admin access required");
    const db = context.getBase44();
    let record;
    try {
      record = await db.entities.ResaleRequest.get(data.resaleId);
    } catch {
      throw fail(404, "Resale request not found");
    }

    const patch = { status: data.status };
    if (data.offerAmount !== undefined) patch.offer_amount = data.offerAmount;
    if (data.offerNotes) patch.offer_notes = data.offerNotes;
    if (data.partnerName) patch.partner_name = data.partnerName;
    if (data.status === "Completed") patch.completed_at = new Date().toISOString();

    await db.entities.ResaleRequest.update(record.id, patch);

    if (data.status === "Offer Sent") {
      await notify(context, record.created_by_id, {
        title: "Resale offer received",
        message: `${record.product_name} — offer of ${money(data.offerAmount ?? record.offer_amount)}. Accept or reject it from your resale page.`,
        type: "resale",
        link: "/resale",
      });
    } else if (data.status === "Completed") {
      await db.asServiceRole.entities.Product.update(record.product_id, { status: "Resold" }).catch(() => {});
      await logProductEvent(context, {
        productId: record.product_id,
        customerId: record.created_by_id,
        eventType: "resale",
        title: "Product resold",
        description: `${record.partner_name || "Resale partner"} · ${money(data.offerAmount ?? record.offer_amount)}`,
        requestId: record.id,
      });
      await notify(context, record.created_by_id, {
        title: "Resale completed",
        message: `${record.product_name} was sold for ${money(data.offerAmount ?? record.offer_amount)}. Ownership transfer recorded.`,
        type: "resale",
        link: "/resale",
      });
    }

    return { ok: true };
  });

export const updateRecyclingRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      recyclingId: z.string().min(1),
      status: z.enum([
        "Collection Scheduled",
        "Collected",
        "Received by Partner",
        "Processing",
        "Completed",
        "Cancelled",
      ]),
      partnerProfileId: z.string().optional(),
      partnerName: z.string().max(160).optional(),
      notes: z.string().max(600).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw fail(403, "Admin access required");
    const db = context.getBase44();
    let record;
    try {
      record = await db.entities.RecyclingRequest.get(data.recyclingId);
    } catch {
      throw fail(404, "Recycling request not found");
    }

    const patch = { status: data.status };
    if (data.partnerProfileId) patch.partner_profile_id = data.partnerProfileId;
    if (data.partnerName) patch.partner_name = data.partnerName;
    if (data.notes) patch.notes = data.notes;
    if (data.status === "Completed") patch.completed_at = new Date().toISOString();

    await db.entities.RecyclingRequest.update(record.id, patch);

    if (data.status === "Completed") {
      await db.asServiceRole.entities.Product.update(record.product_id, { status: "Recycled" }).catch(() => {});
      await logProductEvent(context, {
        productId: record.product_id,
        customerId: record.created_by_id,
        eventType: "recycle",
        title: "Product recycled",
        description: `${record.partner_name || "Authorised recycler"} · responsibly processed`,
        requestId: record.id,
      });
    }

    await notify(context, record.created_by_id, {
      title: "Recycling update",
      message: `${record.product_name} — status changed to ${data.status}.`,
      type: "recycling",
      link: "/recycling",
    });

    return { ok: true };
  });