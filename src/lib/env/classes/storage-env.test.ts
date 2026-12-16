import { describe, expect, it } from "vitest";
import { StorageEnv } from "./storage-env";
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

describe("StorageEnv", () => {
  it("reports a blob store when a token is set", () => {
    const env = new StorageEnv(
      createConfig({ BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_test" }),
    );

    expect(env.hasBlobStore).toBe(true);
    expect(env.blobReadWriteToken).toBe("vercel_blob_rw_test");
  });

  it("reports a blob store when a store id is set", () => {
    const env = new StorageEnv(createConfig({ BLOB_STORE_ID: "store_123" }));

    expect(env.hasBlobStore).toBe(true);
    expect(env.blobStoreId).toBe("store_123");
  });

  it("reports no blob store when neither credential is set", () => {
    const env = new StorageEnv(createConfig());

    expect(env.hasBlobStore).toBe(false);
  });
});
