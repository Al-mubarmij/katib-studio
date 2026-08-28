# Next-session launcher — 2026-08-27, evening handoff

> **SUPERSEDED 2026-08-28: the live launcher is
> [`next-session-launcher-2026-08-28.md`](next-session-launcher-2026-08-28.md).**
> Everything below is history — the 2026-08-28 session ran this file's whole queue
> (rows 45, 49, 47, 51, F9) and far past it.

> **2026-08-28: the owner replied to the decision list below — the register's third
> batch (rows 53–65) is now the authority on each.** Answered there: 1 (the
> Takes/Document-card audit, row 53), 3 (approved with conditions, row 55), 4
> (highlight-and-dim, row 56), 5 (nested + strip rename, row 57), 6 (yes + re-ground,
> row 58), 7 (go, row 59), 9 (no, row 61). Decision 2 became the Shelf/Findings merge
> directive (row 54) — the §A11 NAMING question itself is still open; 8 became the
> motion directive (row 60); 12 came back as rows 62–63 (Safari still failing; Word
> export re-grounds; PDF accepted); 13's recommendations were delivered in-session.
> **Still waiting: 10 (the product name) and 11 (the Arabic sitting).** New
> directions 19–21 are in the playbook §(d).

**Owner directive for the next session (2026-08-27, verbatim intent):** "let next
session let sonnet research and build by itself." The next session's orchestrator
delegates BOTH research and builds to **Sonnet subagents**, running autonomously —
no waiting on the owner except for the decisions listed at the end, raised early.

## How to run (the method, unchanged where not stated)

- Read `HANDOFF.md` → `NOW.md` → the register
  (`reference/owner-feedback-2026-08-27.md`) → this file. The register is the live
  queue: a row without a closing stamp is open.
- The standing directions are `continuation-playbook-2026-08-27.md` §(d),
  **directions 1–18** — 16 (no disclaimer/explainer prose anywhere), 17 (adapt and
  extend mechanisms; UI form still follows conventions; weigh feature shape), and
  18 (decisions written from the user's seat) are new and binding.
- Research agents: Sonnet, docs-only, parallel, corpus-first, findings to disk as
  they land. Build agents: **Sonnet**, serialized on the main tree, one unit = one
  ADR = one full-gate commit with records and register stamps in the same commit,
  red-first tests wherever the claim is layout/interaction, explicit-path staging
  only. Never two gates at once. Salvage a hung agent's worktree before rebuilding.

## The build queue (no decision needed — specs are on disk, build in this order)

1. **Row 45 — the explainer/disclaimer sweep.** Spec:
   `reference/second-batch-grounding-2026-08-27.md` §P4 — a row-by-row verdict
   table over every standing sentence (nine CUT, one SPLIT, two MOVE, 26 KEEP,
   including the two `<figcaption>`s the guard cannot see). Overrules ADR
   0024/0025's visible caption on the owner's word — dated owner-decision notes in
   the owning ADRs; update the `standingProse.test.ts` census in the same commit.
2. **Row 49 — held beats.** Spec: §P3. Three halves: the canvas badge (extend the
   shipped `.pc-marker`/`.pc-promise` heading-badge family; open pick flagged — no
   free accent token remains, resolve it in the ADR), the bounded list
   (`BoundedList`, row 37's carve-out revoked), icon controls named on hover
   (census in the spec; every glyph already shipped). Add the missing "Held beat"
   vocabulary row (found gap).
3. **Row 47 — the takes switcher.** Spec: §P2 + the corpus extension. Final
   Draft's real anatomy transcribed: arrows left, a counter between them that
   opens the list, add/remove right. **Data first:** the arrows need a stable
   ordered take list with a pointer — `chooseTakeForSection` re-files on every
   swap today, which is what broke the ordinals and forced the invented control.
   Migration spec'd in the entry. Reuse `FindReplaceBar.tsx`'s stepper shape and
   the Tooltip.
4. **Row 51 — the "/" menu.** DECIDED this session (the register row carries the
   reasoning — do not re-litigate): build per §B14's own scope — the same caret
   plugin ADR 0145 shipped, a second trigger character, the command registry as
   its contents with greyed-with-reason intact; Enter runs, Escape leaves a
   literal "/", Tab untouched; mirror the "@" contract and `e2e/atMenu.spec.ts`'s
   shape. ADR 0145 gets a dated addendum recording the axis correction (document
   shape → feature shape).
5. **F9 — the second right-click nudge.** With a menu open, a second right-click
   scrolls ~90px and the new menu closes itself. Small diagnosis + fix; probes
   are described in the register row and ADR 0033 §2's addendum context.
6. **Row 50 — the linked project.** Build ONLY after the owner reads
   `reference/repurposing-link-model-2026-08-27.md` and says go — it changes the
   data model. Its six build phases are in the doc.

## Decisions waiting on the owner — raise these EARLY, in these words

1. **The right-hand panel.** You said you're questioning it. Today it is one tab
   of stacked cards (Section, Document, Keywords, Comments, Sources, Takes,
   Promises…). What bothers you when you use it — the pile of cards, the tab
   itself, what it holds? Your answer also unlocks the proper full-comments view.
2. **The bottom bar's names.** The tab that lists problems found in your script —
   call it "Problems", "Issues", or "Suggestions"? And should that panel sit at
   the bottom, or on the right the way Word does its checks?
3. **The linked project.** Read `repurposing-link-model-2026-08-27.md` — written
   for you, screens first. Yes, no, or change what?
4. **Keywords.** The chip picker above the script: either it becomes plainly a
   filter ("show only the sections about X") or the whole feature gets cut. Which?
5. **Promises.** One flat list of open promises, or can a big promise hold smaller
   ones? And the word clash: keep "Promise" for the top bar's video promise and
   let the marks stay "Setup / Payoff" — or rename the marks "Story thread"?
6. **The teaser post.** Should it also go into the hand-off zip the editor
   receives, or stay a studio-only page?
7. **The startup flash.** In dark mode the app flashes light for a blink on load.
   Small fix, ready — say go. (A related false code comment gets fixed with it.)
8. **View transitions.** Animated transitions between views — in or out of scope?
9. **The panic button.** When the app crash-loops, a "wipe everything and start
   fresh" button? Recommendation on record: no, until a real crash-loop ever
   happens — it would erase your whole library.
10. **The name, then the logo.** "Katib كاتب" already exists on the Mac App
    Store, so the product likely needs a new name before logo work is worth
    paying for. Five logo directions are written up and wait on the name.
11. **The Arabic sitting.** 183 first-pass Arabic strings in one ready table need
    your native-speaker read; nothing Arabic ships before it.
12. **Three checks only you can do.** Try the prompter in real Safari once; open
    an exported Arabic Word file in real Word; print one PDF and look at the page.
13. **The older tail.** The right dock's background tone (after #1); merge Skim +
    Coverage into one table view?; the prompter's three follow-ups (the
    dyslexia-friendly font, the gear menu clipping at narrow widths, confirming
    dark as the default reading theme); the two §A10 deferred items; and when you
    want new YouTube-page features (playlists, title A/B candidates, cards/end
    screens), say which comes first.
