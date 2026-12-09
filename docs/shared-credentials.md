# Shared credentials

HKMO Date is a **launch shell**, not an application. It holds no server code,
no database access and **no credential of any kind** — not a token, not a key,
not a bot token. This page records that fact, and points at where the
credentials it depends on actually live.

---

## What this repository touches

| Thing | Touched by this repo? | Detail |
| --- | --- | --- |
| Provider credentials | **No** | No `process.env` or `import.meta.env` read anywhere in the tree |
| Telegram bot token | **No** | The shared GUI calls the Worker; the Worker holds the token |
| Supabase keys | **No** | The Worker holds them; the browser never sees them |
| TON Connect | Manifest URL only | `docs/tonconnect-manifest.json` is public by design |
| GitHub / Vercel tokens | **No** | Only the Pages workflow, which uses no secret |

The only files served from here are `docs/index.html`, `docs/config.json`,
`docs/tonconnect-manifest.json`, `docs/favicon.png` and the shared bundle the
page loads from `WhosNearbyBot`. Every one of them is public.

---

## Where the real credentials live

Both apps run on the same Cloudflare Worker and the same Supabase project.

| Credential | Scope | Lives in |
| --- | --- | --- |
| `HKMODATE_BOT_TOKEN` (`botA`) | one bot | Cloudflare Worker secret |
| `WHOSNEARBY_BOT_TOKEN` (`botB`) | one bot | Cloudflare Worker secret |
| `TELEGRAM_WEBHOOK_SECRET` | project | Cloudflare Worker secret |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | project `uslxmetypzqnuutbgbkl` | Cloudflare Worker secret |
| `CLOUDFLARE_API_TOKEN` + account id | account | GitHub Actions secrets on `dating-app-backend` |

Because HKMO Date maps to `botA`, its bot token is the one credential that is
specific to this front door. Everything else is shared with Who's Nearby.

The full model, binding precedence and rotation procedure are in
[`dating-app-backend/docs/shared-credentials.md`](https://github.com/mileschan852/dating-app-backend/blob/main/docs/shared-credentials.md),
and the GUI-side view is in
[`WhosNearbyBot/docs/shared-credentials.md`](https://github.com/mileschan852/WhosNearbyBot/blob/main/docs/shared-credentials.md).

---

## Audit of 2026-12-09

All commits reachable from every ref were scanned for GitHub PATs, Telegram bot
tokens, Supabase keys, JWTs, `sk-` keys and private-key blocks: **zero hits**.
There is nothing to rotate and no history to rewrite.

The one change made in this repository was documentation: this page, so the
"HKMO Date has no credentials" fact is stated rather than inferred from the
absence of a `src/` directory.
