import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { getCache } from "@vercel/functions";
import { serverEnv } from "@/lib/env";
import { webhookInboxSchema } from "@/lib/webhooks/webhook-event.schema";
import type { WebhookInboxEvent } from "@/lib/webhooks/webhook-event.types";

export const WEBHOOK_INBOX_LIMIT = 100;
const CACHE_KEY = "webhook-inbox";
const CACHE_TTL_SECONDS = 60 * 60 * 24 * 7;
const BLOB_PATHNAME = "webhook-inbox.json";

let memoryInbox: WebhookInboxEvent[] = [];

function inboxFilePath(): string {
  if (serverEnv.runtime.isProduction) {
    return path.join("/tmp", "escrow-lab-webhook-events.json");
  }
  return path.join(process.cwd(), ".data", "webhook-events.json");
}

function parseInbox(value: unknown): WebhookInboxEvent[] {
  const parsed = webhookInboxSchema.safeParse(value);
  return parsed.success ? parsed.data.events : [];
}

function capInbox(events: readonly WebhookInboxEvent[]): WebhookInboxEvent[] {
  return events.slice(0, WEBHOOK_INBOX_LIMIT);
}

async function readBlobInbox(): Promise<WebhookInboxEvent[] | null> {
  if (!serverEnv.storage.hasBlobStore) return null;
  try {
    const result = await get(BLOB_PATHNAME, {
      access: "private",
      useCache: false,
    });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    return parseInbox(JSON.parse(text) as unknown);
  } catch {
    return null;
  }
}

async function writeBlobInbox(events: readonly WebhookInboxEvent[]): Promise<void> {
  if (!serverEnv.storage.hasBlobStore) return;
  await put(BLOB_PATHNAME, JSON.stringify({ events }), {
    access: "private",
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

async function readRuntimeInbox(): Promise<WebhookInboxEvent[] | null> {
  try {
    const cached = await getCache({ namespace: "escrow-lab" }).get(CACHE_KEY);
    if (cached === undefined || cached === null) return null;
    return parseInbox(cached);
  } catch {
    return null;
  }
}

async function writeRuntimeInbox(
  events: readonly WebhookInboxEvent[],
): Promise<void> {
  try {
    await getCache({ namespace: "escrow-lab" }).set(
      CACHE_KEY,
      { events },
      { ttl: CACHE_TTL_SECONDS, tags: ["webhook-inbox"], name: "webhook-inbox" },
    );
  } catch {
    return;
  }
}

async function readFileInbox(): Promise<WebhookInboxEvent[] | null> {
  try {
    const raw = await readFile(inboxFilePath(), "utf8");
    return parseInbox(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

async function writeFileInbox(
  events: readonly WebhookInboxEvent[],
): Promise<void> {
  const filePath = inboxFilePath();
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify({ events }, null, 2), "utf8");
}

async function loadInbox(): Promise<WebhookInboxEvent[]> {
  const blob = await readBlobInbox();
  if (blob) return blob;

  const runtime = await readRuntimeInbox();
  if (runtime) return runtime;

  const file = await readFileInbox();
  if (file) return file;

  return memoryInbox;
}

async function persistInbox(events: readonly WebhookInboxEvent[]): Promise<void> {
  memoryInbox = capInbox(events);
  await Promise.allSettled([
    writeBlobInbox(memoryInbox),
    writeRuntimeInbox(memoryInbox),
    writeFileInbox(memoryInbox),
  ]);
}

export async function listWebhookEvents(): Promise<WebhookInboxEvent[]> {
  const events = await loadInbox();
  memoryInbox = capInbox(events);
  return memoryInbox;
}

export async function appendWebhookEvent(
  event: WebhookInboxEvent,
): Promise<WebhookInboxEvent> {
  const current = await loadInbox();
  const existing = current.find((item) => item.id === event.id);
  if (existing) return existing;

  const next = capInbox([event, ...current]);
  await persistInbox(next);
  return event;
}

export async function resetWebhookEventStoreForTests(): Promise<void> {
  memoryInbox = [];
  await persistInbox([]);
}
