"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function PipelineError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card className="mx-auto mt-10 max-w-xl text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-red-500/10 text-red-600 dark:text-red-300">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold">Pipeline could not load</h1>
      <p className="mt-2 text-sm leading-6 text-foreground/56">
        The board is safe, but this view needs to be refreshed before the sales team keeps working.
      </p>
      <Button className="mt-5" onClick={reset}>Retry</Button>
    </Card>
  );
}
