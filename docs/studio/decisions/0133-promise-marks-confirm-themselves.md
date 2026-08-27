# ADR 0133 — Promise marks confirm themselves: the notice half now, the canvas badge waits on a naming call

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  register issue 6: pressing the promise control showed nothing anywhere, so the owner
  could not tell whether it worked).
- **Grounding:** [`reference/owner-feedback-grounding-2026-08-27.md`](../reference/owner-feedback-grounding-2026-08-27.md)
  §T4 and [`research/annotated-text-interaction.md`](../research/annotated-text-interaction.md)
  "Extended 2026-08-27" (the section-grain pass: the studio's own breath-mark toast and
  role marker are the two shipped precedents; every tool surveyed confirms an
  attach-style action).
- **Amends:** ADR 0015 (the promises model — untouched; only its feedback changes).

## Context

"Mark as setup" and "Payoff here" (ADR 0015) perform a real document edit — a new
promise row, an undo step, a dirty flag — and showed the writer nothing: no toast, no
canvas change, no highlight. The only trace was a sentence inside the same Properties
card the writer had just clicked in, invisible from every other route. The grounding
pass confirmed this is the studio's own outlier: the breath mark and the
screen-note/shot-row marking path both confirm themselves with a notice the moment
they land.

The grounding also found the fix has TWO halves — an immediate confirmation and a
persistent trace on the document — and that only the first can ship now (see the
deliberate cut below).

## Decision

**The confirmation half ships, at the provider seam.** `markPromiseSetup` and
`markPromisePayoff` in `apps/studio/src/features/session/StudioProvider.tsx` now set
the studio's one notice slot after their edit lands:

- Setup: *"Marked as a setup. It is listed under Promises in Properties, and stays
  open until a later section pays it off."*
- Payoff: *"Payoff marked. That promise is closed — both ends are listed under
  Promises in Properties."*

Why there and not in the Inspector card: the provider functions are the ONE seam every
route shares — the Markers menu, the selection right-click, and the command palette
(all through `AppShell.tsx` wiring the registry to the provider) and the Properties
panel's Promises card (calling the provider directly). One call site covers all four
routes; a card-level notice would have covered one.

Three deliberate shapes:

1. **A plain fading info, not sticky, no button.** The notice API's own contract says
   an `info` "fades on its own — a confirmation", which is exactly what this is. No
   action button: the "reveal the Promises card" helper is page-level chrome, out of
   the provider's reach — said honestly here rather than smuggling page state into the
   session layer for one link.
