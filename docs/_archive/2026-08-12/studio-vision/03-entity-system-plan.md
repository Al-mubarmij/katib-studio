# Entity Memory (RES-10) — Implementation Plan

Status: PLAN ONLY. No code, contract, or `var/` file was touched while writing
this. Grounded in a read-only pass over `deewan-local` on 2026-08-10.
Traceability: `docs/DEVIATIONS.md` D-029 #6, D-030 · `contracts/read-models.json`
(`entities`, `entity_mentions`, `entity_relations`, `entity_dossier`,
`entity_merge_candidates`) · `docs/studio-merge/01-anchor-model-design.md` ·
`spec/11-entities-dates-jokes-motifs-registries.md` §1 · `architecture/deliverables/04-analysis-passes.md`
NLP-01.

---

## Owner summary (plain language)

**What this builds.** Right now the Entity page (`/library/entities`) is a
real, finished screen with nothing behind it — the tables that would hold "what
the show has said about Hemedti, Darfur, the RSF" across all past episodes
exist, and the page that would show it exists, but nothing has ever written a
row. This plan is the writer: a machine pass that reads your research and
scripts, finds the people/places/organizations mentioned, remembers what each
episode said about them, and — the actual point — flags it when a new episode
is about to say something that contradicts what an old episode said.

**What you'll see, and when.**
- **Once, up front:** a "Bootstrap entities" button (next to the episode
  bootstrap you already have to run) that reads through your back catalogue —
  today that's the same 40–45 episodes the standing "owner's bootstrap hour"
  step already calls for — and builds the first version of the entity canon.
  This costs real model spend once; you'll see the estimate before you click
  it, and it respects your existing per-provider spend cap.
