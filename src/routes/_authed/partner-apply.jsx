import { createFileRoute } from "@tanstack/react-router";
import DashboardShell from "@/components/dash/DashboardShell";
import PartnerApplicationForm from "@/components/partner/PartnerApplicationForm";
import PartnerStatusNotice from "@/components/partner/PartnerStatusNotice";
import { usePartnerProfile } from "@/components/partner/usePartnerProfile";

export const Route = createFileRoute("/_authed/partner-apply")({
  component: PartnerApplyPage,
});

function PartnerApplyPage() {
  const { profile } = usePartnerProfile();

  return (
    <DashboardShell
      role="partner"
      active="/partner"
      title="Partner application"
      description="Tell us about your business. Every application is reviewed before activation."
    >
      {profile ? (
        <PartnerStatusNotice profile={profile} />
      ) : profile === undefined ? (
        <div className="rl-surface h-40 animate-pulse" />
      ) : (
        <PartnerApplicationForm />
      )}
    </DashboardShell>
  );
}