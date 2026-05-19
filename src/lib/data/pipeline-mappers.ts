import type { ActivityEntry, Lead, LeadDocument, LeadTask, PipelineStageName, StatusHistoryEntry } from "@/types/crm";

type ProfileRow = {
  id: string;
  full_name: string | null;
};

type LeadRow = {
  id: string;
  full_name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  lead_source: string | null;
  tags: string[] | null;
  estimated_value: number | string | null;
  last_contact_at: string | null;
  next_follow_up_at: string | null;
  priority: Lead["priority"] | null;
  lead_score: number | null;
  communication_channels: Lead["communicationChannels"] | null;
  assigned_user_id: string | null;
  pipeline_stages: { name: PipelineStageName } | Array<{ name: PipelineStageName }> | null;
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function relativeDate(value: string | null, fallback: string) {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  const delta = Date.now() - date.getTime();
  const minutes = Math.round(delta / 60000);
  if (minutes < 2) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function followUpLabel(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not scheduled";
  if (date.getTime() < Date.now()) return "Overdue";
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "Today";
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function mapLeadRowToLead({
  row,
  profiles,
  activities = [],
  tasks = [],
  documents = [],
  history = []
}: {
  row: LeadRow;
  profiles: Map<string, ProfileRow>;
  activities?: ActivityEntry[];
  tasks?: LeadTask[];
  documents?: LeadDocument[];
  history?: StatusHistoryEntry[];
}): Lead {
  const stage = Array.isArray(row.pipeline_stages) ? row.pipeline_stages[0] : row.pipeline_stages;
  const agentName = row.assigned_user_id ? profiles.get(row.assigned_user_id)?.full_name ?? "Unassigned" : "Unassigned";

  return {
    id: row.id,
    fullName: row.full_name,
    company: row.company ?? "No company",
    email: row.email ?? "",
    phone: row.phone ?? "",
    stage: stage?.name ?? "New Lead",
    source: row.lead_source ?? "Manual",
    assignedTo: agentName,
    assignedAgentAvatar: initials(agentName),
    priority: row.priority ?? "medium",
    tags: row.tags ?? [],
    estimatedValue: Number(row.estimated_value ?? 0),
    lastContactDate: relativeDate(row.last_contact_at, "Not contacted"),
    lastActivityTime: activities[0]?.time ?? relativeDate(row.last_contact_at, "New"),
    nextFollowUpDate: followUpLabel(row.next_follow_up_at),
    nextAction: tasks.find((task) => task.status === "open")?.title ?? "Add next action",
    relationshipScore: Math.max(40, Math.min(98, row.lead_score ?? 50)),
    leadScore: row.lead_score ?? 50,
    communicationChannels: row.communication_channels ?? ["email"],
    activityHistory: activities,
    tasks,
    documents,
    statusHistory: history
  };
}

export function mapActivityRow(row: {
  id: string;
  type: ActivityEntry["type"];
  title: string;
  body: string | null;
  occurred_at: string;
  actor_user_id: string | null;
}, profiles: Map<string, ProfileRow>): ActivityEntry {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    body: row.body ?? "",
    time: relativeDate(row.occurred_at, "Recently"),
    actor: row.actor_user_id ? profiles.get(row.actor_user_id)?.full_name ?? "Team member" : "System"
  };
}

export function mapTaskRow(row: {
  id: string;
  title: string;
  due_at: string | null;
  priority: LeadTask["priority"];
  status: LeadTask["status"];
}): LeadTask {
  return {
    id: row.id,
    title: row.title,
    due: followUpLabel(row.due_at),
    priority: row.priority,
    status: row.status
  };
}
