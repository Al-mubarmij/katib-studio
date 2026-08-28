# Format-capability leakage audit — 2026-08-29

> **What this is.** The read-only census that grounds the linked project's gating
> phase (ADR 0149, design doc §8 phase 2b; register row 55a — "capability follows
> the format, as pack DATA"). Produced by a delegated read-only audit pass on
> 2026-08-29, verified in code with file:line for every claim; transcribed here
> unchanged so the gating unit builds from a committed spec, not a dead agent's
> context. Paths relative to the repo root.

## (a) Format × capability table (from `packages/packs/src/formats.ts`)

| Field | long-video (Script) | short-video (Short) | newsletter | thread | article |
|---|---|---|---|---|---|
| `editorSurface` | `teleprompter` | `teleprompter` | `prose` | `post-composer` | `prose` |
| `lengthUnit` | `run-min` | `sec` | `read-min` | `posts` | `words` |
| `tempoSource` | ENGLISH_SPEAKING | ENGLISH_SPEAKING | READING_PACE | READING_PACE | READING_PACE |
| `aspectRatio` | `16:9` | `9:16` | — | — | — |
| `defaultFrameKind` | `footage.talking-head` | — (falls back) | — | — | — |
| `timelineLanes` (shelf) | threads, promises, held-beats, curves, takes, exposure | promises, held-beats, takes | threads, promises, takes | **threads, takes** | threads, promises, takes |
| `previewLenses` | preview.teleprompter, preview.skim | preview.teleprompter, preview.skim | preview.paginated, preview.skim | preview.skim | preview.paginated, preview.skim |
| `shipPresets` | autocue, docx, pdf, captions-srt, plaintext | autocue, docx, pdf, captions-srt, plaintext | email-html, plaintext | plaintext | plaintext, email-html |
| `repurposeTargets` | newsletter, thread, article | (none — `standaloneCreation: true`) | (none) | (none) | (none) |
| `deliverableSetIds` | publish.long-video | publish.long-video | publish.long-video | publish.long-video | publish.long-video |
| `methodTags` | long-video | short-video | newsletter | thread, social | article |

**Thread is the one format that declares neither `promises` nor `held-beats`** in
`timelineLanes` — the sharpest existing counter-example, and it catches a real leak
below (§15). `formats.ts:20-335`.

## (b) Per-surface leak census

| # | Surface | Verdict | Evidence |
|---|---|---|---|
| 1 | **Shorts derivation** — `edit.toggleReel` ("Mark as a Short") | **LEAK** | `apps/studio/src/app/commands.ts:1274-1300` — gated only by `NEEDS_SECTION` (`commands.ts:317-320`). No format check; enabled on a Newsletter/Thread/Article section exactly as on a Script section. |
| 1b | **Shorts** — Inspector `ReelRow` | **LEAK** | `InspectorTab.tsx:1147-1158`, mounted unconditionally at `InspectorTab.tsx:1904`. Reads `activeFormat` only for a position timestamp, never to hide the row. |
| 2 | **`edit.promoteShort`** | **Mostly moot, same root cause** | `commands.ts:1301-1345`. Requires `selected.reel === true` — but #1 lets any format's section get `reel: true`. No format check of its own. |
| 3 | **Packaging project view** | **PROXY (project-type, not per-document format)** | `EditorPage.tsx:3112-3123` reads `activeProjectType.documentNodes` (a project-type fact, `projectTypes.ts:147,243`), not the open document's Format. `projectTreeModel.ts:416-433` (`pushDocumentNodes`) attaches a Packaging row under EVERY document node regardless of its `formatId` — a Newsletter gets YouTube packaging rows. Command gate `commands.ts:1633-1650` inherits the same condition. |
| 4 | **Spoken clocks** (`twoClocks`) | **LEAK** | `EditorPage.tsx:4557-4564`: every format except `run-min` prints "Reading ≈ X · Speaking ≈ Y"; `clockTempos()` (`document.ts:2088-2098`) falls back to `SPEAKING_WPM`, fabricating a spoken-pace time for silent-reading formats. Real gate should be `editorSurface === 'teleprompter'`, not `lengthUnit`. |
| 5 | **Teleprompter lens** | **LEAK** | `commands.ts:1568-1583` — `NEEDS_PROJECT` only; `spokenSurface` exists (`EditorPage.tsx:2472`) but is not wired to this row. |
| 6 | **Preview lens** | **LEAK at the menu gate; data-correct inside** | `commands.ts:1584-1597` — `NEEDS_PROJECT` only, ignoring the declared `previewLenses`. `PreviewLens.tsx` itself reads `aspectRatio` (`:377`) and `defaultFrameKind` (`:277`) correctly once open. |
| 7 | **"Shorts" lens** (`view.lens.reels`) | **LEAK** | `commands.ts:1540-1553` — `NEEDS_PROJECT` only; enabled over a Newsletter/Article. |
| 8 | **"Coverage" lens** | **LEAK** | `commands.ts:1554-1567` — `NEEDS_PROJECT` only, though the `exposure` lane is documented long-video-only (`formats.ts:93-96`). |
| 9 | **Held beats** | **GATED — the template** | `commands.ts:1135-1149` checks `heldBeatsDeclared` = `timelineLanes.includes('held-beats')` (`EditorPage.tsx:2468`); reused at `preview.ts:68`, `InspectorTab.tsx:1444`, `Shelf.tsx:186`. |
| 10 | **Breath marks** | **GATED (sound proxy)** | `commands.ts:1248-1258` — `spokenSurface === true`. |
| 11 | **Pronunciation guide** | **LEAK — its own comment is stale** | `EditorPage.tsx:3530-3535`: `canAddPronunciation: canAddComment`; the comment's premise ("always true for every current project type") predates Newsletter/Thread/Article as sibling documents. Command at `commands.ts:1219-1234`. |
| 12 | **Deliverables tree node** | **PROXY — same structure as #3** | `pushDocumentNodes` (`projectTreeModel.ts:416-465`) attaches per-document rows from the PROJECT TYPE. Contrast: the packet engine checks the format correctly (`packages/core/src/deliverables.ts:740` — `deliverableSetIds`). Export-time gated; browse-time not. |
| 13 | **Export presets** | **GATED (correct)** | `AppShell.tsx:135` — `exportMenuEntries(studio.activeFormat)`; ADR 0143 working as designed. |
| 14 | **Add document from Script** | **GATED (correct)** | `commands.ts:130-140`, submenu `commands.ts:547-575`; only long-video declares targets. |
| 15 | **Promises** (`edit.markPromiseSetup`/`Payoff`) | **LEAK — provably wrong vs the format's own lanes** | `commands.ts:1346-1388` — no `timelineLanes.includes('promises')` check; **Thread excludes `'promises'`** (`formats.ts:274`) yet both commands are enabled there. `PromisesGroup` (`InspectorTab.tsx:1215-1226`, mounted `:1919`) takes no `format` prop — contrast `HeldBeatsGroup` (`:1921-1924`), which does. |
| 16 | **Takes** | **GATED (moot today)** | `Shelf.tsx:186` lanes-driven; all five formats declare `'takes'`. |

**Incidental:** **`ThreadsGroup`** — same pattern as Promises: short-video's lanes
exclude `'threads'` (`formats.ts:156`) but the group mounts unconditionally
(`InspectorTab.tsx:1911`). The Inspector's always-on block (~`:1894-1930`: Threads,
Comments, Sources, Takes, Promises) has `HeldBeatsGroup` as its sole self-gating
outlier — one coordinated fix, not five separate ones.

