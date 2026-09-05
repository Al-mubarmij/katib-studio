# Walkthrough — a campaign's Deliverables page (ADR 0213, 2026-09-05)

What was looked at, in a real Chromium (Playwright, ADR 0126), on the branch's own build.
Recorded because the guard proves the data pairs up and only a look proves the page reads
right.

## What the browser showed

1. **New project ▸ Campaign, then Deliverables.** The rail button is live rather than
   greyed. Before this unit it carried "This kind of project has no deliverables to
   derive."
2. **The overview lists one row: Translations**, with the campaign's own sentence — "The
   copy in other languages, section by section. Type or paste each one — the studio never
   translates." No shot list, no captions, no Shorts, no teaser, no editor handoff.
3. **Add a language ▸ Arabic**, then the Arabic written into the Proposition's first
   paragraph box. `getComputedStyle(box).direction` resolves to `rtl` inside the LTR
   chrome — real layout, not an attribute.
4. **Back to the manuscript and into Translations again**: the Arabic is still there, so
   it is a write on the document rather than a box's own state.
5. **File ▸ Hand off** on a Campaign now offers a delivery language, Arabic and English.
   It read its list off the deliverables profile, so with no profile there was no picker.
6. **A YouTube video project's own page is the list it always was**, in order: Shot list,
   On-screen text, Quote cards, Captions, Translations, Pronunciation, Shorts export,
   Teaser post, Editor handoff.

## The run

`pnpm exec playwright test campaignDeliverables --project=chromium` — 2 passed. The
container's installed Chromium build (1194) differs from the one this repo's Playwright
pins, so the run used a local config that points `executablePath` at
`/opt/pw-browsers/chromium-1194/chrome-linux/chrome`; nothing about that config is
committed, and the spec itself is the repo's ordinary one.

## What was NOT looked at

- Firefox and WebKit. The suite's other two engines were not run here; the behaviour under
  test is pack data reaching a view that already ships on both.
- The deck's own file. A campaign's hand-off markdown does not carry the translations yet
  — that is ADR 0203's unit (PR #81), stated in ADR 0213 rather than implied covered.
- Whether an unsaved project survives a reload. A reload lands on the library and the
  campaign reopens without the unsaved write, which is the studio's own save story and
  not this unit's; the spec asserts the round trip through the view instead.
