"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { LeadCreateModal } from "@/components/pipeline/lead-create-modal";
import { LeadDetailDrawer } from "@/components/pipeline/lead-detail-drawer";
import { PipelineAnalytics } from "@/components/pipeline/pipeline-analytics";
import { PipelineColumn } from "@/components/pipeline/pipeline-column";
import { PipelineToolbar } from "@/components/pipeline/pipeline-toolbar";
import { Card } from "@/components/ui/card";
import { usePipelineData } from "@/hooks/use-pipeline-data";
import { pipelineService } from "@/lib/services/pipeline-service";
import { currency } from "@/lib/utils";
import type { ActivityEntry, Lead, PipelineSort, PipelineStageName, PipelineView } from "@/types/crm";

const views: PipelineView[] = [
  { id: "all", name: "All deals", description: "Every active lead", filter: "all" },
  { id: "mine", name: "My book", description: "Assigned to the current rep", filter: "mine" },
  { id: "overdue", name: "Overdue", description: "Follow-ups at risk", filter: "overdue" },
  { id: "high-value", name: "High value", description: "Deals above $75K", filter: "high-value" },
  { id: "closing", name: "Closing", description: "Proposal and negotiation stages", filter: "closing" }
];

function priorityWeight(priority: Lead["priority"]) {
  return { urgent: 4, high: 3, medium: 2, low: 1 }[priority];
}

function sortLeads(stageLeads: Lead[], sort: PipelineSort) {
  return [...stageLeads].sort((a, b) => {
    if (sort === "value") return b.estimatedValue - a.estimatedValue;
    if (sort === "score") return b.leadScore - a.leadScore;
    if (sort === "priority") return priorityWeight(b.priority) - priorityWeight(a.priority);
    if (sort === "follow-up") return Number(b.nextFollowUpDate === "Overdue") - Number(a.nextFollowUpDate === "Overdue");
    return a.lastActivityTime.localeCompare(b.lastActivityTime);
  });
}

function filterLeads(boardLeads: Lead[], query: string, activeView: string) {
  const view = views.find((candidate) => candidate.id === activeView) ?? views[0];
  const normalizedQuery = query.trim().toLowerCase();

  return boardLeads.filter((lead) => {
    const matchesQuery =
      !normalizedQuery ||
      [lead.fullName, lead.company, lead.assignedTo, lead.source, ...lead.tags]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);

    const matchesView =
      view.filter === "all" ||
      (view.filter === "mine" && lead.assignedTo === "Avery Cole") ||
      (view.filter === "overdue" && lead.nextFollowUpDate === "Overdue") ||
      (view.filter === "high-value" && lead.estimatedValue >= 75000) ||
      (view.filter === "closing" && ["Proposal Sent", "Negotiation"].includes(lead.stage));

    return matchesQuery && matchesView;
  });
}

