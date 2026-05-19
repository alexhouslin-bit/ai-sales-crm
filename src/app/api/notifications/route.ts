import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.json({ mode: "preview", notifications: [] });

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data, error } = await context.supabase
      .from("notifications")
      .select("*")
      .eq("organization_id", context.organization.id)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ mode: "live", notifications: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Notifications could not be loaded.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
