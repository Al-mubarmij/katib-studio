# 0055 — Nothing floats over a selection

**Status:** Accepted (2026-08-21, the owner's test-feedback pass). **Revises** the
selection-bar shape (the 2026-08-15 comment-discoverability correction's affordance,
F5/ADR 0048's format row in the bar) and **satisfies ADR 0019's correction conditions by
their own named reference.**

**Relates to:** ADR 0019 (the comment journey's correction conditions) · ADR 0028/0054
(the mark on the words is the standing way back to a record) · ADR 0048 (the persistent
toolbar) · research: `toolbars-and-formatting-controls.md`, fifth pass.

## Context

The owner's test verdict on selecting text: "you get the whole toolbar without even
right-clicking — so annoying; put the text actions in the right-click menu." The
research checked eight editors: only three float a bar on selection (Word, Notion,
Medium), all small — formatting plus at most Notion's ONE Comment button. Word floats
because its ribbon can be far away; Notion floats because it has no persistent toolbar
at all — the float IS its toolbar. **Google Docs — a web writing app WITH a persistent
toolbar, and ADR 0019's own named interaction reference — floats nothing.** The
studio's bar duplicated its own persistent toolbar entirely and added FOUR labeled
object-creation buttons, heavier than any precedent found, with none of Word's
translucency, fade, or suppression.

## Decision

**The floating selection bar is removed.** The studio's shape becomes Docs' shape,
which its own chrome already implements end to end:

- **Formatting at a selection:** the persistent toolbar (F5), the Edit menu, the
  chords, right-click's six mark rows. The float's format row duplicated every one.
- **Add comment:** the persistent toolbar's own Comment button — a STANDING control,
  which satisfies ADR 0019 condition 1's "immediately discoverable Comment action" the
  way that record's own named reference (Docs) satisfies it; plus Edit ▸ Add comment,
  right-click, and ⌥⌘M. Every route postdates the 2026-08-15 correction the bar was
  built for — the bar was that day's answer, and F5's toolbar superseded it.
- **On-screen text / Quote card / Shot list:** right-click's fenced group (which greys
  with the true reason on a cross-section selection — the bar's why-sentence lives on
  there) and the Insert menu. And since ADR 0054, the mark on the words is itself the
  standing way back to the record it made.

No replacement affordance is invented. Docs' margin icon cluster is real precedent for
a selection-time comment affordance — named as deferred (ADR 0008), the owner's to
adopt.

## What went with it, each removal consumer-proofed

The component and its tests; the render site and its five trigger conditions; the
selection-rect plumbing (`bodySelectionRect`, `SelectionRect`, `spanHasWords`) whose
own doc comment declared the bar its sole purpose; the three object-action props and
the bar's two-of-three label lookups (the shot list's word survives for ADR 0054's
View ▸ Marks row and the stacked-marks chooser, resolved in one `recordKindLabels`
memo). `FormatMarkControls` keeps its optional `availability` — its absent-means-live
default is the component's own tested contract, not bar plumbing; judged and left, the
reasoning in its comment. A capability-map test replaces the bar's: over a real body
selection no bar renders, and the standing routes are present and enabled — with ADR
0019 condition 1 cited beside it.

## Consequences

One less thing between the writer and their words; the format machinery keeps one home.
Every action the bar offered has at least two remaining routes, each named above —
nothing dropped by omission (ADR 0008). ~330 lines of surface and plumbing gone.
