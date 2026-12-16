import { z } from "zod";

export const webhookInboxEventSchema = z.object({
  id: z.string().min(1),
  receivedAt: z.string().min(1),
  timestamp: z.string().min(1).nullable(),
  type: z.string().min(1),
  payload: z.unknown(),
});

export const webhookInboxSchema = z.object({
  events: z.array(webhookInboxEventSchema),
});

export const webhookInboxResponseSchema = webhookInboxSchema.extend({
  endpoint: z.literal("/events"),
});

export type WebhookInboxEventInput = z.infer<typeof webhookInboxEventSchema>;