## (c) Seam recommendation per leak

- **Shorts (toggleReel / promoteShort / ReelRow)** → its own declared capability
  (e.g. `Format.reelCapable`), read the way `heldBeatsDeclared` is. Do NOT resurrect
  `'reels'` inside `timelineLanes` — it was deliberately removed there
  (`formats.ts:70-98`).
- **Packaging / Deliverables tree rows** → make `pushDocumentNodes` consult the
  DOCUMENT's own Format (e.g. non-empty `deliverableSetIds`, the authority the packet
  engine already proves at `deliverables.ts:740`), not only the project type.
- **Spoken clocks** → gate on `editorSurface === 'teleprompter'` at
  `EditorPage.tsx:4561` and in `clockTempos` (`document.ts:2096`), not `lengthUnit`.
- **Teleprompter / Preview / Shorts / Coverage lenses** → check
  `activeFormat.previewLenses` (Preview) and `editorSurface` (Teleprompter/Coverage);
  `previewLenses` is the field built for exactly this and is unused for gating today.
- **Pronunciation** → `spokenSurface`, same as breath marks.
- **Promises / Threads (commands + Inspector groups)** → the `heldBeatsDeclared`
  pattern with `.includes('promises')` / `.includes('threads')`; pass `format` to the
  groups the way `HeldBeatsGroup` already takes it.

## (d) Does Short have its own preview?

**No — it reuses long-video's.** Both declare `'preview.teleprompter'`
(`formats.ts:99`, `:157`); one `PreviewLens.tsx` serves both, reading `aspectRatio`
(9:16 vs 16:9) and `defaultFrameKind` per format — the frame shape differs, but there
is no dedicated Short-slice preview id, component, or framing. (Unverified this pass:
how a marked-but-unpromoted reel section previews inside the Script's own lens.)

## (e) Incidentals

1. The gating template exists and is reused four times (`heldBeatsDeclared`) —
   nothing new to invent, only to apply.
2. `shipPresets` and `repurposeTargets` are the two fully-correct reference
   implementations.
3. The packet engine enforces `deliverableSetIds` at export; the leak is
   presentational (tree rows), not in what gets handed off.
4. All five formats declaring `deliverableSetIds: ['publish.long-video']` is a
   recorded DESIGN decision (`formats.ts:213-217` — a repurposed document belongs to
   the video's job), orthogonal to the tree-row leak.
5. **Thread is the best guard-test format**: asserting Thread's Insert menu carries
   no "Mark as a setup" row would fail today and catch leak #15 directly.
