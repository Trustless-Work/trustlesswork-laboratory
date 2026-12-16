import { afterEach, describe, expect, it } from "vitest";
import {
  appendWebhookEvent,
  listWebhookEvents,
  resetWebhookEventStoreForTests,
  WEBHOOK_INBOX_LIMIT,
} from "./webhook-event-store";
import type { WebhookInboxEvent } from "./webhook-event.types";

function event(id: string): WebhookInboxEvent {
  return {
    id,
    receivedAt: "2026-12-16T21:00:00.000Z",
    timestamp: "1734382800",
    type: "escrow.funded",
    payload: { type: "escrow.funded" },
  };
}

afterEach(async () => {
  await resetWebhookEventStoreForTests();
});

describe("webhook event store", () => {
  it("stores newest events first", async () => {
    await appendWebhookEvent(event("msg_1"));
    await appendWebhookEvent(event("msg_2"));

    const events = await listWebhookEvents();
    expect(events.map((item) => item.id)).toEqual(["msg_2", "msg_1"]);
  });

  it("keeps the first copy of a repeated webhook id", async () => {
    const first = await appendWebhookEvent(event("msg_dup"));
    const second = await appendWebhookEvent({
      ...event("msg_dup"),
      type: "changed",
    });

    expect(second).toEqual(first);
    expect(await listWebhookEvents()).toHaveLength(1);
  });

  it("caps the inbox at the configured limit", async () => {
    for (let index = 0; index < WEBHOOK_INBOX_LIMIT + 5; index += 1) {
      await appendWebhookEvent(event(`msg_${index}`));
    }

    const events = await listWebhookEvents();
    expect(events).toHaveLength(WEBHOOK_INBOX_LIMIT);
    expect(events[0]?.id).toBe(`msg_${WEBHOOK_INBOX_LIMIT + 4}`);
  });
});
