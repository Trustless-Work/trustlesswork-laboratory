import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Webhook } from "standardwebhooks";

const { SECRET } = vi.hoisted(() => ({
  SECRET: "dGVzdC13ZWJob29rLXNlY3JldC0xMjM0NTY3ODkw",
}));

vi.mock("@/lib/env", () => ({
  serverEnv: {
    webhook: { secret: SECRET },
    runtime: { isProduction: false },
    storage: { hasBlobStore: false },
  },
}));

import {
  handleWebhookDeliveryRequest,
  handleWebhookListRequest,
} from "./handle-webhook-request";
import { resetWebhookEventStoreForTests } from "./webhook-event-store";

function signedRequest(payload: string, id = "msg_live"): Request {
  const webhook = new Webhook(SECRET);
  const timestamp = new Date();
  return new Request("https://lab.trustlesswork.com/events", {
    method: "POST",
    headers: {
      "webhook-id": id,
      "webhook-timestamp": String(Math.floor(timestamp.getTime() / 1000)),
      "webhook-signature": webhook.sign(id, timestamp, payload),
    },
    body: payload,
  });
}

beforeEach(async () => {
  await resetWebhookEventStoreForTests();
});

afterEach(async () => {
  await resetWebhookEventStoreForTests();
});

describe("handleWebhookDeliveryRequest", () => {
  it("stores a verified webhook and lists it from GET /events", async () => {
    const payload = JSON.stringify({ type: "escrow.funded", contractId: "C123" });
    const delivery = await handleWebhookDeliveryRequest(signedRequest(payload));

    expect(delivery.status).toBe(200);

    const listed = await handleWebhookListRequest(
      new Request("https://lab.trustlesswork.com/events"),
    );
    const body: unknown = await listed.json();

    expect(listed.status).toBe(200);
    expect(body).toMatchObject({
      endpoint: "/events",
      events: [
        {
          id: "msg_live",
          type: "escrow.funded",
          payload: { type: "escrow.funded", contractId: "C123" },
        },
      ],
    });
  });

  it("rejects a body that fails signature verification", async () => {
    const original = signedRequest(JSON.stringify({ type: "escrow.funded" }));
    const tampered = new Request("https://lab.trustlesswork.com/events", {
      method: "POST",
      headers: original.headers,
      body: JSON.stringify({ type: "tampered" }),
    });

    const response = await handleWebhookDeliveryRequest(tampered);
    expect(response.status).toBe(401);
  });
});
