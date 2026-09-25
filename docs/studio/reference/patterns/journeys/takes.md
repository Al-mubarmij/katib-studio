# Takes: another version of one section

_A journey record (ADR 0237), written from the precedent's own pages as the corpus transcribed them. J10 of the own-project pass (`../own-journeys-2026-09-25.md`). Provenance: Fable 5.1 · subagent · 2026-09-25._

- **Journey:** a writer keeps two or more versions of one section, steps between them, and drops one.
- **Who walks it:** any writer on a draft; a few times per draft.
- **Primary product:** Final Draft's Alternate Dialogue — the in-place "x of y" stepper (the owner's own ask, register row 47).
- **Cross-checks:** Scrivener's Snapshots (Compare, Roll Back with an offer to snapshot first); the studio's own find bar's Previous/Next stepper (`FindReplaceBar.tsx`).
- **Sources:** Final Draft KB, "How do I add alternate dialogue?", and Final Draft's blog, as fetched by `research/alternate-versions-and-takes-across-tools.md` on 2026-08-27 (kb.finaldraft.com refused a direct read on 2026-09-25, 403) · Literature & Latte on Snapshots, same entry.
- **Date:** 2026-09-25.

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | puts the caret in the section | the page | — | none given |
| 2 | app | presses + at the section's stepper | a new, empty version in the section; the counter reads "2 of 2" | — (`takes-in-the-inspector.md`, proposed) | "A plus icon sits at the RIGHT of the paragraph — click to add a new alternate" |
| 3 | app | writes the other version | the page | — | none given |
| 4 | app | presses the left or right arrow | the other version is in the section | same record | "Previous/Next arrows sit at the LEFT of the dialogue paragraph"; "the 'x of y' counter sits BETWEEN the two arrows" |
| 5 | app | presses the counter | a menu listing every version | same record | "Clicking the counter itself opens a menu listing every alternate" |
| 6 | app | presses − | the shown version is dropped; it waits in the tray | same record; the tray's record (— `the-cuts-tray.md`, proposed) | "A minus icon, also at the right, deletes the CURRENTLY DISPLAYED alternate" |

**Counts:** add 1 · switch 1 · remove 1 · 0 emails · 0 typed fields.

## Variants

- **One version only:** the arrows greyed, the counter "1 of 1"; + still live.
- **A dropped take:** the tray lists it by its words; one word puts it back (Notion's "Restore"; today "Put back", D2).
- **Rolling back to a past save** is not a take: Properties ▸ History (J23), Scrivener's own split between Snapshots and the document history.
- **On a phone:** the wall (ADR 0150).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | Insert ▸ "Add take" (`commands.ts:1755`), 2 steps | Final Draft's + sits beside the stepper | + at the stepper; the menu row stays (one act, several doors) |
| 5 | the menu carries "Say why: [version]" rows (`InspectorTab.tsx:91-100`) | Final Draft's menu lists the alternates only; the owner rejected worded rows here once (I4) | the list only |
| 6 | "Remove: …" from the menu, 2 steps (`InspectorTab.tsx:77`) | Final Draft's − sits beside the stepper | − at the stepper; the menu row stays |
