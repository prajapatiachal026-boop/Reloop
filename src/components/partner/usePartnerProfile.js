import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const asList = (result) => (Array.isArray(result) ? result : result?.items ?? []);

/** Loads the signed-in partner's business profile (null when they have not applied). */
export function usePartnerProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(undefined);

  const reload = useCallback(async () => {
    if (!user) return;
    try {
      const list = asList(await base44.entities.PartnerProfile.filter({ created_by_id: user.id }));
      setProfile(list[0] ?? null);
    } catch {
      setProfile(null);
    }
  }, [user]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { user, profile, reload };
}