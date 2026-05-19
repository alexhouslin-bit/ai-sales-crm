import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";
import type { PipelineStageName } from "@/types/crm";

const validStages = new Set<PipelineStageName>([
  "New Lead",
  "Contacted",
  "Follow-Up",
  "Interested",
  "Meeting Scheduled",
  "Proposal Sent",
  "Negotiation",
  "Closed Won",
  "Closed Lost"
]);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as {
    fromStage?: PipelineStageName;
    toStage?: PipelineStageName;
  } | null;

  if (!body?.toStage || !validStages.has(body.toStage)) {
    return NextResponse.json({ error: "A valid destination stage is required." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "preview",
      leadId: id,
      toStage: body.toStage
    });
  }

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));

    const { data: destinationStage, error: stageError } = await context.supabase
      .from("pipeline_stages")
      .select("id")
      .eq("organization_id", context.organization.id)
      .eq("name", body.toStage)
      .single();

    if (stageError || !destinationStage) {
      return NextResponse.json({ error: "Destination stage was not found." }, { status: 404 });
    }

    const { data: leadBefore, error: leadBeforeError } = await context.supabase
      .from("leads")
      .select("stage_id")
      .eq("id", id)
      .eq("organization_id", context.organization.id)
      .single();

    if (leadBeforeError || !leadBefore) {
      return NextResponse.json({ error: "Lead was not found." }, { status: 404 });
    }

    const { error: updateError } = await context.supabase
      .from("leads")
      .update({
        stage_id: destinationStage.id,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .eq("organization_id", context.organization.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    await context.supabase.from("lead_stage_history").insert({
      organization_id: context.organization.id,
      lead_id: id,
      from_stage_id: leadBefore.stage_id,
      to_stage_id: destinationStage.id,
      changed_by: context.userId,
      note: `Moved to ${body.toStage}`
    });

    return NextResponse.json({ ok: true, leadId: id, toStage: body.toStage });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lead stage could not be updated.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
