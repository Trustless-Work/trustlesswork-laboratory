export interface WebhookInboxEvent {
  readonly id: string;
  readonly receivedAt: string;
  readonly timestamp: string | null;
  readonly type: string;
  readonly payload: unknown;
}

export interface WebhookInboxResponse {
  readonly endpoint: "/events";
  readonly events: readonly WebhookInboxEvent[];
}
