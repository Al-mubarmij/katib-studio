# 07 — Working-MVP Execution Plan

Status: complete · **Rev 2** (2026-07-25, after owner corrections — supersedes the S0–S10 draft;
the renumbering to M0–M9 re-sequences the work so that **every slice ends with something the owner
can do and black-box test in the browser, on real data**). Cited current-code facts are Verified
(see 01); everything else is Proposal. Effort: **S** hours · **M** days · **L** 1–2 weeks.

Binding owner rules absorbed here (11 Part A): **no fixtures anywhere in the product**; analytics
is core; every past episode has two documents (research + script); a new episode starts
research-only (no script, no YouTube link — a normal state); the script is assumed to be what was
said on air (no transcription, ever); new surfaces ship English chrome, existing Arabic stays
as-is, content is always Arabic; the owner can edit everything — guardrails, not locks; model API
keys arrive from the owner when needed (nothing blocks on them before that).

Slice law (unchanged): every slice ships a real write path + user-visible state + failure behavior
+ journal trail + acceptance test. No dead control, no synthetic data, no invisible operation may
survive a slice boundary. Each slice ends with a `docs/phase-evidence/` entry **and a 10-minute
owner test script** — the owner is the black-box tester throughout.

---

## Slice map

```mermaid
flowchart LR
  M0["M0 real start"] --> M1["M1 past archive in"]
  M1 --> M2["M2 keys + jobs"]
  M2 --> M3["M3 YouTube spine + analytics"]
  M2 --> M4["M4 ask + memory"]
  M1 --> M5["M5 new episode + composer"]
  M2 --> M6["M6 AI assist"]
  M4 --> M6
  M5 --> M6
  M3 --> M7["M7 analytics depth"]
  M6 --> M7
  M2 --> M8["M8 operations + backup UI"]
  M6 --> M9["M9 acceptance: J1 + J2"]
  M7 --> M9
  M8 --> M9
```

The order is the owner's testing order, not an architecture order: after every slice the owner can
sit down, do something real, and judge it. Infrastructure (projector work, event-map fixes, the
job runner) is built **inside** the first slice that makes it owner-visible, never as a standalone
invisible phase.

---

## M0 — Real start · **M**

Today a clean install cannot be logged into at all — the only account-creation path is the fixture
generator (Verified at runtime: empty-store login → 503 "the owner seeds the archive";
`routers/auth.py:55-58`). And with fixtures banned from the product, this slice removes that path
entirely.

**Build**
1. `busclient/bootstrap.py` + `POST /api/bootstrap` (valid only on an empty store): creates the
   store schema (shared DDL module with the test suite), the owner account, and the initial
   `show_profile` (show name — Arabic, of course, as content —, slug, id conventions). Journals
   `instance.bootstrapped`.
2. First-run wizard replacing the inert `SetupPage` (Verified inert: `SetupPage.tsx:8-12,54-74`):
   welcome → your account → your show → done. English chrome (O1). The login page's `seeded:false`
   branch routes here (branch exists — `LoginPage.tsx:32,91`).
3. **Remove every fixture path from the product**: `npm run fixtures` no longer targets the app's
   store (test suite only); `/api/health` and Today read real state (an empty providers/jobs world
   renders as "nothing configured yet", never as invented status — the degraded/empty framework
   already exists and is honest, Verified); the `evt-fixture-*` synthetic SSE heartbeat is deleted.
4. String-parity gate relaxed for new keys (new keys may be English-only during MVP — O1); the
   existing Arabic bundles are untouched.
5. Root-cause the login-redirect oddity (login 200 but no navigation — observed once in this
   audit). One-line note per O7: default bind stays as configured; security is explicitly not an
   MVP concern.

**Owner test (10 min):** fresh install → wizard → your show exists → Today is honestly empty — no
banner about any provider you never configured, no numbers you didn't create.
**Break it:** try to bootstrap twice (409); try to log in before bootstrap (routed to wizard).

## M1 — Past archive in · **L**

The heart of J1. The intake vertical already works end-to-end (Verified) — this slice adapts it to
the real document model and the real files.

**Build**
1. **Two-document model**: document role `research | script` is first-class (replaces the
   script/source/transcript triad; transcripts are gone per O5). The classifier proposes a role;
   the Pairing Bench confirms **role + episode** together; role is owner-correctable forever after.
2. **Episode spine, manual first**: create/edit/archive/restore episodes (title, number, season,
   date, stage) through decisions with real effects. Lifecycle states: `in-development`
   (research-only — a normal state, GAP-1) → `scripted` → `aired/linked`.
