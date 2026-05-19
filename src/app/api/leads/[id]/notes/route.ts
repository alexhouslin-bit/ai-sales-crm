import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { note?: string } | null;
  const note = body?.note?.trim();

  if (!note) {
    return NextResponse.json({ error: "Note text is required." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "preview",
      leadId: id
    });
  }

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));

    const { error } = await context.supabase.from("activities").insert({
      organization_id: context.organization.id,
      lead_id: id,
      actor_user_id: context.userId,
      type: "note",
      title: "Quick note",
      body: note,
      occurred_at: new Date().toISOString()
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, leadId: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Note could not be saved.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
