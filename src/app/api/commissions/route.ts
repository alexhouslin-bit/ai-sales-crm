import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.json({ mode: "preview", commissions: [] });

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data, error } = await context.supabase
      .from("commissions")
      .select("*")
      .eq("organization_id", context.organization.id)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ mode: "live", commissions: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Commissions could not be loaded.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
