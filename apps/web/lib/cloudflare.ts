import { getCloudflareContext } from "@opennextjs/cloudflare"
import type { R2Bucket } from "@cloudflare/workers-types"

declare global {
  interface CloudflareEnv {
    ACTIVITY: R2Bucket
  }
}

export function workerEnv() {
  if (navigator.userAgent === "Cloudflare-Workers") {
    return getCloudflareContext().env
  }
}
