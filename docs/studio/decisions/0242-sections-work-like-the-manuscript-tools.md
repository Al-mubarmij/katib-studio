# ADR 0242 — Sections work like the manuscript tools, in either direction

- **Status:** Accepted (2026-09-25); point 2 rewritten and point 8 added on landing, 2026-09-26. Rewrites ADR 0166's join rule (point 4 below) and extends ADR 0175's direction to headings. ADR 0097 (roles) and ADR 0023 §4 (the tree reorders sections) stand. Superseded in part by ADR 0250 (2026-09-27): the Skim and Coverage lenses it names are now the Outline.
- **Date:** 2026-09-25
- **Numbering:** 0242, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0014 (one continuous page), ADR 0097 (section roles), ADR 0166 (split and join), ADR 0175 (a paragraph's direction), ADR 0023 §4 (reorder in the tree), ADR 0054 (the one pulse), ADR 0237 (every surface copies a record).
- **Evidence:** `reference/sections-journey-2026-09-25.md`, its audit `reference/sections-audit-2026-09-25.md`, the pattern records `a-section-heading-on-the-page.md`, `a-section-in-the-project-tree.md` (rewritten), `reordering-sections-by-drag.md`, `split-and-join.md` and `the-cuts-tray.md`, and the journeys `working-with-sections.md` and `splitting-and-joining.md`, all in `reference/patterns/`; the main session's browser walk, `reference/first-hand-arabic-walk-2026-09-25.md`.

## Context

The owner, 2026-09-25: "the project section are highly english only, and sections are not smooth at all and they overflow and arabic section title has a padding on the right and looks very bad and rearranging sections or working with them in general or splitting a section etc, this etc is more important than the words i mentioned do not do keyword matching to whatever i mentioned you need to make full end to end solutions, the user should have a smooth experience and be augmented not punished".

The grounding pass found one root cause for the layout: `h2.pc-heading` has no `dir` (`canvasSchema.ts:126-143`). So its rule mark, its `padding-inline-end: 10rem` (`canvas.css:83`) and its tool row (`editor.css:1300-1320`) are laid out in the page's direction, while the title takes its own. An Arabic title stands 160px in from its edge, wraps at half the column, and has the tool row over its start. In the tree, an LTR box clips an RTL label, so a long Arabic title loses its beginning, and the move pair is drawn over the title.

The acts had faults of their own:
- A split leaves an empty heading showing the role's English word, copies a role whose slot allows one, and scrolls the page.
- A join takes the title from whichever section has one and the role from the first, drops the second's role without a word, and strands the second's takes (`takes.ts:143`).
- A restore from Cuts puts a section back unseen.
- "Add section at end" adds after the untitled section.
- A keyboard writer cannot reorder without finding a hover overlay.

## Decision

1. **A heading takes the direction of its own title.** The `<h2>` carries `dir` from its title's first strong letter. A line with no strong letter, an empty title, an empty paragraph or a number alone, takes the direction of the paragraph before it in its section, else of the Arabic title over it, else of the document: the language the project is set to, or with none set the one its writing is in. "Add section" at the foot stands where the document's lines start. Everything in the heading row follows it: the role's word, the title, and the tool row at the line's end, in flow. No space is reserved for controls. The 160px end padding goes.
2. **An empty heading and an empty paragraph show nothing.** No source shows a placeholder in either (the heading record's row 1; Docs and Word leave an empty line empty), so the empty paragraph's "Write…" (C-015) and the empty heading's "Untitled section" go, and no word stands where the writer's title goes. The words "Untitled section" stay only where something must be spoken or listed for an untitled section (an accessible name, a tree row).
3. **The rule mark before each heading goes,** on the page and in the Skim, Coverage and Reels lenses. None of Final Draft, Highland 2, Scrivener, Ulysses or Google Docs draws one (`research/ui-audit-method-and-published-measures.md` §6). The role's word, shown as a button before the title when the title differs from the role's label (the heading record, Differences row 3), is the heading's one mark.
4. **Split and join follow Scrivener's rule, stated once in each command's help.**
   - **Split** keeps the first part in place with its Held Beats, promise marks, Short mark, takes and translation. The new part gets a copy of the role, unless the role's slot allows one section (`max: 1`), in which case it gets none. It also gets the lanes and the Material links. A comment, link or mark goes with its words.
   - **Join:** the first section's title and role stand. The second's takes are re-filed under the joined section. A blank line separates two bodies that were written apart.
   - **After either act,** the caret stands where the parts meet, and the page scrolls only if that place is off screen.
5. **Moving a section** in the tree:
   - The drag keeps its line indicator. The moved section pulses once on the page in its new place (ADR 0054), with no scroll unless it is off screen.
   - The move pair ("Move [title] up", "Move [title] down") takes room from the row's label instead of covering it.
   - ⌃⌘↑ and ⌃⌘↓ move the section the caret is in (Scrivener's chord), from the page or the tree. A polite live region says where it went.
   - Restoring a section from Cuts pulses it in its place.
6. **The tree row takes its label's direction.** The ellipsis falls at the label's logical end. The whole title shows on hover, through the studio's Tooltip.
7. **The words follow the acts.** "Add section at end" adds after the last section.

8. **The heading and the section's space take published numbers,** from `research/ui-audit-method-and-published-measures.md`:
   - **the heading:** 16/11 of the reading size, from Word's Heading 1 and Docs' Heading 2 (16pt over an 11pt body); regular weight, as neither is bold; line height 1.5 (WCAG 1.4.8);
   - **the space around it:** 24/11 before and 6/11 after, from Docs' Heading 1 (24pt and 6pt); no padding; the space between sections is the heading's space before;
   - **the hover tools:** 24px targets (WCAG 2.5.8), 4px apart, 12px after the title (Carbon), 16px glyphs (Atlassian);
   - **"Add section":** a plain row with its "+" (Notion's), 24px tall, with no dashed box, fill or tint.

   The Word and Docs figures were read as search summaries, not on Microsoft's or Google's own pages. The "Add section" row's 14px text is the studio's usual button text, which no source sets.

## Units

| # | Unit | State |
|---|---|---|
| SX-1 | Points 1 to 8, built from the records, with each act's help sentence, and proved on screen (ADR 0246): `e2e/sections.spec.ts`, 63 checks in Chromium, Firefox and WebKit at 1280×720, 1315×837 with both docks and 1440×900, English and Arabic | landed 2026-09-26 |

## Stated limits

- **Not built:** dragging a section on the page itself (the manuscript tools move the unit in the outline, not on the page), Duplicate, and folding one section in place (the Skim lens folds the page).
- **To confirm in the build:** whether ⌘Z on the page reaches the studio's stack for a structural edit (the drag record's row 4, not traced).
- **The role's word and the promise and Held Beat badges** have no published source for their look. They stay as they are until the owner rules (the role's word is part of the heading's accessible name, ADR 0097).
- **The on-screen checks found one fault the unit tests could not:** every tree row read left to right, because the label wrapped its text in a `<bdi>` that `dir="auto"` skips. The label now holds the text itself.

## Consequences

An Arabic heading stands at its own edge, whole, with its controls after it. The tree reads Arabic titles from their start. A split and a join each have one stated result, and nothing is lost or hidden by either. A keyboard writer can reorder sections.
