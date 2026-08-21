# 0057 — Text size, the writer's own

**Status:** Accepted (2026-08-21, the owner's test-feedback pass). Research:
`editor-zoom-and-type-size.md`.

**Relates to:** ADR 0034 (Preferences — the knobs that follow the writer) · the View ▸
Editor width control (the in-house pattern this sits beside) · ADR 0042 (the reader's
type-role finding) · ADR 0003 (no page metaphor).

## Context

The owner: "there's no way to increase the font size — the font size is very crucial."
The research found two models — VIEW ZOOM (Word/Docs/Pages scale a page metaphor) and
EDITOR FONT-SIZE (iA Writer, Ulysses, Scrivener's own "Zoom") — and this studio has no
page to preserve, so the want is the font-size model. The browser owns ⌘+/⌘−/⌘0
(confirmed three ways; Docs ships no chord, Notion says use system zoom), so no chord is
claimed. And the material reader was found wearing 14px chrome type (`--w-text-body-sm`
via `.w-prose`) on a full reading page — smaller than the app's own base text.

## Decision

- **View ▸ Text size — Standard · Large · Largest**, the Editor-width discipline
  exactly: three named steps, registry data rows with a checkmark, no slider ("a drag
  would invite a measure nobody chose" — the width control's own recorded reason), no
  chord. Mirrored in Preferences ▸ Editor beside the width control, same stored-key
  rules, absent means Standard.
- **The steps are the scale's own rungs, not invented numbers**: the type scale steps
  by +2px (14 → 16 → 18) and Standard's reading size IS the 18px rung; the same cadence
  carried on gives 20 and 22 — the last landing exactly on the scale's own title rung.
- **Mechanism at the token**: a `data-text-size` attribute on the editor root overrides
  `--w-reading-size` in CSS; the tokens file is untouched (Standard stays its raw
  definition, no override rule exists for it).
- **The material reader joins the reading scale**: `.mr-text` (both mounts) moves off
  the 14px chrome role onto `--w-reading-size` — a deliberate size correction at
  Standard too (14 → 18 on a reading surface), and the reader follows the same steps
  as the canvas from then on.
- **A preference, not a layout**: deliberately outside `LayoutState` and Save/Default
  layout — it is true of the writer, like the theme, not of a workspace arrangement.
- **The prompter keeps its own three sizes** — a different surface for a different
  distance.

## Consequences

One reading scale, two surfaces, three named steps, reachable from the View menu and
Preferences. Verified live in the worktree's own dev server (menu checkmarks, the
Preferences round trip, `.pc-para` and `.mr-text` measuring 22px at Largest and 18px at
Standard). No `FR-U###` row moves.
