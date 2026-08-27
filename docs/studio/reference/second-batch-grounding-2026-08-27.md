# Second live-review batch — implementation grounding for rows 45, 47, 48, 49 (2026-08-27)

**One batched grounding pass** (owner directive, 2026-08-21: one agent, all of a phase's
features, not one agent per feature) over the owner's second live-review batch
(`reference/owner-feedback-2026-08-27.md`, "Second live-review batch") and the
continuation playbook's new standing directions 16–18
(`reference/continuation-playbook-2026-08-27.md`, end of section (d)). DOCS ONLY: no
app code was touched, no tests were run. Corpus-first throughout — every entry named
below already existed or was extended in the same pass this document was written, per
`docs/studio/research/INDEX.md`'s own rule.

Each section below names: the real source (cited, dated); the exact shipped
control/mechanism this studio already has to reuse (file:line); the concrete change
shape; the guard obligations (patterns/vocabulary/precedents/contrast); and the test
obligations, with a positive control named wherever the claim is about layout or
interaction (prove the test would have failed against the CURRENT code first).

---

## §P1 — Dark-mode highlights (row 48)

**(a) Real source, cited and dated.** Full detail in the new corpus entry
`research/highlight-colors-in-dark-mode.md` (checked 2026-08-27). Summary: **Notion**
(third-party compiled colour reference, `matthiasfrank.de/en/notion-colors/`, fetched
2026-08-27, corroborated in direction by Notion's own public statement that light/dark
mode "adjusts all color values") ships dark-mode highlight backgrounds as
INDEPENDENTLY-AUTHORED dark, muted tints (e.g. "Yellow": `#FAF3DD` light → `#372E20`
dark — a different colour, not a percentage of the same one), with the theme's ordinary
body text sitting on top UNCHANGED. **Microsoft Word**'s own support forum
(`learn.microsoft.com/en-ie/answers/questions/5641388`, fetched 2026-08-27) documents
"highlighted text becomes invisible" as a real, known dark-mode failure, diagnosed as
insufficient contrast when a highlight is not separately re-tuned for a dark surface —
Word's own fix advice ("use Theme Colors… designed to work well with the chosen theme")
independently agrees with Notion's mechanism. **Google Docs**' dark-mode browser
extensions are documented (general search sources, fetched 2026-08-27) inverting
highlights into "muddy purple" — a third, independent confirmation that a UNIFORM
TRANSFORM applied to a light-mode highlight value (opacity, inversion, hue-rotate) is
the broken shape, not a worked example.

