export type AppRole = "super_admin" | "sales_manager" | "sales_agent";

export type PipelineStageName =
  | "New Lead"
  | "Contacted"
  | "Follow-Up"
  | "Interested"
  | "Meeting Scheduled"
  | "Proposal Sent"
  | "Negotiation"
  | "Closed Won"
  | "Closed Lost";

export type Lead = {
  id: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  stage: PipelineStageName;
  source: string;
  assignedTo: string;
  assignedAgentAvatar: string;
  priority: "low" | "medium" | "high" | "urgent";
  tags: string[];
  estimatedValue: number;
  lastContactDate: string;
  lastActivityTime: string;
  nextFollowUpDate: string;
  nextAction: string;
  relationshipScore: number;
  leadScore: number;
  communicationChannels: Array<"call" | "email" | "whatsapp" | "meeting" | "document">;
  activityHistory: ActivityEntry[];
  tasks: LeadTask[];
  documents: LeadDocument[];
  statusHistory: StatusHistoryEntry[];
};

export type Activity = {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
};

export type Task = {
  id: string;
  title: string;
  owner: string;
  due: string;
  priority: "low" | "medium" | "high" | "urgent";
};

export type ActivityEntry = {
  id: string;
  type: "call" | "meeting" | "email" | "whatsapp" | "note" | "document";
  title: string;
  body: string;
  time: string;
  actor: string;
};

export type LeadTask = {
  id: string;
  title: string;
  due: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "completed";
};

export type LeadDocument = {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
};

export type StatusHistoryEntry = {
  id: string;
  from: PipelineStageName | "Created";
  to: PipelineStageName;
  time: string;
  actor: string;
};

export type PipelineView = {
  id: string;
  name: string;
  description: string;
  filter: "all" | "mine" | "overdue" | "high-value" | "closing";
};

export type PipelineSort = "priority" | "value" | "follow-up" | "activity" | "score";
