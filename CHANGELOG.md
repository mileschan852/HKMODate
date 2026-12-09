# Changelog

All notable changes to the HKMO Date launch shell. Newest first.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

This repository is a launch shell: it holds the page, its public entry config
and the TON Connect manifest. Interface changes ship in
[WhosNearbyBot](https://github.com/mileschan852/WhosNearbyBot) and are recorded
in that repository's changelog.

---

## [1.1.0] — 2026-12-09

Credential audit and documentation. No change to the page or the config.

### Security (audit result)

- **No hardcoded secret found.** Every commit reachable from every ref was
  scanned for GitHub PATs, Telegram bot tokens, Supabase keys, JWTs, `sk-`
  keys and private-key blocks: zero hits.
- This repository reads no environment variable and holds no credential; the
  fact is now documented rather than left implicit.

### Documentation

- New [`docs/shared-credentials.md`](docs/shared-credentials.md): what this
  shell does and does not touch, where the real credentials live, and the
  audit result.
- README links the new page under *Related*.

---

## [1.0.0] — earlier

- Launch shell for the shared Who's Nearby build: `docs/index.html`,
  `docs/config.json`, TON Connect manifest, Pages workflow and validator.
- Pointed at the shared build carrying the status bar, the SQL-enforced ticket
  giveaway, the admin-editable destinations and the single Slut(off) role
  filter.
