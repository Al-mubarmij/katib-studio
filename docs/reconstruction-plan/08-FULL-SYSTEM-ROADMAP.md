# 08 — Full System Roadmap (Post-MVP)

> Part of the Deewan reconstruction plan (`docs/reconstruction-plan/`). This document sequences
> everything **after** the MVP boundary defined in `07-WORKING-MVP-EXECUTION-PLAN.md` (slices
> M0–M9). **Rev 2** (2026-07-25, after owner corrections): audience analytics moved **into** the
> MVP (O2 — basic analytics in M3, mined insights in M7), so the old "P1 audience mining" lane
> dissolved and the post-MVP sequence now starts from the second-order opportunities mapped in
> `11-SECOND-ORDER-OPPORTUNITIES-AND-GAPS.md`. Everything here is **Proposal** unless explicitly
> marked Verified. Operational doctrine referenced here is documented in
> `09-FAILURE-RECOVERY-AND-OPERATIONS.md`.

---

## 1. Scope and reading rules

- **A capability is not "done" until its proof gate passes.** Every committed item below names a
  concrete, observable gate — a thing that renders, replays, or verifies against real data. There
  is no fixture or demo data anywhere in the product (O6), so every gate runs against the owner's
  real corpus by construction.
- **Two lanes, never blurred:**
  - **COMMITTED** (§4): the post-MVP sequence the plan stands behind, in order.
  - **OPTIONAL adjacent territory** (§6): the twelve frontiers from `DEEWANADJACENTTERRITORY.md`.
    None is committed. Two near-free *compatibility constraints* derived from them are kept (§7).
- **Ordering is a decision, not just a dependency artifact.** The graph in §3 shows hard
  dependencies (solid arrows) separately from adopted sequencing (dotted arrows). Where sequencing
  is stricter than dependency — most visibly authentication (§5) — the reasons are stated.
- Every slice inherits the MVP execution laws from 07: real write path through the single write
  door, provenance trail on every computed value, verification test, no fake controls, honest
  dormancy. New-surface chrome is English during the MVP with existing Arabic untouched and
  content always Arabic (O1) — full chrome parity returns as its own committed lane (P6).

## 2. Where the MVP leaves the system (entry state)

At M9 acceptance (see 07), the system is: fresh-install bootstrappable with **no fixture path
anywhere in the product** (M0); holding the real past archive under the two-document model —
research + script per episode — with owner corrections, title-similarity pairing, and
Arabic-normalized exact search (M1); owner-provisionable via vault + provider registry and running
real jobs (M2); harvesting the show playlist with episodes linked to videos and **basic analytics
live** — real stats and comments browsable (M3, per O2); semantically searchable with
retrieval-grounded Ask (M4); able to write, version, and export scripts through the composer (M5);
able to draft with two-scope receipts (M6); surfacing the first **mined insights** — claim ↔
audience-reaction join, performance-by-topic, crude research-vs-script diff, unused-research list
(M7); and operationally honest — real health, costs, backup/restore (M8). The auth stub remains
until the exposure milestone, by owner decision (O7).

What the MVP deliberately does **not** deliver — and this roadmap does: the full semantic
research-vs-script diff, corpus-wide research mining, demand-aware planning, the continuity guard,
OAuth-scoped retention analytics, bilingual chrome parity for the new surfaces, bible/registry
revival, the closed flywheel, egress, multi-show, real authentication, and exposure. The biggest
change from the first draft: audience analytics is **no longer post-MVP** — the owner ruled it
core ("it's kind of the point of the system", O2), so what remains here is analytics *depth built
on analytics already running*, not analytics deferred.

## 3. Dependency graph — MVP slices to post-MVP capabilities

