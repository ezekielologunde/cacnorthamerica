# Running cacna.org on Cloudflare (instead of Vercel)

Status: **prepared, not live.** Nothing here changes the Vercel deployment. Vercel ignores these files, and `vercel.json` stays as it is. The site's DNS is already on Cloudflare, so the final switch is a domain assignment, not a nameserver change.

## What was tested

Built with `@opennextjs/cloudflare` 1.21.0 (the newest release that accepts Next.js 16.4.6; 1.21.1+ needs 16.5.2) and run locally on Cloudflare's own runtime (`wrangler dev`):

- `/`, `/blog`, `/robots.txt` return 200.
- `/admin` redirects to `/admin/login`, so `proxy.ts` (the admin guard) runs. OpenNext still labels Node.js middleware **experimental**.
- `/api/cron/refresh-content` returns 401 for a wrong secret and 200 for the right one, and the Worker's scheduled trigger calls it.
- Worker size is about 17 MiB uncompressed; Cloudflare's limit on both plans is 64 MiB.

Not tested: real Supabase data, Stripe checkout and webhook, email, and the free plan's 10 ms CPU limit per request. Test those on the `*.workers.dev` address before moving the domain.

## What replaces what

| On Vercel | On Cloudflare |
|---|---|
| Page cache and `revalidate = 3600` | KV namespace `NEXT_INC_CACHE_KV` (see `open-next.config.ts`) |
| `revalidatePath` / `revalidateTag` | KV namespace `NEXT_TAG_CACHE_KV`. KV is eventually consistent, so a change can take up to about 60 s to show |
| `vercel.json` cron (09:00 UTC daily) | Cron trigger in `wrangler.jsonc`, handled in `worker.ts`, which calls `/api/cron/refresh-content` with `CRON_SECRET` |
| Environment variables | Build-time `NEXT_PUBLIC_*` values plus Worker secrets (below) |
| `@vercel/analytics`, `@vercel/speed-insights` | Keep working in the page but report nothing (they need Vercel). Replace later if wanted |

Images are already served unoptimized (`images.unoptimized` in `next.config.ts`), so no image service is needed.

## Setup, in order

1. **Cloudflare account.** The free plan is enough to start. Sign in with `npx wrangler login`.
2. **Create the two KV namespaces** and paste each printed `id` into `wrangler.jsonc` (replace the two `REPLACE_WITH_KV_ID...` values):

   ```
   npx wrangler kv namespace create NEXT_INC_CACHE_KV
   npx wrangler kv namespace create NEXT_TAG_CACHE_KV
   ```

3. **Build-time values.** Put every `NEXT_PUBLIC_*` line from `.env.example` into a local, git-ignored `.env.production` with the real values. They are written into the pages at build time, so they cannot be set afterwards.
4. **First deploy:** `npm run cf:deploy`. This builds, uploads the Worker and fills the cache. It prints a `https://cacna.<account>.workers.dev` address.
5. **Secrets.** Put every other variable from `.env.example` into a git-ignored `.env.secrets`, then upload them:

   ```
   npx wrangler secret bulk .env.secrets
   ```

   Rules for specific values:
   - Copy `SOCIAL_TOKEN_ENCRYPTION_KEY` and `REGISTRATION_SIGNING_SECRET` **exactly**. A new value cannot decrypt tokens or verify links created with the old one.
   - `STRIPE_WEBHOOK_SECRET` stays the same, because the webhook URL (`https://cacna.org/api/stripe/webhook`) does not change.
   - `CRON_SECRET` must be at least 16 characters (shorter values are refused on purpose).
   - Delete `.env.production` and `.env.secrets` when finished.
6. **Test on the `workers.dev` address:** home, blog, a pilgrimage page, `/admin/login` and sign-in, a Stripe **test-mode** donation and webhook, a registration email.
7. **Switch the domain.** In Cloudflare: Workers & Pages, the `cacna` Worker, Settings, Domains & Routes, add `cacna.org` and `www.cacna.org` as custom domains. Remove the old DNS records that point to Vercel first if Cloudflare asks. Then run a live check (`/` should return 200 and the page should show the new content).
8. **After the switch:** in Stripe, confirm the webhook shows successful deliveries.

## Day to day

Deploy from the project folder with `npm run cf:deploy` (or connect the GitHub repository under Workers Builds for deploys on every merge to `master`). `npm run cf:preview` runs the built Worker locally.

## Known limits and risks

- Free plan: 100,000 requests a day and 10 ms of CPU per request. If pages fail with a CPU-time error, the Workers Paid plan (about $5 a month) raises it.
- KV free plan allows 1,000 writes a day. A deploy writes roughly 180 cache entries.
- `proxy.ts` on Cloudflare is experimental in the adapter. Re-test `/admin` after every adapter upgrade.
- `cacvillage.com` redirects live in `proxy.ts`, so that domain must also be pointed at this Worker.
