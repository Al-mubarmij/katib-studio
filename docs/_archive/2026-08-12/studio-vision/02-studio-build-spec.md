# 02 · Studio Build Spec

Status: design/spec only. No code, config, or `var/` touched while writing this.
Companion doc: `docs/studio-merge/01-anchor-model-design.md` (owned by a separate
lane — the stable section/block id scheme). This spec depends on it in several
places, listed in one place in §2 below so the two docs can be kept consistent.

Source material this spec is grounded in:
- `docs/DEVIATIONS.md` entry **D-029** (the 10 owner-call rulings, final).
- The scratchpad decision sheet `deewan-cull-decision-sheet.md` (146-row
  keep/cut audit, its §7 defaults, superseded where D-029 overrides them).
- The scratchpad feature inventory `deewan-feature-inventory.md`.
- The scratchpad Studio-clone inventory `studio-source-inventory.md` (the
  external prototype — a *design reference only*; it persists nothing and is
  never code to copy).
- Direct reading of Deewan's real backend: `api/deewan_api/routers/artifacts.py`,
  `decisions.py`, `actions.py`, `workbench_ai.py`, `corpus.py`, `docs.py`,
  `events.py`; `api/deewan_api/busclient/artifacts.py`, `decisions.py`,
  `actions.py`, `workbench_store.py`; `api/deewan_api/engine/workbench_passes.py`,
  `prompts_default.py`; `api/deewan_api/notify/sse.py`; `contracts/decision-types.json`,
  `contracts/read-models.json`; `app/src/routes/workbench/*`, `app/src/lib/sse.ts`,
  `app/src/routes/router.tsx`.

---

## 1 · Owner summary (plain language)

**What gets built.** A new writing screen, "Studio," replaces the Episode
Workbench's draft pane as the place you actually write. It has four modes you
switch between with a header tab or ⌘1–4: **Write** (the manuscript),
**Arrange** (reorder the spine of sections), **Reference** (research beside
the draft, with a Context Basket of pinned material), and **Audition**
(try an alternative passage side-by-side, apply it or don't). A ⌘K command
palette searches everything and runs any of the 18 decision verbs. Everything
that isn't "the words on the page" — packaging, production downloads, cost —
moves to a fifth **Finish** area reached from Studio but not cluttering it.
A **Cut Floor** archives what gets removed, and a **Beat Inbox** holds what
hasn't been placed yet.

**What it's built on.** Nothing new is invented for saving, versioning, or
running AI. Every Studio action is one of the three things Deewan already
has: a save (`POST /api/artifacts`), a decision (`POST /api/decisions`), or
an action verb (`POST /api/actions/{verb}`). The AI-pass machinery (25
passes, one enforcement point, spend caps, the "labeled + editable +
dismissable, never resurrected" rule) doesn't change — Studio just changes
*where* each pass's button lives. The version history you already have (the
Reader, `?v=` links, real diffs) becomes Studio's "Versions" panel instead of
a new thing.

**What's genuinely new.** The four-mode shell UI itself; a real ⌘K palette
(Deewan promised one and never built it — the clone's is cosmetic, unbound
to any keyboard listener; ours must actually fire); Focus mode (pure chrome);
a Context Basket (a pinning layer over research you already have); a writer
into `floor_items` (the Cut Floor table exists today with zero rows and zero
writer — confirmed, only a test fixture ever inserts into it); a new
Auditions table (never reuse `wb_pass_results`, which supersedes and has no
alternatives history); a Beat Inbox view (a union of three existing feeds,
not a new store); and a minimal backup-restore UI (today restore is CLI-only).

**Order of construction** (unchanged from the decision sheet's sequencing,
restated per-phase below): Phase 2 shell + Write → Phase 3 Reference → Phase
4 Arrange → Phase 5 Cut Floor → Phase 6 Auditions → Phase 7 Finish → Phase 8
Beat Inbox. Phases 0–1 (backup+bootstrap, the anchor model) are owned
elsewhere and are prerequisites, not part of this spec.

**What you'll see, phase by phase.** After Phase 2: a new `/studio` (and
`/episodes/$ep/studio`) screen where you write and save exactly as today,
plus a note field on save, Focus mode, and a working ⌘K. After Phase 3:
research docs open in-panel next to the draft, with said-before search and
number-check live beside you, and a basket you can pin sources into. After
Phase 4: the read-only sections rail becomes something you can actually drag
to reorder, no confirm dialog. After Phase 5: things you cut show up in
`/library/floor` instead of vanishing. After Phase 6: you can draft an
alternative version of a passage and see it diffed against the current text
before deciding. After Phase 7: packaging/production/cost move out of your
way into Finish, and backups can be restored from the UI. After Phase 8: an
inbox of promises-you-made, parked ideas, and unused research facts, each
placeable into the spine.

**Reuse wins worth knowing about up front:**
- The version **note field already exists** in the real save schema
  (`ArtifactCreate.note`, `api/deewan_api/schemas/decisions.py:71-84`) and is
  already persisted (`busclient/artifacts.py:112-115`). This is not new
  backend work — Studio just needs to put a text input in front of it.