```mermaid
flowchart LR
  subgraph MVP["MVP slices — see 07"]
    M0["M0 real start"]
    M1["M1 past archive in"]
    M2["M2 keys + jobs"]
    M3["M3 YouTube spine + analytics"]
    M4["M4 ask + memory"]
    M5["M5 new episode + composer"]
    M6["M6 AI assist"]
    M7["M7 analytics depth"]
    M8["M8 operations + backup"]
    M9["M9 acceptance: J1 + J2"]
  end
  subgraph POST["Post-MVP committed sequence"]
    P1["P1 research-vs-script diff, semantic"]
    P2["P2 unused-research miner"]
    P3["P3 demand-aware planning"]
    P4["P4 continuity guard"]
    P5["P5 YouTube OAuth + retention"]
    P6["P6 bilingual chrome parity"]
    P7["P7 bible revival"]
    P8["P8 flywheel: predict-retro-calibrate"]
    P9["P9 egress: Telegram, exports, MCP"]
    P10["P10 multi-show"]
    P11["P11 authentication"]
    P12["P12 public / multi-user exposure"]
  end
  M1 --> P1
  M4 --> P1
  P1 --> P2
  M6 --> P2
  M7 --> P3
  P2 --> P3
  M4 --> P4
  M6 --> P4
  M2 --> P5
  M3 --> P5
  M9 --> P6
  M1 --> P7
  M4 --> P7
  M1 --> P8
  M6 --> P8
  P3 --> P8
  M1 --> P9
  M6 --> P9
  M8 --> P9
  M0 --> P10
  M2 --> P10
  M9 -.-> P1
  P3 -.-> P4
  P4 -.-> P5
  P5 -.-> P6
  P6 -.-> P7
  P7 -.-> P8
  P8 -.-> P9
  P9 -.-> P10
  P10 -.-> P11
  P11 --> P12
  M8 --> P12
```

Solid arrows are hard prerequisites; dotted arrows are the adopted order where dependency alone
would permit parallelism. P11 → P12 is the one ordering that is also an absolute dependency: no
exposure without auth.

## 4. Committed post-MVP sequence

The first six lanes come straight from the second-order analysis (doc 11): they are the cheapest
high-value combinations of things the MVP already builds, ordered by value to the owner's stated
purpose — analytics.

### P1 · Research-vs-script diff — full semantic version (OPP-3)
- **What.** M7 ships the crude exact-match diff; this lane upgrades it with semantic alignment
  (M4 embeddings): per episode, which research points survived into the script and which were
  dropped — including paraphrased survivals that share no keywords. Editorial memory nobody else
  has, and the substrate P2 mines.
- **Depends on.** M1 (two-document model), M4 (semantic memory), M7 (crude baseline).
- **Proof gate.** For a real episode, the diff view shows a research point matched to its
  paraphrased script passage sharing no keywords with it — proof the alignment is semantic, not
  string matching; every alignment resolves a Why panel to the exact research and script passages;
  with the index absent, the crude exact-match lane still renders, labeled as such.

### P2 · Unused-research miner (OPP-4) — if not already landed in M7
- **What.** M7 ships a first unused-research list; this lane (skipped if M7's version already
  satisfies the gate) makes it corpus-wide, semantic, and ranked: research items that never
  appeared in any script, across all seasons — a ready-made ideas backlog with receipts to the
  original research documents, feeding directly into J2 (the new-episode journey starts from
  exactly this pool).
- **Depends on.** P1 (alignment), M6 (claims/extraction).
- **Proof gate.** The backlog renders items whose receipts open to actual research passages; a
  research point that any season-1 script used — even paraphrased — does not appear; when a
  backlog item later appears in a new script, the next index run retires it with a visible trail.

### P3 · Demand-aware planning (OPP-5)
- **What.** The honest revival of the currently-fictional Planning area: harvested comments (M3)
  clustered by theme (M7), crossed with the coverage map (P2) — "the audience keeps asking about X
  and no episode covers it". Planning verbs go through decisions/write door like everything else.
- **Depends on.** M7, P2.
- **Proof gate.** A "make this next" candidate list renders where every candidate cites real
  comment clusters and real coverage-gap evidence via Why panels; pegging a candidate to an
  episode writes a journaled event and survives projector rebuild.

### P4 · Continuity/contradiction guard (OPP-6)
- **What.** Semantic memory (M4) over claims (M6): a draft is checked against **aired** statements
  — "the new script contradicts what episode 12 said" before airing — plus near-duplicate claim
  detection for merge review. The drafted/aired split (GAP-4, the script-as-aired law) is what
  makes the check meaningful: drafts are checked against aired statements, never against other
  drafts. This lane absorbs the prior plan's W3 carry-over (contradiction + near-dup passes) that
  the first draft had parked inside bible revival.
- **Depends on.** M4, M6.
- **Proof gate.** A planted cross-season contradiction between a draft and an aired claim is
  surfaced with citations to both; a planted near-duplicate claim pair is flagged for merge
  review; an unaired (drafted) statement never triggers the guard as if it were aired.

### P5 · YouTube Analytics OAuth + retention (GAP-7)
- **What.** The second YouTube credential class: the Data API key (M2) covers videos, stats, and
  comments; watch-time, retention curves, and traffic sources need the **Analytics API with an
  OAuth consent flow**. This lane adds the OAuth credential to the vault, the consent flow, and
  retention harvesting joined to the episode spine. Early in the sequence because analytics is the
  point of the system (O2).
