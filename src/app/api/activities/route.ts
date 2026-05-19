import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.json({ mode: "preview", activities: [] });

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data, error } = await context.supabase
      .from("activities")
      .select("*")
      .eq("organization_id", context.organization.id)
      .order("occurred_at", { ascending: false })
      .limit(100);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ mode: "live", activities: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Activities could not be loaded.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body?.title || !body?.type) return NextResponse.json({ error: "Activity title and type are required." }, { status: 400 });
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: true, mode: "preview" });

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data, error } = await context.supabase
      .from("activities")
      .insert({
        organization_id: context.organization.id,
        lead_id: body.leadId ?? null,
        contact_id: body.contactId ?? null,
        actor_user_id: context.userId,
        type: body.type,
        title: body.title,
        body: body.body ?? null,
        occurred_at: body.occurredAt ?? new Date().toISOString(),
        metadata: body.metadata ?? {}
      })
      .select("id")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, activityId: data.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Activity could not be logged.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
