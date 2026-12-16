import { webhookInboxResponseSchema } from "@/lib/webhooks/webhook-event.schema";
import type { WebhookInboxResponse } from "@/features/escrow-lab/types/webhook-event.types";

export class WebhookEventsError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "WebhookEventsError";
    this.status = status;
  }
}

export const webhookEventsService = {
  async list(): Promise<WebhookInboxResponse> {
    const response = await fetch("/events", {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const detail =
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof (body as { error: unknown }).error === "string"
          ? (body as { error: string }).error
          : `Request failed (${response.status})`;
      throw new WebhookEventsError(detail, response.status);
    }

    const parsed = webhookInboxResponseSchema.safeParse(body);
    if (!parsed.success) {
      throw new WebhookEventsError("Invalid webhook inbox response", 500);
    }

    return parsed.data;
  },
};
