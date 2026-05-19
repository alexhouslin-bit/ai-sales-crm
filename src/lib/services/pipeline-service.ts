import type { PipelineStageName } from "@/types/crm";
import type { Lead } from "@/types/crm";

type UpdateStageInput = {
  leadId: string;
  fromStage: PipelineStageName;
  toStage: PipelineStageName;
  organizationId?: string;
};

type AddNoteInput = {
  leadId: string;
  note: string;
  organizationId?: string;
};

async function parseResponse(response: Response) {
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;

  if (!response.ok) {
    throw new Error(payload?.error ?? "Pipeline update failed.");
  }

  return payload;
}

export const pipelineService = {
  async fetchPipeline(organizationId?: string) {
    const response = await fetch("/api/pipeline", {
      headers: {
        ...(organizationId ? { "x-organization-id": organizationId } : {})
      },
      cache: "no-store"
    });

    return parseResponse(response) as Promise<{
      stages: PipelineStageName[];
      leads: Lead[];
      mode: "live" | "preview";
    }>;
  },

  async createLead(lead: Partial<Lead>, organizationId?: string) {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(organizationId ? { "x-organization-id": organizationId } : {})
      },
      body: JSON.stringify(lead)
    });

    return parseResponse(response);
  },

  async updateLead(leadId: string, lead: Partial<Lead>, organizationId?: string) {
    const response = await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(organizationId ? { "x-organization-id": organizationId } : {})
      },
      body: JSON.stringify(lead)
    });

    return parseResponse(response);
  },

  async deleteLead(leadId: string, organizationId?: string) {
    const response = await fetch(`/api/leads/${leadId}`, {
      method: "DELETE",
      headers: {
        ...(organizationId ? { "x-organization-id": organizationId } : {})
      }
    });

    return parseResponse(response);
  },

  async updateLeadStage({ leadId, fromStage, toStage, organizationId }: UpdateStageInput) {
    const response = await fetch(`/api/leads/${leadId}/stage`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(organizationId ? { "x-organization-id": organizationId } : {})
      },
      body: JSON.stringify({ fromStage, toStage })
    });

    return parseResponse(response);
  },

  async addLeadNote({ leadId, note, organizationId }: AddNoteInput) {
    const response = await fetch(`/api/leads/${leadId}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(organizationId ? { "x-organization-id": organizationId } : {})
      },
      body: JSON.stringify({ note })
    });

    return parseResponse(response);
  }
};
