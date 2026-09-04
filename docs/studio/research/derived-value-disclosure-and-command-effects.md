# Derived-value disclosure, write-back contracts, recovery history, structural search,

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P4. How a derived figure discloses its basis (formula + inputs) and how command menus label effects; Google Docs' "Name current version" vs automatic revisions as the honest-recovery precedent. Checked 2026-08-22.
# and command effect labels

**Date checked: 2026-08-22**, for the P4 grounding pass
([`../reference/p4-grounding-2026-08-22.md`](../reference/p4-grounding-2026-08-22.md)),
covering the honest-derivation & one-click-inspection items that no existing corpus entry
reached. Reuse this before searching the web on any of these five questions again.

---

## 1. A "basis card" on a derived number — is showing the formula behind a displayed value a real convention?

**Verdict: CONFIRMED, and it already has a name — the spreadsheet formula bar.** Every
spreadsheet (Excel, Google Sheets, LibreOffice) puts a dedicated, always-reachable strip
above the grid that shows the LIVE FORMULA behind whatever cell is selected — the display
shows the computed number (or, in Excel's own docs' example, "Oct 28, 2024"), and
selecting the cell reveals the expression that produced it (e.g. `=TODAY() + 7`) in one
consistent place (Better Sheets, "What Is Formula Bar in Google Sheets?"; The Excel Guide,
"Excel Formula Bar Guide: From Basics to Power-User Tricks", 2026). The mechanism that
matters for P4 is not the strip's screen position — it's that **the formula, its inputs,
and the displayed result are three separate, simultaneously-inspectable things**, and the
tool never asks the reader to trust the number without a route to the expression.

