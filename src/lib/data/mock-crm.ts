import type { Activity, Lead, PipelineStageName, Task } from "@/types/crm";

export const pipelineStages: PipelineStageName[] = [
  "New Lead",
  "Contacted",
  "Follow-Up",
  "Interested",
  "Meeting Scheduled",
  "Proposal Sent",
  "Negotiation",
  "Closed Won",
  "Closed Lost"
];

export const leads: Lead[] = [
  {
    id: "ld_101",
    fullName: "Maya Johnson",
    company: "Northstar Advisory",
    email: "maya@northstar.example",
    phone: "(555) 018-4421",
    stage: "Negotiation",
    source: "Referral",
    assignedTo: "Avery Cole",
    assignedAgentAvatar: "AC",
    priority: "urgent",
    tags: ["financial planning", "high intent"],
    estimatedValue: 84000,
    lastContactDate: "Today",
    lastActivityTime: "8 min ago",
    nextFollowUpDate: "Tomorrow",
    nextAction: "Send revised portfolio proposal",
    relationshipScore: 91,
    leadScore: 94,
    communicationChannels: ["call", "email", "meeting", "document"],
    activityHistory: [
      { id: "maya_a1", type: "call", title: "Discovery call", body: "Confirmed liquidity event and advisory timeline.", time: "Today", actor: "Avery Cole" },
      { id: "maya_a2", type: "meeting", title: "Strategy meeting", body: "Reviewed tax-aware portfolio approach.", time: "Yesterday", actor: "Avery Cole" },
      { id: "maya_a3", type: "email", title: "Proposal sent", body: "Sent revised plan and fee schedule.", time: "2 days ago", actor: "Avery Cole" }
    ],
    tasks: [
      { id: "maya_t1", title: "Send revised portfolio proposal", due: "Tomorrow", priority: "urgent", status: "open" },
      { id: "maya_t2", title: "Confirm spouse availability", due: "Friday", priority: "medium", status: "open" }
    ],
    documents: [
      { id: "maya_d1", name: "Portfolio proposal.pdf", type: "PDF", uploadedAt: "Yesterday" },
      { id: "maya_d2", name: "Risk profile worksheet.xlsx", type: "Spreadsheet", uploadedAt: "2 days ago" }
    ],
    statusHistory: [
      { id: "maya_s1", from: "Proposal Sent", to: "Negotiation", time: "8 min ago", actor: "Avery Cole" },
      { id: "maya_s2", from: "Meeting Scheduled", to: "Proposal Sent", time: "2 days ago", actor: "Avery Cole" }
    ]
  },
  {
    id: "ld_102",
    fullName: "Darius Mitchell",
    company: "Mitchell Auto Group",
    email: "darius@example.com",
    phone: "(555) 092-1488",
    stage: "Meeting Scheduled",
    source: "Website",
    assignedTo: "Nina Patel",
    assignedAgentAvatar: "NP",
    priority: "high",
    tags: ["fleet", "auto"],
    estimatedValue: 52000,
    lastContactDate: "Yesterday",
    lastActivityTime: "21 min ago",
    nextFollowUpDate: "Today",
    nextAction: "Prepare fleet financing options",
    relationshipScore: 77,
    leadScore: 82,
    communicationChannels: ["call", "email", "meeting"],
    activityHistory: [
      { id: "darius_a1", type: "meeting", title: "Fleet consult booked", body: "Meeting scheduled with operations lead.", time: "21 min ago", actor: "Nina Patel" },
      { id: "darius_a2", type: "call", title: "Needs assessment", body: "Needs 6 vehicles with flexible delivery windows.", time: "Yesterday", actor: "Nina Patel" }
    ],
    tasks: [
      { id: "darius_t1", title: "Prep fleet meeting brief", due: "Today", priority: "high", status: "open" }
    ],
    documents: [
      { id: "darius_d1", name: "Fleet pricing matrix.pdf", type: "PDF", uploadedAt: "Today" }
    ],
    statusHistory: [
      { id: "darius_s1", from: "Interested", to: "Meeting Scheduled", time: "21 min ago", actor: "Nina Patel" }
    ]
  },
  {
    id: "ld_103",
    fullName: "Elena Torres",
    company: "Torres Family Office",
    email: "elena@example.com",
    phone: "(555) 200-4410",
    stage: "Proposal Sent",
    source: "Partner",
    assignedTo: "Sam Rivera",
    assignedAgentAvatar: "SR",
    priority: "high",
    tags: ["insurance", "renewal"],
    estimatedValue: 126000,
    lastContactDate: "2 days ago",
    lastActivityTime: "44 min ago",
    nextFollowUpDate: "Friday",
    nextAction: "Review carrier comparison",
    relationshipScore: 86,
    leadScore: 88,
    communicationChannels: ["email", "whatsapp", "document"],
    activityHistory: [
      { id: "elena_a1", type: "email", title: "Proposal package sent", body: "Sent carrier comparison and premium scenarios.", time: "44 min ago", actor: "Sam Rivera" },
      { id: "elena_a2", type: "whatsapp", title: "WhatsApp note", body: "Client asked for family office review before Friday.", time: "Yesterday", actor: "Sam Rivera" }
    ],
    tasks: [
      { id: "elena_t1", title: "Follow up on carrier comparison", due: "Friday", priority: "high", status: "open" }
    ],
    documents: [
      { id: "elena_d1", name: "Carrier comparison.pdf", type: "PDF", uploadedAt: "Today" }
    ],
    statusHistory: [
      { id: "elena_s1", from: "Meeting Scheduled", to: "Proposal Sent", time: "44 min ago", actor: "Sam Rivera" }
    ]
  },
  {
    id: "ld_104",
    fullName: "Jon Bell",
    company: "Bell Homes",
    email: "jon@example.com",
    phone: "(555) 618-0231",
    stage: "Follow-Up",
    source: "Event",
    assignedTo: "Avery Cole",
    assignedAgentAvatar: "AC",
    priority: "urgent",
    tags: ["real estate", "warm"],
    estimatedValue: 28000,
    lastContactDate: "4 days ago",
    lastActivityTime: "4 days ago",
    nextFollowUpDate: "Overdue",
    nextAction: "Call about renewal timing",
    relationshipScore: 64,
    leadScore: 59,
    communicationChannels: ["call", "whatsapp"],
    activityHistory: [
      { id: "jon_a1", type: "note", title: "Event conversation", body: "Interested but timing depends on renewal window.", time: "4 days ago", actor: "Avery Cole" },
      { id: "jon_a2", type: "call", title: "Missed call", body: "No answer. Needs same-day follow-up.", time: "Yesterday", actor: "Avery Cole" }
    ],
    tasks: [
      { id: "jon_t1", title: "Call Jon Bell about renewal timing", due: "Overdue", priority: "urgent", status: "open" }
    ],
    documents: [],
    statusHistory: [
      { id: "jon_s1", from: "Contacted", to: "Follow-Up", time: "4 days ago", actor: "Avery Cole" }
    ]
  },
  {
    id: "ld_105",
    fullName: "Priya Shah",
    company: "Shah Medical Group",
    email: "priya@example.com",
    phone: "(555) 745-8831",
    stage: "Interested",
    source: "Referral",
    assignedTo: "Nina Patel",
    assignedAgentAvatar: "NP",
    priority: "medium",
    tags: ["benefits", "practice"],
    estimatedValue: 67000,
    lastContactDate: "Today",
    lastActivityTime: "2 hr ago",
    nextFollowUpDate: "Thursday",
    nextAction: "Send benefits benchmark",
    relationshipScore: 72,
    leadScore: 76,
    communicationChannels: ["email", "call"],
    activityHistory: [
      { id: "priya_a1", type: "call", title: "Intro call", body: "Discussed group benefits and advisor expectations.", time: "2 hr ago", actor: "Nina Patel" }
    ],
    tasks: [
      { id: "priya_t1", title: "Send benefits benchmark", due: "Thursday", priority: "medium", status: "open" }
    ],
    documents: [],
    statusHistory: [
      { id: "priya_s1", from: "Contacted", to: "Interested", time: "2 hr ago", actor: "Nina Patel" }
    ]
  },
  {
    id: "ld_106",
    fullName: "Marcus Reed",
    company: "Reed Capital",
    email: "marcus@example.com",
    phone: "(555) 332-9100",
    stage: "New Lead",
    source: "LinkedIn",
    assignedTo: "Sam Rivera",
    assignedAgentAvatar: "SR",
    priority: "medium",
    tags: ["wealth", "new"],
    estimatedValue: 42000,
    lastContactDate: "Not contacted",
    lastActivityTime: "New",
    nextFollowUpDate: "Today",
    nextAction: "Make first contact",
    relationshipScore: 50,
    leadScore: 68,
    communicationChannels: ["email"],
    activityHistory: [
      { id: "marcus_a1", type: "note", title: "Lead created", body: "Imported from LinkedIn campaign.", time: "Today", actor: "System" }
    ],
    tasks: [
      { id: "marcus_t1", title: "Make first contact", due: "Today", priority: "medium", status: "open" }
    ],
    documents: [],
    statusHistory: [
      { id: "marcus_s1", from: "Created", to: "New Lead", time: "Today", actor: "System" }
    ]
  }
];

