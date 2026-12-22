import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { FileText, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import DashboardShell from "@/components/dash/DashboardShell";
import StatusBadge from "@/components/dash/StatusBadge";
import { usePartnerProfile } from "@/components/partner/usePartnerProfile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { partnerStatusTone } from "@/lib/status";
import { cn } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/components/products/ProductFormDialog";

export const Route = createFileRoute("/_authed/partner/profile")({
  component: PartnerProfilePage,
});

const SERVICES = ["Repair", "Maintenance", "Resale", "Recycling"];

function PartnerProfilePage() {
  const { profile, reload } = usePartnerProfile();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        business_name: profile.business_name || "",
        owner_name: profile.owner_name || "",
        email: profile.email || "",
        mobile: profile.mobile || "",
        address: profile.address || "",
        city: profile.city || "",
        pincode: profile.pincode || "",
        registration_info: profile.registration_info || "",
        years_experience: profile.years_experience ?? "",
        services: profile.services || [],
        categories: profile.categories || [],
      });
    }
  }, [profile]);

  const toggle = (key, value) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter((v) => v !== value) : [...prev[key], value],
    }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await base44.entities.PartnerProfile.update(profile.id, {
        ...form,
        years_experience: form.years_experience === "" ? 0 : Number(form.years_experience),
      });
      toast.success("Business profile updated");
      await reload();
    } catch {
      toast.error("Could not update the business profile");
    } finally {
      setSaving(false);
    }
  };

  const openCertificate = async (uri) => {
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      window.open(signed_url, "_blank", "noopener");
    } catch {
      toast.error("Could not open this document");
    }
  };

  return (
    <DashboardShell
      role="partner"
      active="/partner/profile"
      title="Business profile"
      description="This is what customers see when they match with your business."
    >
      {profile === undefined ? (
        <div className="rl-surface h-48 animate-pulse" />
      ) : !profile ? (
        <div className="rl-surface p-6 text-sm text-muted-foreground">
          You have not submitted a partner application yet.
        </div>
      ) : !form ? null : (
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <form onSubmit={save} className="rl-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-primary">Business details</h2>
              <StatusBadge status={profile.status} tone={partnerStatusTone[profile.status]} />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="b-name">Business name</Label>
                <Input id="b-name" value={form.business_name} onChange={(e) => setForm((p) => ({ ...p, business_name: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-owner">Owner name</Label>
                <Input id="b-owner" value={form.owner_name} onChange={(e) => setForm((p) => ({ ...p, owner_name: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-email">Email</Label>
                <Input id="b-email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-mobile">Mobile</Label>
                <Input id="b-mobile" value={form.mobile} onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="b-address">Address</Label>
                <Input id="b-address" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-city">City</Label>
                <Input id="b-city" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-pin">PIN code</Label>
                <Input id="b-pin" value={form.pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-reg">Registration info</Label>
                <Input id="b-reg" value={form.registration_info} onChange={(e) => setForm((p) => ({ ...p, registration_info: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-years">Years of experience</Label>
                <Input
                  id="b-years"
                  type="number"
                  min="0"
                  value={form.years_experience}
                  onChange={(e) => setForm((p) => ({ ...p, years_experience: e.target.value }))}
                />
              </div>
            </div>

            <div className="mt-4">
              <Label>Services offered</Label>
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
              <Label>Product categories</Label>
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

            <Button type="submit" className="mt-5 w-full rounded-full" disabled={saving}>
              {saving ? "Saving…" : "Save business profile"}
            </Button>
          </form>

          <div className="space-y-5">
            <div className="rl-surface p-6">
              <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
                <ShieldCheck className="h-4 w-4" /> Verification
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {profile.status === "Approved"
                  ? "Your business is verified. Requests matching your city and categories are assigned to you."
                  : profile.status === "Pending"
                    ? "Your documents are being reviewed. Editing your profile will not reset the review."
                    : profile.review_note || "This application was not approved. Contact support to discuss."}
              </p>
              {profile.review_note && profile.status !== "Rejected" && (
                <p className="mt-2 text-xs text-muted-foreground">Reviewer note: {profile.review_note}</p>
              )}
            </div>

            <div className="rl-surface p-6">
              <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
                <FileText className="h-4 w-4" /> Uploaded documents
              </h2>
              {(profile.certificate_uris || []).length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No documents on file.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {profile.certificate_uris.map((uri, index) => (
                    <li key={uri}>
                      <button
                        type="button"
                        onClick={() => openCertificate(uri)}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Document {index + 1}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-[11px] text-muted-foreground">
                Documents are stored privately and open through time-limited links.
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}