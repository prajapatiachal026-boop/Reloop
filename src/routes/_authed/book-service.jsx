import { createFileRoute } from "@tanstack/react-router";
import DashboardShell from "@/components/dash/DashboardShell";
import BookingWizard from "@/components/booking/BookingWizard";

export const Route = createFileRoute("/_authed/book-service")({
  validateSearch: (search) => ({
    product: search.product || undefined,
    type: search.type || undefined,
  }),
  component: BookServicePage,
});

function BookServicePage() {
  const search = Route.useSearch();
  return (
    <DashboardShell
      role="customer"
      active="/book-service"
      title="Book a service"
      description="Repair or maintenance, with verified partners and a quotation you approve."
    >
      <BookingWizard initialProduct={search.product} initialType={search.type} />
    </DashboardShell>
  );
}