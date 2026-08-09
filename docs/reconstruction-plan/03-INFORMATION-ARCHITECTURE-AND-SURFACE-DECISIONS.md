# 03 — Information Architecture and Surface Decisions

Status: Proposal (verdicts and navigation), grounded in Verified audit facts from
`01-EVIDENCE-AND-GAP-AUDIT.md`. Route inventory is Verified against
`app/src/routes/router.tsx` (87 registered routes + the designed not-found component).

This document decides, route by route, what survives reconstruction, what gets rebuilt on
real backing, what merges, and what leaves the live build. It applies the master decisions
D-A…D-L and maps every surviving surface onto the owner-testable slices M0–M9 (doc 07, Rev 2).
Rev 2 (2026-07-25) absorbs the owner corrections: audience analytics is MVP-core (O2), no demo
mode exists anywhere (O6), transcripts are removed (O5), new surfaces ship English chrome (O1),
and the two owner journeys (O11) organize the document.

---

## 0. The two journeys (the organizing spine)

**Proposal (O11, doc 11).** Two named owner journeys anchor the plan; every surface verdict
below exists to serve one or both, and doc 07's M0–M9 order is their testing order.

**J1 — "I have past data."** The owner imports the past archive: research + script pairs for
every past episode (O4 — the two-document model), confirms or corrects document **role**
(`research | script`) and episode matches on the Pairing Bench (title-similarity suggestions,
owner confirms — GAP-3), links the show playlist so episodes attach to their videos, then
browses, searches (Arabic-normalized — GAP-6), asks with citations, and reads real analytics:
videos, stats, and comments in M3; mined insights in M7.
Surfaces: Intake suite → Pairing Bench → Episodes → Library/Reader → Search/Ask → Audience.

**J2 — "I received research and want to write a new script."** A new episode starts
research-only — no script, no YouTube link; a normal state, not an error (GAP-1). The owner
reads the research in the workspace/Reader, writes the script in the composer (M5) or requests
an AI draft grounded in two-scope retrieval (M6), runs the gates, exports the script, and —
after the episode airs — attaches the YouTube link, at which point the script's statements
count as aired (script-as-aired law, O5).
Surfaces: Episodes ("New episode") → workspace/Reader → composer Draft tab → gates → export →
video-link attach.

Every verdict in §4 answers: which journey does this surface serve, and when does its real
backing arrive?

---

## 1. Current information architecture (Verified)

The shell nav is a fixed nine-area rail (`app/src/components/AppShell.tsx:37-46`):

| # | Area | Entry route | Honest one-line status today |
|---|------|-------------|------------------------------|
| 1 | Today | `/today` | Real aggregate read; health strip shows FIXTURE provider outages as live |
| 2 | Episodes | `/episodes` | Real read surface over 100 fixture episodes; no way to create or edit one |
| 3 | Intake | `/intake` | The one real end-to-end vertical (upload→pair→quarantine→file) |
| 4 | Library | `/library` | Real read surfaces over the synthetic corpus; Reader and Why panels genuinely work |
| 5 | Audience | `/audience` | Fixture videos/comments; harvester can fetch but nothing persists (V6) |
| 6 | Planning | `/planning` | Fixture-only lane; no live write path anywhere |
| 7 | Bible | `/bible` | Fixture-seeded asset pages + four alias routes into Library |
| 8 | Ops | `/ops` | Displays fixture costs ($1,983.51), fixture runs, fixture backups as if real |
| 9 | Settings | `/settings` | Read-only by design (`ConnectionsPage.tsx:20-24`); no control plane exists (V4) |

Search is a header action, not a nav area (`AppLayout.tsx:129`). `/setup` exists but is
inert. Thirteen inline `NotBuiltYet` sections sit inside otherwise-rendered pages
(§4 notes each one).

The structural problem is not the route tree — it is disciplined, deep-linkable, and
spec-mapped. The problem is that **seven of nine areas display a fictional operation**
(V2/V3): the nav promises an operating product while only Intake, Decisions/Gates, and
comment-hide actually do anything.

---

## 2. Proposed MVP navigation (Proposal)

**MVP nav (8 areas):**

