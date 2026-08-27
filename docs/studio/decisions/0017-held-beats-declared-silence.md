# 0017 — Held Beats as declared silence

**Status:** Accepted (2026-08-13). Narrowly supersedes only ADR 0015's claim that speaking/runtime is words-only, already complete, and computes nothing new. ADR 0015's Two Clocks presentation and all tension/Promise decisions remain unchanged.

## Context

Word-derived speaking time cannot represent a writer's deliberate silence. Treating a pause as inferred punctuation, an inline editor mark, or a craft score would be ambiguous and would violate the honest-values rule. The durable record also has to survive the same lifecycle and portable-copy paths as its owning Section.

## Decision

1. A Held Beat is ordered document data with stable identity, an owning `sectionId`, exact positive finite `durationSeconds`, optional writer-authored intention, and creation time. It is associated with a Section, never a sentence, paragraph, or inline position.
2. A Format enables the capability by declaring the `held-beats` timeline lane. Only valid Held Beats in a declaring Format add their exact seconds to speaking/playable runtime and to marked-reel runtime when their owning Section is marked. Reading time and word counts remain unchanged.
3. Add, edit, reorder, and remove are direct provider-owned edits with ordinary undo, explicit Save, History, and crash-recovery behavior. Timeline and notices state Section and duration facts; they do not infer quality or intent.
4. A Held Beat travels with its Section through Cuts and restore, document lifecycle copies/Trash, History, and `.ktb` validation/reminting. Conflicting or malformed ownership/identity/duration data is rejected or blocks the transition rather than being silently normalized or dropped.
5. Manuscript outputs preserve Held Beats as factual Section-associated cues, including exact duration and optional intention. The cue is not spoken prose and does not create an inline anchor.
6. No AI, automatic pause detection, punctuation inference, scoring, judgment, or capability for non-declaring Formats is introduced.

## Consequences

- Two Clocks may differ for two explicit reasons: word pace and writer-declared held silence. UI explanations must name both rather than describe speaking time as words-only.
- Reordering Sections does not change a beat's Section ownership; ordering among beats in one Section remains explicit document order.
- Plain text, Markdown, autocue, email HTML, and script-with-sources outputs carry the factual cue. Existing word-derived reading, caption timing, and word-count semantics do not change.
- Spark, Worry Ledger, constraints/corset tools, Obvious List, inferred rhythm advice, and any AI behavior remain separate unfinished roadmap work.

## Addendum (2026-08-28) — visible on the canvas, bounded, icon-controlled (register row 49)

**Owner's words:** "this held beat card is so fucking weird, you don't know where it's
added, you can't tell from the ui of the canvas if there's a fucking held beat or not,
when you add they keep stacking like rows forever they're not tucked in, when you add
one you see five fucking labelled buttons, ever heard of control buttons, why do you
fucking write words on buttons... imagine if photoshop had his buttons labelled,
there's something called hover ever heard of it? just fucking follow the conventions"
Grounded in `reference/second-batch-grounding-2026-08-27.md` §P3.

**(a) The canvas badge.** A section carrying one or more Held Beats now says so on its
own heading — a `.pc-held-beat` widget in the SAME family as the role marker
(`.pc-marker`) and the Promise badge (`.pc-promise` addendum, ADR 0133), standing right
after the Promise badge when both are present. It is COUNT-BEARING, unlike Promise's
binary state: "Held Beat" for exactly one, "Held Beats · N" for several — the word
still carries the whole meaning, matching this file's own §1 wording that a beat is
"associated with a Section, never a sentence, paragraph, or inline position." A press
takes the writer to the Inspector's Held Beats card (`onOpenHeldBeats`, wired through
`ProseCanvas`/`EditorPage`/`PropertiesPanel`/`InspectorTab`'s existing one-reveal seam,
ADR 0054) — the SAME click-to-card contract the role marker and the Promise badge
already give, including opening the card first if the writer had collapsed it (the one
extra step neither of those two needed, since neither lives inside a `<details>`).

