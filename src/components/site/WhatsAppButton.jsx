import { MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function WhatsAppButton({ className, label = "Chat on WhatsApp", variant = "default" }) {
  const open = () => {
    window.open(base44.agents.getWhatsAppConnectURL("reloop_support"), "_blank", "noopener,noreferrer");
  };

  return (
    <Button type="button" variant={variant} onClick={open} className={cn("rounded-full", className)}>
      <MessageCircle className="mr-2 h-4 w-4" />
      {label}
    </Button>
  );
}