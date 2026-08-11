# Giving Deewan's Studio a real "studio feel" — the missing personality + pro-tool design directions

Read-only research + design analysis. No code was changed.

Scope inspected:
- Running app: `http://localhost:5174/studio` (Write mode, ep `sk-e010`, v17).
- Studio code: `/Users/monzirbashir/Downloads/deewan-local/app/src/features/studio/` (all 14 files).
- Nav + routes: `app/src/components/AppShell.tsx`, `app/src/routes/router.tsx`, `app/src/routes/AppLayout.tsx`, `app/src/routes/TodayPage.tsx`.
- Augmentation fuel: `api/deewan_api/engine/prompts_default.py` (25 passes), `api/deewan_api/routers/corpus.py` (concordance, research-vs-script), `api/deewan_api/routers/workbench.py` (number-check), `claims.py`.
- Decisions: `docs/DEVIATIONS.md` D-029 (10 owner calls) and D-030 (anchor-model / studio open questions).

---

## 1. The missing personality — name it plainly

**The studio has the *furniture* of a pro tool but none of the *reflexes*. It is a stage set, not a cockpit. The missing personality is "the reactive instrument" — a workbench where the selection is sovereign, every panel is a live instrument trained on that selection, and the tool volunteers what it knows about the work.**

A real NLE (Final Cut Pro, Premiere) feels like a studio because of three behaviors, none of which Deewan's studio currently has:

1. **Selection is sovereign.** Click a clip and the entire environment retargets: the Inspector fills with *that clip's* real parameters, the timeline highlights it, scopes update. In Deewan, selecting a block barely propagates — the Inspector's default state is an italic sentence ("Select a manuscript block or beat to inspect details and context"), and even after selection its sections read "0 / No external excerpts linked / No alternative drafts / 0 Pinned." Selection drives nothing because nothing is wired to it (see §4 for the exact code reasons).

2. **Nothing on screen is decorative.** In an NLE every pixel is a control or a live readout. Deewan's studio is full of *brochure copy*: the same italic `studio.subtitle` blurb ("Human-led creative environment for manuscript writing, story arrangement, external source reference, and non-destructive auditions") is painted into every workspace header, and the right panel's Context Basket is a paragraph *explaining* the basket rather than *being* the basket. It reads like marketing, not machinery.

3. **The tool has opinions and knowledge it volunteers.** Scopes, markers, warnings, waveform, "media offline." Deewan owns a genuinely rich intelligence layer — 25 model passes, a claims corpus, concordance search, number-check, research-vs-script coverage, an anchor model — and **none of it is reachable from the writing surface at all.** The one place a writer works is the one place the app knows nothing.

The net effect the owner is describing as "useless": the studio *looks* like a studio (dark chrome, four-mode switcher, ⌘K palette, dockable panels, margin dots) but *behaves* like a form. The chrome writes a cheque the mechanics don't cash. The fix is not more chrome — it's wiring selection → panels → real data, and burying the occasional stuff so the canvas breathes.

A secondary personality gap worth naming: **the labels lie.** `beat.kind` (hook/setup/climax/payoff/transition) and `beat.energy` (high/medium/low) look like editorial metadata a story tool would compute — but `studioModel.ts` derives them cosmetically (`energy` = a word-count band; `kind` = `idx % 5`). They are, by the code's own comment, "plain visual labels ... never scores/gates/ranks." A pro tool's readouts *mean something*; decorative editorial chrome is worse than none, because it invites trust it can't honor.

---

## 2. Pro-tool patterns to adopt (mapped to this app)

### 2a. A menu bar (File / Edit / …) — the burial ground for everything occasional

The owner wants progressive disclosure via menus/submenus. A menu bar is the correct vehicle: it holds the ~80% of commands that must *exist* but must not *occupy the canvas*. Proposed top level and what gets buried:

**Proposed menu-bar top level: File · Edit · Insert · View · Assist · Window · Help**

