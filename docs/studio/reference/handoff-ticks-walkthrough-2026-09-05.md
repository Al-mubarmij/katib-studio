# Hand off ticks only what is there — the browser walkthrough, 2026-09-05

The run behind ADR 0218's Evidence section. Chromium, against a real `pnpm exec vite
build` served by `vite preview` at 1280×720 — not the dev server, and not jsdom
(HANDOFF constraint 7; ADR 0126).

The spec is `apps/studio/e2e/handoffTicks.spec.ts`. It is not in the per-commit gate,
like every other spec in `e2e/`: run it with `pnpm run studio:e2e`.

## The steps, as a writer takes them

1. New project, the YouTube video type, from the launcher's own "New project" control.
2. One line typed into the canvas by the real keyboard driver: "A real opening line for
   the hook, typed by a real keyboard driver."
3. File ▸ Hand off.

## What the page said BEFORE

The same three steps, on `24a8148` with only `PublishView.tsx` reverted, read back from
the live DOM. The head of the page, above everything else:

> **Before you hand off**
> The folder can be written. These are worth knowing first.
> · "Script with its sources" is ticked but has nothing written in it, so no file will be made for it.
> · "Teaser post" is ticked but has nothing written in it, so no file will be made for it.
> · "Shot list" is ticked but has nothing written in it, so no file will be made for it.
> · "On-screen text" is ticked but has nothing written in it, so no file will be made for it.
> · "Quote cards" is ticked but has nothing written in it, so no file will be made for it.
> · "Pronunciation" is ticked but has nothing written in it, so no file will be made for it.
> · "Shorts to cut" is ticked but has nothing written in it, so no file will be made for it.

Seven, on a project a minute old. Each names a checkbox the same page draws unticked and
greyed, with "Nothing in this yet." beside it.

## What the page says AFTER

> **Before you hand off**
> Nothing here would stop the folder being written.

And on the tick-list below, in the same visit:

- `#pb-item-script` — ticked, pressable.
- `#pb-item-quote-cards` — unticked, greyed, its row reading exactly "Nothing in this yet."
- `#pb-item-brief` — unticked. Greyed here too, and honestly so: a project opened a minute
  ago has no brief written in it either. The writer's own material stays off (ADR 0027).
- A real click unticking Script leaves it unticked, and it stays unticked after the page
  scrolls and re-renders — a hand outranks the default and goes on outranking it.

## What the browser proved that jsdom cannot

- **The two disagreeing surfaces on one screen.** jsdom can assert the report's text and
  a checkbox's `disabled` separately. It cannot show that at 1280×720 the seven sentences
  and the greyed boxes they accuse are in the same scroll, which is what makes this a
  defect a writer meets rather than a fact a test knows.
- **A real `uncheck()` on a real `<input type="checkbox">`**, through the browser's own
  event pipeline into the derived state, rather than a synthetic `click()`.
- **The real build.** The view is fetched on demand (ADR 0188); this exercised the lazy
  chunk as shipped, not the module graph a test imports.

## What was NOT covered

- Firefox and WebKit. The container has one Playwright browser build available
  (`/opt/pw-browsers/chromium`, revision 1194 against the pinned Playwright's 1234), so
  the run was pinned to that binary through a local config and the other two engines were
  not run. Stated rather than implied covered.
- The multi-document job, where "ticked but has nothing written in it" still fires — for a
  document in the job OTHER than the open one. That path is covered in jsdom
  (`PublishView.test.tsx`), not here.
