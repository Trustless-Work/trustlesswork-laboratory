import type { ServerEnvConfig } from "@/lib/env/server-env-schema";

export class WebhookEnv {
  constructor(private readonly config: ServerEnvConfig) {}

  get secret(): string | undefined {
    return this.config.TW_WEBHOOK_SECRET;
  }
}