- **File** — New block · Save Version (⌘S) · **Version History…** (moves the version list OUT of the left panel — see §4) · Restore version… · Backups & Restore… (D-029 #9) · Export ▸ (Production sheet · English subtitles · Quote cards · Reels · Asset list · End-screen notes) · Back to episode.
- **Edit** — Undo · Redo · Cut/Copy/Paste block · Delete block · **Send to Cut Floor** · Find in draft… · **Find in corpus (Concordance)…** (`/api/corpus/concordance`).
- **Insert** — Block ▸ (Scene header · Spoken · Direction · Visual cue · Note) · Beat · Source excerpt / citation · Audition (alternative) · Pin selection to Context Basket.
- **View** — Workspaces ▸ (Focus · Write · Reference · Arrange — see §2e) · Show/Hide Spine (left) · Show/Hide Inspector (right) · Split View · Focus Mode · Creative Layers ▸ (Thesis · Visual · Humour · Delivery) · Show margin markers.
- **Assist** (the AI, on-demand only per D-029 #3) — the four writing-surface passes as direct items: Register shift · Voice consistency · Sensitivity read · Cold read. Then **Research reading ▸** (Digest · Research gap audit · Jokes match · Jokes mining · Episode brief — the five D-030 puts in Reference). Then **Finishing… ▸** which routes to Finish (all packaging/production/audience passes live off the writing surface, D-029 #4). Dismissed AI items → Cut Floor (D-029 #5).
- **Window** — Command Palette (⌘K, already exists) · the four workspaces · panel toggles · Reset workspace.
- **Help** — Keyboard shortcuts (`?`, already exists) · About Deewan · Glossary.

What is *buried* here (per the owner's "hide it in menus"): version history/restore, all exports, backup/restore, layout/workspace management, prompt editing, concordance, and every occasionally-used pass. What stays on canvas is only what acts on the current selection (see §2f).

Note on affordance: a literal macOS-style menu bar is unusual on the web. The equivalent that fits Deewan's existing header is a **compact command-menu row** (File/Edit/… as click-to-open dropdowns) living where the current mode switcher sits, with ⌘K as the fast path. Confirm the exact form with the owner (open question).

### 2b. Collapsible left nav + hover-submenu with direct links (derived from `router.tsx`)

The app **already has** a collapsible rail (`AppShell.tsx`: `navExpanded` state, collapses to icons via `--w-nav-collapsed`). What it lacks is the hover-submenu of *direct deep links* the owner wants (no landing on an intermediary page first). The route table gives an exact submenu per area:

| Nav item | Route | Hover-submenu (direct links) |
|---|---|---|
| **Today** | `/today` | Activity (`/activity`) · Search (`/search`) |
| **Episodes** | `/episodes` | New episode (`/episodes/new`) · Bootstrap back-catalogue (`/episodes/bootstrap`) · *(current ep →)* Workbench (`/episodes/$ep/workbench`) · Studio (`/episodes/$ep/studio`) |
| **Studio** | `/studio` (resolves to current ep) | **Write** (`…/studio?mode=write`) · **Arrange** (`?mode=arrange`) · **Reference** (`?mode=reference`) · **Audition** (`?mode=audition`) · Version history |
| **Library** | `/library` | Research (`/library/research`) · Scripts (`/library/scripts`) · Claims (`/library/claims`) · Entities (`/library/entities`) · Registry (`/library/registry`) · Timeline (`/library/timeline`) · Cut Floor (`/library/floor`) · Snapshots (`/library/snapshots`) · Comments (`/library/comments`) · Bits (`/library/bits`) · About (`/library/about`) |
| **Audience** | `/audience` | Videos (`/audience/videos`) · Sources / Peer radar (`/audience/sources`) · Comments (`/library/comments`) |
| **Operations** | `/ops` | Runs (`/ops/runs`) · Journal (`/ops/journal`) · Health (`/ops/health`) · Costs (`/ops/costs`) · Backups (`/ops/backups`) · Runbook (`/ops/runbook`) |
| **Settings** | `/settings` | Show (`#show`) · Profile (`#profile`) · Appearance (`#appearance`) · Prompts (`#prompts`) · Connections (`/settings/connections`) |

Two areas benefit most: **Library** (currently a front page you must click through — 11 real sub-surfaces exist and each is a bookmarkable route) and **Studio** (the four modes are already deep-linkable via `?mode=`, so the hover submenu is pure win — jump straight into Arrange or Reference without loading Write first).

Interaction: expand-on-click for the rail (keep the existing toggle), reveal-on-hover for the submenu flyout on desktop; on touch, first tap expands, second navigates. The whole shell already mirrors for RTL via logical properties — the flyout must too.

### 2c. Context-sensitive Inspector (right panel) — the single highest-value change

Today the Inspector (`StudioInspector.tsx`) is gated entirely behind selection and, even when populated, shows dead sections. Make it a true NLE inspector that **retargets to the current selection** and pulls **real Deewan data**:

- **Nothing selected → a document dashboard** (not an italic hint). Show: episode brief one-liner; **number-check status** (`GET /api/episodes/{ep}/number-check`: N matched / M near-miss / K draft-only); **coverage** (`research-vs-script`); word/section count; current version + dirty/saving state (the context already exposes `dirty`, `saving`, `currentVersion`); Context Basket contents.
- **Block selected → the block instrument.** Kind + speaker + **anchor id `#b<K>`** (D-030 anchors every block); **Linked sources** (real research docs — needs the wiring in §4); **Auditions for this block** (apply/dismiss already work client-side); **Author notes**; **on-demand pass buttons scoped to the block**: Register shift · Voice consistency · Sensitivity read · Cold read (D-029 #4); **Concordance** ("find this phrase across the whole corpus" → `/api/corpus/concordance`); **number-check hits** that fall on this block; "Add to Context Basket."
- **Beat selected → the beat instrument.** Beat title; kind/energy (relabel honestly, or drop — see §1); block list with drag handles; move-to-inbox; beat notes; which sources feed the beat.

This is what turns selection from a no-op into the spine of the whole feel.

### 2d. Drag-and-drop (Arrange as an editor-style timeline)

Arrange (`ArrangeWorkspace.tsx`) currently reorders with **ArrowUp/ArrowDown buttons plus an "Impact Preview" confirm modal** — the exact "arrows, not drag" and "ceremony" the owner and D-030 reject ("no confirm-modal ... non-blocking review chip"). Proposed:

- **Spine = a vertical timeline/track of beat cards.** Drag to reorder; drag a beat to/from the **Inbox bin**; drag a block from one beat into another. Live reorder writes through the one save door (`reorderBeats` already rebuilds `body_ar` via `bodyFromBlocks`); affected blocks get a non-blocking **"review" chip** instead of the modal (D-030). Delete the "Impact Preview" modal.
- **Cross-panel drag:** drag a source excerpt from the Reference/Spine browser onto a block to link it (populating the currently-always-empty `sourceRefs`); drag an audition onto canonical to apply it.
- **Keep arrow/keyboard reorder as the a11y fallback** (drag primary, keys secondary) — the shell has strong a11y conventions to honor.

### 2e. Saveable workspace layouts (Focus / Write / Reference / Arrange) à la Premiere

Premiere "workspaces" save the whole panel arrangement, not just the center. Deewan already holds every ingredient in `StudioContext` — `mode`, `isLeftPanelOpen`, `isRightPanelOpen`, `isFocusMode`, `isSplitView`, `activeLayers` — but they're independent toggles, not named presets. Bundle them into **named, persisted workspaces** switched from one control (Premiere's workspace bar):

- **Focus** — panels hidden, manuscript only (`isFocusMode` already does this).
- **Write** — spine collapsed to a rail, Inspector open, center = Write.
- **Reference** — left = sources browser, center = Reference, Inspector = source/coverage detail, research-reading passes available (D-030).
- **Arrange** — left = Inbox bin, center = Arrange timeline, Inspector = beat detail.

Persist per-user (localStorage, same pattern as the existing `workbench:draft-backup:{ep}` and the Context Basket), plus "Reset workspace" and "Save as…" in View/Window.

### 2f. Progressive disclosure rules — what stays on-canvas vs. buried

- **On-canvas, always:** the manuscript (the "program monitor"), the workspace switcher, save/version state, the current selection's Inspector, and quiet **margin markers** (source / audition / note dots — these already exist in `WriteWorkspace.tsx`, they just never light up because the data is empty).
- **One hover/click away (submenus + Inspector sections):** passes, concordance, creative layers, source browser, beat detail.
- **Buried (menu bar / ⌘K only):** version history & restore, backups, exports, workspace management, prompt editing, ops/costs.
- **Rule of thumb:** *anything about the current selection stays on canvas or in the Inspector; anything global or occasional goes to the menu bar or the command palette.* That single rule resolves most "what goes where" questions.

---

## 3. The "Today" kanban

Constraints (D-029 #8 + task brief): solo owner, **~1 week per episode, mostly post-research**, cards should track the **content to-dos for the episode in flight**; multi-user is only a secondary motivation.

Key judgement: because it's ~one episode per week, a **board of episodes** would show ~1 active card — useless as a daily driver. The daily driver should be a board of **tasks within this week's episode**.

### Recommended — "This week" content-pipeline kanban (single-episode, task-level)

Columns follow the pipeline the studio already implies (and the D-029 sequencing):

**Research in → Outline / Beats → Drafting → Passes & Checks → Finish (package) → Ready to record**

- **Cards = concrete work items for the current episode**, e.g. "Write beat 6 (climax)", "Register-shift the intro", "Sensitivity read on segment 3", "Resolve number-check near-miss (2)", "Cold read", "Export production sheet."
- **Each card tracks:** title · which beat/block it touches (deep link into `/episodes/$ep/studio?mode=…` + block anchor `#b<K>`) · status/column · a **source flag** if the card was raised by a check (number-check / sensitivity / research-gap) vs. hand-added · age/created.
- **Auto-seed candidates** from live studio state, so the board is never empty and never stale: beats with 0 blocks → a "draft" card; number-check near-misses → a "check" card; open auditions → a "decide" card; missing research → a "research" card. (Guard against the "empty alarm lane" problem `TodayPage` already worries about — only seed cards that represent *real* pending work.)
- **Drag between columns** (satisfies the owner's drag-drop preference); dragging also updates the underlying status where one exists.

This gives the solo owner a single glanceable "what's left before this episode records" surface — which is exactly the week's job.

### Alternative — episode-stage board (the reworked `/episodes` board, surfaced compactly on Today)

Columns = production stages (reuse the existing `Stage` vocabulary / `StageRail`); **one card per episode**; card face shows **content-readiness chips** (has research / has script / passes clean / flagged) rather than stage alone — the "rework the cards" of D-029 #8. Better when the owner runs more than one episode in parallel or wants the portfolio view; weaker for a solo one-a-week cadence, which is why it's the alternative, not the default. Natural home: the `/episodes` board toggle (which already exists client-side), with a compact strip mirrored onto Today.

---

## 4. Fixing the useless panels — why they feel empty, and what to put there

### Why they feel empty/decorative (concrete code reasons)

1. **The manuscript↔source links are never computed.** `studioModel.sectionsToStudio()` sets every block's `sourceRefs: []` and `auditionIds: []`, and `docsToSources()` sets `usedInBlockIds: []`. So the Inspector's "Imported Excerpts & Research Material" is *structurally* always `0`, "Used in manuscript" is always empty, and the block margin source-dots can never light. The feature is drawn but unwired.
2. **The Inspector is 100% gated behind selection** with only an italic hint as the empty state — no document-level fallback, so on load (the most common state) the whole right column says nothing.
3. **The Context Basket section is prose, not a list.** `StudioInspector.tsx` renders a paragraph describing what the basket is; it never lists the pinned items (the data exists as `contextBasketIds`).
4. **Editorial labels are cosmetic.** `beat.kind`/`beat.energy` are derived from index and word-count (`studioModel.ts`), not from any real analysis — they look meaningful and aren't.
5. **Version history is dumped in the left panel and its "restore" is a near no-op.** `StudioLibraryPanel.tsx` section 4 lists versions; `restoreVersion()` in `StudioContext.tsx` only sets `baseVersion` with the comment "No destructive restore endpoint exists." This is precisely the owner's "versions dumped in a left list is nonsense."
6. **The augmentation layer is entirely absent from the studio.** 25 passes, claims, concordance, number-check, research-vs-script — none are reachable from any studio surface.

### Left panel ("Rhythmic Spine") → a working Project/Browser rail

- **Remove the version list from here** → File ▸ Version History (modal/drawer). Directly answers the owner.
- **Make the spine a real outline/minimap:** beats → blocks as a navigable tree; click scrolls the center; **drag reorders** (this replaces Arrange's arrow buttons). This is the spine as a *tool*, not a decorative list, and it stops duplicating what Arrange already shows.
- **Sources as a drag-source browser:** a collapsible section of research docs you drag onto blocks to link them (which finally populates `sourceRefs`).
- **Beat Inbox as a real bin** you drag to/from.
- Progressive disclosure: sections collapse; in Write only the outline is open by default.

### Right panel (Inspector) → the reactive instrument (spec in §2c)

- Wire selection to real data; give it a document-level default state (§2c).
- **Actually populate linked sources** (fix reasons #1) or, until anchored citations exist, support drag-to-link.
- Add live readout sections backed by real endpoints: number-check, concordance mini-search, research-vs-script coverage, claims touching the selection.
- On-demand pass buttons (4 writing + research-reading in Reference).
- Make Context Basket an actual list with remove, not a paragraph.

Doing §2c + these two fixes is what converts "looks good but useless" into "useful" — the panels stop being decoration and start being instruments pointed at the selection.

---

## 5. Open questions for the owner

1. **Menu-bar form:** a literal macOS-style menu bar, or a compact click-menu row (File/Edit/…) in the studio header with ⌘K as the fast path? (Web convention favors the latter.)
2. **Editing unit:** keep the block-based Write surface (double-click → per-block textarea), or make Write a flowing editor with beats as an overlay? Heavy prose editing block-by-block is clunky; the block model exists mainly to reconstruct `body_ar`.
3. **Source↔block linking:** is there (or coming) a real citation/anchor mechanism to populate `sourceRefs`, or is manual drag-to-link the intended path? This decides whether the Inspector's source section can ever be non-empty.
4. **Version history home:** confirm moving it out of the left panel — into File menu + modal, or a dedicated history drawer? And is a real restore endpoint landing with the D-029 #9 backup-restore UI?
5. **Today kanban scope:** single-episode task board (recommended) vs. multi-episode stage board (D-029 #8's reworked `/episodes` board) — or both, in different homes?
6. **Card seeding:** auto-generate kanban cards from studio state (empty beats, check flags, open auditions), purely manual, or hybrid? Auto-seeding risks the "empty alarm lane" Today already guards against.
7. **Drag-and-drop scope:** reorder beats only, or also drag blocks between beats, sources onto blocks, and auditions onto canonical?
8. **Creative layers (thesis/visual/humour/delivery):** promote to real annotation layers, or retire? Currently cosmetic toggles.
9. **Honest labels:** drop or re-source `beat.kind`/`beat.energy` so readouts mean something? (A story tool could compute real energy/beat-type — but only if the owner wants that analysis; otherwise remove the decoration.)
10. **Passes placement:** confirm the D-029/D-030 default (4 writing passes in-canvas; digest/research_gap_audit/jokes_match/jokes_mining/episode_brief in Reference; everything else behind Finish).
