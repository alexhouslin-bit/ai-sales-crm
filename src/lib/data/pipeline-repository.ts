import { leads as previewLeads, pipelineStages as previewStages } from "@/lib/data/mock-crm";
import { mapActivityRow, mapLeadRowToLead, mapTaskRow } from "@/lib/data/pipeline-mappers";
import type { Lead, PipelineStageName } from "@/types/crm";

type SupabaseClientLike = {
  from: (table: string) => {
    select: (columns: string) => SupabaseQueryBuilder;
  };
};

type SupabaseQueryBuilder = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }> & {
  eq: (column: string, value: unknown) => SupabaseQueryBuilder;
  neq: (column: string, value: unknown) => SupabaseQueryBuilder;
  in: (column: string, values: unknown[]) => SupabaseQueryBuilder;
  order: (column: string, options?: { ascending?: boolean }) => SupabaseQueryBuilder;
  limit: (count: number) => SupabaseQueryBuilder;
};

export async function getPipelineData({
  supabase,
  organizationId,
  limit = 250
}: {
  supabase?: unknown;
  organizationId?: string;
  limit?: number;
}): Promise<{ stages: PipelineStageName[]; leads: Lead[]; mode: "live" | "preview" }> {
  if (!supabase || !organizationId) {
    return { stages: previewStages, leads: previewLeads, mode: "preview" };
  }
  const client = supabase as SupabaseClientLike;

  const { data: stageRows, error: stageError } = await client
    .from("pipeline_stages")
    .select("id, name")
    .eq("organization_id", organizationId)
    .order("position", { ascending: true });

  if (stageError) throw new Error(stageError.message);

  const { data: leadRows, error: leadError } = await client
    .from("leads")
    .select(`
      id,
      full_name,
      company,
      email,
      phone,
      lead_source,
      tags,
      estimated_value,
      last_contact_at,
      next_follow_up_at,
      priority,
      lead_score,
      communication_channels,
      assigned_user_id,
      pipeline_stages(name)
    `)
    .eq("organization_id", organizationId)
    .neq("status", "archived")
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (leadError) throw new Error(leadError.message);

  const typedLeadRows = (leadRows ?? []) as Array<Parameters<typeof mapLeadRowToLead>[0]["row"]>;
  const leadIds = typedLeadRows.map((lead) => lead.id);
  const userIds = Array.from(new Set(typedLeadRows.map((lead) => lead.assigned_user_id).filter(Boolean)));

  const [{ data: profiles }, { data: activityRows }, { data: taskRows }] = await Promise.all([
    userIds.length
      ? client.from("profiles").select("id, full_name").in("id", userIds)
      : Promise.resolve({ data: [] }),
    leadIds.length
      ? client
          .from("activities")
          .select("id, lead_id, type, title, body, occurred_at, actor_user_id")
          .in("lead_id", leadIds)
          .order("occurred_at", { ascending: false })
          .limit(500)
      : Promise.resolve({ data: [] }),
    leadIds.length
      ? client
          .from("tasks")
          .select("id, lead_id, title, due_at, priority, status")
          .in("lead_id", leadIds)
          .order("due_at", { ascending: true })
          .limit(500)
      : Promise.resolve({ data: [] })
  ]);

  const profileRows = (profiles ?? []) as Array<{ id: string; full_name: string | null }>;
  const profileMap = new Map<string, { id: string; full_name: string | null }>(
    profileRows.map((profile) => [profile.id, profile])
  );
  const activitiesByLead = new Map<string, ReturnType<typeof mapActivityRow>[]>();
  const tasksByLead = new Map<string, ReturnType<typeof mapTaskRow>[]>();

  for (const activity of (activityRows ?? []) as Array<{
    id: string;
    lead_id: string;
    type: "call" | "meeting" | "email" | "whatsapp" | "note" | "document";
    title: string;
    body: string | null;
    occurred_at: string;
    actor_user_id: string | null;
  }>) {
    const mapped = mapActivityRow(activity, profileMap);
    const current = activitiesByLead.get(activity.lead_id) ?? [];
    current.push(mapped);
    activitiesByLead.set(activity.lead_id, current);
  }

  for (const task of (taskRows ?? []) as Array<{
    id: string;
    lead_id: string;
    title: string;
    due_at: string | null;
    priority: "low" | "medium" | "high" | "urgent";
    status: "open" | "completed";
  }>) {
    const mapped = mapTaskRow(task);
    const current = tasksByLead.get(task.lead_id) ?? [];
    current.push(mapped);
    tasksByLead.set(task.lead_id, current);
  }

  return {
    stages: ((stageRows ?? []) as Array<{ name: PipelineStageName }>).map((stage) => stage.name),
    leads: typedLeadRows.map((row) =>
      mapLeadRowToLead({
        row,
        profiles: profileMap,
        activities: activitiesByLead.get(row.id) ?? [],
        tasks: tasksByLead.get(row.id) ?? []
      })
    ),
    mode: "live"
  };
}
