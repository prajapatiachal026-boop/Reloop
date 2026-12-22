import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { saveProduct } from "@/lib/product-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const PRODUCT_CATEGORIES = [
  "Smartphones",
  "Laptops",
  "Tablets",
  "Smartwatches",
  "Home Appliances",
  "Electronics",
  "Other",
];

const emptyForm = {
  name: "",
  category: "Smartphones",
  brand: "",
  model: "",
  serial_number: "",
  purchase_date: "",
  purchase_price: "",
  warranty_expiry: "",
  condition: "Good",
  notes: "",
  image_url: "",
  invoice_uri: "",
};

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

export default function ProductFormDialog({ open, onOpenChange, product, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const save = useServerFn(saveProduct);

  useEffect(() => {
    if (!open) return;
    setForm(product ? { ...emptyForm, ...product, purchase_price: product.purchase_price ?? "" } : emptyForm);
  }, [open, product]);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading("image");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setForm((prev) => ({ ...prev, image_url: file_url }));
      toast.success("Product photo added");
    } catch {
      toast.error("Could not upload the photo");
    } finally {
      setUploading("");
    }
  };

  const uploadInvoice = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading("invoice");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setForm((prev) => ({ ...prev, invoice_uri: file_uri }));
      toast.success("Invoice uploaded (stored privately)");
    } catch {
      toast.error("Could not upload the invoice");
    } finally {
      setUploading("");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.brand.trim()) {
      toast.error("Product name and brand are required");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      brand: form.brand.trim(),
      model: form.model.trim(),
      serial_number: form.serial_number.trim(),
      purchase_date: form.purchase_date || "",
      purchase_price: form.purchase_price === "" ? 0 : Number(form.purchase_price),
      warranty_expiry: form.warranty_expiry || "",
      condition: form.condition || "Good",
      notes: form.notes ?? "",
      image_url: form.image_url ?? "",
      invoice_uri: form.invoice_uri ?? "",
    };
    try {
      await save({ data: { ...payload, id: product?.id } });
      toast.success(product?.id ? "Product details updated" : "Product registered with a digital passport");
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      toast.error(err?.message || "Could not save this product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product ? "Edit product details" : "Register a product"}</DialogTitle>
          <DialogDescription>
            This creates a digital passport — every service, resale and recycling record will live here.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-name">Product name *</Label>
              <Input id="p-name" value={form.name} onChange={update("name")} placeholder="Aura X2 Pro" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-category">Category</Label>
              <select id="p-category" className={selectClass} value={form.category} onChange={update("category")}>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-brand">Brand *</Label>
              <Input id="p-brand" value={form.brand} onChange={update("brand")} placeholder="Aura" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-model">Model</Label>
              <Input id="p-model" value={form.model} onChange={update("model")} placeholder="X2 Pro 256 GB" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-serial">Serial number (optional)</Label>
              <Input id="p-serial" value={form.serial_number} onChange={update("serial_number")} placeholder="SN-XXXXXXX" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-date">Purchase date</Label>
              <Input id="p-date" type="date" value={form.purchase_date} onChange={update("purchase_date")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-price">Purchase price (₹)</Label>
              <Input id="p-price" type="number" min="0" value={form.purchase_price} onChange={update("purchase_price")} placeholder="64999" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-warranty">Warranty expiry</Label>
              <Input id="p-warranty" type="date" value={form.warranty_expiry} onChange={update("warranty_expiry")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-condition">Current condition</Label>
              <select id="p-condition" className={selectClass} value={form.condition} onChange={update("condition")}>
                {["Excellent", "Good", "Fair", "Poor"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-notes">Notes</Label>
              <Textarea id="p-notes" rows={2} value={form.notes} onChange={update("notes")} placeholder="Anything a technician should know" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Product photo</Label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-3 py-3 text-sm text-muted-foreground hover:border-primary/40">
                {uploading === "image" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                {form.image_url ? "Replace photo" : "Upload photo"}
                <input type="file" accept="image/*" className="hidden" onChange={uploadImage} />
              </label>
              {form.image_url && <p className="truncate text-[11px] text-muted-foreground">Photo added</p>}
            </div>
            <div className="space-y-2">
              <Label>Invoice (private)</Label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-3 py-3 text-sm text-muted-foreground hover:border-primary/40">
                {uploading === "invoice" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {form.invoice_uri ? "Replace invoice" : "Upload invoice"}
                <input type="file" accept="image/*,application/pdf" className="hidden" onChange={uploadInvoice} />
              </label>
              {form.invoice_uri && <p className="text-[11px] text-muted-foreground">Invoice attached — stored privately</p>}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : product ? "Save changes" : "Register product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}