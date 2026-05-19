import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.json({ mode: "preview", tasks: [] });

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data, error } = await context.supabase
      .from("tasks")
      .select("*")
      .eq("organization_id", context.organization.id)
      .order("due_at", { ascending: true })
      .limit(100);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ mode: "live", tasks: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tasks could not be loaded.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body?.title) return NextResponse.json({ error: "Task title is required." }, { status: 400 });
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: true, mode: "preview" });

  try {
    const context = await resolveOrganizationContext(request.headers.get("x-organization-id"));
    const { data, error } = await context.supabase
      .from("tasks")
      .insert({
        organization_id: context.organization.id,
        lead_id: body.leadId ?? null,
        contact_id: body.contactId ?? null,
        assigned_user_id: body.assignedUserId ?? context.userId,
        created_by: context.userId,
        title: body.title,
        description: body.description ?? null,
        due_at: body.dueAt ?? null,
        priority: body.priority ?? "medium"
      })
      .select("id")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, taskId: data.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Task could not be created.";
    return NextResponse.json({ error: message }, { status: message === "Authentication required." ? 401 : 500 });
  }
}
