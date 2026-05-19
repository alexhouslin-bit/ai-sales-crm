"use client";

import { useCallback, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { leads as previewLeads, pipelineStages as previewStages } from "@/lib/data/mock-crm";
import { fetchOrganizations, type OrganizationSummary } from "@/lib/services/organization-service";
import { pipelineService } from "@/lib/services/pipeline-service";
import { createClient } from "@/lib/supabase/client";
import type { Lead, PipelineStageName } from "@/types/crm";

type PipelineDataState = {
  leads: Lead[];
  stages: PipelineStageName[];
  organization: OrganizationSummary | null;
  loading: boolean;
  error: string | null;
  mode: "live" | "preview";
  refresh: () => Promise<void>;
  setLeads: Dispatch<SetStateAction<Lead[]>>;
};

export function usePipelineData(): PipelineDataState {
  const [leads, setLeads] = useState<Lead[]>(previewLeads);
  const [stages, setStages] = useState<PipelineStageName[]>(previewStages);
  const [organizations, setOrganizations] = useState<OrganizationSummary[]>([]);
  const [activeOrganizationId, setActiveOrganizationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"live" | "preview">("preview");

  const organization = useMemo(
    () => organizations.find((candidate) => candidate.id === activeOrganizationId) ?? null,
    [activeOrganizationId, organizations]
  );

  const refresh = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const orgPayload = await fetchOrganizations();
      setOrganizations(orgPayload.organizations);
      setActiveOrganizationId(orgPayload.activeOrganizationId);

      const pipelinePayload = await pipelineService.fetchPipeline(orgPayload.activeOrganizationId ?? undefined);
      setLeads(pipelinePayload.leads);
      setStages(pipelinePayload.stages);
      setMode(pipelinePayload.mode);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Pipeline could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!activeOrganizationId || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return;
    }

    let supabase: ReturnType<typeof createClient>;

    try {
      supabase = createClient();
    } catch {
      return;
    }

    const channel = supabase
      .channel(`pipeline:${activeOrganizationId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "leads",
          filter: `organization_id=eq.${activeOrganizationId}`
        },
        () => {
          void refresh();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "activities",
          filter: `organization_id=eq.${activeOrganizationId}`
        },
        () => {
          void refresh();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeOrganizationId, refresh]);

  return {
    leads,
    stages,
    organization,
    loading,
    error,
    mode,
    refresh,
    setLeads
  };
}
