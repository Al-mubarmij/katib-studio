# PRODUCTION_SETUP

**Read me before deploying, and before adding any keys.** This is the single
place that says what runs today, what is still staged, and — most importantly —
**every credential you must add**, with the exact env-var name and what each one
turns on. Nothing here is optional hand-waving: each ⚙️ credential maps to code
that is already written and dormant, waiting for the value.

> Verify the credential state at any time: `GET /api/engine/status` reports each
> boundary as `up` or `not-configured` with the exact fix. It reads `not-configured`
> until you add the keys below.

---

## 0. TL;DR — the credential checklist (add these; ⭐ = required to run at all)

| # | Env var | ⭐ | Unlocks | Where to get it |
|---|---------|----|---------|-----------------|
| 1 | `DEEWAN_SESSION_SECRET` | ⭐ | Un-forgeable sessions (HMAC key) | Generate: `openssl rand -hex 32` |
| 2 | `ANTHROPIC_API_KEY` | | Model-backed analysis passes | console.anthropic.com |
| 3 | `YOUTUBE_API_KEY` | | Harvesting real videos + comments | Google Cloud Console → YouTube Data API v3 (free, 10k units/day) |
| 4 | `DEEWAN_YT_CHANNEL_ID` | | Which channel to harvest (the show's own) | YouTube channel settings / URL |
| 5 | `YOUTUBE_ANALYTICS_TOKEN` | | Watch-time / retention (Performance panels) | OAuth consent from the channel owner (read-only) |
| 6 | `DEEWAN_WEBAUTHN_RP_ID` + `DEEWAN_WEBAUTHN_ORIGIN` | | Real passkey login (replaces the stub) | Your production hostname |
| 7 | `DEEWAN_TELEGRAM_BOT_TOKEN` | | Telegram notifications + deep links | @BotFather |
| 8 | `DEEWAN_VAPID_PUBLIC_KEY` + `DEEWAN_VAPID_PRIVATE_KEY` | | Web-push notifications | Generate a VAPID keypair |
| 9 | TLS cert / domain | ⭐ | Public HTTPS (WebAuthn + secure context need it) | `tailscale cert <name>` or Let's Encrypt |

Set these as real environment variables (or a secrets manager) — **never commit
them.** `.gitignore` already excludes `.env`.

---

## 1. What runs today (no credentials needed)

- **The web app** — full bilingual/RTL SPA, PWA (offline shell + `sw.js` + manifest), a11y, all nine areas.
- **The read/write API** — one write door (`POST /api/decisions|/api/artifacts|/api/actions/{verb}`), problem+json, overlay persistence; API writes are reflected live via the overlay read-merge.
- **Real archive ingestion** — drop a real `.docx` and it is parsed (`ingest/reader.py`), placed or quarantined (`ingest/pipeline.py`), and persisted (`busclient.intake.create_batch`). No third-party dependency; stdlib only.
- **The fixture corpus** — `npm run fixtures` builds a full synthetic catalog the app runs on until the engine is producing real state.
- **~830 tests** — `tools/ci.sh` (web vitest + e2e, api pytest, all lints, fixtures verify, openapi sync).

## 2. What is staged (built as dormant boundaries — add the credential to light up)

> **M2: keys are entered in the app now.** Settings → Connections stores each
> key AES-GCM-encrypted in the overlay (vault key file at `~/.deewan/vault.key`,
> 0600, overridable via `DEEWAN_VAULT_KEY_PATH` — deliberately OUTSIDE `var/`,
> so a backup tar never holds ciphertext and key together; a restored backup
> asks for re-entry). The env vars below still work as the bootstrap override;
> a vault key wins over env. "Test connection" makes one real cheapest call
> (1 fast-tier token / 1 YouTube quota unit), recorded as a run with its cost.

### ⚙️ Model provider — `engine/models.py`
The single seam every model-backed pass calls. Dormant without a key; enter
the key in Settings → Connections (or add `ANTHROPIC_API_KEY`) and it is
live. No SDK dependency (raw HTTPS via `httpx`).

**M2 adds the OpenAI-compatible wire class** — one class covers OpenAI,
DeepSeek and local Ollama, chat + embeddings (`embed` is the new tier for
M4's semantic memory):

```
DEEWAN_OPENAI_COMPAT_API_KEY=sk-...     # or enter it in Settings → Connections
DEEWAN_OPENAI_COMPAT_BASE_URL=http://localhost:11434/v1   # Ollama; DeepSeek: https://api.deepseek.com/v1
# (the base URL can also be set on the connection card — the stored value wins)
DEEWAN_OPENAI_COMPAT_TIER_FAST=...      # tier → model ids; no defaults on purpose
DEEWAN_OPENAI_COMPAT_TIER_DEEP=...
DEEWAN_OPENAI_COMPAT_TIER_EMBED=nomic-embed-text
# Spend caps are PER PROVIDER since M2; the shared cap is the default:
DEEWAN_MODEL_SPEND_CAP_ANTHROPIC=10.0   # optional per-provider override
DEEWAN_MODEL_SPEND_CAP_OPENAI_COMPAT=5.0
DEEWAN_JOB_WORKER=1                     # 0 disables the in-process job worker (tests do)
```

```
ANTHROPIC_API_KEY=sk-ant-...            # the credential
DEEWAN_MODEL_PROVIDER=anthropic         # default; "none" forces dormant
ANTHROPIC_BASE_URL=https://api.anthropic.com   # override for a gateway
# Logical tiers → model ids (defaults shown; override per tier):
DEEWAN_MODEL_TIER_FAST=claude-haiku-4-5-20251001
DEEWAN_MODEL_TIER_STANDARD=claude-sonnet-5
DEEWAN_MODEL_TIER_DEEP=claude-opus-4-8
# Cost accounting rates USD/MTok "in,out" — VERIFY against current pricing:
DEEWAN_MODEL_PRICE_STANDARD=3.0,15.0
# Spend guard (F9): a process-cumulative ceiling and a per-call output clamp.
# Once total spend reaches the cap, complete() refuses further calls (passes
# degrade). Resets on restart; raise the cap to continue. A low default protects
# a key that is set but left uncapped.
DEEWAN_MODEL_SPEND_CAP_USD=10.0         # default; process-cumulative USD ceiling
DEEWAN_MODEL_MAX_TOKENS=4096            # default; hard clamp on a call's max_tokens
```
Passes call `get_model_client().complete(prompt, tier=...)`. When dormant, a
pass catches `ModelUnavailable` and records a **degraded** run — it never fakes
a result (spec 16 §6). The spend cap raises `ModelBudgetExceeded` (a
`ModelUnavailable` subclass), so hitting it turns passes off (degraded) rather
than erroring — fail-safe, not fail-open. `/api/health` shows the model provider
as `degraded` with `quota_used`/`quota_limit` once the cap is reached.

### ⚙️ YouTube harvester — `engine/harvester.py`
Real Data API v3 request construction (search → videos → commentThreads) and
mapping into the read-model row shapes. Dormant without a key.

```
YOUTUBE_API_KEY=AIza...                 # Data API v3 key (free tier is enough)
DEEWAN_YT_CHANNEL_ID=UCPXKFARrr9KIazKFsIdZrbg   # AlarabyTube (@Alaraby-Tube) — resolved & verified live
# NOTE: السان والكون is a *program on* the AlarabyTube network channel (1.4M subs,
# 3.3k videos), not a standalone channel. Harvesting the whole channel pulls all
# of AlarabyTube. To scope to just the show, harvest its playlist instead of the
# channel (a `playlistItems.list` variant of fetch_recent_video_ids — a small
# addition to engine/harvester.py; note the show's playlist id here when you have it).
YOUTUBE_ANALYTICS_TOKEN=ya29...         # optional; watch-time/retention only
```
`get_harvester().harvest_channel()` returns a `HarvestBatch` (videos + comments).
**Remaining wiring** (see §3): persist that batch through `busclient` and
overlay-merge it into the audience read model so it shows in the UI.

### ⚙️ Secrets & auth
- `DEEWAN_SESSION_SECRET` — **set this.** Default is `dev-insecure-secret-change-me`; sessions are forgeable until you do.
- **Passkeys are stubbed** (`auth/credential_provider.py` = `StubCredentialProvider`, accepts any active username). Real login needs `auth/webauthn.py` implementing the existing `CredentialProvider` protocol + a real origin. See §3.

## 3. What is NOT built yet (real work remaining, roughly in order)

1. **The 104 analysis passes.** Only their catalog metadata exists (`fixtures/passes_data.py`). Each needs an implementation. The deterministic ones (date/number extraction, dedup, structural checks) need no model; the rest route through `engine/models.py`. Suggested home: `engine/passes/` + a runner that hands outcomes to `busclient` (never writing sqlite itself — invariant 16 §4.1).
2. **A projector for engine output.** API/human writes are already reflected via the overlay merge, but *pass* outputs (claims/findings/gate-verdicts) need to be folded into the catalog — either a real projector or extending the overlay-merge pattern to the claims/findings/audience read models.
3. **Harvester persistence + display.** The fetch/map boundary is done; add `busclient/harvest.py` to persist a `HarvestBatch` (videos/comments) + journal events, and overlay-merge the audience read model (`list_videos`/`list_comments`/`get_video`/`get_audience_overview`) so harvested rows appear.
4. **Real WebAuthn** (`auth/webauthn.py`) — passkey registration + assertion verification (use the `webauthn` PyPI lib; add `DEEWAN_WEBAUTHN_RP_ID`/`_ORIGIN`).
5. **Public HTTPS deploy** — `docs/https-runbook.md` has the Caddy + `tailscale cert` path. WebAuthn and `crypto.subtle` need a secure context, so this gates real auth.
6. **Telegram bot** (`DEEWAN_TELEGRAM_BOT_TOKEN`) — notifications + deep links into `/decisions/{id}` (spec 15 WP8).
7. **Web push** (`DEEWAN_VAPID_*`) — the settings UI exists; wire a push service + budget accounting.
8. **The unbuilt ops surfaces** (`/ops/campaigns`, `/ops/schedule`, `/ops/quality`, `/ops/metrics`, `/ops/corrections`) light up once the engine produces their data.

## 4. Deploy checklist

- [ ] Set `DEEWAN_SESSION_SECRET`, `DEEWAN_CORS_ORIGINS`, and store/journal paths (`api/deewan_api/paths.py`).
- [ ] Serve over public HTTPS (`docs/https-runbook.md`); confirm `isSecureContext` is true in the browser.
- [ ] `pip install -r api/requirements.txt`; run `tools/ci.sh` green.
- [ ] Add the credentials in §0; confirm `GET /api/engine/status` shows the ones you added as `up`.
- [ ] Replace the stub credential provider before exposing beyond a trusted network (`docs/DEVIATIONS.md` D-004, D-010).

## 5. Where the honesty lives

Every dormant boundary reports itself rather than pretending: `GET /api/engine/status`
and the **Engine & credentials** card on `/ops/health`. `docs/DEVIATIONS.md`
tracks the deviations (⛔ = production-blocking). If something looks "healthy"
but isn't wired, that's a bug — file it against this doc.
