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
