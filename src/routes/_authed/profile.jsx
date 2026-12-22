import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Mail, MapPin, Phone, UserRound } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import DashboardShell from "@/components/dash/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authed/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ full_name: "", phone: "", city: "", pincode: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      full_name: user.full_name || "",
      phone: user.phone || "",
      city: user.city || "",
      pincode: user.pincode || "",
    });
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await base44.auth.updateMe({
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        pincode: form.pincode.trim(),
      });
      await refresh();
      toast.success("Profile updated");
    } catch {
      toast.error("Could not update your profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      role="customer"
      active="/profile"
      title="My profile"
      description="Your contact details are used for service bookings and partner coordination."
    >
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={save} className="rl-surface p-6">
          <h2 className="font-heading text-base font-semibold text-primary">Account details</h2>
          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="pf-name">Full name</Label>
              <Input
                id="pf-name"
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-email">Email</Label>
              <Input id="pf-email" value={user?.email || ""} disabled />
              <p className="text-[11px] text-muted-foreground">Contact support to change your email address.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="pf-phone">Mobile number</Label>
                <Input
                  id="pf-phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf-city">City</Label>
                <Input
                  id="pf-city"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-pin">PIN code</Label>
              <Input
                id="pf-pin"
                value={form.pincode}
                onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
              />
            </div>
            <Button type="submit" className="w-full rounded-full" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>

        <div className="rl-surface p-6">
          <h2 className="font-heading text-base font-semibold text-primary">Account</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2.5">
              <UserRound className="h-4 w-4 text-primary/70" />
              {user?.role === "admin" ? "RELOOP administrator" : "Customer account"}
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-primary/70" /> {user?.email}
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-primary/70" /> {form.phone || "No mobile number on file"}
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-primary/70" /> {[form.city, form.pincode].filter(Boolean).join(" · ") || "No city on file"}
            </li>
          </ul>
          <div className="mt-5 rounded-xl bg-muted/60 p-4 text-xs leading-relaxed text-muted-foreground">
            Your products, bookings and history are private to your account. Only the partner assigned to a job and
            RELOOP administrators can see the details needed to complete it.
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}