- **Depends on.** M2 (vault), M3 (spine + episode↔video links).
- **Proof gate.** The OAuth flow completes and the token is stored encrypted and masked like every
  other credential; a retention curve renders for a real linked episode with a HarvestBatch
  receipt; upstream consent revocation produces a named failure with a re-consent affordance,
  never a silent gap. The credential stays read-only — the system never writes to the channel.

### P6 · Bilingual chrome parity restoration (O1)
- **What.** The MVP shipped its new surfaces with English chrome (O1); this lane translates every
  new key, restores full ar/en chrome parity, and re-tightens the string-parity gate to its
  original strictness. Existing Arabic was never touched (a standing gate — 10 §2), so this is
  additive translation work, not repair.
- **Depends on.** M9 (the full inventory of new surfaces is only known at acceptance).
- **Proof gate.** `tools/lint-strings.mjs` passes with the MVP relaxation removed — full parity,
  no English-only keys; the whole-nav Latin-leak scan passes in `desktop-ar` and `phone-ar`; the
  human bilingual read-through of the new copy is recorded.

### P7 · Bible revival
- **What.** The bible/registry lanes return as living records derived from and correctable against
  the real corpus: characters, motifs, recurring bits, avoidance entries — occurrence counts
  computed by memory passes (M4), curation through the corrections idiom established in M1.
  Voice-gate material comes from the show profile, not frozen vocabulary — today GATE-VOX's "Does
  it sound like Mustafa?" is baked into `contracts/vocabulary.json:582` (Verified; owner-editable
  per O8/D-L).
- **Depends on.** M1, M4 (ordered after the analytics lanes by choice: demand and performance
  insight serves the owner sooner than registry curation).
- **Proof gate.** A registry entry created from real **season-1** documents (O3) renders with
  occurrence counts whose Why panels resolve to real segments and a real run; editing the entry
  produces a supersession record, never a silent mutation; the voice-gate question text renders
  from the profile pack in both languages.

### P8 · Flywheel — prediction, retro, calibration
- **What.** Close the loop the prior plan called W5: pre-publish predictions (misread risk, demand
  fit) recorded through the write door; post-publish actuals harvested (M3 stats, P5 retention); a
  retro pass computes prediction-vs-actual deltas; calibration priors move with a provenance
  trail. This is where quality starts compounding instead of accreting.
- **Depends on.** M1 (auditable temporal trail — the journal became canonical there), M5/M6
  (drafts to predict on), P3 (demand fit).
- **Proof gate.** One full cycle on a real episode: a prediction recorded before publish, actual
  stats harvested after, and a calibration delta visible in the UI whose Why panel walks the
  entire chain — prediction event, harvest run, retro run, prior update. Wipe overlay → rebuild
  from journal → the same chain re-projects identically.

### P9 · Egress — Telegram, exports, MCP/receipts API
- **What.** The system starts reaching out: (a) Telegram delivery of gate-passed artifacts and
  approval prompts (where the writers already live); (b) full export/import — journal + memory +
  originals — extending the M8 backup into a portable, replayable brain; (c) a minimal MCP
  surface: one "ask the corpus" tool returning answer + provenance refs in the versioned receipt
  schema (§7). Local/Tailscale-only until P12 — egress here means *outbound* delivery and *local*
  tool access, not public inbound exposure.
- **Depends on.** M1, M5/M6, M8.
- **Proof gate.** Three gates, all required: a gate-passed artifact arrives in a real Telegram chat
  via a job with a journaled receipt; a full export replayed into a fresh instance yields
  byte-identical projected state; an external local MCP client calls the ask tool and receives an
  answer whose receipt JSON validates against the published schema version.

### P10 · Multi-show
- **What.** The prior plan's W6, kept deliberately near-last (Verified as the prior plan's own
  placement; adopted): disjoint store per show, provisioning a second show through the M0 wizard,
  id-prefix and refs grammar fully profile-driven (D-L — today `awk-` is baked into
  `api/deewan_api/refs.py:25-31` and `app/src/lib/intake.ts:353`, Verified), pack
  extraction, tenant walls, show-switcher UI.
- **Depends on.** M0, M2, M1, and the D-L profile-leak gate green.
- **Proof gate.** A second show provisioned end-to-end from the wizard; the automated profile-leak
  gate (extended `tools/check-invariants`) proves no first-show name, person, or id-prefix literal
  is reachable in code or under the second show's scope; both stores independently pass all
  invariant gates. **Warning carried from the prior plan:** the dominant cost is operational — each
  show runs its own calibration ramp; no taste transfers by design.

