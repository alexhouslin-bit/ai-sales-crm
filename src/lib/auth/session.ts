import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/types/crm";

export type OrganizationContext = {
  id: string;
  name: string;
  slug: string;
  role: AppRole;
};

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Authentication required.");
  }

  return { supabase, user };
}

export async function resolveOrganizationContext(organizationId?: string | null): Promise<{
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  organization: OrganizationContext;
}> {
  const { supabase, user } = await requireUser();

  let query = supabase
    .from("organization_memberships")
    .select("role, organizations(id, name, slug)")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .limit(1);

  if (organizationId) {
    query = query.eq("organization_id", organizationId);
  }

  const { data, error } = await query.single();

  if (error || !data?.organizations) {
    throw new Error("No active organization membership found.");
  }

  const org = Array.isArray(data.organizations) ? data.organizations[0] : data.organizations;

  return {
    supabase,
    userId: user.id,
    organization: {
      id: org.id,
      name: org.name,
      slug: org.slug,
      role: data.role as AppRole
    }
  };
}

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