| # | Area | Entry route | Why it earns a nav slot |
|---|------|-------------|-------------------------|
| 1 | **Today** | `/today` | The operator's morning: what needs a decision, what ran overnight, real health |
| 2 | **Episodes** | `/episodes` | The production spine: create, track, gate, and (M5) draft episodes |
| 3 | **Intake** | `/intake` | The front door for the archive; already real, stays central |
| 4 | **Library** | `/library` | The canonical memory: docs, claims, entities, timeline, registry |
| 5 | **Search / Ask** | `/search` | Promoted from header-only action to a first-class area; gains retrieval mode in M4 |
| 6 | **Audience** | `/audience` | First-class, MVP-core (O2 — analytics is the point of the system): videos, stats, comments from M3; mined insights from M7 |
| 7 | **Ops** | `/ops` | Jobs, runs, health, costs, backups — all real after M2/M8 |
| 8 | **Settings** | `/settings` | The control plane: show profile, vault, providers, sources, spend |

**Hidden until their data lanes land:** Planning and Bible leave the nav entirely. Their
routes go **DORMANT** (§3, D-K) and return as read views once real data exists (post-MVP
order: planning revival → bible revival; audience mining itself moved INTO the MVP at M7 —
O2). The Bible's one *live* concern — "what does the show sound like" — moves into the Show
Profile editor at `/settings/show` (D-C.1, D-L), which becomes a real driving record rather
than a display table.

Nav rules (Proposal):
- **N-1** A nav area may not appear unless at least one surface behind it operates on real
  data or performs a real write. (Fails today for Audience, Planning, Bible, most of Ops.)
- **N-2** There is no demo mode (O6). The product renders real data only; the fixture
  generator lives exclusively in the automated test suite and has no product entry point.
- **N-3** Dormant routes remain *addressable* (deep links keep working — the route map's own
  rule, `router.tsx:8-9`) but are absent from MVP nav and sitemaps; they render their honest
  empty/dormant state — never synthetic rows — until their real data lane lands (M3–M7 for
  audience-adjacent lanes, post-MVP for the rest).
- **N-4** New and rebuilt surfaces ship **English chrome** during MVP (O1); existing Arabic
  surfaces stay untouched; content is always Arabic.

```mermaid
flowchart LR
  subgraph MVP_NAV["MVP nav"]
    T["Today"] --- E["Episodes"] --- I["Intake"] --- L["Library"]
    S["Search / Ask"] --- A["Audience"] --- O["Ops"] --- ST["Settings"]
  end
  subgraph DORMANT["Dormant until real data lanes land"]
    P["Planning"] --- B["Bible"] --- FL["Floor / Snapshots"]
  end
```

---

## 3. Verdict vocabulary

| Verdict | Meaning |
|---------|---------|
| **KEEP** | Works today (or is an honest read of the store); stays as-is, may gain features in a slice |
| **REBUILD** | The surface stays but its backing must become real — fixture display or read-only stub becomes a live write/read path |
| **CONSOLIDATE** | Merged into its canonical twin; alias route removed (redirect kept for link stability) |
| **DORMANT** | Fixture-fed surface with no real data lane yet (formerly "DEMOTE-TO-DEMO" — renamed because no demo mode exists, O6); leaves the MVP nav, renders nothing synthetic, stays addressable in its honest empty state, and wakes as its real data lane lands (M3–M7 for audience-adjacent lanes, post-MVP for the rest) |
| **REMOVE** | Removed entirely — **exactly one route earns this**: `/library/transcripts` (O5 — no transcription, ever; the script is the aired text, so a transcript collection can never fill) |
| **ADD** | New capability, mostly landing on existing routes (§5) |

Current-state labels (from the audit): **real** (live pipeline can produce what it shows),
**fixture-display** (renders fine but only the synthetic corpus can populate it),
**placeholder** (inline `NotBuiltYet` section), **inert** (renders nothing actionable).

---

## 4. Page-by-page decisions (all 87 routes)

Slice column = where the verdict is executed (M0–M9, doc 07 Rev 2). Reasons are tied to a
user job serving journey J1 or J2 (§0).