### P11 · Authentication — last before exposure
- **What.** WebAuthn ownership auth (closes D-004), read-side auth on every route (closes D-010),
  required session secret (closes D-SEC1), and deletion of the stub login path
  (`api/deewan_api/routers/auth.py:55-58` behavior, Verified). Until this milestone the stub
  remains, by owner decision (O7). Roles stay minimal: owner + optional writer.
- **Depends on.** Nothing new technically — sequenced last so auth is built once, against the
  final route surface, instead of re-plumbing every earlier lane's routes and tests as they move.
- **Proof gate.** WebAuthn register/login round-trips for the owner; every read route returns 401
  problem+json without a session; the API refuses to boot without a session secret; the stub path
  is gone from code and tests; the full e2e suite passes under authenticated sessions; a fresh
  install still bootstraps (the M0 wizard creates the first WebAuthn credential).

### P12 · Public / multi-user exposure
- **What.** The instance leaves the Tailscale boundary: public HTTPS behind Caddy, rate limiting on
  auth endpoints, invite flow for a second human, and only then any public-facing API surface.
- **Depends on.** P11 (absolute), M8 (tested backup/restore before anything public).
- **Proof gate.** Instance served on public HTTPS; an unauthenticated scan of the route table finds
  no data-bearing response; a second human account exists and its access is scoped; a restore drill
  has been run against the exposed instance's backups within the preceding week.

## 5. Authentication placement — one note

The auth stub remains until the exposure milestone, by owner decision (O7). Sequencing it at P11
also means auth is built exactly once, against the final route surface, rather than taxing every
earlier lane's routes, tests, and tooling while the surface is still moving. The single standing
rule: no exposure of any kind before P11's proof gate is green — P11 → P12 is a hard dependency
in §3, not a preference.

## 6. Optional adjacent territory — explicitly NOT committed

`DEEWANADJACENTTERRITORY.md` maps twelve frontiers ("Ring 2"). The adjudication in the master
analysis stands: **none of F-α…F-μ enters the committed roadmap.** They are recorded here so the
committed work doesn't accidentally foreclose them — that is all.

| Frontier | One line | Earliest sensible entry point |
|---|---|---|
| F-α memory-as-MCP-tool | The cited memory as a tool other agents call | P9 ships the single-tool probe; more is uncommitted |
| F-β verifiable-content protocol | The receipt format as an open, versioned schema | §7 keeps the schema; publishing a standard is uncommitted |
| F-γ negative-space engine | First-class avoidance: taboos, red-lines, motif fatigue | After P7 (registry) + M7 (motif/fatigue counts) |
| F-δ adversarial pre-publish simulation | Red-team a draft for hostile misreads | After P8 (needs audience-grounded likelihoods) |
| F-ε economic layer | Sponsorship/licensing value over performance data | Rejected for now — see §8 |
| F-ζ forecasting oracle | Predictive editorial calendar from archive + trends | Rejected for now — see §8 |
| F-η omni-source ingestion | Podcasts, PDFs, streams into one brain | After the MVP lands; one new reader at a time through the intake spine |
| F-θ judgment twin | A model of the owner's taste that pre-triages | Rejected for now — see §8 |
| F-ι audience data-dignity | Consent + outward-facing receipts to the audience | Prerequisite for F-ε; itself uncommitted |
| F-κ memory portability | Export/replay as a sovereignty guarantee | §7 keeps replayability; a rights layer is uncommitted |
| F-λ collaboration primitives | Real-time multi-writer shared room | Rejected for now — see §8 |
| F-μ voice-preserving localization | Dub/localize with voice + provenance intact | After P8; needs a proven voice model |

## 7. The two compatibility constraints the plan keeps

These are the only things inherited from the adjacent-territory file, kept because they cost
approximately nothing now and buy back entire frontiers later:

1. **The provenance receipt schema is versioned and exportable** (F-β-compatible). The receipt
   JSON already exists as the internal Why-panel contract — the best-enforced contract in the repo
   (V1: 19,473 fixture values each resolving a Why panel, Verified — a property retained in the
   test suite even though the generator no longer touches the product). Freezing it as a versioned
   schema file with a validation test is a day of work, and it is what P9's MCP gate validates
   against. Without the version stamp, every future consumer breaks silently on change.