2. **It confirms only an edit that landed.** The core functions return the same
   document on a no-op (unknown section or promise); the provider compares the live
   document before and after — the same before/after honesty `editSection`'s detach
   notice already uses — so a mark that changed nothing says nothing. A confirmation
   for a failed action would be a false statement (ADR 0004's plain-honesty rule).
3. **No score, no verdict** — each sentence states what was recorded and where to see
   it, nothing more (ADR 0004).

Pinned by `StudioProvider.test.tsx` ("promise marks confirm themselves"): the two
writer-visible sentences, the plain-info shape, and the silent no-op.

## The deliberate cut: the persistent canvas badge is NOT built here

The grounding's second half — a persistent, visible trace on the marked section
itself — is deferred ON PURPOSE, not dropped (ADR 0008), because its wording depends
on a naming decision only the owner can make:

- **The word "Promise" already means two things.** `PromiseStrip.tsx` (project bar,
  `aria-label="Promise"`, ADR 0024) holds the video's idea/title/hook — "what the
  video promises the viewer." The setup/payoff feature (ADR 0015) uses the same word
  for a section-level narrative marker. That is exactly the two-meanings shape ADR
  0039's vocabulary table polices, and it needs a `vocabulary.test.ts`
  `word: 'promise'` row naming which sense keeps the bare word. Candidates from the
  corpus: keep "Promise" for the strip and let the marks feature live by its own
  button words (Setup / Payoff), or rename it "Story thread" (Scrivener's own term).
- A badge printed beside a section heading must use whichever word wins, so building
  it first would bake the collision into the canvas. The same holds for giving the
  "Mark as setup" control its own pressed/count state — its label is the same open
  word.

The split and the waiting badge are recorded as **OPEN-QUESTIONS §A17**, an owner
call. When it is settled, the badge has named shipped precedents to reuse, mapped in
the grounding (§T4): the `.pc-marker` role-marker family in `canvas.css` — a real
button in the section heading, small-caps accent word, click-through to the field
that set it, plus the recoloured heading hairline — with its decoration wired in
`chrome.ts` beside the existing role-marker handler, in its own accent colour
(`--w-accent-nile` is already claimed by the role marker).

## Consequences

- Every route that marks a setup or a payoff now says so, once, in the studio's one
  notice slot; nothing else about the marks changed (same edit door, same undo step,
  same dirty flag).
- The canvas still shows nothing on a marked section — that is §A17's second half,
  waiting on the owner's naming call, with its build shape already grounded.
- Register issue 6 is closed for its feedback half; its "show it on the document"
  half is tracked, not forgotten.

## Addendum — 2026-08-27: the badge half ships, on the collision-free words

The owner clarified register issue 6: the control they meant is the Inspector's
Promises card, and they want the mark VISIBLE on the document. So the persistent
trace ships now — WITHOUT waiting on §A17's word split, because the badge never
prints the bare word "Promise" at all. It prints the feature's own shipped button
words, **Setup** and **Payoff** (the exact labels on "Mark as setup" / "Payoff
here"), and those two words collide with nothing in the vocabulary table. §A17's
open question — which sense keeps the bare word, for the strip's and the feature's
NAMES — stays open and stays the owner's call.

**What ships.** A small badge in a marked section's own heading line: the word
"Setup" when the section sets up one or more promises, "Payoff" when it pays one or
more off, both when both, nothing when neither. No counts and no numbers — the badge
states a plain fact, never a score (ADR 0004). Clicking it opens the Inspector's
Promises card and lands on its "Mark as setup" control.

**The precedent family, and three choices made by evidence:**

1. **Placement: the heading's content start** (`chrome.ts`, a `Decoration.widget` at
   the section's `offset + 2`, `side: -1`, with the widget furniture posture every
   marker here takes — `stopEvent`, `ignoreSelection`, a stable per-section-per-kind
   key). The heading's contentDOM is `.pc-heading-text`, so the badge renders inside
   it at the start of the heading line — right beside the `.pc-marker` the schema's
   `toDOM` draws outside it — with no positioning CSS at all. The alternative
   (`offset + 1`, the tool row's own spot before the `<h2>`) was rejected: it would
   have needed absolute positioning into the inline-end corner the tool row already
   claims (the standing 10rem heading gutter). The DOM placement is pinned by
   `canvas.dom.test.ts` (the badge's parent IS `.pc-heading-text`).
2. **Its own accent, not the quiet ink — corrected 2026-08-27 by the G4(iii) audit.**
   `.pc-promise` (`canvas.css`) is the `.pc-marker` family's own small-caps caption
   type in `--w-chart-2`, its own accent hue distinct from the role marker's claimed
   `--w-accent-nile`. It first shipped in `--w-ink-secondary` with a
   colour-is-not-the-only-carrier justification, but the audit
   ([`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
   §G4(iii), grounded by [`research/annotated-text-interaction.md`](../research/annotated-text-interaction.md)
   addendum 2026-08-27) found quiet ink was a departure from the plan this ADR itself
   had recorded twice ("its own accent colour", the `.pc-marker` family — which IS an
   accent-coloured word by design), with no shipped in-codebase precedent and none in
   any surveyed tool: every real tool marks a section-level status with a distinct
   colour, an icon, or a tint, never plain body ink. The hue was chosen by
   `marks.css`'s own recorded procedure (not nile, not the verdict-reading red or the
   pass/warn hues; chart-2's only other canvas claim is an underline, a different
   treatment); the word still carries the meaning without the colour. The new
   text-on-surface pair is added to `colorContrast.test.ts`'s real-pairs guard and
   clears 4.5:1 in both themes. Hover strengthens to `--w-ink-primary`; focus-visible
   mirrors `.pc-marker`'s ring.
3. **The click is the builder's own, not the chrome funnel's.** The role marker
   routes through the plugin's mousedown funnel only because a node's `toDOM` has
   nowhere to hang a listener; a widget does, so the badge follows
   `buildDeliveryMarker`'s house pattern (`sectionTools.ts`, `buildPromiseBadge`) —
   its own prevented mousedown, handed up as `handlers.onOpenPromises(sectionId)`.
   The page routes it through the one reveal seam (ADR 0054), a new
   `PropertiesRevealTarget` kind `'promises'`. The badge also carries its own `dir`,
   so its English word cannot flip an Arabic heading's `dir="auto"` direction (the
   confirmed leading-mention bidi hazard, `research/inline-slash-commands.md` §7).

**Data flow.** `CanvasChrome.promises` — per section, `setups` and `payoffs` counts —
folded once in `ProseCanvas` from the document's own promise list (the same
`doc.promises` the Inspector's `openPromises`/`paidOffPromises`/`promisesSetUpIn`
filter; a paid-off promise still counts for its setup section). The counts ride
`chromeSignature`, so marking and unmarking redraw.

**Pinned by** `canvas.dom.test.ts`: the words per section (Setup / both / none, and
one word regardless of count), the live-box redraw, the press routing the section id
without moving the caret, the accessible name ("Setup — open the Promises card"),
and the signature change. The "Mark as setup" control's own pressed/count state
remains unbuilt with §A17, as before.
