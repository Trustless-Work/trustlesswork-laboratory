"use client";

import { Skeleton } from "@/components/ui/skeleton";

export const WebhookEventsSkeleton = () => (
  <div className="flex flex-col gap-3">
    {Array.from({ length: 4 }).map((_, index) => (
      <div
        key={index}
        className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-8 w-20 rounded-4xl" />
        </div>
        <Skeleton className="h-4 w-full" />
      </div>
    ))}
  </div>
);
