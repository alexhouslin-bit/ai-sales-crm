"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import { CalendarClock, GripVertical, Mail, MessageCircle, Phone, Video, FileText } from "lucide-react";
import { currency, cn } from "@/lib/utils";
import type { Lead } from "@/types/crm";

const priorityStyles = {
  low: "bg-muted text-foreground/56",
  medium: "bg-primary/10 text-primary",
  high: "bg-warning/14 text-warning",
  urgent: "bg-red-500/12 text-red-600 dark:text-red-300"
};

const channelIcons = {
  call: Phone,
  email: Mail,
  whatsapp: MessageCircle,
  meeting: Video,
  document: FileText
};

export function PipelineCard({
  lead,
  onOpen
}: {
  lead: Lead;
  onOpen: (lead: Lead) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: lead.id, data: { type: "lead", lead } });
  const isOverdue = lead.nextFollowUpDate === "Overdue";

  return (
    <motion.article
      ref={setNodeRef}
      layout
      style={{ transform: CSS.Transform.toString(transform), transition }}
      whileHover={{ y: -2 }}
      className={cn(
        "group rounded-lg border bg-card p-4 shadow-premium transition",
        isDragging && "opacity-40",
        isOverdue ? "border-red-400/50 ring-2 ring-red-400/10" : "border-border hover:border-primary/35"
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground/52 outline-none transition hover:bg-primary/10 hover:text-primary"
          aria-label={`Drag ${lead.fullName}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => onOpen(lead)} className="min-w-0 flex-1 text-left">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold">{lead.fullName}</h3>
              <p className="truncate text-xs text-foreground/52">{lead.company}</p>
            </div>
            <span className={cn("shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold capitalize", priorityStyles[lead.priority])}>
              {lead.priority}
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-lg font-semibold">{currency(lead.estimatedValue)}</p>
              <p className="text-xs text-foreground/48">Score {lead.leadScore} · Relationship {lead.relationshipScore}</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
              {lead.assignedAgentAvatar}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {lead.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-md bg-muted px-2 py-1 text-[11px] text-foreground/62">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-foreground/54">
            <span>Last: {lead.lastActivityTime}</span>
            <span className={cn("inline-flex items-center justify-end gap-1", isOverdue && "font-semibold text-red-600 dark:text-red-300")}>
              <CalendarClock className="h-3.5 w-3.5" />
              {lead.nextFollowUpDate}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="truncate text-xs text-foreground/58">{lead.assignedTo}</span>
            <span className="flex items-center gap-1.5 text-foreground/45">
              {lead.communicationChannels.map((channel) => {
                const Icon = channelIcons[channel];
                return <Icon key={channel} className="h-3.5 w-3.5" />;
              })}
            </span>
          </div>
        </button>
      </div>
    </motion.article>
  );
}
