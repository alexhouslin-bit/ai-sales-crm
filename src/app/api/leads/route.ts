import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";
import type { Lead } from "@/types/crm";

const defaultStageName = "New Lead";

function validateLeadPayload(body: Partial<Lead>) {
  if (!body.fullName?.trim()) {
    throw new Error("Lead name is required.");
  }

  return {
    fullName: body.fullName.trim(),
    company: body.company?.trim() || null,
    email: body.email?.trim() || null,
    phone: body.phone?.trim() || null,
    source: body.source?.trim() || "Manual",
    tags: body.tags ?? [],
    estimatedValue: Number(body.estimatedValue ?? 0),
    priority: body.priority ?? "medium",
    leadScore: Number(body.leadScore ?? 50),
    communicationChannels: body.communicationChannels ?? ["email"]
  };
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<Lead> | null;

  if (!body) {
    return NextResponse.json({ error: "Lead payload is required." }, { status: 400 });
  }

  let payload: ReturnType<typeof validateLeadPayload>;
  try {
    payload = validateLeadPayload(body);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid lead." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "preview", lead: { id: `preview_${Date.now()}`, ...body } });
  }

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data: stage, error: stageError } = await context.supabase
      .from("pipeline_stages")
      .select("id")
      .eq("organization_id", context.organization.id)
      .eq("name", body.stage ?? defaultStageName)
      .single();

    if (stageError || !stage) {
      return NextResponse.json({ error: "Pipeline stage was not found." }, { status: 404 });
    }

    const { data: lead, error } = await context.supabase
      .from("leads")
      .insert({
        organization_id: context.organization.id,
        stage_id: stage.id,
        assigned_user_id: context.userId,
        full_name: payload.fullName,
        company: payload.company,
        email: payload.email,
        phone: payload.phone,
        lead_source: payload.source,
        tags: payload.tags,
        estimated_value: payload.estimatedValue,
        priority: payload.priority,
        lead_score: payload.leadScore,
        communication_channels: payload.communicationChannels,
        next_follow_up_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await context.supabase.from("activities").insert({
      organization_id: context.organization.id,
      lead_id: lead.id,
      actor_user_id: context.userId,
      type: "note",
      title: "Lead created",
      body: "Lead was created from the pipeline.",
      occurred_at: new Date().toISOString()
    });

    return NextResponse.json({ ok: true, leadId: lead.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lead could not be created.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