export const revenueTrend = [
  { month: "Jan", revenue: 182000, target: 210000 },
  { month: "Feb", revenue: 216000, target: 220000 },
  { month: "Mar", revenue: 248000, target: 235000 },
  { month: "Apr", revenue: 301000, target: 260000 },
  { month: "May", revenue: 337000, target: 285000 },
  { month: "Jun", revenue: 392000, target: 310000 }
];

export const sourceMix = [
  { name: "Referral", value: 38 },
  { name: "Website", value: 24 },
  { name: "Partner", value: 21 },
  { name: "Events", value: 17 }
];

export const activities: Activity[] = [
  { id: "act_1", actor: "Avery", action: "moved", target: "Maya to Negotiation", time: "8 min ago" },
  { id: "act_2", actor: "Nina", action: "booked", target: "a fleet meeting", time: "21 min ago" },
  { id: "act_3", actor: "Sam", action: "sent", target: "proposal package", time: "44 min ago" },
  { id: "act_4", actor: "Avery", action: "logged", target: "follow-up call notes", time: "1 hr ago" }
];

export const tasks: Task[] = [
  { id: "tsk_1", title: "Call Jon Bell about renewal timing", owner: "Avery", due: "Overdue", priority: "urgent" },
  { id: "tsk_2", title: "Send comparison sheet to Maya", owner: "Avery", due: "Today", priority: "high" },
  { id: "tsk_3", title: "Prep Darius fleet meeting brief", owner: "Nina", due: "Today", priority: "medium" }
];

export const leaderboard = [
  { name: "Avery Cole", revenue: 148000, attainment: 124 },
  { name: "Nina Patel", revenue: 121000, attainment: 109 },
  { name: "Sam Rivera", revenue: 98000, attainment: 93 }
];
