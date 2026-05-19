import type { AppRole } from "@/types/crm";

export type OrganizationSummary = {
  id: string;
  name: string;
  slug: string;
  role: AppRole;
};

export async function fetchOrganizations(): Promise<{
  mode: "live" | "preview";
  activeOrganizationId: string | null;
  organizations: OrganizationSummary[];
}> {
  const response = await fetch("/api/organizations", { cache: "no-store" });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error ?? "Organizations could not be loaded.");
  }

  return payload;
}
