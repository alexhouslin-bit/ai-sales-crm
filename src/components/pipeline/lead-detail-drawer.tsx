"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  CheckCircle2,
  FileText,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { currency, cn } from "@/lib/utils";
import type { Lead } from "@/types/crm";

const activityIcon = {
  call: Phone,
  meeting: CalendarClock,
  email: Mail,
  whatsapp: MessageCircle,
  note: FileText,
  document: FileText
};

export function LeadDetailDrawer({
  lead,
  onClose,
  onAddNote,
  onUpdateLead,
  onDeleteLead
}: {
  lead: Lead | null;
  onClose: () => void;
  onAddNote: (leadId: string, note: string) => Promise<void>;
  onUpdateLead: (leadId: string, patch: Partial<Lead>) => Promise<void>;
  onDeleteLead: (leadId: string) => Promise<void>;
}) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [editPriority, setEditPriority] = useState<Lead["priority"]>("medium");

  async function submitNote() {
    if (!lead || !note.trim()) {
      return;
    }

    const nextNote = note.trim();

    setSaving(true);
    setNote("");

    try {
      await onAddNote(lead.id, nextNote);
    } catch {
      setNote(nextNote);
    } finally {
      setSaving(false);
    }
  }

  function startEditing() {
    if (!lead) return;
    setEditValue(String(lead.estimatedValue));
    setEditPriority(lead.priority);
    setEditing(true);
  }

  async function saveLeadEdits() {
    if (!lead) return;
    setSaving(true);
    try {
      await onUpdateLead(lead.id, {
        estimatedValue: Number(editValue),
        priority: editPriority
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function deleteLead() {
    if (!lead) return;
    setSaving(true);
    try {
      await onDeleteLead(lead.id);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const activities = lead ? lead.activityHistory : [];

  return (
    <AnimatePresence>
      {lead && (
        <>
          <motion.button
            type="button"
            aria-label="Close lead detail overlay"
            className="fixed inset-0 z-50 bg-slate-950/30 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-border bg-background shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
          >
            <header className="border-b border-border p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary">Lead detail</p>
                  <h2 className="mt-1 truncate text-2xl font-semibold">{lead.fullName}</h2>
                  <p className="mt-1 text-sm text-foreground/56">{lead.company} · {lead.source}</p>
                </div>
                <Button variant="secondary" size="icon" onClick={onClose} aria-label="Close lead detail">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-foreground/48">Deal value</p>
                  {editing ? (
                    <input
                      type="number"
                      value={editValue}
                      onChange={(event) => setEditValue(event.target.value)}
                      className="mt-1 h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none focus:border-primary"
                    />
                  ) : (
                    <p className="mt-1 font-semibold">{currency(lead.estimatedValue)}</p>
                  )}
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-foreground/48">Lead score</p>
                  <p className="mt-1 font-semibold">{lead.leadScore}/100</p>
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-foreground/48">Relationship</p>
                  <p className="mt-1 font-semibold">{lead.relationshipScore}/100</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {editing ? (
                  <>
                    <select
                      value={editPriority}
                      onChange={(event) => setEditPriority(event.target.value as Lead["priority"])}
                      className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none"
                    >
                      <option value="low">Low priority</option>
                      <option value="medium">Medium priority</option>
                      <option value="high">High priority</option>
                      <option value="urgent">Urgent priority</option>
                    </select>
                    <Button size="sm" onClick={saveLeadEdits} disabled={saving}>
                      <Save className="h-4 w-4" />
                      Save
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="secondary" onClick={startEditing}>Edit lead</Button>
                )}
                <Button size="sm" variant="secondary" onClick={deleteLead} disabled={saving}>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <section className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/12 text-primary">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-semibold">Next best action</h3>
                    <p className="mt-1 text-sm leading-6 text-foreground/58">{lead.nextAction}</p>
                    <p className={cn("mt-2 text-sm font-medium", lead.nextFollowUpDate === "Overdue" ? "text-red-600 dark:text-red-300" : "text-success")}>
                      Follow-up: {lead.nextFollowUpDate}
                    </p>
                  </div>
                </div>
              </section>

              <section className="mt-5 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
                <div className="space-y-4">
                  <div className="rounded-lg border border-border bg-card p-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold">Quick note</h3>
                      <Button size="sm" onClick={submitNote} disabled={!note.trim() || saving}>
                        <Plus className="h-4 w-4" />
                        Add
                      </Button>
                    </div>
                    <textarea
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      className="mt-3 min-h-24 w-full resize-none rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                      placeholder="Capture call notes, objections, buying signals, or next steps..."
                    />
                  </div>

                  <div className="rounded-lg border border-border bg-card p-4">
                    <h3 className="font-semibold">Activity history</h3>
                    <div className="mt-4 space-y-4">
                      {activities.map((activity) => {
                        const Icon = activityIcon[activity.type];
                        return (
                          <div key={activity.id} className="flex gap-3">
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground/58">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold">{activity.title}</p>
                              <p className="mt-1 text-sm leading-6 text-foreground/56">{activity.body}</p>
                              <p className="mt-1 text-xs text-foreground/42">{activity.actor} · {activity.time}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-lg border border-border bg-card p-4">
                    <h3 className="font-semibold">Tasks</h3>
                    <div className="mt-4 space-y-3">
                      {lead.tasks.map((task) => (
                        <div key={task.id} className="rounded-md bg-muted p-3">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 text-success" />
                            <div>
                              <p className="text-sm font-medium">{task.title}</p>
                              <p className="mt-1 text-xs text-foreground/50">{task.due} · {task.priority}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-card p-4">
                    <h3 className="font-semibold">Documents</h3>
                    <div className="mt-4 space-y-2">
                      {lead.documents.length === 0 ? (
                        <p className="text-sm text-foreground/48">No uploaded documents yet.</p>
                      ) : (
                        lead.documents.map((document) => (
                          <div key={document.id} className="flex items-center gap-3 rounded-md bg-muted p-3">
                            <FileText className="h-4 w-4 text-foreground/52" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">{document.name}</p>
                              <p className="text-xs text-foreground/48">{document.type} · {document.uploadedAt}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-card p-4">
                    <h3 className="font-semibold">Status history</h3>
                    <div className="mt-4 space-y-3">
                      {lead.statusHistory.map((entry) => (
                        <div key={entry.id} className="text-sm">
                          <p className="font-medium">{entry.from} -&gt; {entry.to}</p>
                          <p className="mt-1 text-xs text-foreground/48">{entry.actor} · {entry.time}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