- **Every week after that:** the same button (or a "last run 6 days ago" note,
  same pattern as today's YouTube harvest) reruns, but only over documents that
  changed since last time — cheap, because unchanged documents are skipped
  entirely, not re-billed.
- **While you write:** open a research doc in Studio's Reference panel and the
  names in it are clickable — click "Hemedti" and a card slides in from the
  left showing what past episodes said about him, with a warning strip if this
  episode's draft looks like it's about to contradict one of them ("Episode 7
  called the ceasefire a breakthrough; this draft calls it a failure").
- **Once a month (or whenever you feel like it):** an entity curation queue —
  15-minute "merge bench" sessions where the machine shows you two entity
  cards it thinks are the same person spelled two different ways (very common
  in Arabic transliteration) and you say "yes, same" or "no, different." It
  never merges on its own.

**What never happens automatically:** no entity gets merged, no relationship
between two entities gets marked "true," and no sensitivity flag gets set
without you clicking confirm. The machine only ever *proposes*.

**What this depends on that isn't ready yet:** the back-catalogue bootstrap
(ingesting the full ~40–45 episode archive into the real store) — today the
real store (`var/data/bus_state.sqlite`) holds 8 episodes, not 40–45; the rest
of that number lives only in synthetic fixture data. The good news: the piece
this system depends on most — stable, edit-surviving IDs for every passage of
text (the "anchor model") — is **already built and already wired in**, not
just designed. So the engineering work below can start now; only the *first
real backfill run* has to wait on your bootstrap hour.

---

## 0. What already exists (verified by reading the code, not assumed)

This matters because it changes the shape of the plan: several things the
task brief flags as prerequisites are further along than "designed."

| Piece | State | Evidence |
|---|---|---|
| Entity schema (`entities`, `entity_mentions`, `entity_relations`, `entity_dossier`, `entity_merge_candidates`) | Fully contracted, zero writer | `contracts/read-models.json` L896–968; confirmed no `entit*` write helper anywhere in `api/deewan_api/busclient/` |
| Entity **read** API (`GET /api/entities`, `/api/entities/{slug}`, `/api/entities/{slug}/mentions`) | **Built and working**, including dossier, relations, merge-candidate blocks, contradiction extraction, timeline count | `api/deewan_api/read_models/entities.py`; routed in `api/deewan_api/routers/library.py` |
| Entity **frontend** (`/library/entities`, entity detail page) | **Built**, currently rendering empty states because there is no data | `app/src/routes/library/EntitiesPage.tsx`, `EntityPage.tsx` |
| Anchor model (`<doc_id>#b<K>`, `anchors`/`segments.anchor_ref`/`entity_mentions.anchor_ref`) | **Fully implemented and live**, not just designed — `reanchor()` runs inside every `POST /api/artifacts` save | `api/deewan_api/busclient/anchors.py` (400 lines); imported and called from `api/deewan_api/busclient/artifacts.py` L18, L123 |
| Back-catalogue bootstrap (40–45 real episodes in the store) | **Not done.** Real store has 8 episodes / 12 documents (`var/data/bus_state.sqlite`); the 40–45/69-entity/2573-mention numbers only exist in synthetic fixture data (`fixtures/out/catalog.sqlite`, D-DATA1 — fixture-generated, not real) | Verified by direct sqlite query against both stores; `docs/phase-evidence/HANDOFF-WORKBENCH-ERA.md` L166 lists "Owner's bootstrap hour (40–45 episodes)" as still a standing next step |
| The pass this whole thing is named after | **NLP-01 already exists in the 104-pass architecture as "Entity extractor & canonicalizer"** — purpose, input, output, worker tiering, and quality gate already specced | `architecture/deliverables/04-analysis-passes.md` L153–165 |
| NLP-01 in the as-built engine | Registered but **dormant** — `MODEL_BACKED_PASSES = {"NLP-01": "deep"}` in `api/deewan_api/engine/passes.py` L166, raises `ModelUnavailable("...prompt is not implemented yet")` if called. Its inline comment (`# claim extraction / classification`) **mislabels it** — that's NLP-02's job per the architecture doc, not NLP-01's | `api/deewan_api/engine/passes.py` L166, L229–232 |
| Deterministic retrieval ("have I said this before") | **Already working** — Arabic-normalized LIKE concordance (`GET /api/corpus/concordance`) and embedding-based semantic ask (`GET /api/ask?mode=semantic`, `engine/semantic.py`) | `api/deewan_api/read_models/corpus.py`, `api/deewan_api/engine/semantic.py` |
| Deterministic claim passes NLP-05 (dates)/NLP-06 (stats) | Working, no-credential, pure-function passes — the template this plan reuses for deterministic entity-mention scanning | `api/deewan_api/engine/passes.py` L82–161 |
| AI-pass run framework (button→job→labeled, spend-capped, never-fabricate) | Working, mature, in daily use across 25 passes | `api/deewan_api/engine/workbench_passes.py`, `prompts_default.py`, `engine/registry.py`, `engine/models.py` |
| Entity write-side decisions (merge, relation confirm, sensitivity-set) | **Not built** — zero `authority: curate` decision-types touch entities today; `entities.py`'s own comment calls the merge bench "a curation *act* and therefore unbuilt" | `contracts/decision-types.json`; `api/deewan_api/read_models/entities.py` L156–159 |

**Practical consequence:** the anchor-model prerequisite is done, so this plan
is not blocked on it. The only real blocker to a *meaningful first backfill*
is the owner completing the bootstrap hour — but the pipeline itself, its
tests, and a backfill dry-run against the current 8 real + fixture episodes
can all be built and verified now, in parallel with that.

---

## 1. Extraction / build workflow

### 1.1 Two tiers, same split the architecture doc already specs for NLP-01

The architecture doc's own worker line for NLP-01 — "Mini extraction...; det
alias matching against B12; Fable for high-ambiguity resolution batches" —
already prescribes exactly the deterministic/model split this plan uses. Build
it as two passes:

**Tier 1 — deterministic mention scan (no credential, no spend, runs on every
save if wanted).** New pure-function pass in `engine/passes.py`, same shape as
`extract_dates`/`extract_statistics`:

- Build a gazetteer from `entities.name_ar` + `aliases_json`, folded through
  `textnorm.normalize_ar` (the same fold `wb_suppressions.content_hash` and
  the anchor fingerprint already share).
- Scan a document's `body_ar` for normalized token-boundary matches against
  that gazetteer.
- For each hit, capture `surface_ar` (the literal matched string — may be an
  alias, not the canonical form, exactly as `entity_mentions.surface_ar`'s
  column doc already says) and `context_ar` (the surrounding clause, reusing
  NLP-05/06's own `.rfind(".", ...)/.find(".", ...)` clause-window trick).
- This is a **known-entity mention refresher**, not entity discovery: it can
  only find entities already in the canon. It is cheap enough to run on every
  document save, keeping `mention_count`/`last_mentioned_at` current for free.
- Register as **NLP-09** (mention scan) to avoid colliding with the
  as-built engine's already-used `NLP-01/05/06` and the architecture doc's
  already-used `NLP-01..08` — the two numbering schemes have already drifted
  from each other (see §0's NLP-01 finding); pick new-entity numbers
  deliberately rather than assuming they line up.

**Tier 2 — model-backed discovery + relations (the actual NLP-01).** Fill in
the dormant `MODEL_BACKED_PASSES["NLP-01"]` slot properly — this is the
existing reserved seat, not a new pass id. Fix the stale inline comment while
here. Runs per-document:

- Input: the document's full `body_ar`, plus a compact `{known_entities}`
  block (existing canon's `name_ar`/`name_en`/`aliases_json`/`slug`, capped
  like every other placeholder budget in `workbench_passes.py`) so the model
  reuses existing slugs instead of manufacturing near-duplicates on every run.
- Output contract (same `{"items":[{"text","note"}]}` shape `parse_pass_output`
  already parses leniently, so the existing lenient-JSON/fence-stripping/
  truncation-detection code is reused verbatim): one item per **candidate**
  mention or relation, `text` carrying the entity/relation payload as
  structured-but-embedded text (name_ar, name_en, kind, aliases, or subject/
  relation/object), `note` carrying the evidence quote — never asked to
  silently resolve ambiguity; ambiguous names become `entity_merge_candidates`
  rows instead of being merged in the extraction step itself.
- Never invents a fact not present in the material — same "never fabricate"
  system preamble every other pass already carries (`prompts_default.SYSTEM_PREAMBLE`).

**Tier 2b — dossier build (per entity × episode).** A third pass,
`entity_dossier_build`, run once per (entity, episode) pair the episode's
mentions touch:
- Input: this episode's `context_ar` excerpts for the entity (from Tier 1+2
  mentions), plus that entity's **existing** `entity_dossier` rows from other
  episodes, in chronological order.
- Asks the model for a one-sentence `stance_ar` for *this* episode, and to
  name a `contradicts_ep` when this episode's stance is incompatible with a
  past one — with the reasoning inline (so a human sees *why* before trusting
  the flag, never a bare boolean).
- This is judgment work, so it runs at `tier="deep"`, `provider_pref="anthropic"`
  — the same tier `episode_brief`/`debate_map`/`jokes_mining` already use for
  comparably hard reads.

### 1.2 New job kind, reusing the existing framework — not inventing a second one

Do **not** build a parallel enforcement point. `engine/workbench_passes.py` is
explicitly "THE one enforcement point" for the two rigor rules (labeled+
editable+dismissable; never resurrect a dismissal) — reuse its machinery:

- Prompt resolution (`_resolve_prompt`: owner override in `wb_prompts` wins,
  shipped default otherwise) and provider routing (`_resolve_provider`,
  `provider_pref` picks the connection directly so a cheap pass never silently
  bills the expensive provider) apply unchanged.
- Lenient parsing (`parse_pass_output`), truncation detection
  (`_looks_truncated`), and the chunk-per-section pattern
  (`LONG_OUTPUT_CHUNK_KEY`, `_MAX_CHUNK_SECTIONS=40`, cooperative
  `job_ctx.progress()` checkpoints, the zombie-guard `_job_still_running`)
  all apply directly — a backfill over ~45 episodes × ~2 docs each is exactly
  the long-running, must-not-starve-the-queue case this machinery was built
  for.
- **What's different and needs a new persistence path:** these passes don't
  write one `wb_pass_results` row per episode — they write into
  `entities`/`entity_mentions`/`entity_relations`/`entity_dossier`, which are
  cross-episode by nature (a dossier row compares *this* episode against
  *other* episodes; a merge candidate compares across the whole canon). New
  `busclient/entities.py` module, mirroring `busclient/embeddings_store.py`'s
  shape (thin CRUD helpers over the overlay connection, called by the pass
  runner) rather than reusing `workbench_store.insert_pass_result`.
- New `JOB_KINDS` entry(ies) in `busclient/jobs.py`, same `JobKind(kind,
  pass_id, family, lane, timeout_s, handler, description_en, description_ar)`
  shape as `workbench-pass`/`source-harvest`:
  - `entity-extract-episode` — lane `line`, on-demand re-scan of one episode's
    documents (the Reference-panel "refresh mentions" action).
  - `entity-extract-backfill` — lane `campaign`, the one-time sweep over every
    paired document; long `timeout_s` matching `source-harvest`'s 900s or
    longer, with the same watchdog/cooperative-stop discipline.
  - `entity-extract-weekly` — lane `campaign`, same handler as backfill but
    scoped to documents whose `updated_at`/latest `doc_versions.created_at`
    is newer than the last successful run — the exact short-circuit
    `engine/semantic.py::index_documents` already uses (chunk-count +
    content-hash comparison against what's already stored, "nothing spent,
    nothing written" when unchanged).
  - Family: `COR` (corpus intelligence), matching `engine/semantic.py`'s own
    `_RUN_FAMILY = "COR"` — entity memory is corpus-wide memory, the same
    category as the embeddings index, not a per-episode writing-assist pass
    (`GEN`).
- **Owner-triggered only, never cron** — per D-029 #3 ("nothing runs
  unprompted") and its precedent D-026 (scheduled harvest deferred in favor of
  a manual button + staleness note). The weekly job is a button plus a "last
  run N days ago" note, exactly like today's "Harvest now."

### 1.3 Suppression — reuse the content-hash mechanism, don't invent a second one

When a curator says "this isn't a real entity" (a mis-parsed phrase, a
citation-list author name, etc.), two things must happen together: (1) delete
the `entities` row (and its mentions), and (2) make sure the weekly re-run
doesn't propose the exact same text again. Add a small suppression table keyed
`(pass_id='NLP-01', doc_id, content_hash=sha256(normalize_ar(surface_text)))`
— the identical recipe `wb_suppressions` and the anchor fingerprint already
share, so a tashkeel-only variant of the same bogus text is caught too. This
is the direct application of rigor rule 2 ("a re-run never resurrects what the
owner dismissed") to entity discovery.

### 1.4 Cost

Backfill over ~45 episodes × ~2 documents each × (mention scan is free +
one NLP-01 call per document + one dossier-build call per touched entity per
episode) is a real, non-trivial spend under the existing per-provider cap
(`_DEFAULT_SPEND_CAP_USD = 10.0`, `DEEWAN_MODEL_SPEND_CAP_<NAME>`
overridable). Recommend the owner review `/ops/costs` and consider a
temporarily higher cap for the backfill run specifically (the standing "First
real AI pass spend review" next step already flagged in
`docs/phase-evidence/HANDOFF-WORKBENCH-ERA.md` applies directly here) — same
receipt discipline either way: every call leaves a `cost.recorded` event, so
the actual bill is a number, never a guess.

---

## 2. Human-in-the-loop

### 2.1 What's machine-written directly vs. gated behind confirm

The schema already implies a two-speed model, and the plan should keep it
rather than gate everything uniformly:

- **Written directly by the pass** (labeled, regenerable, never silently
  trusted as ground truth): `entities` rows, `entity_mentions`,
  `entity_dossier` rows. This matches the entity page's own spec language —
  "`uncurated` banner when B12 says so" and a "Regenerate-dossier button
  (rebuilds from mentions — ~1 min)" (`spec/11` §1.2) — i.e. the dossier is
  *meant* to be a live, rebuildable cache, not a confirm-gated ledger. New
  entities land with `curation_state='uncurated'` (the vocabulary's own
  "banner, not a hidden flag" framing) and `sensitivity=NULL` — sensitivity is
  contractually human-set-only ("Never machine-assigned; always carries a
  reason" — `contracts/vocabulary.json` `sensitivity` description), so the
  pass must never set it, full stop.
- **Gated behind an explicit human confirm act** — genuinely unbuilt today,
  per `entities.py`'s own comment that the merge bench "is a curation act and
  therefore unbuilt":
  - `entity_relations`: written `state='proposed'`; a curate-authority decision
    flips it to `confirmed`/`rejected`. Never rendered as fact until confirmed
    — the entity page's Relations tab already labels edges "machine-proposed,
    human-confirmable" (spec 11 §1.2).
  - `entity_merge_candidates`: written `state='pending'`; the merge bench
    resolves to `merged` or `not-the-same` (which **suppresses future pairing
    of exactly these two** — the vocabulary's own note, so the same false
    pair is never re-proposed).
  - Sensitivity: `entities.sensitivity`/`sensitivity_reason_ar` are Owner-set
    only, always with a reason — a genuinely new field, never inferred.
  - A contradiction flag (`entity_dossier.contradicts_ep`) is not itself a
    confirm-gated write (the dossier is a rebuildable cache, see above) — but
    *acting* on it is: spec 11 §1.2 calls this out explicitly as routing to
    "the consistency decision." That's a new decision, not a dossier-row
    mutation (the schema has no `entity_dossier.state`/`acknowledged_*`
    column) — model it as a logged ruling that references the dossier row,
    not a change to the row itself, mirroring `retro.acknowledged_at/
    acknowledged_by`'s pattern without adding matching columns to a table
    that's explicitly a disposable cache.

### 2.2 New `decision-types.json` entries

None of these exist today (checked against every `authority: curate` entry —
`episode-intake`, `re-pair`, `source-lost`, `claim-correction`,
`episode-create/edit/archive/restore`, `comment-hide`). Propose, following the
existing ceremony-tier vocabulary (`none`/`confirm`/`reason`):

| id | family | ceremony | authority | why |
|---|---|---|---|---|
| `entity-merge` | library | `confirm` | curate | Merging is reversible-with-a-record but blast-radius-bearing (mentions re-point) — matches `re-pair`'s tier exactly. Evidence embedded at decision time per invariant 16 §4.8 (the blast radius: how many mentions/relations move). |
| `entity-relation-rule` | library | `confirm` | curate | Confirm or reject a proposed edge. |
| `entity-sensitivity-set` | library | `reason` | curate | Owner-only, human-only field per spec — the `reason` tier (12-char minimum, same as `source-lost`/`comment-hide`) matches "always carries a reason." |
| `entity-contradiction-ruling` | library | `confirm` | curate | Resolves a flagged `contradicts_ep` — logged, references both episodes and the dossier row, does not mutate it. |
| `entity-not-an-entity` | library | `none` | curate | The "dismiss a bad proposal" act (§1.3) — low ceremony, mirrors how AI-item dismissal elsewhere in the app is a light, frequent, reversible-to-Cut-Floor act, not a heavy ceremony. |

### 2.3 The merge bench, concretely

Spec 11 §1.3 already describes the UI: side-by-side canonical cards, per-field
keep/pick toggles, similarity evidence shown. On the similarity **detection**
side (not the UI — the plan's job is the pipeline that feeds it):

- **Deterministic first pass, free:** reuse `textnorm.title_similarity()`
  (already does token-containment + Jaccard over `normalize_ar`-folded,
  stopword-stripped tokens) over `name_ar`/`aliases_json` pairs across the
  whole canon. This catches partial-name variants cheaply (e.g. a person
  referred to by full name in one episode, surname-only in another) with zero
  spend, on a schedule as cheap as "recompute after every backfill/weekly run."
- **Model pass, for what token-overlap misses:** a name spelled completely
  differently in Arabic transliteration (a real, named risk in the task brief
  — foreign names in particular have no canonical Arabic spelling) has zero
  token overlap and needs contextual judgment (same title/role/location
  mentioned near both spellings). This is the harder half of NLP-01's own
  "Arabic alias resolution is the actual hard part" line in the architecture
  doc — treat it as a second signal into the same `entity_merge_candidates`
  table, not a separate feature; `evidence_ar` records which signal fired
  (token-similarity number, or the model's contextual reasoning) so the bench
  card shows *why*, per spec.
- Every row: `state='pending'` until a human acts; `not-the-same` suppresses
  that exact pair going forward — store it as a pair-level dismissal (already
  the schema's own semantics), not the content-hash mechanism from §1.3 (that
  one's for "this isn't an entity at all," a different question).

---

## 3. Retrieval + the contradiction strip

### 3.1 What's already live (read side — genuinely done, not aspirational)

`api/deewan_api/read_models/entities.py::get_entity()` already assembles the
full entity-page payload: the dossier list (with `contradicts_ref` resolved to
a clickable episode ref when `contradicts_ep` is set), relations in both
directions with confidence bands, merge candidates, and a `contradictions`
list pre-filtered to dossier rows that carry a `contradicts_ep`. The frontend
(`EntityPage.tsx`) already renders against this shape. **Nothing here needs
building** — it needs data, which is what §1's pipeline supplies.

`GET /api/corpus/concordance` (Arabic-normalized LIKE search over segments,
`normalize_ar`-folded) and `GET /api/ask?mode=semantic` (embedding cosine
search, `engine/semantic.py`) are both live "have I said this before" tools
today, independent of the entity system. RES-10's dossier is a *curated,
entity-scoped* summary layer on top of that same substrate — the two should
share the fold (`textnorm.normalize_ar`) but the dossier is not a
re-implementation of the concordance; it's a per-entity synthesis the
concordance can't produce (a search finds occurrences; the dossier states a
position).

### 3.2 Where the contradiction strip actually renders

Per D-030, "research-comprehension passes live in Reference mode" — the same
placement applies here. Studio's Reference panel (`app/src/routes/workbench/
ResearchPanel.tsx` today; becomes Studio's Reference mode per
`docs/studio-merge/02-studio-build-spec.md` Phase 3) is where a writer is
reading research *while* drafting — exactly where "you're about to contradict
episode 7" needs to surface, not buried on a separate library page the writer
would have to navigate away to see (the panel's own docstring already flags
that exact anti-pattern as something it was fixed to avoid for research docs;
apply the same principle here).

Concretely: when the Reference panel is open on an episode, fetch
`GET /api/entities?ep={ep}` (a new filter — the current `list_entities`
signature takes `kind`/`curation_state`/`sensitivity` only; add `ep` scoped
via a join through `entity_mentions.ep`) and surface any entity in that set
whose `contradictions` list is non-empty as a banner, each opening the same
left-panel card as the fallback UI (§5) — one component serves both entry
points.

### 3.3 Arabic-normalized matching, end to end

Every text-comparison surface in this system must share **one** fold —
`textnorm.normalize_ar` — because the codebase already treats a mismatched
fold as a correctness bug (the anchor doc is explicit: "the anchor fingerprint
and the suppression `content_hash` MUST use the same normalization... so a
tashkeel/tatweel-only edit neither resurrects a dismissed item nor breaks an
anchor carry-forward"). That applies identically here: gazetteer matching
(§1.1), merge-candidate similarity (§2.3), and the entity-not-an-entity
suppression hash (§1.3) must all fold through `normalize_ar`, never a
locally-reinvented normalization.

---

## 4. Mentions binding to anchors

This is the one piece of "prerequisite" work that turns out to already be
built. The contract already carries `entity_mentions.anchor_ref` (FK
`anchors.anchor_ref`), and `busclient/anchors.py::anchor_for(conn, doc_id,
version, idx)` already resolves a freshly-split block's `idx` to its live
anchor. The extraction pass's write path just needs to call it:

1. Tier 1/2 passes operate over a document's `body_ar`; resolve which
   `split_sections`-derived block (same function the anchor model itself
   uses as its unit) contains each mention's character offset.
2. Write `entity_mentions.seg_ref` as today's frozen detection-time receipt
   (`<doc_id>@v<N>#s<NNN>`, unchanged — this is the existing convention every
   other consumer already follows) **and** `entity_mentions.anchor_ref =
   anchor_for(conn, doc_id, version, block_idx)` in the same write.
3. Granularity note: anchors are block-level (the `split_sections` unit), not
   sentence-level — consistent with D-030's "anchor every block" ruling. A
   mention's `context_ar` clause may be finer-grained than its anchor's block;
   that's fine, the anchor's job is "which passage does this live in now,"
   not "which sentence."
4. Consequence: the Mentions tab and the merge bench's "mentions to re-point"
   blast radius (§4/§6.4 of the anchor doc, already named as consumers of this
   exact column) work correctly the moment mentions are written — no further
   plumbing needed on the anchor side.

One gap to flag: **backfilled documents only get anchors seeded at their
`current_version`** (D-030's explicit ruling — historical versions are not
retro-anchored). So a mention detected against an old document version during
backfill has a valid `seg_ref` but may have no resolvable `anchor_ref` if that
version isn't `current_version`. Handle this the same way the anchor model
itself handles a tombstoned/unresolvable anchor: render the honest "not
currently live" state (the pattern already used for `annotations.seg_ref =
NULL`), never a silent wrong attachment. In practice this mostly resolves
itself because extraction should run against each document's *current*
version, matching how `engine/semantic.py::_doc_body` and
`workbench_passes._draft_text/_research_text` already resolve "the" body of a
document (latest version only) — so this is a documented edge case, not a
common path.

---

## 5. The owner's fallback UI (D-029 #6) — spec as a lighter first slice

Per D-029 #6: "Fallback if the full dossier proves heavy: entities as
hyperlinks in the research doc opening a left-panel card." This is worth
building as an actual early milestone, not just a fallback held in reserve —
it needs only things that are cheap and mostly already built:

- **New endpoint, read-only, cheap:** `GET /docs/{doc_id}/entity-spans` →
  `[{start, end, slug, surface_ar}]`, computed from stored `entity_mentions`
  rows for that `doc_id` (join on `seg_ref`'s `doc_id`, resolve each
  mention's character offset within the current body). Deliberately
  **server-computed spans**, not client-side regex re-matching in TypeScript —
  the anchor doc's own bidi-safety rule applies directly here too: never
  splice markers into Arabic RTL text client-side; spans are metadata that
  live *beside* the text, computed once, server-side, from data that already
  has the normalization applied correctly.
- **Rendering:** `ResearchPanel.tsx`'s existing in-panel doc-body renderer
  (already fetches `body_ar` via `GET /docs/{doc_id}` and renders it
  height-capped, in-panel — see its own docstring on why it was built that
  way, to avoid navigating the writer away from the draft) wraps the returned
  spans in a clickable inline element. Same principle the panel already
  encodes: don't navigate away from the writing surface.
- **The card itself:** a new small `EntityCard.tsx`, opened in a left dock,
  reusing the *already-built* `GET /api/entities/{slug}` payload as-is — no
  new backend shape needed, this is the existing `get_entity()` response
  (dossier + contradictions + relations) rendered compactly instead of as a
  full page.
- This ships independently of the full curation UI (merge bench, relations
  tab, sensitivity controls) — it only needs read data, which §1's pipeline
  already produces, and one new cheap span endpoint. Recommend sequencing it
  right after the first backfill run produces real dossier data, ahead of the
  heavier curation screens.

---

## 6. Prerequisites & sequencing

**Hard dependency, satisfied:** the anchor model (§0, §4). No further
engineering needed before entity extraction can bind mentions to live
passages.

**Hard dependency, not satisfied:** the back-catalogue bootstrap. The
"one-time backfill over the ~45-episode back catalogue" named in the task
brief cannot run meaningfully until those episodes are actually in
`var/data/bus_state.sqlite` — today there are 8. This is the owner's own
standing next step ("Owner's bootstrap hour," `/episodes/bootstrap` UI already
built per `BootstrapPage.tsx`/`routers/bootstrap.py`), not new work this plan
adds. **Recommendation: decouple engineering from data.** Build and test the
full pipeline (§1–§4) now against the 8 real episodes plus fixture data; run
it for real, once, after the bootstrap hour completes.

**Where this sits in the Studio sequencing** (D-029: backup+bootstrap →
anchor model → Studio shell+Write → Reference → Arrange → Cut Floor →
Auditions → Finish → Beat Inbox; `docs/studio-merge/02-studio-build-spec.md`
does not itself sequence Entity Canon as one of its numbered phases):

1. **Not gated on any Studio phase.** The extraction pipeline (§1), the
   write-side decisions (§2), and the merge bench live under `/library/entities`
   and the job queue — none of it depends on the `/studio` shell existing.
   It can be built in parallel with Studio Phase 2 (shell+Write), starting
   now.
2. **The contradiction-strip surfacing (§3.2) and the fallback hyperlink UI
   (§5) do slot into Studio Phase 3 (Reference)** — D-030 already rules that
   research-comprehension passes belong in Reference mode, and this is the
   same category of feature (reading research, informed by memory, while
   writing). If Phase 3 lands before the entity pipeline has real data, ship
   the panel wiring inert (empty state) and it lights up the moment §1's
   backfill completes — no rework needed either direction.
3. **Recommended build order:**
   1. NLP-09 deterministic mention scan + `busclient/entities.py` writer
      scaffolding (no model dependency — buildable and testable immediately).
   2. NLP-01 model-backed discovery/relations pass + `entity-extract-episode`
      job kind, tested against the 8 real + fixture episodes.
   3. `entity_dossier_build` pass + the contradiction-flag logic.
   4. Write-side decisions (§2.2) + merge bench UI.
   5. `entity-extract-backfill` job kind; run for real once the bootstrap hour
      completes.
   6. `entity-extract-weekly` job kind (near-identical handler, different
      document-selection query).
   7. Contradiction-strip wiring into Reference mode + the fallback
      hyperlink/card UI (§5) — these can also ship in either order relative
      to full Studio Phase 3, per point 2 above.

---

## 7. Risks

- **Backfill cost is real and one-time-large.** ~45 episodes × 2 docs ×
  (1 NLP-01 call + N dossier-build calls per touched entity) at `deep`/
  `standard` tier could approach or exceed the default $10/provider spend cap
  quickly. Mitigate: run a cost dry-run over a handful of episodes first,
  surface the estimate before the real button-click (matching the plain-
  language cost note the owner summary promises), and let the owner raise the
  cap deliberately for that one run.
- **New-entity proposals without a known-entities anchor can drift.** If the
  `{known_entities}` context block is too aggressively truncated (per-
  placeholder budgets exist everywhere else in `workbench_passes.py`), the
  model may re-propose an entity that already exists under a slightly
  different name, inflating the merge-candidate queue. Mitigate: size that
  budget generously and prefer a compact name-only index (not full alias
  lists) so the whole canon fits even as it grows past a few hundred entities;
  revisit if/when it doesn't.
- **Dossier contradiction flags are exactly the kind of claim that must never
  be silently trusted.** A false-positive contradiction ("said the opposite in
  E007") is reputationally costly if a writer takes it at face value. Mitigate
  by construction: every `contradicts_ep` flag always carries the model's
  stated reasoning (never a bare boolean) and routes to an explicit human
  ruling decision (§2.1) rather than rendering as settled fact.
- **Backfilled mentions into non-current document versions have no anchor**
  (§4's gap). Low practical risk since extraction targets current versions by
  convention, but worth a test case (`entity_mentions.anchor_ref IS NULL` for
  a mention against a stale version) so it renders the honest dead-end rather
  than crashing a re-point lookup.
- **Two competing NLP-numbering schemes already exist** in this codebase
  (the architecture doc's 01–08 vs. the as-built `engine/passes.py`'s
  01/05/06, already diverged with a stale comment on NLP-01 itself). Adding
  more pass IDs without reconciling this risks a third drift. Mitigate: fix
  the NLP-01 comment as part of this work, and grep both locations before
  finalizing any new pass id (this plan proposes NLP-09 for the mention scan
  as a number verified unused in either scheme, but reconciliation is worth a
  quick separate pass).
- **The merge bench's Arabic-transliteration matching is genuinely hard.**
  Token-overlap similarity (free, already exists) only catches partial-name
  variants; wholly different transliterations of the same foreign name need
  contextual (model) judgment and may still be missed at first. This is a
  known-hard problem the architecture doc itself flags ("Arabic alias
  resolution is the actual hard part") — plan for iteration, not one-shot
  precision, and rely on the human merge bench as the real safety net rather
  than expecting the detector to be complete.

---

## 8. Open questions needing the owner

1. **Spend cap for the backfill.** Should the per-provider cap be raised
   temporarily for the one-time backfill run, and if so to what ceiling? (The
   plan can surface a cost estimate before the button fires, but the owner
   sets the number.)
2. **Mention-scan cadence.** Should the free deterministic mention scan
   (NLP-09) run automatically on every document save (cheap, keeps
   `mention_count` current) or stay strictly button-triggered like everything
   else in this era ("nothing runs unprompted")? This plan defaults to
   button-triggered for consistency with D-029 #3, but the scan is free, so
   the usual cost-based argument for gating it doesn't apply — worth an
   explicit ruling either way.
3. **Where does the "confirm a contradiction ruling" decision live in the
   UI?** The entity page's contradiction strip, the Reference-mode banner
   (§3.2), or both? Both are natural entry points to the same
   `entity-contradiction-ruling` decision; worth deciding whether one is
   canonical or both stay live.
4. **Scope of the fallback hyperlink UI (§5).** D-029 #6 frames it as a
   fallback "if the full dossier proves heavy" — this plan recommends building
   it early as a genuine first slice rather than holding it in reserve. Does
   the owner want it as an actual milestone, or only as an escape hatch to
   reach for later if the full entity page underdelivers?
5. **NLP numbering reconciliation** (§7's last risk) — worth a dedicated pass
   to align `architecture/deliverables/04-analysis-passes.md`'s pass catalog
   with the as-built `engine/passes.py` IDs, independent of this feature, or
   acceptable to leave the two schemes drifted and just avoid new collisions?
