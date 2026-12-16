import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const serverEnvSchema = createEnv({
  server: {
    CORE_API_URL: z.string().url(),
    TW_API_KEY: z.string().min(1),
    TW_WEBHOOK_SECRET: z.string().min(1).optional(),
    BLOB_READ_WRITE_TOKEN: z.string().min(1).optional(),
    BLOB_STORE_ID: z.string().min(1).optional(),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
  },
  client: {},
  runtimeEnv: {
    CORE_API_URL: process.env.CORE_API_URL,
    TW_API_KEY: process.env.TW_API_KEY,
    TW_WEBHOOK_SECRET: process.env.TW_WEBHOOK_SECRET,
    BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
    BLOB_STORE_ID: process.env.BLOB_STORE_ID,
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
});

export type ServerEnvConfig = typeof serverEnvSchema;
