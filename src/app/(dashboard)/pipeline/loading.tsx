import { Card } from "@/components/ui/card";

export default function PipelineLoading() {
  return (
    <div className="space-y-5">
      <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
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
            <Card className="h-48 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
