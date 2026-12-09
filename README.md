# HKMO Date launch shell

HKMO Date is a **separate front door to the same app**, not a second
application. This public repository holds only the launch page, its public
entry configuration and the TON Connect manifest. The interface itself is
compiled once in [WhosNearbyBot](https://github.com/mileschan852/WhosNearbyBot)
and loaded here from GitHub Pages, and the server, database rules and bot
handlers live in the private `dating-app-backend` repository.

- **Live:** <https://mileschan852.github.io/HKMODate/>
- **Shared GUI it loads:** <https://mileschan852.github.io/WhosNearbyBot/>
- **Backend:** `dating-app-backend` (private) — Cloudflare Worker + Supabase

---

## Repository layout

| Path | What it is |
| --- | --- |
| `docs/index.html` | The launch page. Loads `telegram-web-app.js`, then the shared bundle, with a 12-second "did not load" fallback. |
| `docs/config.json` | The `hkmo-date` entry: bot key, chat link, star menu, profile defaults, module toggles. |
| `docs/tonconnect-manifest.json` | Wallet manifest, pinned to the Pages URL. |
| `docs/favicon.png` | Icon, also the manifest image. |
| `docs/.nojekyll` | Stops Jekyll from processing the Pages output. |
| `scripts/validate-pages-site.mjs` | CI check: the URLs, title, module list and fallback hash must all stay valid. |
| `.github/workflows/pages.yml` | Validates every PR/push; the Actions *deploy* job is gated off (see below). |

---

## How it differs from Who's Nearby

Both apps run the same React bundle. The differences are all in configuration,
by design: a second copy of `App.tsx` would drift.

| | Who's Nearby | HKMO Date |
| --- | --- | --- |
| Entry id | `nearby` | `hkmo-date` |
| Bot identity | `botB` | `botA` |
| Header label | `Who's Nearby` (translated) | `HKMO Date` (configured label) |
| Chat destination (default) | `https://t.me/whosnearby` | `https://t.me/hkmochat` |
| Notify channel (default) | `@WhosNearby` | `@HKMODate` |
| Channel link (default) | `https://t.me/WhosNearby` | `https://t.me/HKMODate` |
| Default gender / seeking | `man` / `women` | `man` / `men` |
| Identity locked after setup | no | **yes** (`lockIdentity: true`) |
| Non-VIP search | open | locked to men (`hkmoMenOnly`) |
| Served from | Pages + a Vercel mirror | Pages only |
| Source in this repo | the bundle itself | a page that loads the bundle |

Everything else — the grid, map, daily swipe, filters, wheel, flying messages,
wallet, the whole admin menu, the bot commands — is the same code, so the six
recent product changes apply to both automatically:

1. The status bar shows **users online** (green dots in the grid) instead of
   Stars spent, after the spins entry.
2. Ticket giveaways take one **recipient count** next to the amount, where 0
   means everyone, and have no expiry. Eligibility is enforced in SQL.
3. The admin menu edits the **channel link, chat button target and notify
   channel**, stored in `app_settings` per app instance (`*_botA` here).
4. The role filter has a single **Slut(off)** button, with no separate Off.
5. VIP, gift and reset grants post to the notify channel and **pin** the
   message.
6. This repository points at the build that contains all of the above.

Because the settings are keyed per bot (`channel_url_botA`, `chat_url_botA`,
`notify_channel_botA`), editing HKMO Date's destinations in the admin menu does
**not** change Who's Nearby's, even though both run the same code and the same
database.

---

## Configuration

Edit `docs/config.json` to change the entry. Keep the entry id and `botKey`;
the Worker maps `botA` to its own bot token and to the `*_botA` settings rows.

`modules` toggles optional screens. Unknown keys fail the validator, and an
omitted key defaults to enabled:

| Module | Controls |
| --- | --- |
| `gridFilter` | The discovery grid and its filters |
| `map` | The Leaflet map view |
| `starWheel` | The wheel of fortune in the star menu |
| `flyingMessage` | The paid scrolling messages |

`starRaffle` is still accepted as an alias for `starWheel` so an older config
keeps working, but new edits should use `starWheel`. The monthly raffle it was
named after no longer exists.

See [`docs/configuration.md`](docs/configuration.md) for the full contract.
The config is public: never add a token, key or database credential to it.

---

## Deploy

Pages publishes `main:/docs` on every push. To change the site:

1. Edit `docs/config.json` (or `docs/index.html`).
2. Run `node scripts/validate-pages-site.mjs` — it must print "is ready".
3. Commit and push to `main`. GitHub Pages republishes within a minute.

**Do not change the Pages source** to "GitHub Actions" without reading
[`docs/pages-actions-migration.md`](docs/pages-actions-migration.md): the
workflow exists and is validated on every push, but its deploy job is gated off
until `HKMODATE_PAGES_ACTIONS_ENABLED` is set to `true`.

### Updating the shared bundle

`docs/index.html` pins a 40-character `fallbackVersion` (a commit SHA of the
Who's Nearby GUI) and also reads `shared-gui-build.js` at load time. Normal
releases need no edit here: the live marker wins, and the fallback is only used
when that marker cannot be fetched. Update the fallback hash when you want a
guaranteed-good build even if the marker fetch fails, and re-run the validator
(it requires exactly 40 hex characters).

---

## Troubleshooting

**"HKMO Date did not load"** — the 12-second guard fired. The shared bundle did
not mount. Check the WhosNearbyBot Pages build is green, then reload.

**A shared screen is missing** — the module is off in `docs/config.json`, or the
deployed bundle predates it. Compare with `public/config.json` in WhosNearbyBot.

**Wallet will not connect** — the manifest URL must stay on the Pages domain; a
manifest served from another origin is rejected by TON Connect.

**The validator fails on CI** — it checks the exact TonFlip/Photify links, the
page title, the shared-GUI URL and the fallback hash. Read the message: it names
the field.

---

## Related

- [`docs/configuration.md`](docs/configuration.md) — entry settings
- [`docs/shared-credentials.md`](docs/shared-credentials.md) — why this repo holds no credential, and where they live
- [`docs/pages-actions-migration.md`](docs/pages-actions-migration.md) — the optional Actions deployment
- [`CHANGELOG.md`](CHANGELOG.md) — what changed and when
- [WhosNearbyBot](https://github.com/mileschan852/WhosNearbyBot) — the app and its full documentation

## Licence

MIT. See [LICENSE](LICENSE).