2. **The journal stays replayable end-to-end** (F-κ-compatible). M1 lands the projector (it rides
   inside the past-archive slice); the constraint is merely that export + replay parity remains a
   permanently green test (P9's export gate). A fold-able log *is* a portable brain; keeping it
   fold-able is a test, not a feature.

Both constraints are enforced as tests, not roadmap items. If either test ever has to be deleted to
ship something, that is a decision for the owner, made explicitly.

## 8. Reasons to defer or reject attractive but premature features

Each of these will look tempting mid-roadmap. The refusal reasons are recorded now so the argument
does not have to be re-won each time:

- **Multi-tenant / second show (before P10).** No second show exists. The dominant cost is not code
  but operations — every show runs its own calibration ramp from zero, and no taste transfers by
  design. Building tenancy before a second show is real means paying the walls-and-scoping tax on
  every slice for a tenant that doesn't exist. The prior plan placed this last (W6); adopted.
- **Forecasting oracle (F-ζ).** A predictive calendar needs a performance data loop that has
  actually cycled — predictions checked against actuals, repeatedly. Until P8 has run for real
  across multiple episodes, a forecaster would be trained on nothing and would launder guesses as
  data. Revisit only after P8 has a corpus of closed prediction cycles.
- **Economic layer (F-ε).** Pricing audience attention requires consented audience data and real
  performance history. Neither exists; F-ι (consent) is itself unbuilt. Monetizing harvested
  audience comments without a consent posture is a trust liability for a truth-and-integrity
  product, not an asset.
- **Judgment twin (F-θ).** A taste model needs a calibration corpus: many owner decisions with
  outcomes, accumulated through P8. Before that corpus exists, a "twin" is a generic model wearing
  the owner's name. Even after, it enters only as pre-triage (rank + recommend, never resolve).
- **Real-time collaboration (F-λ).** This is a single-owner product. The append-only journal
  already provides the substrate (presence, merge, conflict are overlay problems already solved
  once) — so nothing is foreclosed by waiting, and multi-writer before auth (P11) is incoherent
  anyway.
- **Public API.** Reads are unauthenticated until P11 (D-010, Verified), so a public API before
  P11/P12 would expose the entire archive; the MCP tool in P9 is local-boundary only for exactly
  this reason.
- **Autonomous agents.** The system's standing law is human-leads: 8 of the 16 action verbs are
  record-only ceremonies today (V4, Verified — `busclient/actions.py:26-54,65-219`: the record-only
  8 sign an audit record and change nothing, while the other 8 carry real effects), and the MVP
  makes a *subset* of the record-only 8 real under human approval. Letting
  agents act unattended before approval flows, spend caps, and calibration have matured in
  production would violate that law. Autonomy arrives, if ever, only as bounded pre-triage after a
  measured agreement record (see F-θ).
- **More providers, more channels, more readers "while we're in there."** Each is cheap alone and
  ruinous in aggregate. The registry (M2) and the reader abstraction keep the seams open; new
  entries land one at a time, each with its own proof gate, only when a real need names them.

## 9. Fidelity to prior-plan adjudication

Per the master brief §3, this roadmap is a corrected descendant of `DEEWANEXECUTABLEPLAN.md`, not a
replacement of its direction:

- **What it got right and this roadmap keeps:** W5 (flywheel) and W6 (multi-tenant) were correctly
  placed last; they remain post-MVP here as P8 and P10. The vertical-slice execution law and the
  "no fake controls" rule carry over unchanged.
- **What this roadmap corrects:** the old plan underweighted first-run bootstrap (a fresh install
  cannot even log in — Verified in §1 of the brief) and omitted the job runner as a named
  deliverable; those became MVP slices M0 and M2. Its demo/live-separation idea was superseded
  outright by the owner: there is no demo mode — fixtures were removed from the product entirely,
  the generator surviving only inside the test suite (O6). Its audience lane moved the opposite
  way: analytics is MVP-core (O2 — M3/M7), not post-MVP, which is why this roadmap opens with
  analytics depth rather than "audience mining". Its effort labels were optimistic ("provider
  registry ~40 lines"); no effort labels are repeated here — every capability is bounded by its
  proof gate instead.
- **What was demoted:** everything in `DEEWANADJACENTTERRITORY.md` is optional (§6), surviving only
  as the two compatibility tests in §7.

---

*Previous: `07-WORKING-MVP-EXECUTION-PLAN.md` (slices M0–M9). Next: `09-FAILURE-RECOVERY-AND-
OPERATIONS.md` (failure matrix and operational doctrine; per O7 the trust boundary is a one-note
item there).*
