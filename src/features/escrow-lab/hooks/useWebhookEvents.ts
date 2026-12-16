"use client";

import { useQuery } from "@tanstack/react-query";
import { webhookEventsService } from "@/features/escrow-lab/services/webhook-events.service";

export const WEBHOOK_EVENTS_QUERY_KEY = ["webhook-events"] as const;

export function useWebhookEvents() {
  return useQuery({
    queryKey: WEBHOOK_EVENTS_QUERY_KEY,
    queryFn: () => webhookEventsService.list(),
    refetchInterval: 3000,
    staleTime: 0,
  });
}
