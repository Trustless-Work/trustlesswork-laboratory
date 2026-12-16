import {
  handleWebhookDeliveryRequest,
  handleWebhookListRequest,
} from "@/lib/webhooks/handle-webhook-request";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handleWebhookListRequest(request);
}

export async function HEAD(request: Request) {
  const response = await handleWebhookListRequest(request);
  return new Response(null, {
    status: response.status,
    headers: response.headers,
  });
}

export async function POST(request: Request) {
  return handleWebhookDeliveryRequest(request);
}
