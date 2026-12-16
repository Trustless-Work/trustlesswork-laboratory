import { ApiEnv } from "@/lib/env/classes/api-env";
import { RuntimeEnv } from "@/lib/env/classes/runtime-env";
import { StorageEnv } from "@/lib/env/classes/storage-env";
import { WebhookEnv } from "@/lib/env/classes/webhook-env";
import { serverEnvSchema } from "@/lib/env/server-env-schema";

export class ServerEnv {
  readonly api = new ApiEnv(serverEnvSchema);
  readonly runtime = new RuntimeEnv(serverEnvSchema);
  readonly webhook = new WebhookEnv(serverEnvSchema);
  readonly storage = new StorageEnv(serverEnvSchema);
}

export const serverEnv = new ServerEnv();
