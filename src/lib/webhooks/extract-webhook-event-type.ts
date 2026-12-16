function readStringField(
  value: unknown,
  key: string,
): string | undefined {
  if (typeof value !== "object" || value === null || !(key in value)) {
    return undefined;
  }
  const field = (value as Record<string, unknown>)[key];
  return typeof field === "string" && field.trim().length > 0
    ? field.trim()
    : undefined;
}

export function extractWebhookEventType(payload: unknown): string {
  const direct =
    readStringField(payload, "type") ??
    readStringField(payload, "event") ??
    readStringField(payload, "kind") ??
    readStringField(payload, "eventType");
  if (direct) return direct;

  if (typeof payload === "object" && payload !== null && "data" in payload) {
    const nested = extractWebhookEventType(
      (payload as { data: unknown }).data,
    );
    if (nested !== "unknown") return nested;
  }

  return "unknown";
}
