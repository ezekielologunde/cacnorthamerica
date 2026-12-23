import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import kvNextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/kv-next-tag-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

// Cloudflare replacement for what Vercel does behind the scenes for the
// `revalidate = 3600` pages and revalidatePath/revalidateTag calls:
//  - rendered pages are cached in a KV namespace (NEXT_INC_CACHE_KV)
//  - revalidated tags are tracked in a second KV namespace (NEXT_TAG_CACHE_KV);
//    KV is eventually consistent, so a refresh can take up to ~60 s to show
//  - time-based revalidation re-requests the page through the Worker itself
//    (service binding WORKER_SELF_REFERENCE in wrangler.jsonc)
// See docs/cloudflare.md.
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  tagCache: kvNextTagCache,
  queue: memoryQueue,
});