### 4.1 Global surfaces

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/login` | real — but a clean install cannot log in at all (`auth.py:55-58`, runtime-verified) | KEEP | Signing in must work on an EMPTY store: gains the "no store yet → first-run wizard" branch; full auth stays deliberately last, without ceremony (O7, D-J) | M0 |
| `/` (redirect → `/today`) | real | KEEP | Stable front door | — |
| `/today` | real aggregate, but health strip and counts surface fixture state as live (§1 audit) | KEEP | "What needs me this morning" — content becomes trustworthy as the fixture feed is removed entirely (O6, M0) and health reads real state (M8) | M0/M8 |
| `/search` | real — SQL LIKE over the store (`misc.py:205-274`); Ask mode is LIKE over claims with citations (`ask.py:29-73`) | KEEP | "Find the thing / ask the archive"; gains Arabic-normalized exact search in M1 (GAP-6) and retrieval mode with citations in M4, LIKE stays as the fallback lane (D-F) | M1/M4 |
| `/activity` | real read of the journal (fixture events dominate the corpus) | KEEP | "What happened while I was away" — becomes fully trustworthy once no fixture events exist (O6, M0) and the journal is canonical (projector — rides inside M1) | M0/M1 |
| `/setup` | **inert** (renders nothing actionable) | REBUILD | Becomes the M0 first-run wizard: owner account + show profile + id prefix through the write door on an empty store (English chrome, O1; D-A; ADD-1 lands here) | M0 |
| `/decisions` | real — the Decision Queue and ceremonies work | KEEP | "What needs my signature"; the queue is the product's spine | — |
| `/decisions/$decisionId` | real, with a caveat: 8 of the 16 verbs sign a record and change nothing (`busclient/actions.py:26-54,65-219`) | KEEP | Ceremony surface stays; the *verbs* gain real effects (claim effects in M1, rerun/retry/cancel in M2, remaining verbs' fate in M8) and until then must say so on the card | M1/M2/M8 |
| `/help` | real | KEEP | Self-serve answers; refreshed content in the acceptance pass | M9 |
| `/dev/stories` | real (dev/test harness) | KEEP | Visual-regression and axe matrix; explicitly dev-only, stays out of all navs (D-K) | — |
| *(not-found component)* | real, bilingual, keeps the shell (`router.tsx:931-934`) | KEEP | A designed dead-end beats a torn-down shell | — |

### 4.2 Episodes (the production spine)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/episodes` | fixture-display — real table code, but no live path creates an episode | KEEP | "See the season at a glance"; gains create/edit/archive/restore with lifecycle `in-development → scripted → aired/linked` (O4/GAP-1, M1) + YouTube spine seeding (M3) | M1/M3 |
| `/episodes/board` | fixture-display (same page, board layout) | KEEP | Same data, kanban framing for pipeline state | M1 |
| `/episodes/$ep` | fixture-display | KEEP | The episode's identity page — shows its two documents (research + script, O4) and its lifecycle state; 16 links across Today/Activity/Episodes land here | M1 |
| `/episodes/$ep/gates` | real ceremony surface (gate hard-set decisions work) | KEEP | "Is this episode allowed out the door" — gates run against real drafts after M5 | M5 |
| `/episodes/$ep/workspace` | fixture-display and explicitly a READ surface (`WorkspacePage.tsx:11-14`); `submitArtifact` exists server-side and in `api.ts:219` with ZERO UI call sites (V7) | REBUILD | The writing room must write: draft editor (M5), 409 supersede flow, AI drafting born-cited (M6) (D-G; ADD-2 lands on the Draft tab) | M5/M6 |
| `/episodes/$ep/draft` | fixture-display (forces the Draft tab; Gate Board "fix it" targets it) | REBUILD | Becomes the composer deep-link; "fix it" finally lands somewhere that can fix it | M5 |

### 4.3 Intake (the real vertical — protect it)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/intake` | real | KEEP | "What's in flight at the front door" | — |
| `/intake/upload` | real (preflight, chunking, watchdog, resume/retry — V12) | KEEP | Getting the archive in; the single best-built surface in the product | — |
| `/intake/batches` | real | KEEP | Batch receipts list | — |
| `/intake/batches/$batchId` | real ("the receipt and the progress view — safe to close") | KEEP | Receipt + progress; the pattern the M2 jobs UI should copy | — |
| `/intake/pairing` | real | KEEP | Pair documents to episodes — core filing job; the bench gains role confirmation (research vs script, O4/GAP-2) and title-similarity suggestions against the episode spine (GAP-3) | M1 |
| `/intake/quarantine` | real | KEEP | Held items queue | — |
| `/intake/quarantine/$itemId` | real | KEEP | Resolve one held item; the `awk-` id regex it relies on (`lib/intake.ts:353`, D-L) is replaced by title-similarity matching (GAP-3) | M1 |