**(b) Exact shipped mechanism, and its precise failure.** `marks.css:389-417` paints
every highlight swatch as `color-mix(in srgb, var(--w-mark-X) 26–30%, transparent)` —
IDENTICAL formula in both themes. `--w-mark-*` itself is tuned per theme
(`packages/ui/src/tokens/warraq.css:139-145` Paper, `:253-259` Ink) for a DIFFERENT job:
legibility as TEXT colour (marks.css:385-387's own comment: "a translucent wash here
for Highlight, full-strength ink for Text colour… ONE token per id, read twice"). Because
`color-mix(…, P%, transparent)` yields P% of the token blended with (100−P)% of
whatever sits underneath, and Ink's token values were LIGHTENED for the text-colour job,
the SAME 26–30% wash is dominated (70%+) by the near-black Ink page underneath it — the
mechanism is precise and traceable, not a vague "looks bad."

**(c) The concrete change shape.** Do not touch Paper (the owner's complaint is
Ink-only, and Paper's formula already reads correctly on a light page). For Ink, replace
the computed wash with values tuned for the job of BEING a background, not derived from
the token tuned for being text-colour ink. Two buildable options, in preference order:

1. **Author six new Ink-only highlight-background tokens** (the Notion-shaped fix: dark,
   muted, near-opaque-reading tints, tuned by eye against `--w-surface-page`/`-card`),
   explicitly naming this as a THIRD reading of the six mark ids (alongside the existing
   text-ink and Paper-wash readings) — a deliberate, stated departure from `marks.css`'s
   own "one token per id, read twice" line, not a silent addition.
2. If a new token family is out of scope for this pass, raise the Ink-theme mix
   percentage sharply and mix toward `--w-surface-page` rather than literal
   `transparent` (e.g. `color-mix(in srgb, var(--w-mark-red) 75%, var(--w-surface-page))`)
   — a smaller change, closer to Notion's visible RESULT without a new token family.

Either way: `color: inherit` (marks.css:395) stays — per Notion's own model the running
text does not need to be recoloured on top of a highlight, only the background needs to
be dark/saturated enough for the existing ink to clear contrast against it.

**(d) Guard obligations.** `apps/studio/src/shared/colorContrast.test.ts` currently
cannot see this pair at all, for two independent reasons, both to close:

- Its `TEXT_PAIRS` array has no entry for `--w-ink-primary` (the role `color: inherit`
  actually resolves to at the sites that use these marks) against any resolved
  `.w-mark-highlight-*` background. Add six new pairs (one per mark colour) × two themes.
- Its `resolveValue()` only parses `color-mix(in oklab, var(X) P%, var(Y))`
  (`COLOR_MIX_OKLAB`, `colorContrast.test.ts:227-228`) — `marks.css`'s own formula is
  `in srgb`, against literal `transparent`, which the current resolver cannot parse at
  all. If (c)(1) is built (authored hex tokens), this gap does not need closing — a
  literal hex needs no `color-mix` resolution. If (c)(2) is built (a computed mix), the
  resolver needs a second, `srgb`-space linear-mix branch before the new pairs can even
  be evaluated.

**(e) Test obligations, with positive control.** Add the new pairs at the ordinary
4.5:1 text minimum (this is real running text on a real background, the same bar every
other `TEXT_PAIRS` row already clears). **Positive control:** confirm the new
assertions FAIL against the CURRENT Ink-theme values first (this is exactly the shape
that would have caught the shipped bug before it shipped), then apply the fix from (c)
and confirm the suite goes green — the same prove-it-would-have-failed discipline
`e2e/recoveryBanner.spec.ts` already used for the G20 banner fix.

---

## §P2 — The Takes switcher (row 47)

**(a) Real source, cited and dated.** Full detail in
`research/alternate-versions-and-takes-across-tools.md`'s new Part 3 (2026-08-27).
Final Draft's own Knowledge Base article and its own Tech Tips blog post (both
`finaldraft.com`/`kb.finaldraft.com`, fetched 2026-08-27, agreeing independently) give
the exact anatomy: **Previous/Next arrows at the LEFT of the dialogue paragraph; the
"x of y" ordinal/total counter BETWEEN the arrows, itself clickable to open a menu of
every alternate; a plus icon at the RIGHT of the paragraph to add one; a minus icon,
also at the right, that deletes the CURRENTLY-DISPLAYED alternate.** Two more real
in-place-alternate switchers checked for comparison: Figma's own component-variant
dropdowns (`help.figma.com`, fetched 2026-08-27— a per-property direct-select, a
different but real shape) and iOS Photos' burst-selection filmstrip (general sources,
fetched 2026-08-27 — a swipe-through-and-mark-keeper shape, closer to a selection tool
than a swap). No source in either pass renders alternate-switching as a plain
`<select>`.

