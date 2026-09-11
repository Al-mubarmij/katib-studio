# Efficient build mode — finishing the YouTube type fast (owner directive, 2026-08-21)

**Why this exists.** The owner asked to speed up: the orchestrator was reading too many files
and browser-verifying every feature, filling its context window and slowing the burn-down. This
is the leaner mode for finishing the YouTube project type end-to-end, then moving to the
copywriter product. Read this at the start of a build session and follow it.

## The model: a lean orchestrator + full-cycle subagents

**The orchestrator (main conversation) stays lean.** It reads ONLY: this playbook, `NOW.md`,
`HANDOFF.md`, the current phase's grounding spec, and each subagent's REPORT. It does **not**
read full source files, and does **not** browser-verify every feature. It tracks progress with
`git log --oneline`. It dives into detail ONLY when a subagent flags a decision or the gate
fails. Its jobs: pick the model, launch the subagent with a tight brief pointing at the spec
section, confirm the report is green + committed, and handle anything needing an owner decision.

**Subagents do the FULL cycle, per feature, and COMMIT.** Each one: reads its spec section + the
files it names, implements, runs the **full gate** green, writes the records + corpus entry +
drafts the ADR (next free number — coordinate numbers so two don't collide), and makes **one
gate-green commit**. It reports back: the commit hash, the gate result per step, a 2-line summary,
and any risk/decision. (This delegates more than the old flow — the guard tables enforce
"nothing invented ships" mechanically, and the owner's look-pass is the visual backstop, so the
orchestrator no longer hand-writes each ADR or browser-checks each feature.)

**Model selection (owner: default Sonnet, Opus when needed).**
- **Sonnet** (default): field additions, display settings, checks, label/string changes, a new
  Findings check, records passes — anything that executes a clear spec against a shipped control.
- **Opus**: architecture changes (e.g. the language free-text → chosen-from-a-list model), a NEW
  anchored-record family (do-not-translate exact-phrase), reshaping a shipped surface
  (pronunciation → inline + teleprompter), or any feature whose spec still has a real design fork.

## Grounding and verification (the two standing rules, applied leanly)

- **Ground once per phase, batched, into a committed spec** (the CLAUDE.md rule). One Sonnet
  grounds all of a phase's features (real implementation → shipped control) before building; the
  spec is the durable source of truth. Phase 3's spec is `phase3-grounding-2026-08-21.md` (+ its
  mid-phase owner-decisions section). Ground each later phase the same way when it is reached.
