import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";
import type { Lead } from "@/types/crm";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as Partial<Lead> | null;

  if (!body) {
    return NextResponse.json({ error: "Lead payload is required." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "preview", leadId: id });
  }

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const update: Record<string, unknown> = {
      updated_at: new Date().toISOString()
    };

    if (body.fullName !== undefined) update.full_name = body.fullName;
    if (body.company !== undefined) update.company = body.company;
    if (body.email !== undefined) update.email = body.email;
    if (body.phone !== undefined) update.phone = body.phone;
    if (body.source !== undefined) update.lead_source = body.source;
    if (body.tags !== undefined) update.tags = body.tags;
    if (body.estimatedValue !== undefined) update.estimated_value = body.estimatedValue;
    if (body.priority !== undefined) update.priority = body.priority;
    if (body.leadScore !== undefined) update.lead_score = body.leadScore;
    if (body.communicationChannels !== undefined) update.communication_channels = body.communicationChannels;

    const { error } = await context.supabase
      .from("leads")
      .update(update)
      .eq("id", id)
      .eq("organization_id", context.organization.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, leadId: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lead could not be updated.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "preview", leadId: id });
  }

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { error } = await context.supabase
      .from("leads")
      .update({ status: "archived", updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("organization_id", context.organization.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, leadId: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lead could not be deleted.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
