# The naming sheet, walked in a real browser — 2026-09-05

_The look pass for ADR 0207 (roadmap M14). Chromium, driven with Playwright against the dev
server at `localhost:5175`, desktop 1400×900 and phone 390×844. Every line below is what the
screen actually said; nothing here is inferred from a test._

## What was driven

New project ▸ Campaign → `File ▸ Add document ▸ Add a Naming sheet` → typed an English name
candidate, an English tagline, and an Arabic line → the status bar, the Inspector, the
Findings shelf and the Skim lens. Then a second, separate YouTube video project, for the
menu comparison alone.

## What it said

**The menu.** A Campaign's `File ▸ Add document` offers exactly `Add a Naming sheet` and
`Add document from Message ▸`. A YouTube video project's offers exactly `Add a Short`.
Before this unit a Campaign offered `Add a Short` too, which is the leak ADR 0207 §"the seam
this unit had to fix first" is about.

**The status bar**, as candidates were added:

| after | read |
|---|---|
| one name | `Naming sheet · Unsaved changes · Reading ≈ 0 min · 1 word · 2 lines` |
| a tagline as well | `… 5 words · 2 lines` |
| a third candidate | `… 5 words · 3 lines` |

The count of LINES is the count of candidates, and no minutes figure sits in the length
readout. `1 word` — not `1 words` — is this unit's own one-line fix to
`formatTickerReadout`, which had printed the plural for every count since it was written;
small counts are ordinary on this Format, so the bug became visible here.

**`Reading ≈ 0 min` is still there**, to the left of the length. It is ADR 0015's reading
clock, printed for every Format, and it is the second instance of the defect NOW.md already
carries as unfixed and unowned. Recorded, not fixed: see ADR 0207's own limits.

**The Inspector** reads `SECTION · Name`, a `Role` select offering Name and Tagline,
`Words 1`, and a `TAKES · Add take` card. The Navigator shows the sheet with `Sections 2`,
`Comments`, `Cuts` and `Versions` under it. Nothing was added to any of them for this
Format; they are the canvas's own furniture.

**Findings runs, in both languages, and only when pulled.** The shelf opens on `Not run
yet · Run`, with a Role filter offering this Format's own two roles. Pressing Run over a
sheet holding `Write it simply, once and just really` and `اسم بسيط ـ يقال مرة، ويبقى`
returned **4 to look at — 3 Filler, 1 Arabic**:

- `FILLER  The filler word "simply" appears in "Tagline".`
- `FILLER  The filler word "just" appears in "Tagline".`
- `FILLER  The filler word "really" appears in "Tagline".`
- `ARABIC  A tatweel (ـ U+0640) stretches a word in "Tagline".`

That is the whole point of staying on the canvas, and it is what ADR 0201 says an ad
written in the studio did not get.

**Skim is the naming board.** `View ▸ Skim` (Ctrl+Shift+K) over the sheet:

```
—  NAME     Name
   Baseet                                                        1 word
—  TAGLINE  Tagline
   Write it simply, once and just really اسم بسيط ـ يقال مرة، ويبقى   13 words
```

Every candidate on its own row, its role at the left, its length at the right. No new
surface was built for it.

**Arabic.** An Arabic candidate typed into a section body renders right-aligned with correct
shaping, and a mixed line keeps each run on its own side. An Arabic section HEADING moves
its section marker to the right edge. Both are the canvas's shipped bidi; nothing here is
this Format's.

## What was NOT driven, and is therefore not claimed

- Adding a naming sheet through the phone's collapsed `Menu` — at 390 px the menu bar
  collapses and the nested `Add document` row was not reached in the driver. The phone shell
  itself opens a Campaign and shows the canvas, the toolbar and the section controls.
- Hand off. The Format declares `publish.campaign`, and `theNamingSheet.test.ts` pins the
  declaration, but no packet was built in the browser for this unit.

## One observation that is not this unit's

The lens rail shows Shorts, Coverage, Teleprompter, Preview, Packaging and Deliverables as
enabled buttons on a naming sheet. It shows exactly the same set on the Campaign's Message,
so this is the Campaign type's existing behaviour and not something the naming sheet
introduces. Noted here so a later reader does not attribute it to ADR 0207.
