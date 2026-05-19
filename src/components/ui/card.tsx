import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("premium-surface rounded-lg p-4 md:p-5", className)}
      {...props}
    />
  );
}
