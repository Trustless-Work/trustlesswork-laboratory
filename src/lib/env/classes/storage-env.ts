import type { ServerEnvConfig } from "@/lib/env/server-env-schema";

export class StorageEnv {
  constructor(private readonly config: ServerEnvConfig) {}

  get blobReadWriteToken(): string | undefined {
    return this.config.BLOB_READ_WRITE_TOKEN;
  }

  get blobStoreId(): string | undefined {
    return this.config.BLOB_STORE_ID;
  }

  get hasBlobStore(): boolean {
    return Boolean(this.blobReadWriteToken || this.blobStoreId);
  }
}
