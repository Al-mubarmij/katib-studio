# P13 — YouTube video type, end-to-end acceptance (2026-08-23)

**What this is.** The Batch-E acceptance run: a real YouTube-video project taken idea →
Hand off, in a **fresh browser tab** (my own `studio-verify` server on port 5176, isolated
IndexedDB, separate from the owner's 5175), in **English and Arabic**, after the Batch-B
packet-completeness units shipped (ADRs 0103–0106). HEAD at run time: `0e051f5`.

**Verdict: the YouTube video type works end to end in both languages. No functional
defects found.** One minor UX observation is recorded below (not a defect).

## What was exercised, and what it proved

### English flow
- **New project → editor.** `New project ▸ YouTube video` opens the full workspace:
  masthead with a standing **Hand off** button, Navigator tree (Brief · Documents ▸ Script
  ▸ Hook/Context/Payoff beat/CTA · Packaging · every Deliverable), formatting toolbar,
  Inspector (Section/Document/Held beats), status bar with the lens row. All present.
- **Typing reaches the model.** Body text typed into the Hook registered as 52 words and a
  live runtime (the Inspector Words/Runtime and the status bar updated) — the manuscript
  `.pc-para` body, not the `.pc-heading` title. (Method note: the browser harness's
  coordinate mapping drifted — a click aimed at the title landed in the body — so text was
  placed reliably by setting a DOM `Range` on the target node and dispatching
  `selectionchange` before the pane's own `type` action, per HANDOFF constraint 7's
  "selections go through" positive control. This is a harness limit, not a studio defect.)
- **The pre-hand-off report reads LIVE state, honestly (FR-U059).** With an empty body it
  said "Something here would stop the folder being written — the manuscript has no written
  body text"; the moment real body text existed it changed to "The folder can be written",
  and the per-item "ticked but nothing written yet" lines correctly named only the genuinely
  empty deliverables (shot list, on-screen text, quote cards, pronunciation). Never a score
  (ADR 0004), never gated the button.
- **Per-recipient packages (unit 1, ADR 0103).** The `.pb-presets` group
  (`aria-label="Package for"`) renders **Editor pack / Translator pack / Captioner pack**,
  each with a tooltip naming exactly what it ticks. Clicking **Editor pack** changed the
  tick-list to {Script, Packaging text, Hand to my editor} — the Editor-pack subset
  **filtered by availability** (the four empty deliverables were correctly left unticked,
  and Captions — not in the Editor pack — was unticked). Verified by reading state in a
  SEPARATE call after the click (the same-call read returned the pre-render value —
  constraint 7).
- **The packet generates.** "Make the folder" produced `YouTube video — 2026-08-23.zip`
  ("Your browser has it — 6 files, 12 KB"), folder structure `01-script / 02-packaging /
  03-deliverables / 00-START-HERE.html`, no error.

### Arabic flow
- **Arabic content renders RTL.** The Hook body, replaced with predominantly-Arabic text,
  computed `direction: rtl` with logical `text-align: start` — bidi correct.
- **The picker defaults to Arabic (unit 2, ADR 0101).** On the Hand off surface the Delivery
  language `<select>` came up on **Arabic** (`documentIsPredominantlyArabic`), with English
  still selectable. The preflight recognised the Arabic body as content ("The folder can be
  written").
- **The Arabic packet generates.** "Make the folder" produced 7 files, 17 KB, no error, with
  **ASCII-slug filenames** (`youtube-video-…`, the settled filename decision) and the base
  `03-deliverables/captions/…-captions-untimed.txt` — **unit 5 (ADR 0106) correctly adds NO
  per-language caption file** for a project with no translations.

### Units confirmed
- **Unit 1 (0103)** — presets render, tooltips correct, click pre-fills (availability-filtered): browser-verified.
- **Unit 2 (0104/0101/0102)** — Arabic picker default, Arabic packet generation, localized item labels on the Hand off surface: browser-verified.
- **Unit 4 (0105)** — the index (`00-START-HERE.html`) is generated in every packet; the runtime-line text and the empty-shot-list omission are unit-tested (`publish.test.ts`).
- **Unit 5 (0106)** — no per-language file for a no-translation project: browser-verified; the with-translation file generation is unit-tested.

## Not visually inspected in-browser (covered by tests instead)
The generated ZIP's `00-START-HERE.html` **content** — the runtime line, the Arabic month
name, the RTL column reversal — was not opened visually, because the `<a download>` is inert
in this browser pane (HANDOFF constraint: viewer-started downloads don't complete here). All
of it is pinned by `publish.test.ts` (the Arabic month "أغسطس" verified at build time; the
runtime-line render; the byte-identity of English packets; the reversed manifest columns).

## Minor observation (not a defect, not fixed here)
When Arabic is the delivery language, the in-app **preflight sentences** read as an English
template wrapping a localized (Arabic) item name — e.g. `"نص مع مصادره" is ticked but has
nothing written in it`. This follows from ADR 0102 localizing the recipe's item labels while
the Hand off surface's own UI stays English; the delivered packet is fully Arabic regardless.
A candidate follow-up if a fully-Arabic in-app Hand off UI is ever wanted (§B8's larger
"Arabic UI locale" question) — out of scope here.