**(b) Exact shipped control to reuse.** `apps/studio/src/pages/editor/FindReplaceBar.tsx:79-80,140-173`
already ships almost exactly this anatomy for a different job: an "`{current} of
{total}`" readout (`ed-find-count`) plus a Previous-match and a Next-match icon button,
each wrapped in `Tooltip` (ADR 0142), each carrying `aria-label` and
`disabled={!hasMatches}`. Reuse this shape, not a new one. Use `ChevronLeftIcon`/
`ChevronRightIcon` (already shipped, used for horizontal disclosure in
`NavigatorDock.tsx`/`PropertiesPanel.tsx`) rather than the find bar's own
`ChevronUpIcon`/`ChevronDownIcon` — the find bar's vertical pair fits stepping DOWN a
scrolling document; the Takes stepper swaps an alternate in place, the same horizontal
geometry Final Draft's own arrows draw. **RTL guard:** per
`research/rtl-and-localization.md`, a directional "previous/next" chevron pair is
exactly the icon class Material Design and Apple's HIG both say must mirror under RTL —
the same unbuilt obligation already named for `ProjectBar.tsx`/`TrashPage.tsx`'s back
arrow; do not ship this control without it.

**(c) The concrete change shape — UI, and the data semantics it depends on.**
UI: `InspectorTab.tsx`'s `TakesGroup` (~844-1016) keeps its clickable "N of M" opener
(already the right shape — a menu with the live version ticked) but gains a
`ChevronLeftIcon`/`ChevronRightIcon` pair either side of it, Tooltip-named "Previous
version"/"Next version", each `disabled` at an end of the list exactly like
`FindReplaceBar`'s own pair.

**Data: why the arrows cannot just be bolted onto the current model, and what changes.**
ADR 0140 dropped the arrows because `chooseTakeForSection`
(`packages/core/src/takes.ts:210-242`) always re-files the OUTGOING body as a
brand-new `Take` (fresh id, fresh timestamp) — there is no stable ordinal to step
through today; "alternate #2" is never the same stored object from one swap to the
next. The fix the research names: represent a section's alternates as one ordered array
of stable version SLOTS plus a `currentId` pointer. Stepping moves the pointer only — if
the live body has been edited since it was chosen, write those edits BACK into the
slot being LEFT, in place (same id, same position), before moving the pointer, which
keeps the existing "nothing is ever lost" guarantee without needing to mint a new id.
"Add take" is UNCHANGED in behaviour (file the current text as a new slot; keep typing
in the current one) — it simply becomes "insert a new stable slot" rather than "unshift
a new Take object." A migration is needed for existing stored `DocTakes` data (mint a
slot for the current live body, append existing `kept` takes in stored order as the
remaining slots, point `currentId` at the live slot) — the anchor/re-pinning machinery
(`TakeAnchor`, `reanchorTakes`) is untouched, since it operates one level up (which
SECTION an anchor points at), not on one anchor's own internal slot order. Full spec,
including the newly-POSSIBLE (not required) "remove the current slot" case Final Draft's
own "−" performs, is in the corpus entry's Part 3d.

**(d) Guard obligations.** `patterns.test.ts`'s existing `BoundedList` row is untouched
(the switcher was always named as NOT that pattern — ADR 0140 §4 already says so).
`precedents.test.ts`'s `InspectorTab.tsx` citation (its head-comment `Precedent:` line,
`InspectorTab.tsx:78-85`) needs extending to name the Part 3 addendum of
`alternate-versions-and-takes-across-tools.md` for the arrows specifically, the same way
it already names ADR 0140 for the "1 of 4"/timestamp-label halves. `vocabulary.test.ts`:
no new writer-facing WORD is introduced (the hover names — "Previous version"/"Next
version" — are UI copy on an icon button, not a new reserved noun), but the build agent
should still check them against the table per the standing rule. `icon-systems.md`'s new
section (this pass) already carries the RTL-mirror obligation above; do not let it be
dropped at build time.

**(e) Test obligations, with positive control.** Unit-test the new data model
directly: stepping Previous/Next changes only `currentId`, never mints a new id, and
never reorders the array (assert array identity/order unchanged across N steps).
Positive control: write this assertion against the CURRENT model FIRST and confirm it
fails (today, choosing an alternate DOES mint a new id and DOES change what "position 2"
means) — proving the test would have caught the exact defect row 47 is about — then
implement the slot model and confirm green. Separately, assert the "nothing lost"
guarantee: edit the live body, step away, step back, and confirm the edited text is
what comes back (not the original pre-edit snapshot) — the direct replacement for what
`chooseTakeForSection`'s re-filing used to guarantee by a different mechanism.

---

## §P3 — Held beats (row 49)

### (i) Canvas trace

**(a) Real source.** The precedent is IN-HOUSE, not external: `.pc-marker`
(`canvas.css:105-145`, the role marker) and its own extension `.pc-promise`
(`canvas.css:163-191`, ADR 0133's addendum) are both real, shipped, clickable
section-heading badges. `research/annotated-text-interaction.md`'s existing extension
(2026-08-27, for the Promise mark) already established the reasoning this pass reuses
directly: a SECTION-level fact belongs in this family, not among the range-level marks
in `marks.css`.

**(b) Exact shipped mechanism to extend, and the model that justifies it.**
`packages/core/src/document.ts:241-255` — `HeldBeat`'s own doc comment: "`sectionId`
says only which Section holds it… A Held Beat deliberately does NOT claim a sentence,
paragraph, or inline editor position." This is confirmed the same grain as the role
marker/Promise badge (a section-level fact), so the SAME family — a small-caps accent
word on the heading line, led by the heading's hairline rule, a real `<button>` that
jumps to the fact's home in the Inspector — is the fitting shape. The one real
difference: a section can hold SEVERAL Held Beats in an order (`reorderHeldBeat`), so
the badge is COUNT-BEARING ("HELD BEAT" for one, "HELD BEATS · 2" for several), unlike
Promise's binary state.

**(c) The concrete change shape.** Add a `.pc-held-beat`-style badge beside/near
`.pc-marker`/`.pc-promise` on a section's heading line, reading the section's own
`heldBeatsForSection(doc, section.id)` count, rendered only when count > 0, clicking
through to open/focus the Held Beats card in the Inspector (mirroring `.pc-marker`'s
click-to-Role and `.pc-promise`'s click-to-Promises contract exactly).

**An open flag, not resolved here: there is no free categorical colour left.**
`canvas.css`'s own comments (`:150-159`) and `marks.css`'s own comments (`:100-105`,
`:119-122`) already record, BY NAME, that all six `--w-chart-*` ids are claimed:
`--w-chart-1` is refused everywhere (it IS `--w-accent-nile`, the find-hit's own
colour); `--w-chart-2` is the Promise badge and the source-link underline;
`--w-chart-3` is the shot-passage underline; `--w-chart-4` is the comment fill and the
do-not-translate underline; `--w-chart-5` is refused everywhere (reads as a verdict,
ADR 0004); `--w-chart-6` is the screen-note underline and the breath mark's ink. A new
Held Beat badge therefore needs either a new token (its own small ADR) or a reasoned,
explicit case for sharing an existing one without confusion on a heading that might
carry both a Promise and a Held Beat at once — an owner-facing decision, not one to
guess silently.

**(d) Guard obligations.** `vocabulary.test.ts`: checked directly, and this is a real
gap rather than an existing guarantee — **neither "beat" nor "Held Beat" has its own row
in the table today** (grepped: no `word: 'beat'`/`'held beat'` entry exists). The app
already carries TWO meanings of "beat" without a guard between them: Craft's own
`doc.beatSheet` beats (`vocabulary.test.ts:127-129`'s own comment names this directly:
"a craft beat's stored id… a beat a writer has already ticked") and `HeldBeat`
(`document.ts:249-255`). Adding a THIRD writer-facing surface that says "Held Beat" out
loud on the canvas is exactly the kind of addition ADR 0039 asks to be checked against
the table — this should be added as a new row (or the existing gap closed) as part of
this build, not assumed already covered. `precedents.test.ts`: the new badge lives in
`canvas.css`/the canvas render path, which is already inside `InspectorTab.tsx`'s
citation family via the shared `.pc-marker`/`.pc-promise` precedent — extend the
relevant file's own `Precedent:` head comment to name this addendum. If a new
`--w-chart-*` token is minted, `designTokens.test.ts` (the sibling to
`colorContrast.test.ts`, per that guard's own header comment) will need the new token
added to whatever completeness check it runs across both themes.

**(e) Test obligations.** A rendering test asserting the badge appears exactly when
`heldBeatsForSection` returns a non-empty array, shows the right count, and disappears
when the last Held Beat on a section is removed. **Positive control:** confirm this test
fails against the CURRENT code first (today NOTHING renders for a section with Held
Beats — grep confirms `heldBeatsForSection` has no reader in `canvas/`), which is
itself the direct reproduction of the owner's complaint ("you can't tell from the ui of
the canvas").

### (ii) The Bounded List carve-out revoked

**(a) Real source.** ADR 0140 itself, §4: "Held beats already tucks as a whole card
(`<details>`), and its rows edit in place… a named carve-out, not an oversight." The
owner's row 49 revokes this by name: "when you add they keep stacking like rows
forever they're not tucked in."

**(b) Exact shipped mechanism to reuse.** `apps/studio/src/pages/editor/BoundedList.tsx`
— already the ONE bound on an accumulating Inspector list (five rows, then "Show N
more"/"Show fewer", `aria-expanded`), already adopted by Comments, Sources, Promises,
and the Takes card's own Removed/Lost-their-place lists (ADR 0140 §4).

**(c) The concrete change shape.** `HeldBeatsGroup`'s `<ol className="ed-held-list">`
(`InspectorTab.tsx:1407-1467`) wraps its `beats.map(...)` render in `BoundedList` the
same way `TakesGroup`'s Removed list already does (`InspectorTab.tsx:952-972` is the
direct template: `items`, `what="Held Beats"`, `as="ol"`, `render={...}`). One real
wrinkle named rather than glossed over: a row that is CURRENTLY BEING EDITED
(`editingId === beat.id`, opening `HeldBeatForm` in place) must stay visible even past
the bound — the same `showAtLeast`/reveal-floor escape hatch `SourcesGroup`/
`CommentsGroup` already use for their own "a row past the bound must still be reachable
by a click from elsewhere" case (ADR 0140 §4's "one seam the bound needed"). Without it,
clicking "Edit" on beat #7 while only 5 show would silently do nothing visible.

**(d) Guard obligations.** `patterns.test.ts`'s existing `BoundedList` row
(`patterns.test.ts:275-287`) already fails the build on a second hand-rolled "Show
more" — no NEW row is needed, only conformance: Held Beats must use the real component
and its real class (`ed-list-more`), not a bespoke disclosure.

**(e) Test obligations, with positive control.** A test seeding more than five Held
Beats on one section, asserting only five render plus a "Show 2 more" control, and that
"Show fewer" restores the bound. **Positive control:** confirm this fails against
CURRENT code first (today ALL beats render unconditionally — the exact "stacking like
rows forever" the owner describes) before applying the `BoundedList` wrap. A second
test: open the editor on a beat past the bound (simulating the reveal case above) and
assert its form is visible without first clicking "Show more."

### (iii) Icon controls, and the pattern-wide census

**(a) Real source.** Row 49's own words state the rule at pattern level: "this is
pattern-level: any other card still wearing worded control buttons follows the same
rule." Full icon-by-icon grounding, with in-app precedents, is in
`research/icon-systems.md`'s new 2026-08-27 section.

**(b) The census, and the exact shipped icons/precedents for each.** `HeldBeatForm`/
`HeldBeatsGroup` (`InspectorTab.tsx:1262-1490`) wears FIVE worded buttons today: per-row
"Earlier"/"Later"/"Edit"/"Remove" (`:1425-1461`) and the card-level "Add Held Beat"
trigger (`:1478-1484`, the CLOSED-state button that opens the composer — distinct from
the composer's own submit/cancel buttons, which stay worded as an ordinary dialog
action pair). Each already has a real in-app icon and precedent to transcribe:

| Action | Icon | Precedent (file:line) |
|---|---|---|
| Earlier / Later | `ChevronUpIcon` / `ChevronDownIcon` | `ProjectTree.tsx:419-445` (icon-only Move up/down, "the same pair the binder shipped with") and `Binder.tsx:100-112` (the second shipped instance) |
| Edit | `PencilIcon` | `MobileTabBar.tsx:32` ("Write" tab) — the studio's own existing edit/write meaning for this glyph |
| Remove | `TrashIcon` | `LibraryPage.tsx:508` (delete action) |
| Add Held Beat (card trigger only) | `PlusIcon` | `ProjectTree.tsx`'s own row-level "+" (ADR 0040 second addendum) |

All five wrapped in `Tooltip` (ADR 0142) carrying the SAME text the worded button used
to say ("Move earlier", "Move later", "Edit", "Remove", "Add Held Beat") — matching how
`FindReplaceBar.tsx`'s own icon buttons are named. **A real gap found in the same
read, worth fixing alongside:** NEITHER `ProjectTree.tsx`'s nor `Binder.tsx`'s existing
Move-up/down pair wraps `Tooltip` today (both are `aria-label`-only, no VISIBLE hover
name) — since row 49 explicitly names hover as the missing piece, Held Beats' own pair
should get the `Tooltip` the two existing siblings still lack, and bringing those two
into line is a natural, low-cost follow-up (named here, not built).

**Other Inspector cards still wearing worded control buttons (the pattern-wide part of
the census, not just Held Beats):** `SourcesGroup` — "Go to passage", "Go to source",
"Reattach manuscript", "Unlink" (`InspectorTab.tsx:757-771`, all plain text);
`CommentCard` — "Resolve"/"Reopen", "Remove" (`:461-468`, plain text); `PromisesGroup` —
"Reopen" on a paid-off promise (plain text). `ThreadsCard` (Keywords) is a genuine
carve-out, not an oversight: its remove control is already a bare "×" glyph and its
"+ keyword" trigger is a tag-adding CHIP (the Gmail/Notion "+ Add tag" shape), a
different, already-accepted genre from a per-row action toolbar.

**(c) The concrete change shape.** Replace each worded button above with its icon +
`Tooltip` pairing for Held Beats now; Sources/Comments/Promises are named as the SAME
fix at the pattern level (row 49's own framing) but are not blocking this row — flagged
for the same treatment in their own pass. One icon gap named honestly: "Go to
passage"/"Go to source" (a jump-to-location action) has no obvious existing glyph in
`icons.tsx` today and needs its own quick check before that follow-up is built — not
guessed here.

**(d) Guard obligations.** `patterns.test.ts`: icon-only control buttons are not
currently a named row in that file the way Tooltip or BoundedList are — confirm at
build time whether this needs a new row (a "control button carries an icon, not a
worded label, once one exists in `icons.tsx`" pattern) or whether it is adequately
covered by the existing `roles: ['tooltip']` row (`patterns.test.ts:265-274`) plus
`titleAttribute.test.ts`'s native-`title=` ban — a judgement call for whoever builds
this, named rather than decided here. `vocabulary.test.ts`: the Tooltip label text
("Move earlier", "Add Held Beat", etc.) should be checked against the reserved-word
table, since it now carries the ONLY visible name for the action (previously the
button's own text WAS the check).

**(e) Test obligations.** Assert each converted button has NO visible text node, an
`aria-label` matching its action, and is wrapped by the shared `Tooltip` component
(reading the DOM for the `.w-tooltip` role/class per `patterns.test.ts`'s own existing
Tooltip row, not a hand-rolled title probe). No positive-control framing is needed here
beyond what (ii) already established — this is a content/markup change, not a
layout/interaction claim.

---

## §P4 — The explainer/disclaimer sweep map (row 45, direction 16)

**(a) Real source.** Direction 16 itself (the owner's verbatim ruling, quoted in
`continuation-playbook-2026-08-27.md`) plus the full re-judgment in
`research/view-headers-and-standing-explainers.md`'s new 2026-08-27 extension, which
carries the complete CUT/MOVE/KEEP table. Quick-confirm sources for the "not set" /
em-dash question: the Morningstar Design System's own published punctuation guidance
(`designsystem.morningstar.com`, fetched 2026-08-27 — an em dash for missing table
data) and general accessibility writing on dash usage (fetched the same pass —
preferring a plain word like "Not applicable" over a bare dash for screen-reader
clarity).

**(b) The exact shipped census this reuses.** `apps/studio/src/app/standingProse.test.ts`
— the existing 30-row `TABLE`, its scanner (`p`/`span` tags carrying a literal `w-note`
token, walking up for `&&`/`?:` guards) and its two stale-row/no-reason self-checks.

**(c) The concrete change shape — the definitive cut list.** In full in the corpus
entry; summarized here for the build agent:

- **CUT outright (nine sites):** `DeliverablesView.tsx:1470-1472` (Shorts frame,
  "A drawing, not the real thing — and never a file."); `PackagingView.tsx:641-643`
  (same text — **a reversal** of this file's own prior "load-bearing" verdict, per
  CLAUDE.md's owner-outranks-records rule, needing a dated addendum in whichever ADR
  owns it); `PreviewLens.tsx:434` ("A labelled frame — not footage, and never a file.");
  `PreviewLens.tsx:441` and `:449` (two "A drawing — never a file." overlay captions);
  `ScreenNotesView.tsx:457-459` and `:524-526` (two `<figcaption>` captions, found in
  this pass, NOT in the register's named list — see the guard-blind-spot note below);
  `CraftTab.tsx:305` ("Two questions for the section you are in. Optional…");
  `PublishView.tsx:650` (a redundant checklist-legend sentence — the rows beneath it
  already self-describe).
- **SPLIT (one site):** `DeliverablesView.tsx:1560-1564` (the Teaser's premiere line) —
  KEEP the plain value ("{label}: {value}", or the honest word "not set" when unset;
  confirmed the right register by the quick-confirm below), CUT the trailing
  "· set on the Packaging page" pointer clause outright.
- **MOVE (two sites):** `PublishView.tsx:563` ("Makes one .zip folder… Nothing is
  uploaded anywhere.") — fold fully into the existing `HelpLink topic="handoff"`
  already sitting beside it, drop the inline paragraph; `PublishView.tsx:650` is also a
  MOVE candidate if the checklist legend is judged genuinely needed for a first-time
  user (CUT is the default recommendation above; MOVE is the fallback, not both).
- **KEEP (the remaining 26 TABLE rows, plus `DeliverablesView.tsx:617`'s Captions
  blurb and `PackagingView.tsx:382/391/439/740`):** confirmed, row by row, as either
  content DATA (a template/beat/folder's own per-item summary — varies with the data,
  not fixed boilerplate) or an ADR 0004 value/method-line qualifier (Two Clocks,
  Tension Strip, the FTC sentence, the sponsor-reads live fact, the character/word-count
  estimates) — direction 16 explicitly preserves this half ("Honest VALUES stay
  values"). The full row-by-row table with individual reasoning is in the corpus entry;
  do not re-derive it by re-reading every site from scratch.

**Two blind spots in the guard's own reach, found while building this table (name them,
do not silently patch around them without deciding to):** `standingProse.test.ts`'s
scanner only walks `<p>`/`<span>` tags (misses the two `<figcaption>` sites above
entirely) and only matches the literal class token `w-note` (misses `PreviewLens.tsx`'s
`pv-camera__note`/`pv-overlay__note`, a real, styled note class under a different name).
Since every site found by both gaps is being CUT, the guard does not strictly need
widening to close THIS phase's gap — but the next new disclaimer written in a
`<figcaption>` or a differently-named `*__note`/`*__caption` class will slip through the
same way; flagged for whoever next touches this guard.

**(d) Guard obligations.** `standingProse.test.ts`'s own `TABLE`: delete the row for
`PackagingView.tsx:641` (the text is gone, so its `no stale row` check would fail
otherwise); no new rows are needed for anything CUT (a deleted paragraph produces no
hit). The ADR that currently calls the drawing-disclaimer "load-bearing" (traced via
this file's own citation trail to ADR 0034 §5 and the ADR 0024/0025 caption rule) needs
a dated 2026-08-27 addendum recording the reversal, per direction 16's own text
("This OVERRULES the visible-caption half of ADR 0024/0025… the record moves, not the
app back").

**(e) Test obligations.** Run `standingProse.test.ts` after the cuts and confirm both
existing checks pass (no undeclared standing prose; no stale row) with the
`PackagingView.tsx:641` row removed from `TABLE`. **Positive control is not needed
here** — this is prose deletion, not a layout/interaction claim; the existing guard's
own pass/fail after the edit IS the proof. For the SPLIT site
(`DeliverablesView.tsx:1560-1564`), a small rendering test asserting the pointer clause
text ("set on the Packaging page") is gone while the value/label text remains would
catch a partial regression cleanly.

---

## Summary of files written this pass

- `docs/studio/reference/second-batch-grounding-2026-08-27.md` (this file, new).
- `docs/studio/research/highlight-colors-in-dark-mode.md` (new).
- `docs/studio/research/alternate-versions-and-takes-across-tools.md` (extended, Part 3).
- `docs/studio/research/annotated-text-interaction.md` (extended, Held Beats addendum).
- `docs/studio/research/icon-systems.md` (extended, Held Beats + Takes icon census).
- `docs/studio/research/view-headers-and-standing-explainers.md` (extended, the
  direction-16 re-judgment and the em-dash quick-confirm).
- `docs/studio/research/INDEX.md` (bullets added/extended for all five entries above).

**Divergences and dead ends, said plainly:** Final Draft's own `kb.finaldraft.com`
article returned HTTP 403 on direct fetch; its content was recovered via
`www.finaldraft.com/blog/tech-tips-alternate-dialogue` (the sibling blog post) instead,
and both agree with each other and with the existing corpus entry's earlier
transcription, so the 403 cost no real confidence. Notion's dark-mode swatch values
come from a compiled THIRD-PARTY reference, not Notion's own published page — held at
one confidence tick lower than a first-party source and stated as such in the corpus
entry, though Notion's own words (fetched separately) corroborate the DIRECTION of the
finding even without the exact digits. No definitive single UI-convention source was
found for "not set" versus an em dash in general (a genuinely mixed, sometimes
contradictory literature) — the quick-confirm section states both sides honestly rather
than picking whichever answer was more convenient.
