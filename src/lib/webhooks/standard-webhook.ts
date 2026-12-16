import { Webhook, WebhookVerificationError } from "standardwebhooks";

export function collectStandardWebhookHeaders(
  headers: Headers,
): Record<string, string> {
  const collected: Record<string, string> = {};
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signature = headers.get("webhook-signature");

  if (id) collected["webhook-id"] = id;
  if (timestamp) collected["webhook-timestamp"] = timestamp;
  if (signature) collected["webhook-signature"] = signature;

  return collected;
}

export function verifyStandardWebhook(
  secret: string,
  rawBody: string,
  headers: Record<string, string>,
): unknown {
  return new Webhook(secret).verify(rawBody, headers);
}

export function createEndpointChallengeResponse(
  secret: string,
  challenge: string,
): string {
  return new Webhook(secret).endpointVerificationResponse(challenge);
}

export function isWebhookVerificationError(
  error: unknown,
): error is WebhookVerificationError {
  return error instanceof WebhookVerificationError;
}
