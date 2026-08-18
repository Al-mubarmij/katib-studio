# Fresh-browser walkthrough — N3, Shorts speak one language (2026-08-17)

Evidence for **N3** (ADR 0030, and ADR 0029's enforcement half). English and Arabic,
fresh tab, `http://localhost:5178` (`studio-n3`). Written after the run, from what the
run actually showed.

## What was exercised

`File ▸ New project ▸ Long video` → wrote an English Hook and CTA and an Arabic Context
section → marked three sections as Shorts → filled all four per-short fields in English
and in Arabic → read the Shorts lens, the Shorts export view and its 9:16 frame →
downloaded the CSV → opened `File ▸ Add document` → made a hand-off zip and read its
entry table out of the bytes → saved, reloaded the tab, reopened from the Library.

## D5 — one word, checked at every surface the QA report named

| Surface | Before (QA 13) | Now |
| --- | --- | --- |
| Masthead lens chip | "Reels" | **Shorts** |
| View menu | "Reels" | **Shorts** |
| Edit menu, marked | `Remove reel mark from "X"` | **`Remove Short mark from "CTA"`** |
| Inspector row | "Reel" / "Mark for reel" | **"Short" / "Mark as a Short" / "Remove mark"** |
| Inspector aria | `Mark X for reel` | **`Mark Hook as a Short`**, `Remove the Short mark from Hook` |
| Canvas chip | "Reel", `…marked for reel` | **"Short"**, `Hook is marked as a Short — show it in the Inspector` |
| Shorts lens header | "2 marked moments" | **"2 Shorts marked"** |
| Timeline lane | "Reels" | **Shorts** |

Ids are untouched: the chip's class is still `ed-reel-chip`, the command is still
`edit.toggleReel`, the lens is still `view.lens.reels`. The guard test
(`app/shortsLanguage.test.ts` — **renamed to `app/vocabulary.test.ts` in N10 (ADR 0039)**, when its single hard-coded word became a table of reserved words; every assertion below survives inside it) parses every writer-facing source with the TypeScript
compiler and fails on `reel` as a word outside an explicit allowlist of ids and class
names, and separately builds every command in five contexts and checks its label.

## Per-short duration

The Shorts lens read **`2 Shorts marked · 57 words · 0:24`** with `0:21` beside the Hook
and `0:03` beside the CTA — the parts adding to the whole, on screen. The Shorts export
rows carried `0:22` / `0:11` / `0:03`, and the CSV's eighth column, `Estimated
duration`, carried the same figures.

**One defect found and fixed here.** The lens header first read `57 words · 0 min run`
while its own clips read `0:21` and `0:03`: the header was measured in the DOCUMENT's
Format unit (`run-min`), which rounds 24 seconds to zero. That is QA 17's complaint one
level up — a total that disagrees with its own parts — so the header now states the
shorts' own unit (mm:ss), which is what the packs already give a short
(`format.short-video`). Pinned by `pages/editor/shortsClock.test.ts`.

## The four words and the 9:16 frame

The Shorts export view offered exactly `Title · Hook · Cover line · Caption` and **no
hashtag field** (R9: the caption carries them). The frame drew at `--dl-sframe-aspect:
9 / 16` from the pack, with the cover line inside the grey plate, the `0:22` badge in
its corner, the title beneath, two grey placeholder bars for the channel and the counts,
and the caption. Zero `<img>` elements; the plate and the bars are `aria-hidden`; the
panel says *"A drawing, not the real thing… Nothing here becomes a file."* Focusing any
field selects that row (`aria-current="true"`) and the frame follows it.

An unfilled short read **"No title yet" / "No cover line yet" / "No caption yet"** rather
than drawing an empty frame.

## Arabic

The Arabic Context section rendered RTL inside the LTR chrome. Its short's title, cover
line and caption all resolved `direction: rtl` in the frame while the `0:11` badge stayed
LTR. **Zero horizontal document overflow at 1280px and at 700px**; at 700px the
container query collapsed the two-column layout to one (`grid-template-columns: 652px`)
and the preview went `static`.

## D1 — one Script per Long-video project

`File ▸ Add document` showed **Video script greyed** (`disabled: true`) with **Short** and
**Newsletter** both live. Greyed, never hidden, so the writer sees the limit rather than
wondering where the row went.

## The hand-off zip (EN + AR)

14 entries, every name ASCII, every file prefixed with the project slug and
`00-START-HERE.html` deliberately not:

```
the-contract-line/00-START-HERE.html
the-contract-line/01-script/the-contract-line-teleprompter.txt
the-contract-line/01-script/the-contract-line-master.md
the-contract-line/02-packaging/the-contract-line-chapters.txt
the-contract-line/03-deliverables/the-contract-line-shorts.csv
the-contract-line/03-deliverables/the-contract-line-shot-list.csv
…
```

The Arabic body, the Arabic short title and the Arabic cover line were all present in
the files, and the shorts CSV inside carried the `Estimated duration` column. The Hand
off view's own file list printed the prefixed names, so it matches the archive the
writer then opens.

## Save, reload, reopen

⌘S saved (the project-name box opened on the first save, as ADR 0023 promises, and the
name was recorded once). After a full tab reload and reopening from the Library, all
three shorts came back with all four fields in both languages and their durations
recomputed.

**No console errors in a fresh tab.** The only errors logged were `blob:stub` — the
walkthrough's own download interception, used to read the CSV and ZIP bytes without a
file dialog, not product behaviour.

## Recorded, not fixed

- **`--w-space-5` does not exist.** `packages/ui/src/tokens/warraq.css` defines
  `--w-space-0/1/2/3/4/6/8/12/16`, and **18 rules across five shipped stylesheets**
  reference `--w-space-5`, `--w-space-7`, `--w-space-9` or `--w-space-10`
  (`library.css` ×2, `editor.css` ×5, `deliverables.css` ×6, `publish.css` ×4). An
  undefined custom property with no fallback resolves to the guaranteed-invalid value,
  so those gaps and paddings silently fall back to their initial value — the same
  family of defect the type-system pass found when Deliverables and Hand off referenced
  five token names that do not exist. N3's own new rules use real tokens; the 18
  existing ones are left alone because fixing them touches the Library and the editor
  and belongs to a pass with that job.
- **Packaging's chapters and the status bar's speaking clock still ignore a writer's
  own pace override**, while a short's duration honours it (ADR 0030 §2). That predates
  this phase; changing it would move numbers nobody asked to move.
  **CLOSED by N6 (2026-08-17), recorded here 2026-08-18.** ADR 0034's pace ladder gave the
  studio one resolution point, and `PackagingView.tsx` now reads `clockTempos(format, pace)`
  — so the chapters, the status bar, the Two Clocks readout, a short's m:ss and the handed-off
  files all count at one number. The gap this line describes no longer exists; the line is
  kept because a walkthrough is a dated record of what was true on the day, not a live list.