export function PipelineBoard() {
  const {
    leads: boardLeads,
    stages,
    organization,
    loading,
    error: loadError,
    mode,
    refresh,
    setLeads: setBoardLeads
  } = usePipelineData();
  const [query, setQuery] = useState("");
  const [activeView, setActiveView] = useState("all");
  const [sort, setSort] = useState<PipelineSort>("priority");
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 140, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const visibleLeads = useMemo(
    () => filterLeads(boardLeads, query, activeView),
    [activeView, boardLeads, query]
  );

  const leadsByStage = useMemo(() => {
    return stages.reduce<Record<PipelineStageName, Lead[]>>((acc, stage) => {
      acc[stage] = sortLeads(
        visibleLeads.filter((lead) => lead.stage === stage),
        sort
      );
      return acc;
    }, {} as Record<PipelineStageName, Lead[]>);
  }, [sort, stages, visibleLeads]);

  const activeLead = activeLeadId ? boardLeads.find((lead) => lead.id === activeLeadId) ?? null : null;
  const selectedLead = selectedLeadId ? boardLeads.find((lead) => lead.id === selectedLeadId) ?? null : null;

  function handleDragStart(event: DragStartEvent) {
    setError(null);
    setActiveLeadId(String(event.active.id));
  }

  async function handleDragEnd(event: DragEndEvent) {
    const leadId = String(event.active.id);
    const lead = boardLeads.find((candidate) => candidate.id === leadId);
    const overId = event.over?.id ? String(event.over.id) : null;
    const destinationStage =
      stages.find((stage) => stage === overId) ??
      boardLeads.find((candidate) => candidate.id === overId)?.stage;

    setActiveLeadId(null);

    if (!lead || !destinationStage || lead.stage === destinationStage) {
      return;
    }

    const previousLeads = boardLeads;
    setBoardLeads((current) =>
      current.map((candidate) =>
        candidate.id === leadId
          ? {
              ...candidate,
              stage: destinationStage,
              lastActivityTime: "Just now",
              statusHistory: [
                {
                  id: `stage_${Date.now()}`,
                  from: lead.stage,
                  to: destinationStage,
                  time: "Just now",
                  actor: "You"
                },
                ...candidate.statusHistory
              ]
            }
          : candidate
      )
    );

    try {
      await pipelineService.updateLeadStage({
        leadId,
        fromStage: lead.stage,
        toStage: destinationStage,
        organizationId: organization?.id
      });
    } catch (stageError) {
      setBoardLeads(previousLeads);
      setError(stageError instanceof Error ? stageError.message : "Could not move lead.");
    }
  }

  async function addNote(leadId: string, note: string) {
    const activity: ActivityEntry = {
      id: `note_${Date.now()}`,
      type: "note",
      title: "Quick note",
      body: note,
      time: "Just now",
      actor: "You"
    };
    const previousLeads = boardLeads;

    setBoardLeads((current) =>
      current.map((lead) =>
        lead.id === leadId
          ? { ...lead, activityHistory: [activity, ...lead.activityHistory], lastActivityTime: "Just now" }
          : lead
      )
    );

    try {
      await pipelineService.addLeadNote({ leadId, note, organizationId: organization?.id });
    } catch (noteError) {
      setBoardLeads(previousLeads);
      setError(noteError instanceof Error ? noteError.message : "Could not save note.");
      throw noteError;
    }
  }

  async function createLead(lead: Partial<Lead>) {
    const tempId = `local_${Date.now()}`;
    const optimisticLead: Lead = {
      id: tempId,
      fullName: lead.fullName ?? "New lead",
      company: lead.company ?? "No company",
      email: lead.email ?? "",
      phone: lead.phone ?? "",
      stage: lead.stage ?? "New Lead",
      source: lead.source ?? "Manual",
      assignedTo: "You",
      assignedAgentAvatar: "YO",
      priority: lead.priority ?? "medium",
      tags: lead.tags ?? [],
      estimatedValue: lead.estimatedValue ?? 0,
      lastContactDate: "Just now",
      lastActivityTime: "Just now",
      nextFollowUpDate: "Tomorrow",
      nextAction: "Make first contact",
      relationshipScore: 50,
      leadScore: lead.leadScore ?? 50,
      communicationChannels: lead.communicationChannels ?? ["email"],
      activityHistory: [],
      tasks: [],
      documents: [],
      statusHistory: [{ id: `hist_${tempId}`, from: "Created", to: lead.stage ?? "New Lead", time: "Just now", actor: "You" }]
    };
    const previousLeads = boardLeads;

    setBoardLeads((current) => [optimisticLead, ...current]);

    try {
      await pipelineService.createLead(lead, organization?.id);
      await refresh();
    } catch (createError) {
      setBoardLeads(previousLeads);
      throw createError;
    }
  }

  async function updateLead(leadId: string, patch: Partial<Lead>) {
    const previousLeads = boardLeads;
    setBoardLeads((current) =>
      current.map((lead) => (lead.id === leadId ? { ...lead, ...patch, lastActivityTime: "Just now" } : lead))
    );

    try {
      await pipelineService.updateLead(leadId, patch, organization?.id);
    } catch (updateError) {
      setBoardLeads(previousLeads);
      setError(updateError instanceof Error ? updateError.message : "Lead could not be updated.");
      throw updateError;
    }
  }

  async function deleteLead(leadId: string) {
    const previousLeads = boardLeads;
    setBoardLeads((current) => current.filter((lead) => lead.id !== leadId));

    try {
      await pipelineService.deleteLead(leadId, organization?.id);
    } catch (deleteError) {
      setBoardLeads(previousLeads);
      setError(deleteError instanceof Error ? deleteError.message : "Lead could not be deleted.");
      throw deleteError;
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="h-28 animate-pulse" />
          ))}
        </div>
        <Card className="h-16 animate-pulse" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="w-[22rem] shrink-0 space-y-3">
              <div className="h-8 rounded-md bg-muted" />
              <Card className="h-48 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PipelineAnalytics leads={boardLeads} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card/70 px-4 py-3 text-sm">
        <span className="font-medium">
          {organization ? organization.name : "Preview workspace"}
        </span>
        <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold uppercase text-foreground/56">
          {mode}
        </span>
      </div>
      <PipelineToolbar
        query={query}
        onQueryChange={setQuery}
        activeView={activeView}
        onViewChange={setActiveView}
        sort={sort}
        onSortChange={setSort}
        views={views}
        onCreateLead={() => setCreateOpen(true)}
      />

      <AnimatePresence>
        {(error || loadError) && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-200"
          >
            <AlertCircle className="h-4 w-4" />
            {error || loadError}
          </motion.div>
        )}
      </AnimatePresence>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveLeadId(null)}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => (
            <PipelineColumn
              key={stage}
              stage={stage}
              leads={leadsByStage[stage]}
              onOpenLead={(lead) => setSelectedLeadId(lead.id)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeLead ? (
            <div className="w-80 rounded-lg border border-primary/40 bg-card p-4 shadow-2xl">
              <p className="truncate text-sm font-semibold">{activeLead.fullName}</p>
              <p className="mt-1 truncate text-xs text-foreground/52">{activeLead.company}</p>
              <p className="mt-4 text-lg font-semibold">{currency(activeLead.estimatedValue)}</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <LeadDetailDrawer
        lead={selectedLead}
        onClose={() => setSelectedLeadId(null)}
        onAddNote={addNote}
        onUpdateLead={updateLead}
        onDeleteLead={deleteLead}
      />
      <LeadCreateModal
        open={createOpen}
        stages={stages}
        onClose={() => setCreateOpen(false)}
        onCreate={createLead}
      />
    </div>
  );
}