**This studio already ships a narrower version of exactly that idea**, confirmed by
reading the code rather than inferring it: `paceBasis()` (`packages/core/src/targets.ts:179`)
returns a `{ sentence, ... }` object — a plain-English formula-and-inputs sentence ("Counted
from your words, [pace] wpm × [minutes] minus 15% for pauses and breaths") — and it is the
ONE function every pace-bearing surface calls: the Inspector's runtime target
(`InspectorTab.tsx:1288`), the Reels/Teleprompter lenses, `PackagingView.tsx:120`, and
`DeliverablesView.tsx` (captions' speaking clock at `:542`, Shorts durations at `:1334`).
Today it renders two ways — inline prose beside the number (Deliverables, Packaging) or a
plain `title=` tooltip attribute (`EditorPage.tsx:3844`, `ReelsLens.tsx:110`,
`TeleprompterLens.tsx:289`) — never a clickable, dismissable card, and it names the FORMULA
and INPUTS but not EXCLUSIONS or STALENESS as separate, labelled fields the way IDE-054
asks (a formula bar shows the expression; it does not separately flag "this figure excludes
X" or "this hasn't recalculated since Y" — those are this studio's own honesty
requirements, layered on top of a confirmed base pattern, not themselves independently
sourced from the spreadsheet convention).

**Reading:** the spreadsheet formula bar is real, on-point precedent for "click/select a
derived value → see the expression and its inputs," which grounds the MECHANISM (a formula
+ inputs disclosure keyed to the value's own location, not a separate page). The
exclusions/staleness fields IDE-054 also wants are this studio's own ADR-0004 discipline
(already present in prose form — `LEX-035`'s "Source changed — re-check" staleness flag,
ADR 0069 — reused as a FIELD on the same card rather than invented fresh.

Sources: [Better Sheets — What Is Formula Bar in Google Sheets?](https://bettersheets.co/explained/formula-bar); [The Excel Guide — Excel Formula Bar Guide](https://www.theexcelguide.com/2026/05/excel-formula-bar.html).

---

## 2. A visible "write-back contract" per editable field — real convention, or novel?

**Verdict: no clean OUTSIDE precedent found for a per-FIELD write-back label; the studio's
OWN shipped document-level version is the strongest real source, and is a direct, checked
precedent for extending the same idea to a field.** `LineageLine.tsx` (ADR 0038, N9) already
states, on a derived document's own page, exactly the three things IDE-042 wants named for a
FIELD: **where the data came from**, that editing it is **local and one-time** ("Nothing
here changes unless you change it" — `LineageLine.tsx:91`), and **whether the source has
moved on since** (the save-count sentence, never a diff). The Help page's own explanation
(`helpContent.ts:930`) states the write-back promise in plain language: "It says SAVED, not
'out of date' … Nothing is ever updated for you." This is a checked, shipped, ADR-numbered
precedent for the EXACT three-state vocabulary IDE-042 asks a field-level contract to name
(writes-to-source / local-only / one-time-copy) — it is currently scoped to a whole
DOCUMENT (a derived Newsletter/Thread/Article's relationship to its source Script), and
IDE-042's job is to bring the same disclosure down to individual FIELDS (e.g. does editing
the Translation's target-language text write back to the script? does editing a
Do-Not-Translate exact-phrase write the canvas or just the marks-ladder record?).

An external analogy exists but is weaker and worth naming honestly: spreadsheet **linked
cells / `IMPORTRANGE`** warn on a broken or stale link, and Notion's **synced blocks**
visually distinguish an editable original from a read-only mirror — both confirm that
"this value's write direction is a real thing worth disclosing," but neither publishes a
three-state vocabulary the way this studio's own `LineageLine` already does. **Recommend
treating the internal precedent as primary** (extend `LineageLine`'s three-state model to
field granularity) rather than importing an external one.

---

## 3. An "effect label" on a command before running it (inspect / write / export) — real convention?

**Verdict: NO clean real-world precedent found.** Three searches (macOS Shortcuts/Zapier
action-type badges; command-palette "this will…" previews; general destructive-action
labelling) turned up no vendor documentation of a command PALETTE or MENU row carrying a
standing "effect class" label shown before the writer runs it. What IS real and adjacent,
named honestly as adjacent rather than as the same thing:

- **Destructive-action confirmation dialogs** (a near-universal convention: macOS, Windows,
  every web app) interrupt AFTER the command is invoked, for ONE class of consequence
  (irreversible loss), not a general inspect/write/export taxonomy shown BEFORE invocation
  across all commands.
- **Command palettes categorize and label** (icons, descriptions, keyboard shortcuts are
  all confirmed as real command-palette content — UX Patterns, Mobbin's command-palette
  glossary), but no source found labels a row by CONSEQUENCE CLASS the way IDE-046 asks.
- **This studio's own `Command.group` field** (`app/commands.ts:269`, e.g. `'export'`,
  `'save'`, `'history'`, `'undo'`) already sorts commands into named clusters for MENU
  LAYOUT (a separator is drawn where the group changes) — it is metadata about where a row
  SITS, not about what running it DOES, but it is the nearest shipped seam: a
  `Command.effect` field of the same shape (declared once per command, read by whichever
  surface renders it) would not be inventing a new mechanism, only a new axis on an
  existing one.

**Flag for the owner (per the grounding rule):** this is the one P4 item with a genuinely
novel UI surface and no outside precedent to transcribe. Two honest options, presented
rather than decided: (a) build a light version — reuse `Command.group`'s shape for a new
`effect: 'inspect' | 'write' | 'export'` field, surfaced as a small label/icon next to the
existing group separators, since the DATA model has a clean precedent even though the
DISPLAY does not; or (b) treat it as deferred until a real precedent is found or the owner
accepts an original design, consistent with "flag a genuinely novel feature rather than
force a check" (`CLAUDE.md`, grounding rule's stated limit).

Sources: [UX Patterns — Command Palette](https://uxpatterns.dev/patterns/advanced/command-palette); [Mobbin — Command Palette UI Design](https://mobbin.com/glossary/command-palette).

---

## 4. Honest recovery history (separate autosave from named versions) — real convention?

**Verdict: CONFIRMED, precisely, and the studio has already independently shipped the same
shape.** Google Docs' own File ▸ Version history menu offers **"Name current version"** as
an explicit, separate act from the automatic revisions the product saves continuously, and
the Version History PANEL itself has an **"All versions" / "Named versions" toggle** so a
reader can filter down to just the milestones (Google's own product surface, corroborated
by Zapier's and MakeUseOf's how-to guides, checked 2026-08-22). That is exactly two things
this studio already ships, independently arrived at:

- **`VersionsTab.tsx`'s `isMilestone()`** (`v.label !== v.createdAt`) draws a named
  "Lock draft" version distinctly (a lock glyph + its name) from a plain autosave (shown
  only by timestamp) — the file's own header comment says "as in Google Docs," so the
  precedent was already checked at ADR-time, not merely coincidental.
- **`crashRestore: CrashRestore`** (`StudioProvider.tsx:251`, surfaced as the `.ed-banner`
  in `EditorPage.tsx:3267`) is a SEPARATE, plainly-worded recovery offer — "Unsaved changes
  from a previous session were found (backed up …). Restore / Dismiss" — that never
  pretends to be a named version.

**Reading:** IDE-018 ("separate autosave recovery from named versions, without pretending
one is the other") reads as **substantially already shipped** by these two surfaces
together, not a new build. The Atlas sweep's own size estimate (S) is consistent with this
— it may be a genuinely small polish item (e.g., does the Versions tab's plain-timestamp
row ever get mistaken for a milestone without an explicit word like Google's own "Named
versions" filter?) rather than new surface area. Recommend the P4 build session spend a
FEW minutes confirming this against the live app before writing any code, not researching
it further — the precedent is closed.

Sources: [Zapier — How to use Google Docs version history](https://zapier.com/blog/google-docs-revision-history/); [MakeUseOf — How to Use Version History in Google Docs](https://www.makeuseof.com/how-to-use-version-history-in-google-docs/).

---

## 5. Structural search by role + condition ("Hook sections with no linked Material") — real convention?

**Verdict: CONFIRMED, two independent, well-documented shapes.** (a) **Notion's database
filters**: a compound query built from PROPERTY + CONDITION pairs (`property_filter` /
`Filter database entries`, Notion's own API reference), combinable with AND/OR — the exact
shape "role = Hook AND [condition]" wants, expressed as UI rather than API, over the
studio's own per-section `role` field. (b) **GitHub code search's qualifier syntax**:
`org:`, `language:`, `path:`, `symbol:`, `in:` — named, typed qualifiers narrowing a plain
search (GitHub Docs, "Understanding GitHub code search syntax") — the shape for a
condition that is not a property EQUALITY but a STRUCTURAL fact (e.g. `no:material`-style
absence, matching IDE-007's own worked example almost verbatim).

**Studio-side seam:** `FindingsPanel.tsx` already has one half of this — a flat list
filterable by category, with filter CHIPS (`ed-findings-filters`, `role="group"`) and a
live count per chip (`FindingsPanel.tsx:116-193`) — but the filter is single-axis (one
category at a time), never a compound role+condition query. `Section.role` already exists
as structured data (`InspectorTab.tsx`'s Role select, format-declared slots) and Materials'
linked-passage data (`MaterialReader.tsx`'s `onJumpPassage`/link lists) already answers
"does this section have a linked Material" as a derivable boolean — the two facts IDE-007's
worked example needs already exist as data; only the compound QUERY UI is new.

Sources: [Notion — Filter database entries](https://developers.notion.com/reference/post-database-query-filter); [GitHub Docs — Understanding GitHub code search syntax](https://docs.github.com/en/search-github/github-code-search/understanding-github-code-search-syntax).
