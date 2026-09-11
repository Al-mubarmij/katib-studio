# Walkthrough: the result card and the feed card (ADR 0233)

**Walked 2026-09-12 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the desktop app's
Browser pane, at a 1024-pixel viewport with both docks open, on a Campaign made for the
walk.** What the screen showed is under each part it reached; what was not reached says so.
Harness note (HANDOFF constraint 8): section bodies were reached by coordinate, and twice
the first press landed in a section's title or a neighbour's body; each such slip was
corrected before the frame was read, and none of them is a defect of the unit.

Unit: C1, the two cards. Branch `c1-cards`.

## Setup

1. `pnpm --filter @katib/studio build`, then `vite preview` on 4173, a fresh tab.
2. `New project ▸ Campaign`. It opens on a Message with Proposition and Pillar.
3. `File ▸ Add document ▸ Add document from Message ▸ Google search ad`. The submenu still
   reads Newsletter · Article · Thread · Google search ad · Microsoft search ad · Meta ad ·
   Line sheet · Landing page · Web page · Sales page.

**Seen.** The Google search ad opened on the canvas with Headline and Description seeded and
the Message's Proposition and Pillar carried across empty, as ADR 0206 §7 records.

## The Google search result

4. Write a headline and a description; press the **Preview** chip in the status bar.

**Seen.** The page became the card under the caption `Google search result`: a short grey
bar (the label), a small plate and a grey bar (favicon and name), a grey bar (the domain),
the headline in the heavy weight, the description under it, the card on a hairline with
the control radius. Under the card, the frame's note and its source in the pack's own
words: "Drawn from your first three headlines and first two descriptions, the way Google
says to write them. Google chooses which show and in what order, may shorten them, and
shows fewer on a small screen. The grey bars stand for Google’s own label, your site’s
name and your domain." The Preview chip read pressed; the View menu's Preview row was
ticked.

5. Add two more headline sections (`Add section`, then the Inspector's Role set to
   Headline) and a display path with a space in it, `fresh bread`. Press Preview.

**Seen.** The headline line read `Bread worth the walk - Open from six - Open from six`,
the three headlines joined by the spaced hyphen, wrapping to two lines at the card's
width. The URL line read the domain bar then `/fresh bread`, the space kept as typed, which
is the Google frame's rule (no `pathSpaces`). The Sections count in the tree was 7; the card
drew the first three headlines only.

6. Press a headline in the card.

**Seen.** The lens closed, the manuscript came back, and the Inspector's Section card read
`Headline`, `10 characters left of 30`: the caret was in the section the pressed line came
from. The buttons are named `Open Headline`, `Open Baked at dawn every day`, one per line.

7. Retype the second headline as Arabic, `خبز يستحق المشي إليه`. Press Preview.

**Seen.** The headline line read `Bread worth the walk - خبز يستحق المشي إليه - Open from
six`. Checked in the DOM: three `bdi` elements on the line, the Arabic one computing
`direction: rtl` inside a line that computes `ltr`, so the Arabic reads right to left in
its own run and the separators stay where the destination puts them. The Inspector counted
the Arabic line as 20 characters, `10 characters left of 30`.

## The Bing search result

8. Open the Message; `File ▸ Add document ▸ Add document from Message ▸ Microsoft search
   ad`. Write a headline and a description; add a section, set its role to Display path,
   write `two words` in it. Press Preview.

**Seen.** The caption read `Bing search result`. The URL line read the domain bar then
`/two_words`: the space drawn as an underscore, as Microsoft publishes. The note under the
card said so in its own sentence and named Microsoft as the one who drops the third headline
or the second description on a small screen; the source line named the guide and the
bing.com look of 2026-09-12. The Inspector's cap row for the path read `6 characters left
of 15` with Microsoft's whole sentence under it.

**Seen, a limit of the walk:** the Microsoft card was read with one headline, so the joined
line was not seen on this destination. The joining is the same component the Google card
used in step 5, and the unit test covers the separator on both records.

## The Facebook feed

9. Open the Message; `File ▸ Add document ▸ Add document from Message ▸ Meta ad`.

**Seen.** The Meta ad opened with the Message's Proposition and Pillar poured in as
`PRIMARY TEXT` sections and a Headline seeded, ADR 0206 §7's behaviour, unchanged.

10. Write a long primary text (four lines and more at the card's width) into the first
    primary-text section; press Preview.

**Seen.** The caption read `Facebook feed`. A card 360 pixels wide: a round plate and two
grey bars for the page; the primary text cut by the browser at three lines with an
ellipsis (`…the crumb is stil…`), the clamp confirmed in the DOM as `-webkit-line-clamp:
3`; a square sunken plate for the image; then a grey bar for the domain, `No headline
yet`, `No description yet`, and a grey bar inside the button-shaped box. The note said the
fold is this frame's own at three lines and not Meta's number.

11. Write the headline; add a Description section and a Call to action section through
    `Add section` and the Inspector's Role; write `Open from six, gone by ten.` and `Order
    now`. Press Preview.

**Seen.** The link bar read the domain bar, `Bread worth the walk` in the reading weight,
`Open from six, gone by ten.` quieter, and `Order now` inside the button-shaped box. The
press-to-open buttons on the card were `Open Proposition`, `Open Headline`, `Open
Description`, `Open Untitled section`. No console errors across the whole walk.

## A Format with no frame

12. Open the Message. Look at the Preview chip and the View menu.

**Seen.** The status-bar Preview chip carried `aria-disabled="true"`. In the View menu,
Shorts, Teleprompter, Preview and Packaging were greyed, Coverage and Side by side live.
Hovering the Preview row, its `aria-describedby` text and the tooltip both read "This
format has no frame to preview.", the one sentence `commandFacts.ts` declares; the old
"no video frame" wording appeared nowhere.

## Not reached

- A video project's Preview, to see the video lens still mount for a script. The
  integration test added by the unit mounts a real Video script and a real Google search ad
  through the editor page and asserts which lens each gets.
- The Microsoft card's joined headline line (step 8's limit).
- A second display path, to see path 2 drawn only after path 1 (unit-tested).
- Hand off with the cards up: the cards are read lenses and never a file, so the copy deck
  is unchanged; not walked.
