import { NextResponse } from "next/server";
import { isSupabaseConfigured, requireUser } from "@/lib/auth/session";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "preview",
      activeOrganizationId: null,
      organizations: []
    });
  }

  try {
    const { supabase, user } = await requireUser();
    const { data, error } = await supabase
      .from("organization_memberships")
      .select("role, organizations(id, name, slug)")
      .eq("user_id", user.id)
      .eq("is_active", true);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const organizations = (data ?? []).map((membership) => {
      const organization = Array.isArray(membership.organizations)
        ? membership.organizations[0]
        : membership.organizations;

      return {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        role: membership.role
      };
    });

    return NextResponse.json({
      mode: "live",
      activeOrganizationId: organizations[0]?.id ?? null,
      organizations
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Organizations could not be loaded.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