### 4.4 Library (canonical memory — keep the homes, remove the fiction)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/library` | real front page over fixture tiles | KEEP | The memory's front door; shows only real-data tiles (O6) | M0 |
| `/library/about` | real explainer page | KEEP | "Why not just ChatGPT?" — the pitch page; stays | — |
| `/library/doc/$docId` (Reader) | real (versioned, `#seg_ref` anchors — the receipt chain's "line" hop) | KEEP | Reading the actual archive; the destination of every Why panel | — |
| `/library/scripts` | fixture-display (real component; corpus is synthetic) | KEEP | Filed scripts collection — the script half of the two-document model (O4); fills with real docs as intake is used | — |
| `/library/sources` | fixture-display | KEEP | Filed research collection — under the two-document model (O4) this is the research role's home | M1 |
| `/library/transcripts` | fixture-display | REMOVE | No transcription, ever (O5): the script IS the aired text, so a transcript collection can never fill. Route removed; the filed collections are research + scripts (O4) | M1 |
| `/library/claims` | real lane + fixture corpus — NLP-05/06 write real claims at intake (`busclient/analysis.py`) | KEEP | "What does the archive claim" — the flagship list; the fixture corpus is gone from the product (O6), so it fills for real via intake passes | M0 |
| `/library/claims/$claimId` | real + placeholder — inline `NotBuiltYet` at `ClaimPage:253` | KEEP | One claim's home with provenance; gains the claim-correction/supersede effect (D-H — rides inside M1) | M1 |
| `/library/entities` | fixture-display | KEEP | Who/what the archive knows; fills via curation and model extraction (M6) | M6/M8 |
| `/library/entities/$slug` | fixture-display + placeholder (`EntityPage:353`) | KEEP | One entity's home; merge-entities decision gains a real effect (verbs' fate, M8) | M8 |
| `/library/registry` | fixture-display | KEEP | Curated registry (promises, positions, rulings); curation verbs become real (M8) | M8 |
| `/library/registry/$entryId` | fixture-display + placeholder (`RegistryEntryPage:181`) | KEEP | One registry entry's home | M8 |
| `/library/timeline` | fixture-display — but the date lane (NLP-05) is one of only two real passes | KEEP | "When did things happen"; populated by the real date pass over real docs | — |
| `/library/timeline/$eventId` | fixture-display + placeholder (`TimelineEventPage:207`) | KEEP | One event's home with provenance | — |
| `/library/floor` | fixture-display, fixture-only lane | DORMANT | Cutting-room floor has no live producer; returns post-MVP when real drafts generate real cuts (D-K) | post-MVP |
| `/library/snapshots` | fixture-display + placeholder (`SnapshotsPage:89`); no capture machinery exists | DORMANT | Web-snapshot receipts without a capturer are fiction; returns with a real capture job (D-K) | post-MVP |
| `/library/snapshots/$snapshotId` | fixture-display + placeholder (`SnapshotPage:209`) | DORMANT | Follows its list page | post-MVP |
| `/library/comments` | fixture-display + placeholder (`CommentsPage:174`); comment-hide is a real write | REBUILD | The comments projection stays (hide/unhide already works) but its feed must come from real harvest, not the 50k synthetic comments | M3 |

### 4.5 Audience (MVP-core — analytics is the point of the system, O2)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/audience` | fixture-display; harvester fetches but `busclient.harvest` does not exist (V6) | REBUILD | Channel overview over REAL harvested stats; first-class MVP nav area (O2 — owner decision #5 answered: fully in) | M3 |
| `/audience/videos` | fixture-display | REBUILD | Real video list from harvest persistence | M3 |
| `/audience/videos/$videoId` | fixture-display | REBUILD | One video's stats + its comments | M3 |
| `/audience/comments` | fixture-display (same CommentsPage projection) | REBUILD | Same object as `/library/comments` (IA-1) — one component, real feed | M3 |
| `/audience/insights` | fixture-display; miner/canon/what-works matrix are fixture catalog only | REBUILD | Mined insights become real **inside the MVP** in M7 (O2): comment theme clustering, claim ↔ audience-reaction join (OPP-1), performance-by-topic (OPP-2) — over the real harvest, with receipts | M7 |

Source-scoping note: the real show is a *program on the shared AlarabyTube channel*
(`docs/PRODUCTION_SETUP.md:78-83`) — harvesting the channel would pull all of AlarabyTube, so
**playlist-scoped harvest is the correct default**, and the playlistItems fetch is NEW code (the
current harvester has channel-level fetch only, `fetch_recent_video_ids`).

### 4.6 Planning (dormant until real data exists)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/planning` | fixture-display | DORMANT | Topic pool has no live write path or signal source; planning revival is post-MVP (D-K) — its honest seed is M7's unused-research list (OPP-4/OPP-5) | post-MVP |
| `/planning/pool` | fixture-display | DORMANT | Follows the suite | post-MVP |
| `/planning/pool/$candId` | fixture-display | DORMANT | Follows the suite | post-MVP |
| `/planning/coverage` | fixture-display | DORMANT | Coverage map returns when there is real coverage to map | post-MVP |
| `/planning/signals` | fixture-display | DORMANT | Signal feeds have no live fetcher | post-MVP |

