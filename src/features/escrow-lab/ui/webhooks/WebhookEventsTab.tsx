"use client";

import { useState } from "react";
import { RadioIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NoData } from "@/components/shared/NoData";
import { formatConsoleTimestamp } from "@/features/escrow-lab/helpers/console-display.helper";
import { useWebhookEvents } from "@/features/escrow-lab/hooks/useWebhookEvents";
import { WebhookEventDetailsDialog } from "@/features/escrow-lab/ui/webhooks/WebhookEventDetailsDialog";
import { WebhookEventsSkeleton } from "@/features/escrow-lab/ui/webhooks/WebhookEventsSkeleton";
import type { WebhookInboxEvent } from "@/features/escrow-lab/types/webhook-event.types";

export const WebhookEventsTab = () => {
  const query = useWebhookEvents();
  const [selected, setSelected] = useState<WebhookInboxEvent | null>(null);
  const events = query.data?.events ?? [];

  if (query.isLoading) return <WebhookEventsSkeleton />;

  if (query.error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load webhook events</AlertTitle>
        <AlertDescription>
          {query.error instanceof Error
            ? query.error.message
            : "The inbox request failed."}
        </AlertDescription>
      </Alert>
    );
  }

  if (events.length === 0) {
    return (
      <NoData
        icon={RadioIcon}
        title="No webhook events yet"
        description="Deliveries to POST /events will show up here after the signature is verified."
      />
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {events.map((event) => (
          <li
            key={event.id}
            className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="truncate text-sm font-medium tracking-tight">
                  {event.type}
                </p>
                <Badge variant="outline">{event.id}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatConsoleTimestamp(event.receivedAt)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelected(event)}
            >
              Inspect
            </Button>
          </li>
        ))}
      </ul>
      <WebhookEventDetailsDialog
        event={selected}
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </>
  );
};