3. **Real-file matching**: filename/title-similarity suggestions against existing episodes
   (GAP-3 — the current `awk-e0*` regex, `app/src/lib/intake.ts:353`, matches nothing the owner
   actually has). Suggestions only; the bench confirms. Projector/event-map work needed by these
   corrections (claim/effect families, `claim.changed` emission) rides inside this slice.
4. **Arabic-normalized exact search** (GAP-6): hamza/alef/taa-marbuta/tashkeel normalization in
   the LIKE lane (`read_models/misc.py:205-274`) — testable against the season-1 corpus same-day.
5. **Minimal backup now** (GAP-9): one command tars store+journal+uploads; the real data being
   imported is the only copy.

**Owner test:** drop a folder of real season-1 files (research + scripts) into Intake → confirm/
correct roles and episode matches on the bench → episodes appear with their two documents → open
the Reader on both → search «انسان» and find «إنسان». Fix a wrong pairing; archive a duplicate
episode; restore it.
**Break it:** a corrupt docx (quarantine with reason); the same file twice (duplicate detection —
exists, Verified); a file that matches nothing (unmatched lane → manual pair).

## M2 — Keys + jobs · **M–L**

**Build**: credential vault (AES-GCM at rest, enter/mask/test/rotate in Settings — replacing the
read-only fiction; `ConnectionsPage.tsx:20-24` becomes a real form); provider registry (existing
`AnthropicProvider` + one OpenAI-compatible wire class covering DeepSeek/Ollama, chat + embeddings,
capability tiers fast/deep/embed; per-provider spend caps on the existing cap machinery,
`models.py:87-142` Verified); YouTube Data-API key + playlist config (playlist, not channel — the
show is a program on the shared AlarabyTube channel, `docs/PRODUCTION_SETUP.md:78-83` Verified;
GAP-7: OAuth/retention is post-MVP); **the job runner** (jobs table + worker thread, states
queued/running/succeeded/failed/cancelled, SSE progress, retry/cancel, stall watchdog) — built
here because the very next slice needs it visibly. Everything remains dormant-capable: no key,
honest "not configured" (O9 — keys arrive from the owner later).

**Owner test:** paste a key → "test connection" does a real call and shows the result → the key
never appears anywhere again (masked). Start a deliberately slow test job → watch progress →
cancel it → retry it.
**Break it:** paste a wrong key (named failure, recovery hint); kill the app mid-job (restart →
job marked failed honestly, retryable).

## M3 — YouTube spine + analytics in · **M–L**

**Build**: playlistItems fetch (**NEW** — the harvester has channel-level fetch only, Verified) +
`busclient/harvest.py` (**NEW** — referenced in the harvester docstring, never written, Verified):
persist videos/stats/comments with a HarvestBatch receipt; harvest as a job with progress and
quota/failure surfaces; **episode ↔ video linking**: auto-suggest by title/order against the
spine, owner confirms (same bench idiom); episodes gain `aired/linked` state; Audience pages
(videos, stats, comments) read only real harvested rows.

**Owner test (J1 completes here):** configure the show playlist → Harvest now → watch it run →
real videos with real stats and comments → episodes linked to their videos (fix any mis-link by
hand) → browse comments per video.
**Break it:** re-harvest (idempotent, no duplicates); harvest with quota exhausted (named failure
+ resume point); a video deleted upstream (marked, never silently dropped).

## M4 — Ask + memory · **L**

**Build**: `engine/memory.py` embeddings behind the provider boundary (Ollama local or hosted —
dormant-capable) + sqlite-vec index over documents/segments/claims/comments; index build/reindex
as jobs with visible progress and staleness banner; Ask gains retrieval mode (vector ∪ normalized
LIKE) with the existing citation contract (Verified shape: `read_models/ask.py`); without an embed
provider, Ask says so and falls back to exact search.

**Owner test:** "هل تحدثنا عن سد النهضة؟" — paraphrase, not exact words — returns cited passages
from real documents; click a citation → the Reader at the right place; break the index (delete it)
→ Ask says the index is missing and still answers via exact search.

## M5 — The new episode + composer · **L**

The heart of J2 — deliberately **manual-first** so the owner can write without any AI configured.