### 4.7 Bible (aliases consolidated; assets dormant; the live concern moves to Settings → Show)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/bible` | fixture-display over seeded display tables (`bible_lexicon.py:459` — `show_profile` is a 9-row display table, not a driving manifest) | DORMANT | The Bible as a 12-asset suite is post-MVP; its one live job — defining the show's voice — moves to the real Show Profile editor (D-C.1, D-L) | post-MVP |
| `/bible/dna` | fixture-display | DORMANT | No live producer or editor | post-MVP |
| `/bible/fingerprint` | fixture-display | DORMANT | Same | post-MVP |
| `/bible/lexicon` | fixture-display | DORMANT | Same; GATE-VOX question text ("Does it sound like Mustafa?", `vocabulary.json:582`) moves to the profile pack, owner-editable (D-L, O8) | post-MVP |
| `/bible/audience` | fixture-display | DORMANT | Same | post-MVP |
| `/bible/avoidance` | fixture-display | DORMANT | Same | post-MVP |
| `/bible/craft` | fixture-display | DORMANT | Same | post-MVP |
| `/bible/preferences` | fixture-display | DORMANT | Same | post-MVP |
| `/bible/bundles` | fixture-display | DORMANT | Same | post-MVP |
| `/bible/ledger` | alias of `/library/claims` (same component, same endpoint) | CONSOLIDATE | One object, one home (IA-1); alias removed, redirect kept for old links | M0 |
| `/bible/entities` | alias of `/library/entities` | CONSOLIDATE | Same | M0 |
| `/bible/registry` | alias of `/library/registry` | CONSOLIDATE | Same | M0 |
| `/bible/floor` | alias of `/library/floor` (whose target itself goes dormant) | CONSOLIDATE | Alias removed; canonical target stays dormant until its lane lands | M0 |
| `/bible/coverage` | alias of `/planning/coverage` | CONSOLIDATE | Alias removed; target dormant with the planning suite | M0 |

### 4.8 Ops (the area with the biggest honesty gap)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/ops` | fixture-display + **two** placeholders (`OpsOverviewPage:122` ×2); shows fixture "$1,983.51", "24 running", "backup: done" as if real (§1 audit) | REBUILD | The operator's cockpit must never lie: real job queue, real health, real spend, real last-backup (D-I; ADD-3 queue widget lands here) | M2/M8 |
| `/ops/runs` | fixture-display — 4k synthetic runs; no background-job machinery exists (V8) | REBUILD | Becomes the jobs UI over the real `jobs` table (D-D); "what is running, what failed, retry it" | M2 |
| `/ops/runs/$runId` | fixture-display + placeholder (`RunPage:202`) | REBUILD | One run's receipt with real progress via the existing SSE spine; retry/cancel become REAL verbs | M2 |
| `/ops/passes` | real page over a mostly-aspirational catalog — only NLP-05/06 exist as code (V5) | KEEP | Pass catalog; lists registered passes only — the ~100-pass architecture catalog stays documentation, never rendered as capability (O6) | M2 |
| `/ops/passes/$passId` | same | KEEP | One pass's spec + its real runs | M2 |
| `/ops/journal` | real read of a real append-only journal (fixture corpus includes 5,000 `claim.changed` events the API never emits — V11) | KEEP | The audit trail; event-map drift is fixed and the journal becomes canonical with a projector + `/api/ops/rebuild-state` — work that rides inside M1 | M1 |
| `/ops/health` | fixture-display + placeholder (`HealthPage:138`); serves the FIXTURE `providers` table while `/api/engine/status` is the only honest endpoint | REBUILD | "Is my system actually OK" — real health only: engine + store + jobs + disk (O6, D-I) | M0/M8 |
| `/ops/costs` | fixture-display (fixture cost ledger) | REBUILD | Real spend ledger from real `cost.recorded` events + spend caps (D-C.5); money is the one number that must never be fictional | M8 |
| `/ops/backups` | fixture-display + placeholder (`BackupsPage:67`); zero backup code exists (V8) | REBUILD | Real `sqlite3 .backup` + journal + originals → tar with manifest; minimal one-command tar from M1 (GAP-9), restore as a verified drill in M8 (D-I; ADD-5 lands here) | M1/M8 |
| `/ops/runbook` | real content page | KEEP | The operator's manual; rewritten for the real system in the acceptance pass | M9 |

Note: `/ops/campaigns`, `/ops/schedule`, `/ops/quality`, `/ops/metrics`,
`/ops/corrections` exist only in spec/03's route map — they were never in this router,
and **no API stubs exist for them either**: the honest-501 registry is empty
(`api/deewan_api/routers/stubs.py` — "This list is now empty"). No work is required for
these five routes.