- `floor_items` is already exactly the right shape for the Cut Floor
  (`why_cut`, `cut_from_version`→`cut_to_version`, `state`, `tags_json`,
  `resurfaced_into_ep`) and `refs.py` already resolves `floor-item` URLs.
  Only the writer is missing.
- Cut Floor's cut-text capture can use the Reader's existing
  `GET /api/docs/{doc_id}/diff?a=&b=` (segment-level version diff) — meaning
  Cut Floor does **not** strictly need the anchor model to ship, unlike
  Arrange and Auditions.
- The Reader already does everything the clone's "Version Snapshots" panel
  fakes (the clone's restore only moves a UI badge, it never reverts text).
  Studio's Versions panel should link to the real Reader, not reimplement it.

**Biggest risk to flag now:** three phases (Arrange, parts of Reference, and
Auditions) are blocked on the anchor/stable-id model that a separate lane is
designing concurrently. §2 lists exactly what each phase needs from that doc
so the two stay in sync — this is the one place sequencing could slip.

---

## 2 · Dependencies on the anchor-model doc (`01-anchor-model-design.md`)

This spec does not invent an id scheme. Every dependency below is a question
this spec needs answered by that doc, not a design this doc is proposing.

| Phase | Dependency | Why | Hard/soft |
|---|---|---|---|
| Phase 2 (Write) | None, **if** Write ships as a single whole-document textarea over `body_ar` (matching today's model). Only becomes a dependency if Write is built block-based (clone's `StudioBlock[]` model, with per-block quick actions). | The clone's per-block actions ("Edit prose," "Create alternative," "Insert next block," delete) need a stable block id; a plain textarea does not. | Soft — avoidable by scope choice (see §3, Phase 2(b)). |
| Phase 3 (Reference) | The id scheme for a "block," and a link-table pattern for source↔block linkage (`usedInBlockIds` in the clone). | Reference's "Used in manuscript: block chips" needs something durable to point at across edits. `claim_usages (claim_id, seg_ref)` is the closest existing precedent — confirm whether `segments.seg_ref` (version-scoped) is reusable or a new stable key is required. | Soft — full-text pin/unpin ships without it; per-block linkage waits. |
| Phase 4 (Arrange) | The stable section/block id scheme itself, and whether it survives a save that reorders text. | D-024's open problem: sections are recomputed from text on every read today, nothing persists across edits. Any note or Vision Layer tag attached to a section before a reorder-commit needs to still point at the right section after. | **Hard.** Arrange cannot attach per-section metadata without this. |
| Phase 5 (Cut Floor) | None for the core mechanism. | `cut_from_version`/`cut_to_version` are artifact-version-scoped, not block-scoped; cut text is captured via the existing version-diff endpoint. | None — explicitly does not block on the anchor model. |
| Phase 6 (Auditions) | The exact `target` identifier an Audition record should store (segment ref? offset range? content fingerprint?), and whether it survives a save that doesn't touch the targeted passage. | An audition proposes an alternative for "this passage" — without a durable target, it can only be whole-document, which defeats the point. | **Hard.** |
| Phase 8 (Beat Inbox) | Arrange's stable section handling, transitively. | "Place in Spine" needs a real target list to place into; the MVP (append to end / append to a chosen section) can ship without it, but is weaker. | Soft — sequenced after Arrange regardless. |
| Vision Layers (cross-cutting addition, not a phase) | A span-level tag scheme. | Decision sheet §4: "Bind to a span-role/tag vocabulary you define... no `energy` ordinal, no hook/setup/climax/payoff enum, tags never scores." Tagging a *span* needs the same anchor primitive as Auditions' `target`. | Hard, whenever Vision Layers is built (not sequenced as its own phase here — it rides Arrange). |

**What this spec needs from `01-anchor-model-design.md`, concretely, before
Phase 4 starts:** (1) the id/anchor primitive itself — one that identifies a
section/block/span and is stable across saves that don't touch it; (2)
confirmation of where it's stored (a new column on an existing table, or the
reserved `segments`/`claim_usages` tables per the decision sheet's §5.2 "keep
forever" note); (3) whether `wb_suppressions`' text-hash-keyed dismissal
mechanism needs to change once ids exist (decision sheet: "introducing block
ids must not accidentally re-open dismissed items" — the two schemes must
coexist, not replace each other).

---

## 3 · Phase-by-phase build spec

### Phase 2 — Studio shell + Write

**(a) What it is.** The four-mode shell (header with mode switcher, dockable
left/right panels, ⌘K palette) and, functionally, only **Write** wired up in
this phase — a manuscript editor that saves through the real artifacts door,
with a version note, the existing crash-backup safety net, and 409 recovery.
Plus Focus mode and a working command palette.

**(b) Reuse vs. new.**
- **Reuse as-is:** the entire save contract and its edge cases —
  `POST /api/artifacts` with `{doc_id, body_ar, note, nonce, base_version}`;
  the 409 conflict shape (`ProblemError` carrying `conflict_ref`,
  `base_version`, `current_version`) and its single-option recovery
  ("load latest," never a force-overwrite — none exists in the schema, by
  design); the `workbench:draft-backup:{ep}` localStorage pattern exactly as
  implemented in `DraftPane.tsx:226-260` (write on every keystroke, restore
  only if strictly newer than server, clear on save, **never** clear on a
  409); the idempotency `nonce` convention; the Reader
  (`GET /api/docs/{doc_id}?v=`, `/versions`, `/diff?a=&b=`) as the backing
  for the Versions panel — do not reimplement snapshot/restore, link to the
  Reader; the SSE stream (`app/src/lib/sse.ts`, one connection, coalesced
  invalidation) for cross-panel freshness; the route-registration pattern in
  `router.tsx` (note the existing comment there about `/episodes/bootstrap`
  needing to register before `/episodes/$ep` for exact-segment priority —
  the same care applies to `/episodes/$ep/studio` vs. any literal sibling
  segment); the `episode-edit` decision type's `start-script` option for the
  no-script-yet state (creates the doc + its v1 artifact) exactly as
  `DraftPane`'s "Start the script" CTA does today.
- **Genuinely new:** the shell component tree (structurally informed by the
  clone's `StudioShell`/`StudioHeader`/mode-switch/panel-docking, but every
  data binding rebuilt against real endpoints, not the clone's
  `StudioContext` in-memory state); the version-note **UI** (the backend
  field already exists — see §1 — this is a text input plus wiring, not
  schema work); Focus mode (pure chrome — the workbench has no single-pane
  state today, per the decision sheet's "cheapest win in the whole graft");
  the ⌘K palette wired to real retrieval (`/search`'s objects+ask endpoints),
  the real route table, the 18 decision verbs, and the pass registry — and,
  unlike the clone, its shortcuts (⌘1–4, ⌘S, ⌘Shift+F) must be bound to an
  actual keydown listener, not shown as decorative `<kbd>` hints. Also new:
  shrinking the "Specified, not built" section of the global Keyboard
  Shortcuts sheet (`KeyboardSheet.tsx`) now that the palette is real.

**(c) Exact bindings.**
- `POST /api/artifacts` — the one write path for every save in Write mode.
- `GET /api/docs/{doc_id}?v=`, `GET /api/docs/{doc_id}/versions` — Versions
  panel.
- `GET /api/events?since=` — the shared SSE stream Studio must ride, not a
  second connection.
- `/search`'s existing object+ask retrieval — palette search results.
- `router.tsx`'s route table — palette's "jump to" list.
- `POST /api/actions/{verb}` / `POST /api/decisions` — any command the
  palette exposes that isn't a save (e.g. `episode-edit`/`start-script`).
- `GET /api/episodes/{ep}/passes`, `POST /api/actions/start-job` — needed
  once per-span pass invocation is wired in Write (see (e) below); the
  trigger, poll (`GET /api/runs/{run_id}`), and result-feed pattern are
  unchanged from `PassCard.tsx`.

**(d) Anchor-model dependency.** None for this phase **if** Write ships as a
single textarea over `body_ar`, matching Deewan's real document model today.
This is the recommended scope: the clone's block model (`StudioBlock` with
`id`/`beatId`/per-block quick actions) is aspirational relative to what
Deewan's backend actually stores, and adopting it here would silently make
Phase 2 depend on the anchor model before it exists. If the owner wants
per-block quick actions in Write itself (not just Arrange), that slice
should be deferred until the anchor model lands — flag as an explicit scope
call, not an oversight.

**(e) D-029 constraints.**
- **#2 (cost meter out):** Studio's header/canvas must not render cost,
  model id, or provider chrome — unlike the clone's per-card cost chip and
  unlike the current Workbench's per-episode cost strip. Spend visibility
  moves to Finish/`/ops/costs` (Phase 7).
- **#3 (AI on-demand only, human-authored auditions first):** nothing in
  Write auto-runs. The two rigor rules (AI output labeled + editable +
  dismissable; re-run never resurrects a dismissal) carry over unchanged
  from `run_workbench_pass`.
- **#4 (pass line):** if/when per-span pass invocation is wired into Write,
  only `register_translate`, `voice_consistency`, `sensitivity_read`, and
  `cold_read` may be invoked from inside the writing surface. Everything
  else is Phase 7 territory.
- Explicitly **not ported** from the clone: the standing ownership-notice
  banner (keep its *sentence* as help copy, not persistent chrome).

---

### Phase 3 — Reference + Context Basket

**(a) What it is.** Research documents open beside the draft with an
in-panel reader (no navigating away to read), plus said-before search,
number-check, and research-vs-script coverage, all visible while writing.
The Context Basket is a pinning layer over this material that also declares
the boundary of what an AI pass may see when invoked from Reference.

**(b) Reuse vs. new.**
- **Reuse as-is:** `ResearchPanel.tsx`'s in-panel expandable reader pattern
  (a deliberate fix after a walkthrough found that clicking out broke flow —
  do not regress this); `CorpusMemoryPanel.tsx`'s three independent fetches
  (number-check, coverage, concordance) as three independent calls, not one
  merged endpoint, so one slow/failing call doesn't block the others; the
  Reader's document/segment endpoints for opening a full source.
- **Genuinely new:** the Context Basket itself. Recommend it ships as
  ephemeral, per-episode client state (same pattern as the crash-backup
  localStorage key) rather than a new server table in this phase — promote
  to persistence only if Cut §5's "keep-forever" notes demand it later. The
  basket's role as "the declared boundary for what a pass's `needs` may see"
  is new UX, not new backend: it narrows which already-fetched documents get
  included as `research`/`library` inputs when a pass is invoked from
  Reference, it does not change `run_workbench_pass`'s `needs` mechanism
  itself.
- Passes bound here (per the decision sheet's per-pass table): `digest`,
  `research_gap_audit`, `jokes_match`, `jokes_mining`, `episode_brief`. Note:
  D-029 #4's "inside the writing surface" list (register-shift, voice,
  sensitivity, cold read) governs passes invoked **at a span while
  drafting** in Write; it does not explicitly place these five
  research-comprehension passes, which the decision sheet separately
  assigns to Reference because they read research, not the draft. This spec
  treats them as living in Reference (on-demand, not auto-run) under that
  reading — **flag for one-line owner confirmation** that this doesn't
  conflict with #4's intent.

**(c) Exact bindings.**
- `GET /api/docs?ep=&role=research` — the document list.
- `GET /api/docs/{doc_id}?v=`, `/segments?v=`, `/versions` — in-panel reader.
- `GET /api/corpus/concordance?q=` — said-before search.
- `GET /api/episodes/{ep}/research-vs-script` — coverage (also the future
  feed into Cut Floor's research-side bucket, Phase 5).
- `GET /api/episodes/{ep}/number-check` — near-miss numeric check.
- `GET /api/episodes/{ep}/passes`, `POST /api/actions/start-job`,
  `GET /api/runs/{run_id}` — the five Reference-mode passes above, same
  trigger/poll/result pattern as everywhere else.

**(d) Anchor-model dependency.** Soft. Full-text pin/unpin and "jump to
blocks that already reference this source" (read-only, over data that's
already hand-wired in fixtures but not yet in real Deewan data) ship without
the anchor model. Per-block source↔draft linkage (the clone's editable
`usedInBlockIds`, letting the writer link/unlink a source to a specific
block from the UI) needs the id scheme from `01-anchor-model-design.md` —
defer that slice; when it lands, prefer reusing the `claim_usages
(claim_id, seg_ref)` shape as precedent for a `source_usages
(excerpt_id, seg_ref)`-style table rather than inventing a new pattern.

**(e) D-029 constraints.** Entities (#6) and Timeline (#7) are RESERVED, not
this phase's job — but note the plug-in point for later: once
`entity_dossier`/`entity_mentions`/`entity_relations` exist, Reference's
source excerpts and the Context Basket become the natural surface to show
"what the show already said about this entity" and any contradiction strip,
because Reference is already where research material is read closely. Do
not build any of that now; just don't design Reference in a way that
precludes it.

---

### Phase 4 — Arrange

**(a) What it is.** The read-only Sections rail becomes a real spine: direct
reorder (drag or move-up/down), undo, no confirm modal, no Accept/Reject —
every change writes straight through the artifacts door like any other save.

**(b) Reuse vs. new.**
- **Reuse as-is:** `engine/sections.py`'s heading-derived split function —
  this already generates exactly the list Arrange displays; ABSORB per the
  decision sheet, not rebuild.
- **Genuinely new:** making the list *live* — a reorder is implemented as
  reassembling `body_ar` from the moved sections and saving it via the
  normal `POST /api/artifacts` call (same wire contract, same 409 handling,
  same `base_version` guard as Write). "Undo" has two layers: an in-session
  client-side undo stack before a commit, and — once committed — the version
  history itself is the durable undo (re-saving a prior version's `body_ar`,
  fetched from the Reader, reverts a reorder exactly as it would revert any
  other edit).
- **Explicitly not ported:** the clone's "Impact Preview" confirm modal
  (Cancel/Confirm ceremony gating a fully reversible move) — decision sheet
  names this as the exact kind of ceremony already rejected, now applied to
  the most reversible operation in the product. Keep its *sentence* ("prose
  is not regenerated automatically") as static help copy if useful; show
  affected state after the move, non-blocking, never gating.

**(c) Exact bindings.**
- `GET /api/episodes/{ep}/sections` — existing sections endpoint (currently
  feeding `SectionsRail.tsx`), REWORK target: same data, new interaction.
- `POST /api/artifacts` — every reorder commit, identical contract to Write.
- `GET /api/docs/{doc_id}?v=` — undo-via-history, same Reader binding as
  Phase 2's Versions panel.

**(d) Anchor-model dependency. HARD.** This is D-024's exact open problem:
sections are recomputed from text on every read, and nothing persists a
per-section id across edits today. Arrange itself can ship *reorder-only*
without ids (a reorder is just a text reassembly + save, and sections are
re-derived fresh after each save regardless). It becomes a hard blocker the
moment Arrange needs to carry **any metadata attached before commit** —
a note or a Vision Layer tag put on a section in the UI must not be
orphaned by the reorder-then-save round trip. Needed from
`01-anchor-model-design.md` before this ships with metadata: (1) the
stable section/block identifier itself; (2) whether it's derived
deterministically from content (so a save that doesn't touch a section
keeps its id) or requires a stored table; (3) explicit confirmation that
this does not collide with `wb_suppressions`' text-hash keying.

**(e) D-029 constraints.** No confirm modal, no Accept/Reject (explicit
non-goal, restated from (b)). No AI passes run inside Arrange in the current
registry — `engine/sections.py` is deterministic/$0, so D-029 #4's pass line
doesn't apply here directly. Vision Layers (Thesis & Argument / Visual
Intent & B-Roll / Humour & Callbacks / Performance & Pace), if built as an
overlay on Arrange's spine, must bind to an owner-defined span-role/tag
vocabulary — explicitly **no** `energy: high/med/low` ordinal and **no**
hook/setup/climax/payoff enum (decision sheet §4 guards) — and itself
depends on the same anchor primitive as Auditions' `target` (§2 table).

---

### Phase 5 — Cut Floor

**(a) What it is.** An archive of what's removed from the draft —
"creative memory," not silent deletion — visible and revisitable at
`/library/floor`, fed automatically from three sources rather than requiring
manual filing.

**(b) Reuse vs. new.**
- **Reuse as-is:** the `floor_items` table exactly as it exists —
  `floor_id, text_ar, kind, ep, cut_from_version, cut_to_version, why_cut,
  tags_json, state, resurfaced_into_ep, created_at` (`contracts/read-models.json`).
  Confirmed by full-repo grep: **zero application writers exist today** —
  the only `INSERT INTO floor_items` anywhere in the codebase is test
  fixture setup (`api/tests/conftest.py:602`); `read_models/library.py`'s
  `list_floor()` is a pure read. `refs.py` already resolves
  `floor-item → /library/floor#{id}`. The `/library/floor` page ABSORBS
  Studio's Cut Floor as its writer — it becomes the cross-episode archive
  view, no new page.
- **Genuinely new: the writer.** No decision type currently targets
  `floor_items`. Recommend a new decision type, `floor-item`, mirroring the
  existing no-ceremony CRUD shape used by `library-item` and
  `source-declare` (options: `create`, `restore`, `discard`), requiring an
  addition to `contracts/decision-types.json` plus an effect handler in
  `busclient/actions.py` that inserts the row. This is an implementation
  prerequisite this spec flags but does not itself design.
- **Feed wiring (three sources):**
  1. **Arrange deletions** (Phase 4) — when a reorder-save removes a
     section, write a `floor_items` row with `cut_from_version = base_version`,
     `cut_to_version =` the version the delete-save produced.
  2. **Research-vs-script coverage's "research-only" bucket**
     (`GET /api/episodes/{ep}/research-vs-script`) — its research-side twin;
     wire it as a source the writer can formally cut into the floor rather
     than leaving it a passive read-out, per the decision sheet's REWORK
     note.
  3. **Dismissed AI items** (per D-029 #5 — this overrides the sheet's
     default of invisible-only suppression). The `ai-feedback` action's
     `dismiss` effect (`busclient/actions.py`) currently only calls
     `add_suppression` against `wb_suppressions`. It needs extending to
     *also* insert a `floor_items` row on dismiss, so the item is both
     suppressed (won't resurrect on re-run, per the no-resurrect rule) and
     visible as cut-floor memory.

**(c) Exact bindings.**
- New: `POST /api/decisions` (`type: "floor-item"`) or, if following the
  `library-item`/`source-declare` precedent more closely, a new verb through
  `POST /api/actions/{verb}` mapped in `VERB_TO_DECISION_TYPE` — either is
  consistent with "the one write door," pick whichever matches how the
  anchor-model lane resolves section identity (an artifact-version-scoped
  write is simplest; a block-id-scoped one may prefer the actions door for
  symmetry with `ai-feedback`).
  is extended, not replaced.
- `GET /api/docs/{doc_id}/diff?a=&b=` — the existing segment-level version
  diff, reused as the source of the cut `text_ar` for Arrange-driven cuts
  (see (d)).
- Existing, unchanged: `GET /library/floor` read model.

**(d) Anchor-model dependency.** **None for the core mechanism** — this is a
reuse win worth restating. `cut_from_version`/`cut_to_version` are
artifact-version pairs, not block ids; the diff between those two versions
(`GET /api/docs/{doc_id}/diff?a=&b=`) already tells you what text
disappeared, without needing a stable block/section identifier. Cut Floor
can ship *before* the anchor model lands, using version-diff instead of
block ids — sequence this ahead of Auditions if the anchor-model timeline
slips.

**(e) D-029 constraints.** State vocabulary is fixed
(`available`/`resurfaced`/`discarded`/`quarantined` — quarantined items stay
**visible** as anti-examples, never hidden, matching "revisitable, never
silently gone"). `why_cut` vocabulary is fixed
(`time`/`fit`/`risk`/`quality`) — Arrange-driven cuts and AI-dismissal-driven
cuts need a sensible default mapping (e.g., AI dismissals default toward
`quality`/`fit`; Arrange deletions toward `fit`), with the writer able to
override at cut time rather than the system guessing silently.

---

### Phase 6 — Auditions

**(a) What it is.** A non-destructive way to try an alternative version of a
passage: draft it, see it diffed against the current canonical text, and
explicitly apply or discard it. Never auto-applied; nothing runs unprompted.

**(b) Reuse vs. new.**
- **Reuse:** `normalize_ar()` (already used for `wb_suppressions`' content
  hashing in `busclient/workbench_store.py`) as the normalization primitive
  for Arabic-aware diffing — reuse the normalization, not the hashing
  itself. `GET /api/docs/{doc_id}/diff?a=&b=` is a **different** thing
  (segment-level diff between two *saved* versions) and does not cover
  Auditions' need: a live word-level diff between the current draft and an
  *unsaved* proposed alternative. Deewan has no equivalent to the clone's
  `worddiff.ts` today — this is genuinely new code, following the same
  Arabic-tolerant discipline the concordance/suppression code already
  applies (grapheme-cluster-safe, direction never inferred from content).
- **New table — never `wb_pass_results`.** `wb_pass_results` supersedes per
  `(ep, pass_id)` by design and has no alternatives history; reusing it for
  Auditions would silently break that invariant. Proposed shape (design
  intent, not DDL): `id, ep, doc_id, target (anchor — see (d)), text_ar,
  origin ('author' | 'pass:{pass_id}'), state
  ('staged'|'canonical'|'dismissed'|'cut_floor'), created_at, created_by`.
  **Do not** import the clone's `origin: 'author_draft' | 'collaborator' |
  'assistive_instrument'` enum wholesale — Deewan has no collaborator
  identity model; use `'author' | 'pass:{pass_id}'` instead, per the
  decision sheet §4.
- Applying an audition = a normal `POST /api/artifacts` save (swap the
  targeted passage's text for the audition's text within `body_ar`),
  through the same wire contract, `base_version`-guarded like any other
  save — not a bespoke "apply" endpoint. Dismissing an audition transitions
  its state to `dismissed`; per the Cut Floor/Beat Inbox "two tenses of the
  same object" observation in the decision sheet §4, a dismissed audition
  should also produce (or link to) a `floor_items` entry — the same "no
  longer placed" bucket Arrange deletions feed.

**(c) Exact bindings.**
- New decision type or action verb for the Audition lifecycle (create /
  stage / apply / dismiss), mirroring the no-ceremony CRUD shape used by
  `library-item`; requires the same `contracts/decision-types.json` addition
  called out in Phase 5.
- `POST /api/artifacts` — applying an audition.
- Cut Floor's write path (Phase 5) — dismissing an audition.
- Reader's `?v=` (Split View compare) — see (e).

**(d) Anchor-model dependency. HARD.** An Audition record's `target` field
needs a durable identifier for "this passage" — one that survives a save
that doesn't touch the targeted passage (the common case). Needed from
`01-anchor-model-design.md`: the exact shape of that identifier (segment
ref? offset range? content fingerprint?) and confirmation it's stable
across unrelated edits. AI-origin auditions (deferred per D-029 #3 anyway)
have an additional dependency: a pass would need to emit output scoped to
one anchor unit rather than the whole document, which itself waits on the
anchor model's granularity decision — not designed here, just flagged as a
second-order dependency for whenever #3's "later" arrives.

**(e) D-029 constraints.** **#3 — human-authored first.** Build the
duplicate → edit → compare → commit-or-cut-floor loop for human-authored
alternatives only in this phase; AI-origin auditions (a pass result joining
this table instead of superseding in `wb_pass_results`) are explicitly
deferred until the human-authored record shape has survived real use. Keep
"commitment updates canonical prose by explicit human decision only" as an
invariant (not literal copy from the clone). Split View — an existing
Studio-wide addition, not new to this phase — is the compare UI: bind it to
the Reader's `?v=` past versions and to Auditions, with the clone's
non-mutating guarantee kept as a *real* guarantee (Split View never writes).

---

### Phase 7 — Finish

**(a) What it is.** Everything that isn't the manuscript itself — packaging
(titles/thumbnails/description/reels), production (asset list, quote cards,
pronunciation, end-screen notes, promise tracker) downloads, exports, and
the AI cost meter — moves out of the four writing modes into one place
reached from Studio's header but never rendered inside Write/Arrange/
Reference/Audition. Also: a minimal restore UI for backups.

**(b) Reuse vs. new.**
- **Reuse wholesale, unchanged:** every pass's actual logic
  (`titles_pack`, `thumbnail_words`, `description_seo`, `reels`,
  `clickbait_gap`, `english_subtitles`, `pronunciation`, `asset_list`,
  `quote_cards`, `end_screen_notes` — all existing `WB_PASSES` entries);
  `PackagingPanel.tsx`/`ProductionPanel.tsx`'s data-fetching pattern
  (`GET /api/episodes/{ep}/passes`, `POST /api/actions/start-job`,
  `GET /api/runs/{run_id}`) moves wholesale to the new Finish surface, not
  rebuilt; `exports.py`'s two download endpoints
  (`GET /api/episodes/{ep}/export/production-sheet.docx`,
  `GET /api/episodes/{ep}/export/transcript.txt[?lang=en]`) reused as
  plain `<a href>` links exactly as today; `/ops/backups`' real
  create/list/verify endpoints reused for the backup half of this phase.
- **Genuinely new:** the Finish surface itself — recommend it be a fifth
  mode reachable from Studio's header switcher (structurally consistent
  with Write/Arrange/Reference/Audition) so that packaging/production/cost
  chrome is architecturally incapable of leaking into the four writing
  modes, rather than merely a UI convention that could drift; the cost
  meter, relocated here (logic reused from the current Workbench's
  cost-strip sum over `wb_pass_results.cost_usd`, UI moved); the
  backup-restore UI (D-029 #9) — **no restore endpoint exists today at
  all**, confirmed CLI-only. Needs a new backend endpoint, e.g.
  `POST /api/backups/{name}/restore`, mirroring the existing
  `/api/backups/{name}/verify` shape, plus a confirm-ceremony UI — this is
  exactly the kind of destructive-adjacent, whole-store operation the
  existing `confirm` or `reason` ceremony tiers exist for (see the decision
  contract's ceremony types in `contracts/decision-types.json`); flag the
  new endpoint as an implementation prerequisite this spec does not itself
  design.

**(c) Exact bindings.**
- `GET /api/episodes/{ep}/passes`, `POST /api/actions/start-job`
  (`kind: "workbench-pass"`), `GET /api/runs/{run_id}` — all packaging/
  production passes.
- `GET /api/episodes/{ep}/export/production-sheet.docx`,
  `GET /api/episodes/{ep}/export/transcript.txt[?lang=en]` — exports,
  unchanged.
- `GET/POST /api/backups`, `POST /api/backups/{name}/verify` — existing.
- `POST /api/backups/{name}/restore` — **new**, proposed shape only.

**(d) Anchor-model dependency.** None. Every pass bound here already
operates at whole-document/whole-episode granularity (`needs` are `draft`,
`research`, `sections`, `comments`, `claims`, `profile` — none per-block).
This phase can ship independent of the anchor model's timeline.

**(e) D-029 constraints.** **#1** (audience memory stays out of the writing
surface — the 5 comment-driven passes and stats live on the episode record,
not here or in Write) and **#2** (cost meter out of the writing surface,
landing here or at `/ops/costs`) both directly define this phase's scope by
exclusion. **#4**'s pass line ("behind Finish: all packaging, production,
audience passes") is the assignment rule for which pass cards live here.
**#9** (build a minimal restore UI) is this phase's other deliverable.

---

### Phase 8 — Beat Inbox

**(a) What it is.** A holding pen for material that hasn't been placed yet —
unkept on-air promises, parked ideas, unused research facts — the "not yet
placed" counterpart to Cut Floor's "no longer placed." (Telegram capture
into this inbox is **cut entirely** per D-029 #10 — not specified here at
all, not even as a stub.)

**(b) Reuse vs. new.**
- **Reuse as-is:** `promise_tracker` pass output (existing `WB_PASSES`
  entry, `needs = {draft, claims, profile}`) — REWORK per the decision sheet
  from a standalone pass card into an inbox feeder; `library_items`' existing
  `parking-lot` kind (one of its 6 kinds, already CRUD'd via the
  `library-item` decision type at `/library/bits`) — direct reuse, no new
  table; research-vs-script coverage's "research-only" bucket
  (`GET /api/episodes/{ep}/research-vs-script`) as the unused-research feed
  — the same endpoint Cut Floor's research-side twin reads (Phase 5),
  read here for a different purpose (not-yet-used vs. formally-cut).
- **Genuinely new:** an inbox **view** that unions these three read models
  into one list. This can be a pure read-model aggregation with no new
  table, as long as each item's own lifecycle (dismiss/edit/restore for
  `promise_tracker` items via `ai-feedback`; edit/delete for parking-lot
  items via `library-item`) continues to route through its **source's own**
  write door rather than inventing an inbox-specific state machine.
  "Place in Spine" (the clone's per-item action) is not a new endpoint: it's
  the inbox item's text inserted into the draft via a normal
  `POST /api/artifacts` save, done through Write or Arrange.

**(c) Exact bindings.**
- `GET /api/episodes/{ep}/passes` — read `promise_tracker`'s latest result.
- `GET /api/library-items?kind=parking-lot` — parked ideas.
- `GET /api/episodes/{ep}/research-vs-script` — research-only bucket.
- `POST /api/artifacts` — "place in spine."
- `POST /api/actions/ai-feedback`, `POST /api/decisions` (`library-item`) —
  per-item dismiss/edit/restore, routed through each item's own source.

**(d) Anchor-model dependency.** Soft. Placing an item at a *specific point*
in the spine benefits from Arrange's stable section handling; the MVP
(append to the end, or to a section chosen from Arrange's current
non-durable list) does not strictly require it. Ship this phase after
Arrange regardless, so "place in spine" has a real target to place into —
this is why it's sequenced last.

**(e) D-029 constraints.** **#10 — Telegram capture is cut entirely,** not
deferred; do not spec any mobile/phone/Telegram intake path, stub or
otherwise. (Note the sheet's OPEN/parked sub-question — whether Telegram's
*other* touchpoints such as notifications, quick-approve, file-drop fallback
should also be removed — is explicitly undecided and out of scope for this
spec; it is not this phase's job to resolve.) This phase is last in
sequencing because it depends on `promise_tracker`, parking-lot items, and
coverage's research-only bucket already having "somewhere to land," which in
turn assumes Arrange and Cut Floor exist.

---

## 4 · Episodes-board card rework (D-029 #8)

Not a phase, but flagged per the brief. `app/src/routes/EpisodesPage.tsx`
currently backs `/episodes/board` (stage-only kanban cards). D-029 #8
overrides the decision sheet's plain "keep as-is": since Studio episodes run
roughly one week each and are mostly post-research, stage-only cards are
weak signal. Cards should instead track **per-episode content to-dos** —
candidate bindings, all already-existing data: Beat Inbox item counts
(Phase 8), Cut Floor items pending a decision (Phase 5, `state = 'available'`
awaiting `resurfaced`/`discarded`), the `last_failed` field already present
on the passes feed (`GET /api/episodes/{ep}/passes`, defined in
`routers/workbench.py:622`) for a stalled-pass indicator, and version
recency from the artifacts chain (how long since the script's last save).
Multi-user visibility is explicitly a *secondary* motivation per D-029 #8,
not the driver — do not over-build for a multi-editor scenario that doesn't
exist today (the ceremony layer for that was separately cut).

---

## 5 · Constraints that apply throughout (restated from the decision sheet §3)

- **One write door.** Every Studio action is `POST /api/artifacts`,
  `POST /api/decisions`, or `POST /api/actions/{verb}` — never a bespoke
  endpoint. Two phases (5, 6) require additions to
  `contracts/decision-types.json`; this spec flags exactly where but does
  not design the JSON itself.
- **AI is button → job → labeled card, no chains, on-demand only.** No
  phase in this spec introduces auto-run or pipelined passes. Every trigger
  is `POST /api/actions/start-job` with `params.kind = "workbench-pass"`,
  polled via `GET /api/runs/{run_id}`.
- **Dormant providers never fabricate.** Unchanged — Studio inherits
  `run_workbench_pass`'s honest-degrade behavior everywhere it invokes a
  pass.
- **Arabic-first, bidi-correct.** Content direction follows content, not
  chrome (an Arabic draft stays RTL inside whatever chrome direction Studio
  ships; IDs/numbers/URLs stay LTR-isolated inside Arabic text). This
  applies to every phase's UI, not called out per-phase above to avoid
  repetition.
- **Two rigor rules, unchanged everywhere:** every AI output is labeled,
  editable, and dismissable end-to-end; a re-run never resurrects what was
  dismissed. Phase 5's extension (dismissed items also reaching the Cut
  Floor) adds visibility, it does not weaken the no-resurrect guarantee —
  `wb_suppressions` keeps doing what it does today, `floor_items` becomes an
  additional, visible record of the same event.
- **Entities and Timeline are reserved, not this spec's job.** Phase 3 notes
  the one concrete future plug-in point (Reference/Context Basket as the
  natural surface for entity dossiers once they exist); no other phase
  should be designed in a way that precludes that later integration, but
  none should build toward it now either.

---

## 6 · Open items needing an owner decision

1. **Phase 3, pass placement:** confirm that `digest`, `research_gap_audit`,
   `jokes_match`, `jokes_mining`, and `episode_brief` living in Reference
   (on-demand, not auto-run) is consistent with D-029 #4's intent — #4's
   literal wording only names Write-mode span passes and Finish-mode
   packaging/production/audience passes, and doesn't explicitly place these
   five. Default taken in this spec: they belong to Reference, per the
   decision sheet's original per-pass assignment.
2. **Phase 5/6, write-door mechanics:** whether the new `floor-item` and
   Audition lifecycle actions should be modeled as new `decision-types.json`
   entries reached via `POST /api/decisions`, or as new verbs through
   `POST /api/actions/{verb}` (mirroring `ai-feedback`'s verb pattern more
   closely, since both interact with suppression/cut-floor together). Either
   is consistent with "one write door" — this is an implementation
   preference, not a design gap, but worth settling before Phase 5 starts
   since Phase 6 follows the same pattern.
3. **Phase 5, `why_cut` defaults:** what `why_cut` value (`time`/`fit`/
   `risk`/`quality`) Arrange-driven and AI-dismissal-driven cuts should
   default to, versus always prompting the writer to choose. This spec
   suggests sensible defaults with an override, but doesn't mandate either.
4. **Phase 7, restore ceremony tier:** whether `POST /api/backups/{name}/restore`
   should be `confirm` or `reason` ceremony (contracts/decision-types.json's
   existing tiers) — a whole-store restore is destructive-adjacent enough
   that `reason` (with the existing 12-character minimum) seems more
   consistent with the app's own pattern for irreversible-feeling actions,
   but this spec doesn't mandate it.
