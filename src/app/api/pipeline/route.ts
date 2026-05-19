import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, resolveOrganizationContext } from "@/lib/auth/session";
import { getPipelineData } from "@/lib/data/pipeline-repository";

export async function GET(request: NextRequest) {
  const organizationId = request.headers.get("x-organization-id");

  if (!isSupabaseConfigured()) {
    return NextResponse.json(await getPipelineData({}));
  }

  try {
    const context = await resolveOrganizationContext(organizationId);
    return NextResponse.json(
      await getPipelineData({
        supabase: context.supabase,
        organizationId: context.organization.id
      })
    );
  } catch (error) {
    if (error instanceof Error && error.message === "Authentication required.") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Pipeline failed to load." },
      { status: 500 }
    );
  }
}