### 4.9 Settings (from read-only museum to real control plane)

| Route | Current state | Verdict | Reason (user job) | Slice |
|-------|--------------|---------|-------------------|-------|
| `/settings` | real index | KEEP | Control-plane front door; reorganized around the real editors below (English chrome, O1) | M2 |
| `/settings/appearance` | real (client-side theme/density/direction) | KEEP | Works today; nothing to do | — |
| `/settings/profile` | real (reads the actual session) | KEEP | "Who am I, what may I sign, sign out" | — |
| `/settings/people` | real read, owner-gated + placeholder (`PeoplePage:126`) | REBUILD | People management becomes real: add/deactivate user, authority change — through the write door (D-H); authority assignments owner-editable (O8) | M8 |
| `/settings/notifications` | fixture-display (quiet-hours read of config) | KEEP | Honest read surface; write path rides the config-change effect (verbs' fate, M8); Telegram delivery stays post-MVP (D-K) | M8 |
| `/settings/gates` | fixture-display, GET-only by design (V4); `config-change` signs a record and changes nothing | REBUILD | Editing gate thresholds — and gate question text (O8) — must actually change gate behavior: config-change gains its projector-applied effect (D-B) | M8 |
| `/settings/schedule` | fixture-display, GET-only (same ConfigPage component) | REBUILD | Cadence config with a real effect | M8 |
| `/settings/recommendation` | fixture-display, GET-only; its consumer (planning/recommendation lane) is deferred | DORMANT | An editor for a lane that does not run is a lie; returns with planning revival | post-MVP |
| `/settings/routing` | fixture-display (model routing lanes) | REBUILD | Routing becomes real once the provider registry exists: which provider/tier serves fast/deep/embed (D-C.3) | M2 |
| `/settings/show` | fixture-display (`show_profile` display table) | REBUILD | Becomes THE driving record: show name, id prefix, voice facts, GATE-VOX text — all owner-editable (O8); written by the M0 wizard, de-hardcoded in M1 (D-C.1, D-L) | M0/M1 |
| `/settings/connections` | fixture-display, read-only by design (`ConnectionsPage.tsx:20-24`); fake OAuth rows with masked keys ("····0325") | REBUILD | The named control-plane surface: credential vault (enter/mask/test/rotate/revoke), provider registry, YouTube sources (D-C.2-4; ADD-4 lands here) | M2 |
| `/settings/feeds` | fixture-display over seeded feeds table | DORMANT | Feeds exist to feed planning signals; deferred with the planning suite | post-MVP |

### 4.10 Verdict tally (all 87 routes accounted for)

| Verdict | Count | Routes |
|---------|-------|--------|
| KEEP | 41 | Global 9 (incl. `/decisions` pair; not-found component extra), Episodes 4, Intake 7, Library 13, Ops 4, Settings 4 |
| REBUILD | 21 | `/setup`, workspace + draft, `/library/comments`, Audience 5 (incl. `/audience/insights` — MVP-core, O2), Ops 6, Settings 6 |
| DORMANT | 19 | floor, snapshots ×2, Planning 5, Bible assets 9, `/settings/recommendation`, `/settings/feeds` |
| CONSOLIDATE | 5 | `/bible/ledger`, `/bible/entities`, `/bible/registry`, `/bible/floor`, `/bible/coverage` |
| REMOVE | 1 | `/library/transcripts` — no transcription ever (O5); the script is the aired text |

The 13 inline `NotBuiltYet` placements resolve as follows: **built real** in their slice —
`ClaimPage:253`, `TimelineEventPage:207` (M1, as real intake data and the claim-correction
effect land), `CommentsPage:174` (M3), `HealthPage:138` (M0/M8), `OpsOverviewPage:122` ×2
(M2/M8), `RunPage:202` (M2), `BackupsPage:67` (M1/M8), `PeoplePage:126`, `EntityPage:353`,
`RegistryEntryPage:181` (M8, with the people/curation verbs); **dormant with their page** —
`SnapshotsPage:89`, `SnapshotPage:209` (post-MVP). `SetupPage` (inert) is rebuilt as the M0
wizard.

---

## 5. ADD list (new capability, minimal route sprawl)

Deliberate principle: additions land on existing addresses wherever the address already
promised the capability. All new surfaces ship English chrome during MVP (O1); existing Arabic
surfaces stay untouched; content is always Arabic.

| # | Addition | Where it lands | Slice |
|---|----------|----------------|-------|
| ADD-1 | **First-run wizard that provisions** — owner account + show profile + id prefix through a bootstrap endpoint valid only on an empty store (D-A); no key entry required — model keys arrive from the owner later (O9, M2) | `/setup` (rebuilt from inert); `/login` branches to it when `store_present:false` | M0 |
| ADD-2 | **Composer** — draft editor wiring `submitArtifact` (`api.ts:219`), base-version 409 supersede flow (M5); AI drafting born-cited with run id + two-scope retrieved sources (M6, GAP-8) (D-G) | `/episodes/$ep/workspace?tab=draft` and `/episodes/$ep/draft` | M5/M6 |
| ADD-3 | **Jobs UI** — queue/progress/retry/cancel over the real `jobs` table and SSE spine (D-D); models itself on the intake batch receipt page | `/ops/runs` (+ queue widget on `/ops`) | M2 |
| ADD-4 | **Vault + provider settings** — encrypted credential entry/mask/test/rotate/revoke; provider registry with fast/deep/embed tiers; YouTube sources (D-C.2-4) | `/settings/connections` (tabs), `/settings/routing` | M2 |
| ADD-5 | **Backup / restore** — minimal one-command tar from M1 (GAP-9); run backup now, verify, restore drill, export/import for Mac-mini migration (D-I) in M8 | `/ops/backups` | M1/M8 |
| ADD-6 | ~~Demo-mode banner chip~~ — **withdrawn** (O6: no demo mode exists; the product contains only real data, so there is nothing to label) | — | — |
| ADD-7 | **Artifact export control** — export an approved draft as a file (md/docx) + receipts sidecar (run ids, sources, decisions, shas), byte-identical re-export (acceptance row 13, doc 10) | Workspace Draft tab (`/episodes/$ep/workspace?tab=draft`) and Reader (`/library/doc/$docId`) | M5 |

---

## 6. Surface walkthroughs (Proposal — serving the two journeys of §0)

Every walkthrough below is expressed in surfaces that exist after reconstruction. Together
they touch every surviving live surface at least once — the test that the MVP nav is
complete. W1–W2 and W5a compose journey **J1**; W4 is the heart of journey **J2**; W3 and
W5 serve both.

### W1 — First-run provisioning (M0)
> A fresh install on the Mac mini becomes a working, empty, honest system in minutes.

`/login` (empty-store branch) → `/setup` wizard: create owner → name the show (id prefix
derived from slug, D-L) → land on `/today` in its **empty state** ("no episodes yet —
create one, or upload your archive"). No fixture generator involved (O6); no key entry —
model keys arrive from the owner later (O9); `/ops/health` already reads real state.

Surfaces: `/login`, `/setup`, `/today`, `/ops/health`; `/settings/show` holds what the wizard wrote.

### W2 — Get the archive in (M1 — the heart of J1's import half)
> Upload the season's research + script pairs, pair them to episodes, resolve holds, correct mistakes.

`/intake/upload` → batch receipt `/intake/batches/$batchId` (safe to close; progress on
return) → `/intake/pairing` (bench confirms role — research vs script — and episode
together, with title-similarity suggestions; GAP-2/GAP-3) → `/intake/quarantine` +
`/intake/quarantine/$itemId` → filed doc readable at `/library/doc/$docId` → mistakes
corrected via re-classify/re-pair decisions at `/decisions/$decisionId` (already real) and
episode-metadata edit (M1). NLP-05/06 run at intake and populate `/library/claims` and
`/library/timeline` for real.

Surfaces: Intake suite (7), Reader, `/decisions`, `/library/claims`, `/library/timeline`.

### W3 — Ask the archive (M4)
> "What did we say about X, and where exactly?"

`/search` in objects mode (Arabic-normalized LIKE, instant — GAP-6, M1) or Ask mode with
retrieval (M4: embeddings + sqlite-vec, citations mandatory) → hit lands on the object home —
`/library/claims/$claimId`, `/library/entities/$slug`, `/library/registry/$entryId`,
`/library/timeline/$eventId` — → Why panel → `/library/doc/$docId#seg_ref` for the exact
line. LIKE remains the fallback lane when no embedding provider is configured
(dormant-capable, D-F, O9).

Surfaces: `/search`, all four Library object homes, Reader, `/library/about` (the pitch
for why this beats a chatbot).

### W4 — Draft an episode with AI and gates (M1 + M5/M6 — journey J2)
> From "new episode with research only" to a gate-passed, exported script with receipts.

`/episodes` → New episode, research-only — a normal state (M1, GAP-1) → `/episodes/$ep` →
`/episodes/$ep/workspace` districts (brief, treatments — real read tabs already) → Draft
tab composer (ADD-2): write by hand (M5) or "draft grounded in two-scope retrieval" (M6) —
every generated artifact carries run id + sources, episode research cited separately from
archive context (GAP-8), spend-capped → approve/edit/reject/retry → `/episodes/$ep/gates`:
gates evaluate the REAL draft; "fix it" links to `/episodes/$ep/draft` which can now
actually fix it → gate hard-set ceremony at `/decisions/$decisionId` → export the script
(ADD-7) → after airing, attach the YouTube link — the episode becomes `aired/linked` and
its statements count as aired (O5). Voice gate reads its question from the show profile —
owner-editable text, not a frozen fixture string (D-L, O8).

Surfaces: `/episodes` (+board), `/episodes/$ep`, workspace + draft, gates board,
`/decisions`, `/settings/show` (the voice/profile source), `/ops/runs` (the drafting run's receipt).

### W5 — Run the operation (M2 + M8, ongoing)
> The weekly owner-operator loop: is it healthy, what did it cost, is it backed up?

`/today` (real health strip, real queue counts) → `/ops` cockpit → `/ops/runs` jobs UI
(retry/cancel real; failures link to problem+json recovery hints, V12) →
`/ops/health` (engine + store + jobs + disk — nothing fixture) → `/ops/costs` (real
ledger vs spend limit) → `/ops/backups` (run now / verify / restore drill) →
`/ops/journal` + `/activity` for "what happened" → `/settings/connections` to test or
rotate a credential → `/ops/runbook` when something is on fire.

Surfaces: entire Ops suite, `/today`, `/activity`, `/settings/connections`.

### W5a — Harvest the audience (M3 — analytics is core, O2; completes J1)
`/settings/connections` (add the show playlist) → "Harvest now" → job progress in
`/ops/runs` → `/audience` overview → `/audience/videos/$videoId` → `/audience/comments`
(hide/unhide already real) → episodes linked to their videos (auto-suggest, owner
confirms). Mined insights land in M7 (`/audience/insights`), still inside the MVP.

---

## 7. Purpose of every remaining live surface (one line each)

**Today** — `/today`: the morning brief; decisions waiting, jobs running, real health.
**Episodes** — `/episodes` (+`/board`): season spine, list and kanban; `/episodes/$ep`:
one episode's identity and status; `.../gates`: the quality gate board; `.../workspace`
(+`/draft`): the writing room, now able to write.
**Intake** — `/intake`: front-door status; `/upload`: get files in safely; `/batches`
(+detail): receipts and progress; `/pairing`: attach docs to episodes; `/quarantine`
(+detail): resolve held items.
**Library** — `/library`: memory front door; `/about`: what Deewan is; `/doc/$id`: the
Reader, ground truth with line anchors; `/scripts`, `/sources`: the two filed collections —
scripts and research documents (O4; transcripts removed per O5); `/claims` (+detail): what
the archive asserts, with provenance;
`/entities` (+detail): who and what it knows; `/registry` (+detail): curated promises and
positions; `/timeline` (+detail): when things happened; `/comments`: the audience's words,
moderated.
**Search / Ask** — `/search`: find any object by name/id; Ask mode: question in, cited
answer out.
**Audience** (MVP-core, O2) — `/audience`: channel overview; `/videos` (+detail): per-video
stats; `/comments`: same comment object, audience framing; `/insights`: mined themes,
claim ↔ reaction joins, performance-by-topic (M7).
**Ops** — `/ops`: the cockpit; `/runs` (+detail): jobs with retry/cancel; `/passes`
(+detail): what each analysis pass is and did; `/journal`: the append-only truth;
`/health`: real system state; `/costs`: real money; `/backups`: real safety; `/runbook`:
what to do when it breaks.
**Settings** — `/settings`: control-plane index; `/appearance`: theme/density/direction;
`/profile`: your session and authority; `/people`: manage the team; `/notifications`:
quiet hours; `/gates`, `/schedule`: config with real effects; `/routing`: which model does
what; `/show`: the show's driving manifest; `/connections`: vault, providers, sources.
**Everywhere** — `/decisions` (+detail): the signature queue; `/activity`: what happened;
`/help`: self-serve; `/setup`: runs once, then redirects; `/dev/stories`: dev-only harness.

Dormant (addressable in their honest empty state, absent from MVP nav — N-3): Planning
suite (5), Bible assets (9), floor, snapshots (2), `/settings/recommendation`,
`/settings/feeds`. None renders anything synthetic — there is no demo mode (O6). Audience
insights is deliberately NOT on this list: it ships inside the MVP at M7 (O2).
