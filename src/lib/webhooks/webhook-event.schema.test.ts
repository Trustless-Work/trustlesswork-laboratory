import { describe, expect, it } from "vitest";
import {
  webhookInboxResponseSchema,
  webhookInboxSchema,
} from "./webhook-event.schema";
import { extractWebhookEventType } from "./extract-webhook-event-type";

describe("webhookInboxSchema", () => {
  it("accepts a stored inbox event", () => {
    const result = webhookInboxSchema.safeParse({
      events: [
        {
          id: "msg_1",
          receivedAt: "2026-12-16T21:00:00.000Z",
          timestamp: "1734382800",
          type: "escrow.funded",
          payload: { type: "escrow.funded" },
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rejects an event without an id", () => {
    const result = webhookInboxSchema.safeParse({
      events: [
        {
          receivedAt: "2026-12-16T21:00:00.000Z",
          timestamp: null,
          type: "unknown",
          payload: {},
        },
      ],
    });

    expect(result.success).toBe(false);
  });
});

describe("webhookInboxResponseSchema", () => {
  it("requires the /events endpoint marker", () => {
    const result = webhookInboxResponseSchema.safeParse({
      endpoint: "/events",
      events: [],
    });

    expect(result.success).toBe(true);
  });
});

describe("extractWebhookEventType", () => {
  it("reads type, event, or kind from the payload", () => {
    expect(extractWebhookEventType({ type: "funded" })).toBe("funded");
    expect(extractWebhookEventType({ event: "released" })).toBe("released");
    expect(extractWebhookEventType({ kind: "dispute" })).toBe("dispute");
  });

  it("reads a nested data type", () => {
    expect(
      extractWebhookEventType({ data: { eventType: "milestone.approved" } }),
    ).toBe("milestone.approved");
  });

  it("returns unknown when no type field exists", () => {
    expect(extractWebhookEventType({ amount: 10 })).toBe("unknown");
    expect(extractWebhookEventType(null)).toBe("unknown");
  });
});
