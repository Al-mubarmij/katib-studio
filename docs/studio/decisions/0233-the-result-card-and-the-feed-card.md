# ADR 0233 — The result card and the feed card

- **Status:** Accepted; supersedes ADR 0206's "No ad preview" refusal on 2026-09-12, the
  rest of ADR 0206 standing and its Status amended the same day. §1 amended by ADR 0258
  (2026-12-26): a frame may be a post's, and travels with its type.
- **Date:** 2026-09-12
- **Numbering:** 0233, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0206 (the three ad Formats and their caps, amended here), ADR 0074
  (the Preview lens), ADR 0024 (the packaging frame and its four rules), ADR 0169 (a
  capability is the Format's declaration, and `previewLenses` is a declaration), ADR 0188
  (the read lenses behind one chunk), ADR 0129 (a size row is raised with a measured
  number), ADR 0208 (the cap row is the one home of the over-cap fact), ADR 0004,
  ADR 0039, ADR 0046, ADR 0222 §2, §3, §5, §7 and §8.
- **Grounding:** [`reference/c1-cards-grounding-2026-09-12.md`](../reference/c1-cards-grounding-2026-09-12.md)
  (one batched pass, ADR 0222 §5) and
  [`research/ad-card-anatomy.md`](../research/ad-card-anatomy.md), written the same day.
- **Answers:** roadmap C1, what the row owed after ADR 0206: the two cards the writer reads
  the ad set through. With it C1 lands.

## Context

ADR 0206 shipped the ad set as three Formats with cited caps and refused a preview: Google's
own preview does not show every combination, so drawing a search result would be drawing
something that will not happen. The owner read the landing the same day and said what every
copy Format was: a prose page with titled sections, previewed as a list, the Preview lens
greyed with "This format has no video frame" (ADR 0202, addendum). The corpus had already
grounded the ad card as a preview a real tool ships, Google Ads' own, drawn as the
surrounding chrome and honest about not showing every combination
(`research/copywriting-studio-features.md` §Preview). The refusal had read "cannot draw
every combination" as "cannot draw one"; a static template frame drawn from the first lines,
saying who chooses, is exactly what the studio's packaging preview has done for YouTube
since ADR 0024. The owner's read outranks the refusal (ADR 0222 §2), so the refusal is the
loser and is rewritten in ADR 0206.

The grounding pass looked at the destinations first-hand where it could: a Bing ad live on
bing.com, Google's own responsive-search-ads page in the Browser pane, Microsoft's guide
from its documentation source. Google's result page answered with a bot check and was not
looked at; no Meta page was reachable. Google's page also stated the caps ADR 0206 had
shipped on one transcription, so this unit rewrites those three sentences to say the page
was read.

## Decision

### 1. The frame is pack data, and the Preview lens reads it

A new pack record, `PreviewFrame` in `packages/packs/src/previewFrames.ts`, one per
destination, named by the Format in `previewLenses` the way `'preview.teleprompter'`
already is: `preview.google-search-result`, `preview.microsoft-search-result`,
`preview.meta-feed`. A record carries its kind (`search-result-card` or `feed-card`), its
label, how many headlines and descriptions the destination shows at once, the separator it
joins headlines with, whether it shows a path's spaces as underscores. A third kind, `post`, draws a post in its feed
(ADR 0258, `calendar/PostFeed.tsx`), says which parts stand where. The records are the type's own and arrive with it
(`TypeData.frames`; the ads' in `adFrames.ts`, the posts' in `posts.ts`).
`previewFrameFor(format)` resolves the first entry that has a record. No core type changes, no Format field is added, and no component names a Format.

The Preview lens, `view.lens.preview`, stays one row, one chip and one word. Its gate is now
"this Format declares a frame": a video frame through `aspectRatio` as before, or a card
through the record. The sentence for a Format with neither is declared once, in
`commandFacts.ts`, beside the live-document sentence: "This format has no frame to
preview." The old sentence named the video frame, which was the video type standing in for
the studio, and it was spelled twice; both spellings go.

### 2. Two frames, drawn by the packaging preview's rules

`AdCardLens.tsx` rides down in the read-lenses chunk and mounts where the Preview lens would
have mounted the video mockup. It copies the four rules `PackagingPreview.tsx` states:
truncation shows itself by the browser clipping in the real width and is never predicted by
a number; nothing false is drawn, a grey bar stands where the destination prints something
the studio does not hold; the frame says it is a mock; a frame is data and never a file.

The **search result card**, at a desktop result's width: a bar for the destination's ad
label; a plate and a bar for the favicon and the advertiser's name; a bar for the domain
followed by the writer's own paths, the second only when the first is filled, a space
drawn as an underscore where Microsoft publishes that rule; the first three headlines
joined by the destination's separator on one line; the first two descriptions as one
paragraph. The **feed card**, at a phone's width: a round plate and two bars for the page;
the first primary text clamped to three lines, the frame's own fold and said to be so;
a square plate for the image; a bar for the domain, the first headline in the reading
weight, the first description quieter, the first call to action inside a button-shaped
box. Every line of the writer's words is a real button that leaves the lens and puts the
caret in that section, `SkimView`'s row. Over each card stands the frame's label, and nothing
under it.

### 3. Who chooses is said in Help, and why the label is a bar

Google chooses which three headlines and two descriptions show, in what order, and may
shorten them; Microsoft drops the third headline or the second description on a small
screen; Meta takes several of each and chooses, and folds long primary text at a point it
does not publish. Help says so, under "Preview of an ad". Until 2026-12-29 each card had
this under it, and the source it was read in; both left the screen by the owner's rule
that explanations are in Help. The sources stand beside the records, in `adFrames.ts`. The
frame draws the first lines because Google's own advice is to write the first three
headlines as if they will appear together. The ad label is a grey bar and not the word
"Sponsored", because the word is the destination's to change and a bar is never false.

### 4. Google's caps, re-verified

The three Google `limitSource` sentences say the page was read on 2026-09-12, and the file
comment that called them the weakest citation in the file says every number stood. The
Arabic-marks absence and the double-width rule stay in the sentences. No `posture` is
declared: the page still says nothing about typed text over the limit.

### 5. What is out

One frame per destination: no desktop-and-phone switch for the search card, no placement
switch for the feed card. No rotation of combinations and no count of headlines against
fifteen (ADR 0206's own left-open row). No invented domain, image, page name or "See more"
link. No Meta cap and no fold number. No colour carrying meaning; over a cap nothing changes
in the card, because the Inspector's cap row is that fact's one home (ADR 0208). The inbox
row (C3) and the web page's result row (C2) are their own rows, and the seam built here is
the one they declare through.

## Consequences

- The read-lenses chunk grew from 11.27 kB to 12.06 kB gzipped, 64 bytes past its 12 kB
  row; raised to 13 kB on the measured number (ADR 0129). Every JS chunk 595.90 → 597.83 kB
  of 640; every CSS file 33.16 → 33.57 kB of 36. No other row moved past its limit.
- Help gains one Preview row in the lens facts list.
- ADR 0206's Status, its three questions, its §4 table and its refusal are rewritten to the
  current state with a dated history line.
- `research/ad-copy-published-limits.md` carries a dated addendum: Google's page is
  reachable from the desktop app's Browser pane, not from an agent session.

## Stated limits

- Walked on 2026-09-12 in a fresh tab against the built bundle; the walkthrough,
  [`reference/ad-cards-walkthrough-2026-09-12.md`](../reference/ad-cards-walkthrough-2026-09-12.md),
  says what was seen and what still needs a real window.
- Google's ad label and headline separator were not seen on a live result page today; the
  comment beside the record says so, and both are data. Meta's feed line order
  was not seen live either.
- The feed card folds at three lines because a fold has to be drawn somewhere to be seen;
  the number is this frame's, since Meta publishes none.
