"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Lead, PipelineStageName } from "@/types/crm";

export function LeadCreateModal({
  open,
  stages,
  onClose,
  onCreate
}: {
  open: boolean;
  stages: PipelineStageName[];
  onClose: () => void;
  onCreate: (lead: Partial<Lead>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    fullName: "",
    company: "",
    email: "",
    phone: "",
    estimatedValue: "0",
    source: "Manual",
    stage: "New Lead" as PipelineStageName,
    priority: "medium" as Lead["priority"]
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSaving(true);
    setError(null);

    try {
      await onCreate({
        ...form,
        estimatedValue: Number(form.estimatedValue),
        tags: [],
        leadScore: form.priority === "urgent" ? 86 : form.priority === "high" ? 74 : 58,
        communicationChannels: ["email", "call"]
      });
      setForm({
        fullName: "",
        company: "",
        email: "",
        phone: "",
        estimatedValue: "0",
        source: "Manual",
        stage: "New Lead",
        priority: "medium"
      });
      onClose();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Lead could not be created.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close create lead"
            className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="fixed left-1/2 top-8 z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 rounded-lg border border-border bg-background p-5 shadow-2xl"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-primary">Create lead</p>
                <h2 className="mt-1 text-2xl font-semibold">Add a real opportunity</h2>
              </div>
              <Button variant="secondary" size="icon" onClick={onClose} aria-label="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium">Lead name</span>
                <input value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Company</span>
                <input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Deal value</span>
                <input type="number" value={form.estimatedValue} onChange={(event) => setForm({ ...form, estimatedValue: event.target.value })} className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Email</span>
                <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Phone</span>
                <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Stage</span>
                <select value={form.stage} onChange={(event) => setForm({ ...form, stage: event.target.value as PipelineStageName })} className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary">
                  {stages.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Priority</span>
                <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as Lead["priority"] })} className="mt-2 h-11 w-full rounded-md border border-border bg-background px-3 outline-none focus:border-primary">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>
            </div>

            {error && <p className="mt-4 rounded-md bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{error}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" onClick={onClose}>Cancel</Button>
              <Button onClick={submit} disabled={!form.fullName.trim() || saving}>{saving ? "Creating..." : "Create lead"}</Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
