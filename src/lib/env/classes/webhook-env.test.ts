import { describe, expect, it } from "vitest";
import { WebhookEnv } from "./webhook-env";
import type { ServerEnvConfig } from "@/lib/env/server-env-schema";

function createConfig(
  overrides: Partial<ServerEnvConfig> = {},
): ServerEnvConfig {
  return {
    CORE_API_URL: "https://dev.api.trustlesswork.com",
    TW_API_KEY: "test-api-key",
    NODE_ENV: "test",
    ...overrides,
  } as ServerEnvConfig;
}

describe("WebhookEnv", () => {
  it("returns the webhook secret when set", () => {
    const env = new WebhookEnv(
      createConfig({ TW_WEBHOOK_SECRET: "whsec_test" }),
    );

    expect(env.secret).toBe("whsec_test");
  });

  it("returns undefined when the webhook secret is not configured", () => {
    const env = new WebhookEnv(createConfig());

    expect(env.secret).toBeUndefined();
  });
});
