# Next phases — proposal (2026-08-17)

**Status: ADOPTED 2026-08-17 — now evidence, not authority.** The owner blessed this
batch and the N1–N8 ledger was adopted into [`roadmap.md`](roadmap.md), with the D1–D8
dispositions and the new stop boundary recorded in [`NOW.md`](NOW.md). **Those two
records are the authority from here; this document is kept as the reasoning behind
them and must not be read as a second plan.** The next authorized item is **N1 — A
smooth page**, and only N1; each phase marked "ADR required" still needs its ADR before
it is built, and each updates the Feature Register rows it touches when it SHIPS, in the
same commit (`pnpm run studio:feature-register`). Per ADR 0006, this proposal was written only
AFTER the record was checked against the working software — the evidence is the six
reference documents below, all dated 2026-08-17.

**Evidence base (all in `reference/`):**
- `interaction-qa-2026-08-17.md` — live walkthrough of all 20 owner-reported issues (cited as QA#).
- `menus-terminology-research-2026-08-17.md` — menu bar, terminology, formatting, preferences, help, sidebar architecture (cited as MT-T1…T6).
- `video-script-workflow-research-2026-08-17.md` — research doc, quotes, camera cues, autocue, transcripts, wpm, shorts, file naming, per-short fields, teleprompter preview (cited as R1…R10).
- `register-gap-analysis-2026-08-17.md` — every owner item classified against the record (cited as GAP#).
- `design-audit-56watt-2026-08-17.md` — depth, shelf, consistency, copy audit (cited as DA-A…E).
- `creator-needs-positioning-2026-08-17.md` — positioning, creator needs, adoption risk, opportunities (cited as CN-Q1…Q4).

**Standing laws every phase below obeys:** no AI, no scores/verdicts (ADR 0004), no
autosave (ADR 0011), packs stay data (ADR 0002), one continuous page (ADR 0003),
containers per ADR 0013, mock previews are labelled drawings that never become files
(ADR 0024/0025), complements ship together or are cut by ADR (ADR 0008), renames are
label-only (ids never change), and research-first — every design below names its
precedent.

---

## 1. Root causes (what actually produced the owner's list)

1. **Micro-interactions never had a phase.** The engine and lifecycle were verified deeply, but focus, caret placement, reveal-on-add, and click targets were never owned by any phase — so ten small daily frictions accumulated (QA 9, 11, 4, 16).
2. **Each label was decided well alone; the whole was never read as one voice.** Per-feature naming is defensible (MT-T2 found most terms are real trade vocabulary), but drift shows where a decision was executed only on new surfaces (Reel vs Short, QA 13) and 60+ hardcoded teaching sentences exist because there is no Help home to put them in (QA 5, MT-T5).
3. **The chrome wears the manuscript's paper.** The warraq palette is right for the page and wrong for panels; panel cards even use the *identical* surface token as the dock behind them (DA-A). The probe's cure stands: canvas stays paper, chrome gains depth (probe 2026-08-16, DA-B).
4. **The left dock adopted half of a known shape.** The code cites "the VS Code sidebar shape" but built one either/or panel slot with no way back to closed — the missing half is VS Code/Ulysses' independently collapsible stacked sections (MT-T6, QA 2).
5. **Research entered the product as a link substrate, never as a reading surface.** Materials can hold 10k words but render as unbounded sidebar cards (QA 16); the side-by-side reading half (FR-U008) was named but never sequenced (R1, GAP 7b).
6. **Per-feature knobs had no global homes.** No Preferences window (FR-U066) and no Help (FR-U229) exist, so pace lives only on a per-document target and guidance lives hardcoded in panels (GAP 4, 5).
7. **Project-level vs document-level ambiguity is one open decision, not many bugs.** One-script-or-several blocks or muddies quote cards, per-short packaging, hand-off scope and the brief's home (NOW's open decision; GAP §3).

## 2. The decision batch (owner; each becomes an ADR or a recorded call)

**Decision status (owner, 2026-08-17): ALL RESOLVED.** D1 APPROVED as recommended ·
D2 APPROVED as recommended (option C) · D3 APPROVED as REVISED (the five-mark standard
set, not two) · D4 APPROVED · D5 CONFIRMED · D6 APPROVED **with the owner's condition:
card text is always editable** — a card has three honest states (script's words /
source's exact words / writer-edited) and labels which it shows · D7 APPROVED as
recommended · D8 DEFERRED by owner. The phases are confirmed; the per-phase session
prompts are the next artifact, and adoption lands in `roadmap.md`/`NOW.md` with the
marked ADRs per the working rules.

- **D1 — One project = one video's job; exactly one Script per Long-video project.** Adopt NOW's researched recommendation (Final Cut/Final Draft/Scrivener evidence already recorded). The Long-video type stops offering a second Script; shorts/newsletter versions are documents cut FROM the script inside the same project; a follow-up video is a new project. Brief moves to project level; Packaging/Deliverables show under each document; Hand off gains a chosen scope. *ADR required (persistence + tree).* Build lands in N3 (enforcement) and N8 (re-homing).
- **D2 — Context menus, option C + chrome depth go-ahead.** Right-click over a *selection* in the manuscript opens the studio menu (On-screen text, Quote card, Mark for Short…); a caret-only right-click stays native so spellcheck survives; chrome rows get studio menus everywhere. Every item is an existing registry command (probe's rule). Depth follows DA-B's token recipe. *No ADR needed per the probe; owner go-ahead + the recorded option choice.*
- **D3 — Formatting marks.** *(REVISED by owner 2026-08-17: "bold + highlight only" rejected as too minimal.)* The standard minimum every editor carries: **bold · italic · underline · highlight · text color** (Google Docs' basic-bar set), stored as spans over the plain string (the same substrate comments/links already use — MT-T3), never HTML in `Section.body`. Two recorded caveats: Arabic has no true italic (renderers synthesize a slant — true of every app, stated, not solved); underline must be visually distinct from comment and link decorations. Formatting renders in the editor, the teleprompter lens (prompter emphasis is real practice) and handoff HTML; plain-text outputs (captions, autocue .txt, .md) drop it silently and the ADR says so. *ADR required (storage model, exports, captions, `.ktb`).* Builds in N7.
- **D4 — Status bar may hold quiet toggles.** ADR 0013's ≤6 slots allows it; the in-code "No buttons" comment is a convention to revise deliberately, not silently (GAP 15). Save stays menu/⌘S only.
- **D5 — Finish Reel→Short.** Already decided in the ledger; confirm and execute everywhere + add a label-guard test so a banned word cannot drift back (QA 13).
- **D6 — A quote card's displayed text may come from the linked source's Direct quotation.** Un-refuses the register's recorded refusal knowingly (FR-U166 wiring; FR-U251 rights-travel stays out). Trade evidence: spoken ≠ displayed is the broadcast default (R2). *ADR required (extends ADR 0025's family).* **Discoverability plan (owner asked; follows the recorded comment-bar lesson — no invisible entry):** the card composer opens from the selection bar/Edit menu exactly like comments; it shows a VISIBLE two-way control with both texts on screen — "Card shows: your script's words / the source's exact words" — where the second option is enabled only when the selection carries an exact source link whose Material has a Direct quotation, and when disabled says why in one sentence with a jump to link; every card in the Quote cards view carries the same control plus speaker/role/source fields and prints where its words came from. No auto-matching anywhere; the writer chooses per card.
- **D8 — Rename "Materials" → "Research": DEFERRED by owner (2026-08-17).** Proposed because the audit's own analogue is Scrivener's Research folder; the owner declined for a principled reason — one user's reaction is not evidence, and the studio is not to be personalized around its owner (the audit's standing verdict on the term was "keep"). The question may return only with broader-than-one-user evidence; nothing renames now.
- **D7 — Naming pass scope.** MT-T2's verdict: keep the trade terms (Cuts, Takes, Coverage, Held Beats are real vocabulary); rename only what conflicts (Reel→Short) and fix the Inspector/Properties naming precision. Owner may veto individual renames.

## 3. The phase ledger (sorted by return on effort)

### N1 — A smooth page (effort: S; no ADR)
The writing surface earns trust through behavior, not features. All items are
QA-verified defects of feel with no data-model or container impact.
- Focus lands in the manuscript when a document opens; clicking the gap below/beside text places the caret (QA 9). Precedent: every editor.
- A new section (via + or menu) scrolls into view, takes focus in its title, and pulses with the existing Web-Animations pulse (QA 11, GAP 19b).
- Selection bar: fix the stale-position flicker; on a cross-section selection show the bar with the actions that remain valid instead of vanishing silently (QA 4).
- Comment ranges: replace the wavy underline (browser error-language; QA 6, GAP 21) with the quiet reading convention — a soft background tint, Docs/Word's pattern.
- Section-title type steps down to a calmer size on the existing type ladder (QA 8); the role marker stays small; role becomes editable in place via the existing select opened from the marker (GAP 18c).
- Editor width control: View ▸ Editor width — Standard (70ch, today's researched measure) / Wide / Full (QA 1, GAP 1a/1b). Precedent: iA Writer and Ulysses expose editor-width settings; the default stays the studied 70ch.
- Materials note fields get a max-height with internal scroll — kills the 3024px card (QA 16, worst finding).
- **The canvas markup ladder (owner-raised, 2026-08-17).** Root cause of the same family the type system fixed: every anchored kind invented its own decoration separately (wavy comment underline, a different quiet link underline, short hover chip, source-count marker) and none can be hidden while writing. One declared visual voice per anchored kind, defined in one place, plus **View ▸ Marks** — show all / hide all / per kind — the Word markup-views / Scrivener Hide-Markup convention. The comment-tint change above becomes the first entry ON this ladder, not another one-off. (Citations and the exact current-decoration inventory: `reference/canvas-markup-conventions-2026-08-17.md`.)

### N2 — The left dock, finished (effort: S–M; ADR 0023 addendum)
- Stacked, independently collapsible sections — tree on top (default open), Materials and Cuts as real sections with their own headers, chevrons and close controls, several open at once; WAI-ARIA Accordion semantics. Precedent: VS Code Explorer panes, Ulysses Library; tabs rejected because these sections are complements, not substitutes (MT-T6). Fixes "can't close Materials/Cuts" at the root (QA 2).
- The 700px stacked-layout space budget residual from the walkthrough is settled by the same structure (GAP §4).
- Library front door: "New project" becomes the primary action; quick "Writing" tiles are demoted to a secondary row (presentation only — the default project model is already correct; QA 19, GAP 23).

### N3 — Shorts speak one language (effort: S–M; small ADR for pack-data additions; D1 enforcement)
- Execute D5: "Short" everywhere the writer reads; ids untouched; guard test added (QA 13).
- Per-short estimated duration — each marked short shows its own time from the existing speaking clock, in the Clips list, the Shorts lens, and as a CSV column (QA 17, GAP 12, R6). No new numbers invented; the pace is the labelled clock.
- Per-short title and text-only cover line join hook + caption on the ShortPlan; a 9:16 labelled mock frame previews them — the frames law applied to Shorts (R9, owner's mock-frames-everywhere rule). Hashtags deliberately not added (caption carries them; R9).
- One-script enforcement from D1: the Long-video type seeds and permits exactly one Script.
- Hand-off zip: every inner filename carries the project slug (`{project}-shot-list.csv`) — Netflix/post-production naming convention (R8, GAP 17).

### N4 — The research dock (effort: M–L; ADR for the split view; ADR from D6) — the biggest workflow win
- A Material's body gets a real reading surface (not a form field) able to hold a 10k-word research document comfortably; paste-in is enough, import can follow (R1, QA 16).
- A second reading pane can open BESIDE the manuscript — Scrivener's split-editor / Ulysses' second-editor shape — showing a Material (or another document read-only). The manuscript stays the only editable canvas in v1. This is FR-U008 scoped narrowly; the ADR extends ADR 0013's Centre definition deliberately (GAP §3).
- Linking stays manual and already works (ADR 0020); the split view simply makes the existing link commands usable while reading (select in script → Link source passage → select in research).
- D6 lands: a quote card can display the linked source's Direct quotation while the script paraphrases — speaker/source fields already exist; the writer's line remains the override (R2). Nothing checks or matches anything; the writer chooses.

### N5 — Studio chrome (effort: M; no ADR per the probe; D2, D4)
- Depth, done right this time: DA-B's exact token recipe — ground drop under docks, two-layer panel shadow, 8px inset, 1px top light edge, sunken cards (fixing the identical-token card bug DA-A found); the canvas, top bar and menu bar are explicitly never touched. All CSS-scoped.
- Context menus per D2 (option C), every item an existing registry command, menu bar/palette parity preserved.
- Reveal affordances: quiet status-bar toggles for the Shelf and Findings (D4), the VS Code/Word status-bar convention (QA 14) — no more menu-only panels.
- Menu bar to convention (MT-T1): Insert/Markers grouping decongests Edit; File gains separators by promise; single-item Tools merges; Help menu appears (points at N6's Help); Window stays out until there is window state.
- Shelf de-duplication (DA-C): drop the lanes that duplicate the tree/lenses (pack-data change), keep the timeline lanes that earn the bottom dock, add the missing Takes lane (QA 12); duration-proportional lane widths.
- More mock frames in Packaging (Home feed, the deferred surfaces) under the same labelled-drawing law (owner request; ADR 0024's deferred list, revisited deliberately).

### N6 — Help and Preferences (effort: M; no ADR; FR-U066 + FR-U229 move to sequenced)
- Preferences window, conventional categories (MT-T4): General (default reading/speaking pace, with the labelled English 150 wpm and the labelled Arabic estimate band from R6's published sources), Editor (width default, right-click behavior from D2), Appearance, Shortcuts, Backups.
- Help home: a Help menu entry opening searchable in-app pages, plus Scrivener's proven pattern — an interactive tutorial PROJECT that teaches by being a real project (MT-T5). 
- The 60+ hardcoded instruction labels are then removed: each becomes an empty-state line (disappears when real content exists) or moves into Help (QA 5). Removal only lands WITH the Help home, never before.
- This phase is the direct answer to the adoption risk CN-Q3 named (the ~20-concept learning tax).

### N7 — The read and the record (effort: M; D3 ADR for marks; FR-U264/FR-U267 move to sequenced)
- Teleprompter lens (R10): read-only lens beside Skim/Shorts — prompter type (48–72pt band), ~8–12 words per line as CSS measure only, plays at the labelled speaking clock; any words-per-frame figure is computed live and labelled an estimate. Precedent: Descript's in-app prompter. Fulfils the roadmap's "cold read / typeset lenses" row for this format.
- Camera/delivery marks (FR-U264): a per-section (or per-paragraph) delivery mark ("to camera 2"), stored beside — never inside — the prose, so counts, captions and the prompter feed stay clean (R3's unanimous convention); surfaces as a shot-list column and a quiet canvas margin marker.
- As-recorded transcript and translated transcript: document-owned text objects, pasted manually (no transcription), distinct from the script (FR-U267, R5); the roadmap's translation lane stays later.
- Formatting marks land here per D3 (as revised): bold/italic/underline/highlight/text-color spans, minimal contextual bar (Bear/Ulysses pattern), full Save/History/Cuts/`.ktb`/export round-trip proof, and the recorded Arabic-italic and underline-distinctness caveats (MT-T3).
- **Shift+Enter soft line break (owner-added 2026-08-17).** The standard second key every writing app carries (Word/Docs/Scrivener/Ulysses): a tight newline INSIDE a paragraph, no blank-line gap — for lines that belong together. Root cause of "every Enter starts a new piece": the canvas offers only the paragraph break. Enter's own behaviour (new paragraph, never a new section) is deliberate, recorded in the keymap's design note, and does not change. A soft break is a single `\n` inside the stored plain-string body where a blank line means paragraph — plausible in the storage as-is, but the full round-trip (save, History, exports, captions, autocue, teleprompter lens, `.ktb`) must be proved, which is why it belongs in this phase's schema work, not a patch.
- FR-U059 preflight report — already `sequenced` in the register and due: the writer-facing "what would go wrong" report read before Hand off.

### N8 — One job, many documents (effort: M; D1's ADR built out)
- Brief re-homes to the project; Packaging/Deliverables appear under each document in the tree; Hand off gains a chosen scope (whole job or one document) — Scrivener's compile-group idea, already recommended in NOW.
- Promoting a marked short into its own Short document (already logged as deferred by ADR 0023) becomes real, carrying its per-short fields into a document with its own packaging.

### N9 — One script, many outputs (effort: M; ADR for document lineage) — added 2026-08-17 at owner request, researched in `reference/repurposing-research-2026-08-17.md` (cited as RP)
The owner's rule, confirmed by D1: one Script per project, but the writer adds as many
REPURPOSED documents as the job needs. Both 2026 research waves independently call this
the unclaimed moat; the roadmap has named it since the rebuild ("long → newsletter +
stale-output guard").
- Target Formats as pack data, ranked by RP's evidence: **Newsletter** (pack already exists) · **Thread** (the reserved-but-unused `posts` length unit — the product's own breadcrumb) · **Article/blog**. Podcast is a recording, not a document; Shorts are already cut from the Script directly.
- Mechanism — RP's recommendation, **seeded start (duplicate-then-diverge)**: "New from Script ▸ <format>" copies the Script's sections into a new document of the target Format matched by role, then the derived document is fully the writer's own. Precedent: Scrivener/Ulysses duplicate-then-diverge; Descript's independent compositions from one source. Live transclusion explicitly rejected (a view the writer doesn't own, and it makes a stale guard meaningless). AI rewriting stays out entirely.
- A one-time **lineage stamp** on the derived document (source document + version at copy time) — the first document-to-document lineage record; needs its own ADR (new persistence concept; ADR 0020's cross-document links remain out of scope, and the future evolution toward link-based lineage is named, not built).
- The **stale-output guard** as a plain labelled fact, never a score: "The Script has changed since this was made from it," with a jump to the shipped two-version compare (FR-U177 engine). Updating is always the writer's manual act — Google Docs' linked-chart "Update" button is the cited convention.
- `Format.repurposeTargets` — today dead data — becomes the declaration seam for which targets each Format offers. The old app's "Ship Sheet" prototype is prior art to learn from, not revive.

### Later bucket (named so nothing is lost; not sequenced)
Series/episode management across projects (CN-Q4) · sponsor-version diffs on the shipped compare engine (CN-Q4) · filming-day checklist derived from the shot list (CN-Q4) · "what changed since the editor's zip" delta (CN-Q4) · names/terms FR-U184/185 (register sequence) · invisible-character inspector FR-U272 (the honest tool for the deferred no-break-space finding) · dialect lexicon FR-U192, tashkeel overlay FR-U248, digit profiles FR-U271 · idea inbox FR-U011 · other project types (newsletter, article) once the video wedge is smooth · the copywriting pack family and coherence graph (archived synthesis; deliberately later).

## 4. Positioning notes the plan rests on (CN-Q1–Q4, converging with the 2026-08-12 archive)

- Do not compete with screenwriting software; the YouTube-script middle is empty of serious non-AI tools. Depth on this wedge first, then adjacent creator formats — the Charter's own sequence.
- The product's time-savings are real (derived chapters/captions/shot list/handoff); the biggest adoption risk is the concept-learning tax — which is why N6 is a phase, not a nicety.
- Arabic/RTL correctness is a second moat both research waves found independently; N7's Arabic pace band and the later Arabic rows keep it compounding.
- Ship-not-organize: every phase ends at something the writer hands off or publishes, never at a new place to arrange notes.
