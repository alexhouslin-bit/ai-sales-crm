import { Filter, Plus } from "lucide-react";
import { PipelineBoard } from "@/components/pipeline/pipeline-board";
import { Button } from "@/components/ui/button";

export default function PipelinePage() {
  return (
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">CRM pipeline</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal">Opportunities by next move.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground/58">
            Drag deals, spot follow-up risk, inspect relationship history, and keep every next action visible.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button>
            <Plus className="h-4 w-4" />
            Lead
          </Button>
        </div>
      </section>
      <PipelineBoard />
    </div>
  );
}
