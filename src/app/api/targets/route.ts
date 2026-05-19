import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.json({ mode: "preview", targets: [] });

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data, error } = await context.supabase
      .from("targets")
      .select("*")
      .eq("organization_id", context.organization.id)
      .order("period_start", { ascending: false })
      .limit(100);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ mode: "live", targets: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Targets could not be loaded.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
