import { serverEnv } from "@/lib/env";
import { extractWebhookEventType } from "@/lib/webhooks/extract-webhook-event-type";
import {
  collectStandardWebhookHeaders,
  createEndpointChallengeResponse,
  isWebhookVerificationError,
  verifyStandardWebhook,
} from "@/lib/webhooks/standard-webhook";
import {
  appendWebhookEvent,
  listWebhookEvents,
} from "@/lib/webhooks/webhook-event-store";

function json(body: unknown, status: number, headers?: HeadersInit): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function missingSecretResponse(): Response {
  return json(
    {
      error: "TW_WEBHOOK_SECRET is not configured",
    },
    503,
  );
}

async function handleChallenge(
  request: Request,
  secret: string,
): Promise<Response | null> {
  const challenge = request.headers.get("webhook-challenge")?.trim();
  if (!challenge) return null;

  return new Response(null, {
    status: 204,
    headers: {
      "Cache-Control": "no-store",
      "webhook-challenge-response": createEndpointChallengeResponse(
        secret,
        challenge,
      ),
    },
  });
}

export async function handleWebhookListRequest(
  request: Request,
): Promise<Response> {
  const secret = serverEnv.webhook.secret;
  if (secret) {
    const challengeResponse = await handleChallenge(request, secret);
    if (challengeResponse) return challengeResponse;
  }

  const events = await listWebhookEvents();
  return json({ endpoint: "/events", events }, 200);
}

export async function handleWebhookDeliveryRequest(
  request: Request,
): Promise<Response> {
  const secret = serverEnv.webhook.secret;
  if (!secret) return missingSecretResponse();

  const challengeResponse = await handleChallenge(request, secret);
  if (challengeResponse) return challengeResponse;

  const rawBody = await request.text();
  const headers = collectStandardWebhookHeaders(request.headers);

  try {
    const payload = verifyStandardWebhook(secret, rawBody, headers);
    const id = headers["webhook-id"];
    if (!id) {
      return json({ error: "Missing webhook-id header" }, 400);
    }

    await appendWebhookEvent({
      id,
      receivedAt: new Date().toISOString(),
      timestamp: headers["webhook-timestamp"] ?? null,
      type: extractWebhookEventType(payload),
      payload,
    });

    return json({ ok: true, id }, 200);
  } catch (error) {
    if (isWebhookVerificationError(error)) {
      return json({ error: "Invalid webhook signature" }, 401);
    }
    return json({ error: "Webhook verification failed" }, 400);
  }
}