- **Verify in batches, not per feature.** The gate (typecheck · core test · studio test · lint ·
  build · feature-register · a11y · git diff --check) + the four guard tables ARE the correctness
  proof. Do ONE browser look-pass per group of shipped features (or lean on the owner's look-pass)
  rather than a browser check per feature. Only browser-verify mid-stream when a feature's visual
  behaviour is genuinely uncertain.

## Sequencing

Sequential when features touch shared files (the Translations view, `deliverables.css`,
`documentDeliverables.ts`) — one commit before the next starts (the one-change-in-the-tree rule).
Parallel git **worktrees** when features are genuinely independent, for speed. The orchestrator
decides from the files each spec section names.

## What's left to finish the YouTube type (the burn-down map)

Shipped this run: **LANG-009** (ADR 0064), **LEX-016** (ADR 0065), **COMIC-010** (ADR 0066),
**LANG-011 + LEX-015** (ADR 0067, ADR 0068), **LEX-035** (ADR 0069), **LEX-038** (ADR 0070),
**LEX-036** (ADR 0071). Decisions recorded (0064-guide, `88174e8`). Order and sizes below;
grounding spec per phase before building it.

**Phase 3 — Arabic & translation, wave 1 (in progress).** Remaining, in the owner's build order:
- ✅ **LANG-011 + LEX-015 — SHIPPED 2026-08-21 (ADR 0067, ADR 0068).** Language is chosen from a
  pack language list (native `<select>` picker, BCP 47 code + name, tolerant read of old
  free-text); the register tag + numeral display profile show ONLY for an Arabic language
  (gated on the code). `toNumerals` in core; residue-free model; every `Translation.language`
  consumer kept working.
- ✅ **LEX-035 — SHIPPED 2026-08-21 (ADR 0069).** Source-change staleness, whole-section grain: a
  `reviewedSource` fingerprint per section, captured on translating or "Mark reviewed"; the
  shot-list detached-warning shape; a missing fingerprint reads as not stale (ADR 0008).
- ✅ **LEX-038 — SHIPPED 2026-08-21 (ADR 0070).** Marks survive translation, read-only: a pure
  core reader (`sourceMarksByParagraph`) maps a section's already-anchored comments/shot rows/
  screen notes/exact links onto its paragraphs; the shot-list `.dl-locator` + a `.w-stamp`
  count on the source cell, clicking through the same `onOpenAnchoredRecords` a canvas mark
  click already uses. No new data, no new control, no new navigation.
- ✅ **LEX-036 — SHIPPED 2026-08-22 (ADR 0071).** Translator's note, whole-section grain,
  document-owned (`StudioDocument.translatorNotes`) rather than per-`Translation` — shown
  regardless of the selected language. Reuses the target-language textarea, revealed by an
  "Add a note" button in Pronunciation's own "Add a term" shape; carried into the hand-off
  page, which bumped `PUBLISH_BUILDER_REVISION` (ADR 0021).
- ✅ **LEX-037 — SHIPPED 2026-08-22 (ADR 0072). CLOSES the Phase-3 wave-1 build set.**
  Do-not-translate, exact-phrase grain: a FIFTH anchored record on `Deliverables`
  (`DoNotTranslate`), mirroring the shot-row/screen-note lifecycle through every path
  (capture, the one re-anchor funnel, Cut slice/restore, `.ktb` validate + identity,
  Duplicate/import remint). Selection route ("Keep as-is (do not translate)" on Insert +
  right-click), a fifth marks-ladder rung (dashed `--w-chart-4`, its own "Kept as-is" View ▸
  Marks row, full collision lattice pinned), a "keep verbatim" reference beside each grid
  paragraph (removable there), and `[kept as-is]`/verbatim-caption hand-off; bytes bump
  `PUBLISH_BUILDER_REVISION` `2026-08-22` → `2026-08-22b` (same-day second change, ADR 0021 §5).
  Gated on the project declaring a translations node (ADR 0002). **The Phase-3 wave-1 set is
  complete.**

**Pronunciation reshaping — SHIPPED 2026-08-22 (ADR 0073).** (Roadmap Phase 9's "pronunciation
re-grounding".) The guide now moves INLINE in the script, anchored to the word's first mention,
and shows in the teleprompter too; LEX-027's stress hint + a free-text Variant field folded in.
`PronunciationTerm` gained `anchor?`/`variant?` with the full ADR-0072 anchored lifecycle; the
canvas draws the guide as a widget after the word (the delivery-marker precedent), the teleprompter
draws a chip beside the line (outside `.tp-line`, so the word count never sees it), and the
Insert/right-click `Add pronunciation guide` gesture is universal to any spoken script (gated on a
Script existing, NOT on the translations node). Built in a worktree; wired into `EditorPage`/
`ProseCanvas`/`TeleprompterLens` at integration. Corpus decisions marked resolved in
`research/pronunciation-guides.md`.

**The script-timed Preview lens — SHIPPED 2026-08-22 (ADR 0074).** Built concurrently in its own
worktree and integrated in the same pass: the sixth read lens, beside Skim/Shorts/Coverage/the
Teleprompter, plays the script through as a video mockup (a universal player control bar over a
mock frame, with captions / on-screen text / quote-card / camera-angle overlays timed to the
script's own front-times, every time carrying `~`). Play delegates to the same wall-clock driver
the teleprompter uses; each overlay is a labelled drawing, never footage or a file. Wired as the
fifth exclusive read-lens in `EditorPage`/`ProseCanvas`, with a status-bar toggle and a
`View ▸ Preview` command.

**Then the remaining adopted phases** (see `phase-launchers-2026-08-21.md` for launchers; ground
each before building): **P4** honest derivation & one-click inspection · **P5** sourcing &
disclosure (needs A4) · **P6** packaging fit · **P7** timeline/rundown/delivery marks · **P8**
Hand off completeness (do once — Theme 6 + F9 + Batch B) · **P9** Batch A remainder (seed
structure, highlight palette; the pronunciation reshaping that once lived here SHIPPED early as
ADR 0073) · **P10** chrome debt & string
honesty · **P11** de-personalization finish (empty the precedents exceptions) · **P13** end-to-end
acceptance (the run that closes the goal). P12 (DOCX / read-aloud / reclaimed craft) is owner-go
per item. Feature-completeness is roughly P3–P9; P10–P11 are polish/debt; P13 proves it end to end.

## Next product: the copywriter type — DISCUSS FIRST

After the YouTube type, the owner wants to start the **copywriter** project type(s) — and wants to
**discuss it first**. This is the real test of the "feature availability is DATA per project type"
rule (`CLAUDE.md`): a copywriter type is a NEW project type with its OWN deliverables profile,
formats, and packs — not the video one. The plumbing exists and is data-driven (`deliverablesProfileId`
→ a `DeliverablesProfile`; a type with none shows no Deliverables), but only the YouTube profile is
populated today. Do not start building the copywriter type until its scope is discussed with the owner.

## ★ Infra-stall mitigation (added 2026-08-23 — learned the hard way; apply to every build agent)

Delegated Sonnet build agents in this environment **hang silently** on two things, and it cost real
wall-clock this session (three builds stalled ~12–37 min mid-run, no commit):

1. **Starting a browser / dev server to "verify."** An agent that decides to spin up a preview or
   dev server for visual verification hangs. **Visual verification is the ORCHESTRATOR's job, not
   the agent's** — the gate is the only check the agent runs.
2. **Very large monolithic edits.** The delivery-marks family (24 files) hung twice as one build;
   the same feature shipped cleanly once **decomposed** into narrow pieces (emphasis, then the
   breath point-widget, then wiring the cue).

**So every build-agent brief MUST say:**
- **"Do NOT start a dev server, preview, or browser. NO visual verification. The gate is the only check."**
- **"COMMIT the instant all gate steps are green — no re-runs, no exploring, no extra polish."**
- **"If the change is broad, ship a coherent gate-green SUBSET and report the remainder; if the gate
  won't go green in a few tries, STOP and report your WIP."**
- **Decompose broad features into narrow pieces before delegating.**

**When an agent does hang:** stop it (`TaskStop`), then check its worktree — the WIP is often
COMPLETE (`git -C <worktree> status`; if it typechecks, just finish records + gate + commit yourself,
or re-delegate with the rules above). Don't assume the work is lost. **Note: macOS has no `timeout`**
— wrapping a check in `timeout` silently no-ops; use `gtimeout` or run without a wrapper.

An agent that REFUSES a bad instruction is a FEATURE, not a fault — e.g. this session an agent found
"Panel" already means "any docked pane" and refused the Shelf→Panel rename, raising OPEN-QUESTIONS §A11
instead of inventing a name. Mine every agent report for these; a refusal with evidence is worth more
than a forced build.
