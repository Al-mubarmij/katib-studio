# Roadmap

_Rebuilt 2026-08-12 to **carry the good salvaged ideas by name**, not shelve them. Then a **completeness sweep** (2026-08-12) found capability-adding features I'd dropped by omission — especially one half of a complementary pair — and those halves are now folded back in below (marked **↩ recovered**). Rule from here: a capability ships with its complement, or gets cut on purpose in an ADR (ADR 0008) — never by leaving it off a list. Source for each tool: `reference/salvage.md`._

## Phase 0 — Tidy the workshop
- [x] Knowledge base restructured; jungle archived; audit + salvage done.
- [x] Monorepo skeleton (ADR 0002 + **0010**): `apps/studio` + `packages/core|ui|packs`; pnpm for the new tool only; the Deewan app left in place on npm for `apps/deewan`. Ported the good parts of `tableread` (runtime engine, Format model, tokens, Bidi); dropped the mode switcher + mock-only provider. Verified green (typecheck · tests · lint · build) and screenshot-observed.

## Phase 1 — The basic tool that works (walking skeleton, ADR 0005)
- [x] Documents: create / open / rename / list / delete. _(2026-08-12 — rename inline, delete with undo.)_
- [x] One continuous editable page (ADR 0003) · non-modal shell · real save + crash-backup · drag-and-drop reorder · plain status labels (ADR 0004). _(Built + browser-verified: IndexedDB persistence survives reload; live length readout; ⌘S save; binder drag-reorder; ADR 0011.)_
- [x] Start ANY format from blank — a Short, newsletter, or long video are all valid starting points (ADR 0007). _(Three equal "New" tiles, seeded from each Format's structure template.)_
- [x] **↩ recovered — the always-present, selection-driven Inspector** (every panel presents through it), **a menu bar**, and **saveable panel layouts** (View ▸ Default / Focus / Save current / Restore saved — the AE/Premiere "Workspaces" idea, non-modal; ADR 0003). _(Built + browser-verified 2026-08-12: `6bec18f` saveable layouts; Inspector + menu bar earlier.)_
- [x] **↩ recovered — Materials/research as a first-class *linked* sibling of the draft** (NOT a generic notes bin) — the thing the lineage connector later links *to*. _(Built + verified 2026-08-12, `a269738`: addressable research items — title · source · body — replacing the mis-built Notes bin; old notes migrated losslessly. Material↔Section linking later shipped; exact source-span↔written-range lineage remains Phase 3 work.)_
- **Done =** create, write a whole document on one page, save, reopen, rearrange — and start a short or a long from scratch. **← PHASE 1 CLOSED (2026-08-12), on a UI conformed to the studio mockup (flat fields, bottom status bar, status in the Inspector).**

## Phase 2 — The shared engine + the cheap craft tools (editor-only, no AI, no show backend)
Engine:
- [x] Sections as a **derived** view (the binder, per ADR 0011) · export to a file · format-as-data + a small registry (`packages/packs`) · EN/AR bidi editor (`Bidi`). _(2026-08-12: registry, bidi, and export done; ADR 0014 Stage 4 accepted at `58519ab` makes the continuous ProseMirror canvas the only editor.)_
- [x] **Stable block/anchor IDs decided now (the one-way door) — AND, in the SAME step, the re-anchoring matcher** (exact → similarity → mint on save) **plus a loud, never-silent re-pin prompt when a match fails.** _(2026-08-12: wired to real persistence WITH Takes — four-tier re-anchoring (identity→exact→similarity→mint) runs on every open/save; a lost anchor is a sticky, never-silent notice; nothing is ever dropped. `packages/core/src/{anchor,matcher,takes}.ts`.)_
- [x] Version history (snapshots — nothing lost) · Lock Draft (named milestone) **+ ↩ recovered — the Versions graph: branch from any past node.** _(2026-08-12 `743e730`: named milestones + branch-from-any-node graph, browser-verified.)_
- [x] Honest runtime/length clock (Arabic-correct) **+ ↩ recovered — Two Clocks: reading and speaking time side by side** (catches "reads short, plays long"). _(ADR 0015: both values are real existing readings; no invented “felt time” proxy.)_
- [x] **↩ recovered — Threads as lanes, with solo-to-read** (tag/POV/motif filters as lanes; solo one to read just it). _(2026-08-12 `78ca28d`: section-level `Section.threads[]`, a "+ thread" tagger per section, a "Lanes" solo dropdown that dims off-lane sections. The "play just it" reel-preview half comes with reel markers, Phase 3.)_
- [x] **Format-driven Timeline lane foundation in the existing Shelf** — reads `activeFormat.timelineLanes` and renders configured Sections, Threads, Promises, Curves, Reels, and now Held Beats in pack order; jumpable and horizontally scrollable without replacing sentence Rhythm. _(2026-08-13: foundation and subsequent Held Beats lane accepted with automated, independent-integrity, and fresh-browser evidence.)_
- [x] **↩ reclaimed (ADR 0009) — "Have I written this before?" concordance** — back-catalogue full-text search, now sharing Arabic-correct matching with Find/Replace. _(2026-08-13: Alef variants, Arabic diacritics, Arabic/Persian/Western digits, and bidi controls fold for matching while results map back to original UTF-16, grapheme-safe spans.)_

Cheap craft tools pulled in **now**:
- [x] **Skim lens** ✓ (`bd903ab`) · sentence **rhythm strip** ✓ (`4875a61`) · **Tension / Spine Drift** (↩ recovered; labeled method, never a score) · on-demand checks: filler, echoes, clichés, filter-words, weak opening, number-check, **coverage** ✓ · **Promise** setup→payoff tracker + leak-check. Plus **Focus mode** ✓ (`d05c1d9`, distraction-free dim). _(Tension / Spine Drift, Promise, and Two Clocks are decided in ADR 0015.)_
- [x] **Takes** (stacked alternate lines) **+ ↩ recovered — comping.** _(2026-08-12: Inspector "Takes" group — add/use/remove/put-back, every action one ⌘Z step; the section chip shows the count. Surface brief `surfaces/001-takes.md`.)_
- [x] **Cuts** tray (never truly deletes) **+ ↩ recovered — restore.** _(2026-08-12 `cf40aa7`: section-level Cuts tray — removed sections kept, searchable, restorable. Block-level cuts come with the anchor persistence.)_
- [ ] **Held Beats** ✓ shipped · **Spark** · **Worry Ledger** **+ ↩ recovered — the widened constraint/corset family + the Obvious List** (same family, dropped from the same sentence). _(Held Beats shipped 2026-08-13 as explicit Section-associated declared silence with lifecycle/output integrity; the combined row stays unchecked because every other named instrument remains unfinished. Tension / Spine Drift was already shipped.)_
- [x] **Projects in the library** (ADR 0012 step 1) — group documents under a project shelf; zero-state invisible (one project = today's library, unchanged); nothing on disk ever rewritten to migrate; delete only when empty. _(2026-08-12: surface brief `surfaces/003-projects-library.md`.)_
- **Done =** a real writing studio with history, export, and the cheap craft tools you actually reach for.

## Phase 3 — Creator-workflow features (the standout stuff)
- [x] **Reel / clip markers inside a piece** (ADR 0007) — mark a moment "→ Reel"; a Clips view lists them **+ ↩ recovered — preview/playback of the marked sequence** (read or hear the reels in order — text/audio, *not* video render, which stays out of scope). _(2026-08-12: Inspector "Reel" toggle + hover chip · Navigator ▸ Clips tab · the Reels lens reads the marked sequence in order with honest marked-runtime. Surface brief `surfaces/002-reel-markers.md`.)_
- [~] **Where each fact came from** — current foundation: Material↔Section links, a coverage map, retained per-section source marker, and cautious paste-based attribution. _(2026-08-12: Materials link to sections; Coverage shows what rests on nothing; a paste can link a matching Material.)_ **Still required:** exact source-span↔written-range anchors and cross-panel drag-to-link; do not describe the present record as an exact-line connector.
- [x] **Craft drawer** (pull-only): structure templates (plain, attributed names) · idea prompts (one small engine) · your saved-lines memory with gentle resurfacing. _(2026-08-12: skeleton shipped — 3 templates, 3 deterministic ideate primitives, save-a-line + gentle resurfacing.)_
- [x] **Promise tracker** + **Two Clocks** + **tension curve** — ADR 0015 decided the method for all three (no invented metrics) and shipped them.
- [ ] **Read-aloud preview** (the "cold read") — stranger-voice; record-a-read for timing/pronunciation/captions **+ ↩ recovered — typeset lenses** (paperback/phone previews) — hearing it *and* seeing it as a stranger are the two halves of the same instrument.
- [ ] **Optional repurposing** — turn a whole piece into another format on demand (long → newsletter) **+ ↩ recovered — a stale-output guard** (a derived piece flags stale when the source changes, so it can't quietly misrepresent it).
- [ ] **DOCX round-trip** (the "adoption wedge") **+ cross-panel drag-to-link** (drag a source onto a line to link it, no mode switch).
- [ ] **↩ reclaimed craft/reference (ADR 0009):** a **piece-prep brief** (assembled from your material + back-catalogue before you start) · a **title/hook + thumbnail-text pack** (candidates + length meter) · a **sensitivity / voice-guide check** (against your own banned-terms/tone list) · a **motif/callback tracker** with rest rules · light **sourcing-status** labels (provenance, never a verdict).
**↩ recovered by the 281-capability reconciliation (2026-08-12, `reference/feature-reconciliation-2026-08-12.md`) — permanent IDs and dispositions now live in [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md). The original top-five rank is preserved there; this roadmap records the later accepted build sequence:**

- [x] **Bounded back-catalogue import** (`FR-U128`, `FR-U261`) — TXT and Markdown batches use one chosen project/format, isolate bad files, verify persistence plus initial History, and label the source trail unknown. _(2026-08-13; automated acceptance only. Rich formats and known provenance are not claimed.)_
- [x] **Compare two saved versions** (`FR-U177`) — select exactly two History snapshots and read raw section/text additions and deletions. _(2026-08-13; grapheme-safe, read-only, no scores, summaries, merging, or writes; automated acceptance only.)_
- [x] **Arabic-correct matching in concordance and Find/Replace** (`FR-U170`) — shared Alef/diacritic/digit/bidi-control folding with original-text mapped spans. _(2026-08-13; automated acceptance only.)_
- [ ] **Durable comments and margin notes** (`FR-U039`) — the next sequence item: leave a note without editing the line, make it open/resolved, keep it durable through lifecycle, show its current detail in Inspector and all open notes in Findings, with a direct jump. This range-annotation substrate comes before exact source linking and DOCX round-trip.
- [ ] **Exact Material-passage ↔ manuscript-range linking** — next on the same range substrate, with pointer and keyboard routes. It records attribution, never fact-checking; use it before calling the current Material↔Section record an exact-line connector.
- [ ] **One deterministic Production Packet** (`FR-U059`) — next after exact linking: assemble from existing structure, Reels, source/runtime records, and the stale-output guard; prove one format and one real recipient first, with a small preflight and stale-output warnings; expand only after real use.
- [ ] **Names/terms for your own work** (`FR-U184`, `FR-U185`) — one page per person/place/thing, agreed spelling, and mentions; only if capacity remains after the preceding sequence.

**Production handoff — the writing→production bridge (ADR 0009; Katib Studio's headline bet).** The differentiator, confirmed by the research: production tools today make you *re-upload a finished script* into a separate app, throwing away the structure you already built. Katib assembles the packet **from the script itself.**
- [ ] **One-click Production Packet** — assembles the artifacts below into one deliverable; a Format pack decides which apply.
- [ ] **Quote/attribution cards** — mark a line quotable at write-time (you already have the exact words, the speaker, the source, an image); it becomes a ready on-screen/social card and travels into the reel, caption, and description. (Your example. Edge: existing tools *guess* quotes from a finished transcript; you captured it at the source.)
- [ ] **Shot / asset / B-roll list** — per-section "what to show, where, source," drafted from the script and **kept live as you edit** (point tools go stale on re-upload; this doesn't).
- [ ] **Chapters/timestamps · pronunciation guide · on-screen text / lower-thirds** — drafted from structure already in the script (section breaks → chapters; proper nouns → pronunciation candidates); you confirm and edit.
- [ ] **Captions / subtitles** (source language) — chunked to real specs (~20 chars/sec long-form; 2–3 words per pop for short-form); text-only first pass, true timing after real audio lands.
- [ ] **AI reel-candidate finder** — suggests clip spans + caption/title (complements the manual reel markers).
- [ ] **Description + sources block** — auto-assembled from the lineage links (provenance, not fact-checking — a list of what you cited, never a truth verdict).
- [ ] **Editor/director read-only view** — a clean handoff view of script + markers + cues, without touching your draft. Every derived handoff doc carries the stale-output guard.
- [ ] (Podcast format) **run-of-show** + **ad-read / FTC-disclosure** block.

**Translation / localization (ADR 0009):**
- [ ] Full-piece **translation** to any language (kept as its own version) · **register/tone adaptation** (configurable pairs, e.g. formal↔dialect) with a **voice-consistency flag** as its partner.
- [ ] _(Phase 4)_ **Dubbing-script** export (timed speaker/source/translation table, toward the DAPT standard) + a **protected-original + attested-translation** object — built on the EN/AR bidi engine, our real edge (nobody handles RTL natively).
- **Done =** the standout studio; the mark-a-reel → play-it-back → cut workflow works, and a writer can hand off a production packet.

## Phase 4 — Arabic depth + polish
- [ ] Exact-quote protection · per-show word list (lexicon) · dialect/register profiles with a validation gate · the Arabic-typing qualification check.
- [ ] Accessibility (keyboard-complete, non-color status).
- [x] **Portable `.ktb` Project-copy state-integrity gate** — one selected Project copy is prevalidated as an aggregate, remints identities, journals rollback state, reads back every written category, and recovers failed or interrupted Add-a-Copy imports. _(2026-08-13; ADR 0016. This is a durable recovery contract, not a claim of one database transaction.)_

## Phase 5 — Deewan (the separate YouTube-intelligence tool, ADR 0009)
- [ ] The **"how the audience received it"** half only, on the real backend: **claims/receipts ledger** · **audience-comment intelligence** (themes, debate map, misunderstanding detector, mailbag) · **view velocity + peer-channel radar** · prediction. Its own app (`apps/deewan`), sharing the same engine.
- _Reclaimed into Katib Studio per ADR 0009 (no longer here): "said-before" concordance (→ Phase 2), register/dialect adaptation, packaging/reels/quote-cards/production-sheet (→ Phase 3 Production handoff)._

## How this stays honest
Every good idea is **named in a phase**, and every complementary pair ships **together**. New candidates get scored value ÷ effort, but carried-forward capabilities are scheduled, not shelved — and a capability leaves the plan only via an ADR, never by omission (ADR 0008). The recovered 60+40 inventory is additionally permanent in `FEATURE-REGISTER.md` (ADR 0018); run `pnpm run studio:feature-register` when it or this roadmap changes. Before any plan is called done, re-run the completeness sweep (roadmap vs `reference/salvage.md` vs the archived feature union).