**Build**: "New episode" starts `in-development` with research only (no video, no script — normal,
GAP-1); attach/upload research to it; the composer — a real editor on the Draft tab wired to
`submitArtifact` (endpoint exists and is tested server-side; zero UI callers today — Verified,
`api.ts:219`) with autosave, explicit "save as v(N+1)", base-version 409 conflict flow, version
history + diff (both exist, read-only, Verified); deterministic gates run against the real draft;
**artifact export**: script as file (md/docx) + receipts sidecar, byte-identical re-export; after
airing, attach the YouTube link (from M3's harvest or by URL) → episode becomes `aired/linked`,
and by the script-as-aired law (GAP-4) its statements are thereafter treated as said on air.

**Owner test (J2 without AI):** create episode from research → read research in the Reader → write
the script in the composer → versions accumulate → run gates → export the script → attach the
video link after airing.
**Break it:** edit the same draft in two tabs (409 + merge, not silent loss); export twice
(identical bytes); try to attach the wrong video (unlink/relink freely — owner control).

## M6 — AI assist · **L–XL**

**Build**: NLP-01 implemented (claim extraction on its registered `deep` tier — `passes.py`
`MODEL_BACKED_PASSES`, Verified; spend-capped, schema-validated, malformed → degraded run, never
fake claims) run over the real archive as a job → the claims ledger becomes real with receipts;
GEN-01 (**new pass id**) grounded drafting with **two-scope retrieval** (this episode's research
first, the whole archive second — GAP-8; both scopes cited separately in the receipts); draft
born-cited (run id + provider + sources per assertion); owner edits/approves/rejects/retries —
rejected runs stay immutable, retry = new run; model-backed gate checks join the deterministic
ones. All of it waits honestly until the owner supplies keys (O9).

**Owner test:** "draft from research" on a new episode → read the draft with receipts → open a
Why panel on any assertion → the run + the exact research/archive passages → reject, retry,
edit, approve → run gates → export with receipts.
**Break it:** revoke the key mid-generation (named failure, no partial artifact pretending to be
complete); exhaust the spend cap (refusal before network — machinery exists, Verified).

## M7 — Analytics depth · **M–L**

Analytics is the point of the system (O2) — this slice turns the joined real data into insight.

**Build**: comment theme clustering (model-based, over M3's harvest) with receipts to actual
comments; **claim ↔ audience-reaction join** (OPP-1: per-statement comment response, joinable
because script-as-aired links claims to videos); **performance-by-topic** (OPP-2: entities/topics ×
video stats); research-vs-script diff, crude version (OPP-3); unused-research list (OPP-4) — the
ideas backlog that feeds the next J2. Planning/insight surfaces revive only as these real lanes
land (03's demote list shrinks accordingly).

**Owner test:** "what did the audience say when we said X" resolves to real comments; "which topics
perform" shows a real join; the unused-research list points at actual research passages.

## M8 — Operations · **M**

**Build**: real health aggregation (store/journal/jobs/providers/disk — replacing the fixture
`providers` table feed, Verified fake today at `/api/health`); real cost ledger from
`cost.recorded` events → `/ops/costs`; jobs history; full backup/restore UI on M1's minimal tar
(manifest + shas, restore drill, MacBook → Mac-mini migration runbook per 09 §4); structured logs
with an `/ops` tail. Remaining record-only verbs get their fate (wired / labeled / removed —
three-state rule).

**Owner test:** backup → wipe → restore → everything identical (counts shown); costs page equals
what the providers actually charged; every past job visible with outcome.

## M9 — Acceptance: the two journeys · **M**

Script J1 and J2 end-to-end as the acceptance suite (10 rewritten accordingly); axe + keyboard
pass on the new surfaces (wizard, composer, jobs, settings forms); the no-fixture integrity gate
(no synthetic rows can exist in the product; generator reachable only from tests); profile-leak
gate; bundle budget + route lazy-loading for the new heavy surfaces. Arabic QA = existing Arabic
untouched + content rendering verified; **no new Arabic chrome required** (O1 — parity returns as
post-MVP polish, 08).

---

## First implementation slice

**M0.** Unblocked, small, and it deletes the product's biggest falsehood (the fixture world) while
creating the first ownable thing (your show, your account, an honest empty product). First PR:
`busclient/bootstrap.py` + `POST /api/bootstrap` + tests, then the wizard.

## Effort summary

M0 M · M1 L · M2 M–L · M3 M–L · M4 L · M5 L · M6 L–XL · M7 M–L · M8 M · M9 M.
Serial ≈ 11–15 weeks; with M4/M5 and M7/M8 parallelized ≈ 8–10 (Inference; no calendar promise —
the repo's own estimation discipline, spec/15). The owner can meaningfully test from the end of
M1 onward — which is the point of this ordering.