**The colour pick, resolved rather than left open.** The grounding spec flagged
honestly that every `--w-chart-*` id is already claimed by name (`canvas.css`'s and
`marks.css`'s own comments): chart-1 and chart-5 are refused outright (the role
marker's own accent; a verdict-reading red, ADR 0004); chart-2 is ALREADY a
heading-badge colour (Promise) — giving a SECOND heading badge the identical hue risked
reading as a rendering duplicate on a heading carrying both marks at once, exactly the
case the spec named; chart-4 and chart-6 are each already double-booked (a fill and an
underline; an underline and the breath mark's ink). The Held Beat badge takes
**chart-3**, which carries exactly one existing job today (the shot-passage underline,
a body-text mark that never stands in a heading) — giving it a second, heading-badge
job is the same one-token-two-roles reuse `marks.css`'s own comment already accepts for
chart-4, and because the two jobs never share a screen there is no adjacency collision
to confuse a reader. No new token was minted; the reasoning is written into
`canvas.css`'s own comment beside the rule, not only here.

**(b) The Bounded List carve-out, revoked.** ADR 0140 §4 named Held Beats a deliberate
carve-out from `BoundedList` ("already tucks as a whole card... a different answer to
the same problem, already shipped"). The owner's row 49 revoked that by name ("when you
add they keep stacking like rows forever they're not tucked in") — a `<details>`
wrapping an UNBOUNDED `<ol>` still grows the page without limit once it is open, which
is exactly the shape the owner rejected. The Held Beats list now wraps `BoundedList`
the same way the Takes card's own Removed list does (`items`, `what="Held Beats"`,
`as="ol"`). The one wrinkle ADR 0140 §4 already named as the reason for the ORIGINAL
carve-out — a row currently being edited must stay reachable — is answered the same way
Comments/Sources answer it for their own bound: `showAtLeast` (`useRevealFloor`),
latched to the edited beat's position so an in-place edit, or a reorder that carries the
edited beat past the fifth row, never hides its own open form.

**(c) Icon controls.** `HeldBeatsGroup`'s five worded buttons (per-row Earlier / Later /
Edit / Remove, and the card's "Add Held Beat" trigger) are icon buttons now, each named
on hover/focus by the shared `Tooltip` (ADR 0142), `aria-label` unchanged from the
worded button it replaces:

| Action | Icon | Precedent |
|---|---|---|
| Earlier / Later | `ChevronUpIcon` / `ChevronDownIcon` | `ProjectTree.tsx`'s Move up/down pair (ADR 0040 second addendum) and `Binder.tsx`'s second shipped instance |
| Edit | `PencilIcon` | `MobileTabBar.tsx`'s "Write" tab glyph |
| Remove | `TrashIcon` | `LibraryPage.tsx`'s delete action |
| Add Held Beat | `PlusIcon` | `ProjectTree.tsx`'s own row-level "+" (ADR 0040 second addendum) |

The composer's own Add/Save/Cancel buttons stay worded — an ordinary dialog action
pair, not a per-row control toolbar, which the grounding spec named explicitly as out
of scope for this conversion. `.ed-held-actions button`/`.ed-control` (editor.css) —
the shared shape for a CARD's own worded action — no longer targets Held Beats' row at
all; the icon buttons take a new, dedicated rule (`.ed-held-icon-action`,
properties.css) in the icon-only family `no-control-font-size.mjs`'s own header already
names as separate from `.ed-control`, and that stylelint plugin's `CONTROL_ROW` pattern
and its explanatory comment were both narrowed to match (Held Beats left the family it
used to share with Comments' own worded row).

**A vocabulary gap closed, found in the same pass.** Neither "beat" nor "Held Beat" had
a `vocabulary.test.ts` row, despite the app already carrying TWO senses (Craft's
`doc.beatSheet` beats — the 15-beat sheet — and this file's own `HeldBeat`) before the
canvas badge made a THIRD writer-facing surface say "Held Beat" out loud. `beat` is now
reserved: the qualified form ("Held Beat"/"Held Beats") passes everywhere unrestricted
(a lookbehind, `(?<!held[ -])`, the mirror of the `emphasis`/`premiere` rows' lookahead,
since here the qualifier comes BEFORE the word); the bare noun stays confined to
Craft's own files and Help. The pass also found and fixed one previously-invisible
THIRD sense: `deliverableExports.ts`'s hand-off HTML wrapped every exported section in
`<section class="beat">`, a purely technical spacing hook unrelated to either shipped
sense — renamed to `handoff-section` (`readAndRecord.test.ts` updated with it) — and
one ordinary-English false positive (`HelpWindow.tsx`'s "it... beats reading about a
studio", the verb, reworded).

**Test evidence.** Every claim above is layout or interaction, so every one was proven
red first against the code at HEAD before it was built: `canvas.dom.test.ts` gained
four tests for the badge (count-bearing text, appear/disappear, press-to-section,
fingerprint) — all four failed for the right reason (`undefined`/`null` where a badge
or its effect should be) before `chrome.ts`/`sectionTools.ts`/`canvas.css` drew it.
`InspectorTab.test.tsx` gained a bounded-list pair (bounds at five, "Show 2 more",
survives a reorder past the bound) and an icon-controls test (no visible text node, an
`svg`, a matching `aria-label`, and the shared `.w-tooltip` bubble on focus) — both
failed against HEAD (7 unbounded rows; zero `.ed-held-icon-action` buttons) — plus a
reveal test (the canvas badge's press opens a COLLAPSED card, scrolls and pulses it,
then reports it lit) proven the same way. `vocabulary.test.ts` was run directly against
the new `beat` row and needed two rounds to clear every real collision honestly (not
homed away): the `deliverableExports.ts`/`readAndRecord.test.ts` rename and the
`HelpWindow.tsx` reword above are both real fixes the guard forced, not incidental
tidying.

**What this does not do.** It does not touch the Held Beat DATA model (`HeldBeat`'s
shape, `heldBeatsForSection`, `reorderHeldBeat` are all unchanged) or the composer form.
It does not resolve OPEN-QUESTIONS' still-open naming call on the bare word "Promise"
(§A17) — the Held Beat badge's own word was never in question. `properties.css`'s
`.ed-held-form` composer buttons keep whatever styling they already carried; this pass
did not audit them, only the five converted controls the register named.
