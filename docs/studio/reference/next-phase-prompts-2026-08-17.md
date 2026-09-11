# Next-phase session prompts (2026-08-17)

One self-contained prompt per phase, in the accepted order. Owner-confirmed via
[`next-phases-proposal-2026-08-17.md`](../_archive/2026-09-11/next-phases-proposal-2026-08-17.md) (all decisions
D1–D8 resolved there). Run P0 first, then N1…N8 in order unless the owner reorders.
Paste one prompt per session. Every prompt assumes CLAUDE.md's first action (read
HANDOFF.md, NOW.md, FEATURE-REGISTER.md) and repeats the invariants so it stands alone.

**Invariants for every phase (copy into every session's understanding):**
- Follow the written plan; build ONLY this phase; stop at its boundary.
- Research is already done and cited in the named `reference/` files — read them; do not re-derive or invent.
- No AI features, no scores/verdicts (ADR 0004), no autosave (ADR 0011), packs stay data (ADR 0002), one continuous page (ADR 0003), containers per ADR 0013, renames are label-only (ids untouched), mock previews are labelled drawings that never become files.
- Acceptance = `pnpm --filter @katib/studio typecheck` · `lint` · `test` · `pnpm --filter @katib/core test` · production build · `pnpm run studio:feature-register` (when the register/roadmap change) · `git diff --check` · a fresh-browser walkthrough in English AND Arabic in a new tab.
- When a phase ships: update its `FR-U###` rows, `roadmap.md`, and `NOW.md` in the same commit; write the phase's ADR in `docs/studio/decisions/` using the next free number (0028 is likely next — check the directory).
- If anything in the phase contradicts what you find in the working software, stop and surface it; do not improvise around it.

---

## P0 — Adopt the ledger (records only, no product code)

> Adopt the owner-confirmed next-phase ledger into the project records. Read `docs/_archive/2026-09-11/next-phases-proposal-2026-08-17.md` (authoritative for what was decided, including decision statuses D1–D8) and the six evidence files it names in `reference/`. Then: (1) append the N1–N8 ledger to `roadmap.md` as the next build sequence, each phase with its one-line goal and its evidence citations; (2) rewrite `NOW.md`'s stop boundary: Phases 0–5 remain shipped history, the next authorized item is **N1 — A smooth page**, and the owner decisions D1–D8 are recorded with their dispositions (D1 approved — one project = one video's job, exactly one Script per Long-video project; D2 approved — context-menu option C + chrome depth; D3 approved as revised — bold/italic/underline/highlight/text-color as spans; D4 approved — quiet status-bar toggles; D5 confirmed — finish Reel→Short; D6 approved — quote-card text may come from the linked source's Direct quotation, always editable, three labelled states; D7 approved — keep the trade terms; D8 deferred — no Materials rename); (3) note in the register's dated-notes section that no `FR-U###` row moves at adoption — rows move when phases ship; (4) run `pnpm run studio:feature-register` and all checks. Do not modify product code in this session. Do not begin N1.

---

## N1 — A smooth page (+ the canvas marks ladder)

> Build **N1 — A smooth page** per `docs/_archive/2026-09-11/next-phases-proposal-2026-08-17.md` §N1 (owner-authorized). Required reading first: `reference/interaction-qa-2026-08-17.md` (findings 1, 4, 6, 9, 11, 16, 18c), `reference/canvas-markup-conventions-2026-08-17.md` (the full inventory, the find/source-passage collision, and the toggle grammar), and the width-setting precedent in `reference/menus-terminology-research-2026-08-17.md`. Scope:
> 1. Focus lands in the manuscript when a document opens; clicking in the gap between sections or below the last text places the caret in the nearest body.
> 2. A newly added section (per-section “+” or menu) scrolls into view, takes focus in its title, and pulses using the existing Web-Animations jump-pulse (ProseMirror strips `class` from section nodes — reuse the shipped mechanism, do not add a decoration plugin for this).
> 3. Selection bar: fix the stale-position flicker; on a cross-section selection, show the bar with only the actions that remain valid instead of vanishing.
> 4. **The marks ladder**: create one stylesheet (parallel to `packages/ui/src/type.css`) declaring one visual voice per anchored kind — comments (open/resolved), exact source-passage endpoints (attached/detached), on-screen-text/quote-card anchors (currently drawing NOTHING — give them their quiet voice), find quiet/current, and the per-section chips. Fix the recorded collision: the current find hit must win over the source-passage tint by an explicit priority rule, not by accident of CSS order. Replace the comment wavy underline with a quiet background tint (Docs/Word convention; wavy is browser error-language) as the first entry on the ladder.
> 5. **View ▸ Marks**: All / None / per-kind checkboxes (Comments · Source links · Screen-note anchors), registry commands beside the existing `view.*` family; default ON; hiding a mark never disables its record or its commands.
> 6. Editor width: View ▸ Editor width — Standard (the studied 70ch, unchanged default) / Wide / Full; persisted with the layout like the dock widths.
> 7. Section-title type steps down one step on the type ladder; the role marker stays small and becomes an in-place entry point to the existing role select.
> 8. Materials note fields get a max-height with internal scroll (kills the 3,024px card).
> Write this phase's ADR (the smooth-page contract + the marks ladder). RTL: every item verified over Arabic text. Do not touch data models, exports, or persistence shapes.

---

## N2 — The left dock, finished

> Build **N2 — The left dock, finished** per the proposal §N2. Required reading: `reference/menus-terminology-research-2026-08-17.md` Task 6 (the stacked-accordion evidence: VS Code Explorer panes, Ulysses Library; tabs explicitly rejected because tree/Materials/Cuts are complements), `reference/interaction-qa-2026-08-17.md` findings 2 and 19, and `reference/register-gap-analysis-2026-08-17.md` §4 (the 700px residual). Scope:
> 1. Restructure the Navigator dock as stacked, independently collapsible sections: the project tree on top (default open, primary), Materials and Cuts as real sections with their own headers, collapse chevrons and close controls; more than one open at once; WAI-ARIA Accordion semantics (button + aria-expanded/aria-controls) as the sibling of the tree's existing APG Tree View pattern. Opening from the tree still works; closing is now always possible in place.
> 2. Settle the 700px stacked layout with the same structure (sections share the column proportionally with floors; navigation never lost).
> 3. Library front door: "New project" becomes the primary action; the quick "Writing" tiles move to a clearly secondary row (presentation only — the default-project model is already correct and does not change).
> Write the ADR 0023 addendum for the dock structure (it revises the recorded "zero tabs" wording deliberately). RTL + keyboard walkthrough required. Do not resurrect the old four-tab Navigator; do not change what any panel contains.

---

## N3 — Shorts speak one language

> Build **N3 — Shorts speak one language** per the proposal §N3. Required reading: `reference/interaction-qa-2026-08-17.md` findings 13 and 17, `reference/video-script-workflow-research-2026-08-17.md` R6–R9, `reference/register-gap-analysis-2026-08-17.md` items 12/13/17. Scope:
> 1. Execute D5: every writer-facing surface says **Short/Shorts** (Inspector mark action, Edit-menu dynamic labels, the lens name and empty states — the QA report lists each). Label-only; `reel` ids and symbols untouched. Add a guard test that fails if a writer-facing string reintroduces "Reel".
> 2. Per-short estimated duration: each marked short shows its own time from the existing speaking clock (`reelRuntimeMinutes`'s per-section basis) — in the Clips tab rows, the Shorts lens per item, and as a column in the Shorts export CSV. The pace is the Format's labelled clock or the document's own override; invent no number.
> 3. Extend `ShortPlan` (pack/document data per its owning module) with a per-short **title** and a text-only **cover line**, joining the existing hook and caption; new CSV columns; hashtags deliberately not added (the caption carries them — R9's evidence).
> 4. A 9:16 labelled mock frame for the selected short (title, cover line, caption in place) — same drawing law as Packaging's frames: grey placeholders, says it is a drawing, never becomes a file.
> 5. D1 enforcement only: the Long-video project type seeds and permits exactly ONE Script document (`File ▸ Add document` offers other formats, never a second Script). Write the D1 ADR now — one project = one video's job; the full re-homing build is scheduled for N8 and says so in the ADR.
> 6. Hand-off zip: every inner filename carries the project's ASCII slug prefix (`{project}-shot-list.csv` …), per R8's Netflix/post-house naming evidence; `publishRecipes.ts` stays pack data; the packet engine is not modified.
> Acceptance includes an EN+AR hand-off zip check and the guard test. Do not add per-short hashtags, images, or publishing.

---

## N4 — The research dock

> Build **N4 — The research dock** per the proposal §N4 — the biggest workflow phase; take it alone. Required reading: `reference/video-script-workflow-research-2026-08-17.md` R1 and R2, `reference/interaction-qa-2026-08-17.md` finding 16, `reference/register-gap-analysis-2026-08-17.md` §3 (the ADR 0013 Centre-container tension), and the D6 discoverability plan in the proposal §2. Scope:
> 1. A Material's body gets a real reading surface — a full view (not a sidebar form field) that holds a 10,000-word pasted research document comfortably, with the existing fields (source, Direct quotation, Rights) presented, RTL-correct.
> 2. A second read-only pane can open BESIDE the manuscript (Scrivener split-editor / Ulysses second-editor shape — R1), showing a Material; the manuscript stays the only editable canvas. Write the ADR extending ADR 0013's Centre definition deliberately (a split pane is not a lens; say so).
> 3. Linking stays manual and already shipped (ADR 0020): make the existing commands usable from the split (select in script → Link source passage → select in research), with the deterministic focus order the Inspector already practices.
> 4. D6 as approved: a quote card's displayed text has three labelled, always-editable states — the script's words (default) / the linked source's Direct quotation / the writer's edited text — chosen by a VISIBLE control in the composer and on each card (both texts shown before choosing; the source option disabled-with-reason when no linked quotation exists, with a jump to link). The card prints which state it shows and, for source words, from which Material. Write the D6 ADR (extends ADR 0025's anchored family; FR-U166 wiring; FR-U251 rights-travel explicitly still out). No matching, no checking, no AI.
> Register: FR-U008 moves with evidence; FR-U173/FR-U094 get dated notes (served or still open — say which honestly). EN+AR acceptance including a full research→link→quote-card walkthrough.

---

## N5 — Studio chrome

> Build **N5 — Studio chrome** per the proposal §N5. Required reading: `reference/design-audit-56watt-2026-08-17.md` (all sections — §B is the exact depth recipe with its never-touch list), `reference/ui-depth-and-context-menu-probe-2026-08-16.md` (the flatness diagnosis and option C), `reference/menus-terminology-research-2026-08-17.md` Task 1, `reference/interaction-qa-2026-08-17.md` findings 12 and 14. Scope:
> 1. Depth per §B exactly: the ground token under docks, two-layer panel shadow, 8px inset, 1px top light edge, sunken cards (this also fixes the identical-token card bug §A measured). The canvas, top bar and menu bar are never touched — the recipe's hard rule; depth is a hierarchy, not an effect sprayed on everything (the recorded failure of the first attempt).
> 2. Context menus per D2/option C: right-click on a non-collapsed manuscript selection opens the studio menu (On-screen text · Quote card · Mark for Short · Add comment · Link source passage); caret-only right-click stays native (spellcheck survives — the probe's one real objection, answered); chrome rows (tree, panels, deliverable rows) get studio menus. EVERY item is an existing registry command also present in menu bar and palette — a context menu is never the only route (the recorded comment-discoverability lesson).
> 3. Status bar gains quiet toggles for the Shelf and Findings (D4) — revise the in-code "No buttons" comment deliberately in the same commit, citing ADR 0013's ≤6-slot budget; Save stays menu/⌘S only.
> 4. Menu bar to convention per Task 1's skeleton: an Insert/Markers grouping decongests Edit; File gains separators by promise (save/export/hand-off/project-copy); the single-item Tools menu merges; Help menu appears (pointing at N6's Help, "coming" until then is acceptable if labelled); no Window menu (no window state exists).
> 5. Shelf: drop the lanes that duplicate the tree/lenses (pack-data change in `formats.ts` — cite DA-C), add the missing Takes lane, make lane card widths duration-proportional; keep sentence Rhythm reachable.
> 6. Packaging preview: add the deferred mock frames (Home feed, neighbour tiles as grey placeholder tiles) under the same labelled-drawing law — revisiting ADR 0024's deferred list deliberately, in this phase's ADR.
> Write the phase ADR (depth + context menus + status-bar convention + shelf lanes + frames). EN+AR + narrow-width acceptance; zero horizontal overflow.

---

## N6 — Help and Preferences

> Build **N6 — Help and Preferences** per the proposal §N6. Required reading: `reference/menus-terminology-research-2026-08-17.md` Tasks 4 and 5, `reference/interaction-qa-2026-08-17.md` finding 5 (the 60+ hardcoded labels and worst surfaces), `reference/video-script-workflow-research-2026-08-17.md` R6 (pace figures WITH sources), `reference/creator-needs-positioning-2026-08-17.md` Q3 (the learning-tax evidence this phase answers). Scope:
> 1. A Preferences window (FR-U066), conventional categories: General (default reading/speaking pace — English 150 wpm labelled with its published range; Arabic as a labelled estimate band per R6's cited study; per-document targets keep overriding), Editor (width default; right-click behavior from D2), Appearance, Shortcuts (view + the existing keybinding surface), Backups (the existing crash-backup facts, stated honestly).
> 2. A Help home (FR-U229): Help menu → searchable in-app pages covering the project tree, the pipeline (Brief → Script → Packaging → Deliverables → Hand off), every deliverable, and the craft instruments in plain words; plus Scrivener's proven pattern — an interactive tutorial PROJECT seeded as a real project that teaches by being used.
> 3. Only then: remove the hardcoded instruction labels — each becomes an empty-state line (visible only while its container is empty) or moves into Help. Removal never precedes its replacement.
> Registry rows FR-U066 and FR-U229 move with evidence. Write the phase ADR. EN+AR acceptance; a first-run walkthrough proving a new user can reach each major surface from Help alone.

---

## N7 — The read and the record

> Build **N7 — The read and the record** per the proposal §N7. This phase may be split N7a (items 1–2) / N7b (items 3–6) with the owner's consent if it proves too large for one arc. Required reading: `reference/video-script-workflow-research-2026-08-17.md` R3, R4, R5, R10; `reference/menus-terminology-research-2026-08-17.md` Task 3; the D3 revision in the proposal §2; `FEATURE-REGISTER.md` rows FR-U264, FR-U267, FR-U059. Scope:
> 1. **Teleprompter lens** (R10): read-only lens beside Skim/Shorts over the live document — `toAutocue()`'s text, prompter type in the cited 48–72pt band, ~8–12 words per line as CSS measure only (never rewrapping stored text), plays at the labelled speaking clock; any words-visible/seconds-per-screen figure is computed live from the lens's own size and labelled an estimate; no mirror mode, no cue objects.
> 2. **Delivery marks** (FR-U264, R3): a per-section delivery mark (e.g. "To camera 2"), stored beside — never inside — the prose; declared vocabulary is pack data; surfaces as a shot-list column and a quiet canvas margin marker on the N1 ladder; excluded from word counts, captions, autocue text, and the teleprompter read.
> 3. **As-recorded transcript + translated transcript** (FR-U267, R5): document-owned text objects pasted manually, each clearly distinct from the script, exportable, never merged back; translation machinery stays out (the roadmap's translation lane is separate and later).
> 4. **Formatting marks per D3 as revised**: bold · italic · underline · highlight · text color, stored as spans over the plain string (the comments/links substrate — never HTML in `Section.body`); minimal contextual bar (Bear/Ulysses pattern); renders in editor, teleprompter lens and handoff HTML; plain-text outputs drop it silently; underline visually distinct from comment/link marks; the Arabic-italic caveat stated in the ADR. Prove the full round-trip: Save/History/crash restore, Cuts, Duplicate/Trash/Move, `.ktb` remint/readback, Find/concordance and counts unaffected.
> 5. **Shift+Enter soft line break** (owner-added): a hard-break inside a paragraph — the Word/Docs/Scrivener/Ulysses standard key — rendered as a tight newline with no paragraph gap. Enter's shipped behaviour (new paragraph; never a new section; title walks down into the body — the keymap's recorded refusals) does not change. Storage: a single `\n` inside the paragraph's plain-string body (a blank line still means paragraph); prove the full round-trip — save/History/crash restore, Cuts, Duplicate/Trash/Move, `.ktb` remint/readback, Find/concordance offsets, word counts, captions chunker, `toAutocue()` (a soft break must not fabricate a sentence boundary), the teleprompter lens, and both content exports — in EN and AR. If the plain-string round-trip cannot hold a lone `\n` losslessly, stop and surface it; do not normalise silently.
> 6. **FR-U059 preflight report**: the writer-facing "what would go wrong" report read BEFORE Hand off, built on the packet engine's existing preflight; factual findings, never a score.
> Write the ADRs (D3 marks ADR; the phase ADR covering lens/marks/transcripts/preflight). Register rows FR-U264, FR-U267, FR-U059 move with evidence. EN+AR acceptance including an Arabic prompter read and a formatted-text hand-off.

---

## N8 — One job, many documents

> Build **N8 — One job, many documents** per the proposal §N8 — the build-out of the D1 ADR written in N3. Required reading: that ADR, NOW.md's original open-decision research (Final Cut/Final Draft/Scrivener/Premiere evidence), `reference/video-script-workflow-research-2026-08-17.md` R7/R9. Scope:
> 1. The Brief re-homes to the PROJECT (one idea for the whole job, inherited by what is cut from it) — a persistence change with lossless migration; nothing on disk rewritten for projects that never open the Brief.
> 2. Packaging and Deliverables appear under EACH document in the tree, so the target is never ambiguous with several documents open.
> 3. Hand off gains a chosen scope — the whole job or one document (Scrivener's compile-group idea applied, per the recorded recommendation) — presented as the same checkbox-with-size pattern the view already uses.
> 4. Promoting a marked short into its own Short document (deferred by ADR 0023, now due): carries its per-short title/cover line/caption/duration into a document of the `short-video` Format with its own packaging.
> Migration tests are the heart of the acceptance: existing single-script projects read forward losslessly and look unchanged. EN+AR acceptance; `.ktb` round-trip of a multi-document project.

---

## N9 — One script, many outputs

> Build **N9 — One script, many outputs** per the proposal §N9 (added at owner request 2026-08-17). Required reading: `reference/repurposing-research-2026-08-17.md` in full (targets, mechanism, precedents, the dead `Format.repurposeTargets` seam, the old app's Ship Sheet prior art), the D1 ADR (one project = one video's job), and the roadmap's original repurposing row (the stale-output guard is the named complement — ADR 0008 forbids shipping one half without the other). Scope:
> 1. Formats as pack data: confirm **Newsletter**, add **Thread** (using the reserved `posts` length unit) and **Article/blog**, each with its structure template and length conventions per the research's citations. No hardcoded configuration.
> 2. **"New from Script"**: from the Script (File menu + the project tree's context menu per N5), offer the Formats its pack declares via `Format.repurposeTargets` (reviving the dead field as the declaration seam). Creating one copies the Script's sections into the target Format's structure matched by role — a seeded start the writer then owns completely (duplicate-then-diverge; Scrivener/Ulysses/Descript precedent). No AI, no rewriting, no live transclusion.
> 3. The **lineage stamp**: the derived document records its source document id and the source's version at copy time — a one-time fact, never a live link. Write the ADR for this first document-to-document lineage record (ADR 0020's cross-document links stay out of scope; the possible future link-based evolution is named in the ADR as not built).
> 4. The **stale-output guard**, shipped WITH the mechanism (ADR 0008 — complements ship together): the derived document's view states the plain fact when the Script has a newer version than the stamp ("made from version X; the Script is now at version Y"), with a jump to the existing two-version comparison. Never automatic updating, never a score; the writer decides what, if anything, to carry over.
> 5. Derived documents are ordinary documents: they ride Save/History/Cuts/Duplicate/Trash/`.ktb` unchanged, appear in the project tree with their own Packaging/Deliverables per N8's re-homing, and Hand off's scope chooser includes them.
> Register: add a dated note for the roadmap's repurposing row moving into build; EN+AR acceptance including an Arabic script seeded into a newsletter and a thread, and a stale state appearing after the Script is edited and saved.

---

## After N9 — the standing later bucket

Not sequenced; named so nothing is lost (evidence in the proposal §3 "Later"): repurposing long→newsletter with the stale-output guard · series/episode management · sponsor-version diffs · filming-day checklist · editor-zip delta · names/terms (FR-U184/185) · invisible-character inspector (FR-U272) · Arabic depth rows (FR-U192/U248/U271) · idea inbox (FR-U011) · other project types · the copywriting pack family and coherence graph.
