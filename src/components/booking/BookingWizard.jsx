import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Camera,
  Check,
  Loader2,
  MapPin,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";
import { createServiceRequest } from "@/lib/server-fns";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const STEPS = ["Product", "Service", "Details", "Location", "Partner", "Review"];
const ISSUES = [
  "Screen damage",
  "Battery issue",
  "Charging issue",
  "Software issue",
  "Hardware issue",
  "Water damage",
  "Other",
];
const MAINTENANCE_TYPES = ["Routine servicing", "Deep cleaning", "Performance check", "Thermal servicing"];
const SLOTS = ["10:00 – 13:00", "13:00 – 16:00", "16:00 – 19:00"];

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

export default function BookingWizard({ initialProduct, initialType }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const submitRequest = useServerFn(createServiceRequest);

  const [products, setProducts] = useState(null);
  const [partners, setPartners] = useState([]);
  const [step, setStep] = useState(initialProduct ? 1 : 0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    productId: initialProduct || "",
    type: initialType === "maintenance" ? "maintenance" : "repair",
    issueCategory: ISSUES[0],
    maintenanceType: MAINTENANCE_TYPES[0],
    description: "",
    photoUrls: [],
    address: "",
    city: "",
    pincode: "",
    preferredDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    timeSlot: SLOTS[0],
    partnerProfileId: "",
  });

  useEffect(() => {
    base44.entities.Product.list("-created_date")
      .then((list) => setProducts(Array.isArray(list) ? list : list?.items ?? []))
      .catch(() => setProducts([]));
    base44.entities.PartnerProfile.filter({ status: "Approved" })
      .then((list) => setPartners(Array.isArray(list) ? list : list?.items ?? []))
      .catch(() => setPartners([]));
  }, []);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      city: prev.city || user.city || "",
      pincode: prev.pincode || user.pincode || "",
    }));
  }, [user]);

  const product = (products ?? []).find((p) => p.id === form.productId) || null;

  const matchingPartners = partners.filter((p) => {
    const serviceMatch = (p.services || []).some((s) =>
      form.type === "repair" ? /repair/i.test(s) : /maintenance/i.test(s),
    );
    const cityMatch = !form.city || (p.city || "").toLowerCase() === form.city.toLowerCase();
    const categoryMatch =
      !p.categories?.length || !product?.category || p.categories.includes(product.category);
    return serviceMatch && cityMatch && categoryMatch;
  });

  const uploadPhotos = async (event) => {
    const files = Array.from(event.target.files || []).slice(0, 4 - form.photoUrls.length);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [...form.photoUrls];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        urls.push(file_url);
      }
      setForm((prev) => ({ ...prev, photoUrls: urls }));
      toast.success("Photos attached");
    } catch {
      toast.error("Could not upload the photos");
    } finally {
      setUploading(false);
    }
  };

  const next = () => {
    if (step === 0 && !form.productId) return toast.error("Select the product that needs service");
    if (step === 2 && form.description.trim().length < 10) {
      return toast.error("Describe the issue in a little more detail");
    }
    if (step === 3 && (!form.address.trim() || !form.city.trim() || !form.pincode.trim())) {
      return toast.error("Add the service address, city and PIN code");
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const submit = async () => {
    setSaving(true);
    try {
      const result = await submitRequest({
        data: {
          productId: form.productId,
          type: form.type,
          issueCategory: form.type === "repair" ? form.issueCategory : "",
          maintenanceType: form.type === "maintenance" ? form.maintenanceType : "",
          description: form.description.trim(),
          photoUrls: form.photoUrls,
          address: form.address.trim(),
          city: form.city.trim(),
          pincode: form.pincode.trim(),
          preferredDate: form.preferredDate,
          timeSlot: form.timeSlot,
          partnerProfileId: form.partnerProfileId || undefined,
        },
      });
      toast.success("Request created — you will be notified when a quotation arrives");
      navigate({ to: "/bookings/$bookingId", params: { bookingId: result.id } });
    } catch (err) {
      toast.error(err?.message || "Could not create the booking");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-5 rounded-2xl border border-border/70 bg-card/70 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Step {step + 1} of {STEPS.length}
          </p>
          <p className="font-heading text-sm font-semibold text-primary">{STEPS[step]}</p>
        </div>
        <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
          {STEPS.map((label, i) => (
            <span
              key={label}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors duration-300",
                i <= step ? "bg-primary" : "bg-primary/15",
              )}
            />
          ))}
        </div>
        <ol className="mt-3 hidden flex-wrap gap-x-4 gap-y-1.5 text-[11px] sm:flex">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={cn(
                "flex items-center gap-1.5",
                i === step ? "font-semibold text-primary" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid h-4 w-4 place-items-center rounded-full text-[9px] font-bold",
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                      ? "border border-primary text-primary"
                      : "border border-border",
                )}
              >
                {i < step ? <Check className="h-2.5 w-2.5" /> : i + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>
      </div>

      <div className="rl-surface mt-5 p-6 sm:p-8">
        {step === 0 && (
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary">Which product needs service?</h2>
            {products === null ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">Register a product first, then book a service for it.</p>
                <Button className="mt-3 rounded-full" asChild>
                  <Link to="/products">Register a product</Link>
                </Button>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, productId: p.id }))}
                    aria-pressed={form.productId === p.id}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border p-3 text-left transition",
                      form.productId === p.id
                        ? "border-primary bg-primary/[0.05] shadow-[var(--shadow-soft)]"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <span className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-muted/50">
                      {p.image_url ? (
                        <Image src={p.image_url} alt={p.name} className="h-full w-full" fittingType="fill" />
                      ) : (
                        <span className="grid h-full place-items-center text-muted-foreground">
                          <Boxes className="h-4 w-4 opacity-50" />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-heading text-sm font-semibold text-primary">{p.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {[p.brand, p.model, p.category].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-heading text-lg font-semibold text-primary">What do you need?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { key: "repair", title: "Repair", body: "Fix a fault or damage", icon: Wrench },
                { key: "maintenance", title: "Maintenance", body: "Scheduled servicing and care", icon: ShieldCheck },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, type: option.key }))}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-4 text-left transition",
                    form.type === option.key
                      ? "border-primary bg-primary/[0.05]"
                      : "border-border hover:border-primary/40",
                  )}
                >
                  <option.icon className="mt-0.5 h-4 w-4 text-primary" />
                  <span>
                    <span className="block font-heading text-sm font-semibold text-primary">{option.title}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{option.body}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label>{form.type === "repair" ? "Issue category" : "Maintenance type"}</Label>
              <select
                className={selectClass}
                value={form.type === "repair" ? form.issueCategory : form.maintenanceType}
                onChange={(e) =>
                  setForm((prev) =>
                    form.type === "repair"
                      ? { ...prev, issueCategory: e.target.value }
                      : { ...prev, maintenanceType: e.target.value },
                  )
                }
              >
                {(form.type === "repair" ? ISSUES : MAINTENANCE_TYPES).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-heading text-lg font-semibold text-primary">Tell the partner what is happening</h2>
            <div className="space-y-1.5">
              <Label htmlFor="issue-details">
                {form.type === "repair" ? "Describe the issue" : "What would you like looked at?"}
              </Label>
              <Textarea
                id="issue-details"
                rows={5}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="For example: the screen flickers when the brightness is low, and the top edge is cracked."
              />
              <p className="text-[11px] text-muted-foreground">Minimum 10 characters. More detail means a more accurate quotation.</p>
            </div>

            <div className="space-y-2">
              <Label>Photos ({form.photoUrls.length}/4)</Label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-3 py-3 text-sm text-muted-foreground hover:border-primary/40">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                Add photos of the product
                <input type="file" accept="image/*" multiple className="hidden" onChange={uploadPhotos} />
              </label>
              {form.photoUrls.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {form.photoUrls.map((url) => (
                    <li key={url} className="group relative h-16 w-16 overflow-hidden rounded-lg border border-border">
                      <Image src={url} alt="Attached product photo" className="h-full w-full" fittingType="fill" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, photoUrls: prev.photoUrls.filter((item) => item !== url) }))
                        }
                        aria-label="Remove photo"
                        className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-foreground/70 text-background opacity-0 transition group-hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-heading text-lg font-semibold text-primary">Where should the partner come?</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="b-address">Address</Label>
                <Input id="b-address" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} placeholder="Flat / street / landmark" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-city">City</Label>
                <Input id="b-city" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} placeholder="Bengaluru" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-pincode">PIN code</Label>
                <Input id="b-pincode" value={form.pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} placeholder="560001" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-date">Preferred date</Label>
                <Input id="b-date" type="date" value={form.preferredDate} onChange={(e) => setForm((p) => ({ ...p, preferredDate: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-slot">Preferred time slot</Label>
                <select id="b-slot" className={selectClass} value={form.timeSlot} onChange={(e) => setForm((p) => ({ ...p, timeSlot: e.target.value }))}>
                  {SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> The partner sees this address only for the job assigned to them.
            </p>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-semibold text-primary">Choose a verified partner</h2>
            <p className="text-sm text-muted-foreground">
              Partners below are approved by RELOOP and support {product?.category || "your product category"} in {form.city || "your city"}.
            </p>

            <div className="grid gap-3">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, partnerProfileId: "" }))}
                className={cn(
                  "rounded-xl border p-4 text-left transition",
                  form.partnerProfileId === "" ? "border-primary bg-primary/[0.05]" : "border-border hover:border-primary/40",
                )}
              >
                <p className="font-heading text-sm font-semibold text-primary">Let RELOOP assign a partner</p>
                <p className="mt-0.5 text-xs text-muted-foreground">We match your request to an available verified partner.</p>
              </button>

              {matchingPartners.map((partner) => (
                <button
                  key={partner.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, partnerProfileId: partner.id }))}
                  className={cn(
                    "rounded-xl border p-4 text-left transition",
                    form.partnerProfileId === partner.id
                      ? "border-primary bg-primary/[0.05]"
                      : "border-border hover:border-primary/40",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-heading text-sm font-semibold text-primary">{partner.business_name}</p>
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-[#2c5b2f]">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[partner.city, partner.pincode].filter(Boolean).join(" · ")} · {(partner.services || []).join(", ")}
                  </p>
                </button>
              ))}

              {matchingPartners.length === 0 && (
                <p className="rounded-xl bg-muted/60 p-4 text-xs text-muted-foreground">
                  No approved partner is listed for {form.city || "your city"} yet — RELOOP will assign one manually.
                </p>
              )}
            </div>

            <div className="rounded-xl bg-accent/60 p-4 text-xs leading-relaxed text-primary">
              You will receive a quotation after inspection. Nothing is confirmed and no payment is taken until you
              review and approve it.
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary">Review your request</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Check the details below. Nothing is charged now — you approve the quotation after inspection.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
              <span className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-card">
                {product?.image_url ? (
                  <Image src={product.image_url} alt={product.name} className="h-full w-full" fittingType="fill" />
                ) : (
                  <span className="grid h-full place-items-center text-muted-foreground">
                    <Boxes className="h-5 w-5 opacity-50" />
                  </span>
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-semibold text-primary">
                  {product?.name || "Selected product"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {[product?.brand, product?.model].filter(Boolean).join(" · ") || product?.category}
                </p>
                <p className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {form.type === "repair" ? form.issueCategory : form.maintenanceType}
                </p>
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Service", value: form.type === "repair" ? "Repair" : "Maintenance" },
                { label: "Partner", value: form.partnerProfileId ? "Selected partner" : "RELOOP will assign" },
                { label: "Address", value: [form.address, form.city, form.pincode].filter(Boolean).join(", ") },
                { label: "Preferred slot", value: `${formatDate(form.preferredDate)} · ${form.timeSlot}` },
              ].map((row) => (
                <div key={row.label} className="rounded-xl border border-border/70 p-3.5">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {row.label}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-foreground/85">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-xl border border-border/70 p-3.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Your description
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/85">{form.description}</p>
              {form.photoUrls.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {form.photoUrls.map((url) => (
                    <li key={url} className="h-12 w-12 overflow-hidden rounded-lg border border-border">
                      <Image src={url} alt="Attached product photo" className="h-full w-full" fittingType="fill" />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-accent/60 p-4 text-xs leading-relaxed text-primary">
              You will receive a quotation after inspection. Nothing is confirmed and no payment is taken until you
              review and approve it.
            </div>
          </div>
        )}

        <div className="mt-7 flex items-center justify-between gap-3 border-t border-border/70 pt-5">
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next} disabled={step === 0 && (!products || products.length === 0)}>
              Continue <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={submit} disabled={saving}>
              {saving ? "Submitting…" : "Submit request"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}