import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { applyAsPartner } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/components/products/ProductFormDialog";

const SERVICES = ["Repair", "Maintenance", "Resale", "Recycling"];

export default function PartnerApplicationForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const apply = useServerFn(applyAsPartner);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [form, setForm] = useState({
    businessName: "",
    ownerName: user?.full_name || "",
    email: user?.email || "",
    mobile: user?.phone || "",
    address: "",
    city: user?.city || "",
    pincode: user?.pincode || "",
    registrationInfo: "",
    yearsExperience: "",
    services: ["Repair"],
    categories: [],
  });

  const toggle = (key, value) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter((v) => v !== value) : [...prev[key], value],
    }));

  const uploadCertificate = async (event) => {
    const files = Array.from(event.target.files || []).slice(0, 3);
    if (!files.length) return;
    setUploading(true);
    try {
      const uris = [...certificates];
      for (const file of files) {
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
        uris.push(file_uri);
      }
      setCertificates(uris);
      toast.success("Documents uploaded (stored privately)");
    } catch {
      toast.error("Could not upload the documents");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.ownerName.trim() || !form.mobile.trim()) {
      return toast.error("Business name, owner name and mobile number are required");
    }
    if (!form.services.length) return toast.error("Select at least one service you offer");
    setSaving(true);
    try {
      await apply({
        data: {
          businessName: form.businessName.trim(),
          ownerName: form.ownerName.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          pincode: form.pincode.trim(),
          services: form.services,
          categories: form.categories,
          registrationInfo: form.registrationInfo,
          yearsExperience: form.yearsExperience === "" ? 0 : Number(form.yearsExperience),
          certificateUris: certificates,
        },
      });
      toast.success("Application submitted — we will review your documents");
      navigate({ to: "/partner" });
    } catch (err) {
      toast.error(err?.message || "Could not submit the application");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="rl-surface p-6 sm:p-8">
      <h2 className="font-heading text-lg font-semibold text-primary">Business details</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="a-business">Business name *</Label>
          <Input id="a-business" value={form.businessName} onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="a-owner">Owner name *</Label>
          <Input id="a-owner" value={form.ownerName} onChange={(e) => setForm((p) => ({ ...p, ownerName: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="a-email">Business email</Label>
          <Input id="a-email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="a-mobile">Mobile number *</Label>
          <Input id="a-mobile" value={form.mobile} onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="a-address">Business address</Label>
          <Input id="a-address" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="a-city">City</Label>
          <Input id="a-city" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="a-pin">PIN code</Label>
          <Input id="a-pin" value={form.pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="a-reg">Business registration info</Label>
          <Input id="a-reg" value={form.registrationInfo} onChange={(e) => setForm((p) => ({ ...p, registrationInfo: e.target.value }))} placeholder="GSTIN / Udyam / licence number" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="a-years">Years of experience</Label>
          <Input id="a-years" type="number" min="0" value={form.yearsExperience} onChange={(e) => setForm((p) => ({ ...p, yearsExperience: e.target.value }))} />
        </div>
      </div>

      <div className="mt-5">
        <Label>Services offered *</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {SERVICES.map((service) => (
            <button
              key={service}
              type="button"
              onClick={() => toggle("services", service)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                form.services.includes(service)
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/40",
              )}
            >
              {service}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Label>Product categories supported</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => toggle("categories", category)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                form.categories.includes(category)
                  ? "border-primary bg-primary/[0.08] text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40",
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <Label>Certificates or documents (private)</Label>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-3 py-3 text-sm text-muted-foreground hover:border-primary/40">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Upload business licence, GST or service certificates
          <input type="file" multiple className="hidden" onChange={uploadCertificate} />
        </label>
        <p className="text-[11px] text-muted-foreground">
          {certificates.length} document(s) attached. Only RELOOP administrators can open these.
        </p>
      </div>

      <div className="mt-6 flex justify-end">
        <Button type="submit" className="rounded-full" disabled={saving}>
          {saving ? "Submitting…" : "Submit application"}
        </Button>
      </div>
    </form>
  );
}