import { describe, expect, it } from "vitest";
import { Webhook } from "standardwebhooks";
import {
  collectStandardWebhookHeaders,
  createEndpointChallengeResponse,
  isWebhookVerificationError,
  verifyStandardWebhook,
} from "./standard-webhook";

const SECRET = "dGVzdC13ZWJob29rLXNlY3JldC0xMjM0NTY3ODkw";

function signedHeaders(payload: string, id = "msg_test"): Headers {
  const webhook = new Webhook(SECRET);
  const timestamp = new Date();
  const headers = new Headers();
  headers.set("webhook-id", id);
  headers.set("webhook-timestamp", String(Math.floor(timestamp.getTime() / 1000)));
  headers.set("webhook-signature", webhook.sign(id, timestamp, payload));
  return headers;
}

describe("collectStandardWebhookHeaders", () => {
  it("reads the Standard Webhooks headers", () => {
    const headers = new Headers({
      "webhook-id": "msg_1",
      "webhook-timestamp": "1710000000",
      "webhook-signature": "v1,abc",
    });

    expect(collectStandardWebhookHeaders(headers)).toEqual({
      "webhook-id": "msg_1",
      "webhook-timestamp": "1710000000",
      "webhook-signature": "v1,abc",
    });
  });
});

describe("verifyStandardWebhook", () => {
  it("returns the parsed payload for a valid signature", () => {
    const payload = JSON.stringify({ type: "escrow.funded", amount: 10 });
    const headers = collectStandardWebhookHeaders(signedHeaders(payload));

    expect(verifyStandardWebhook(SECRET, payload, headers)).toEqual({
      type: "escrow.funded",
      amount: 10,
    });
  });

  it("throws when the signature does not match the body", () => {
    const payload = JSON.stringify({ type: "escrow.funded" });
    const headers = collectStandardWebhookHeaders(signedHeaders(payload));

    expect(() =>
      verifyStandardWebhook(SECRET, JSON.stringify({ type: "tampered" }), headers),
    ).toThrow();

    try {
      verifyStandardWebhook(SECRET, JSON.stringify({ type: "tampered" }), headers);
    } catch (error) {
      expect(isWebhookVerificationError(error)).toBe(true);
    }
  });
});

describe("createEndpointChallengeResponse", () => {
  it("returns a challenge response for endpoint verification", () => {
    const response = createEndpointChallengeResponse(SECRET, "challenge-token");

    expect(response.length).toBeGreaterThan(0);
    expect(response).toContain(",");
  });
});
