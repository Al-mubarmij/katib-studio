# C1 grounding: the result card and the feed card, mapped to the code that ships

**Provenance:** Fable 5.1 · main session · 2026-09-12

One batched grounding pass for what the C1 row still owes (ADR 0222 §5): the two frames a
writer reads an ad set through. It reads the precedent out of the corpus and out of two
destinations looked at first-hand today, names the shipped control each frame extends, the
pack seam that declares it, the form line by line, and the guard work. Every `file:line`
below was opened. Nothing here widens the row: two frames, one lens, one seam.

Two rules this pass ran under. The owner's live decisions outrank the record (ADR 0222 §2):
ADR 0206 refused an ad preview on 2026-09-05 and the owner's read of the app the same day
(ADR 0202's addendum) named the ad-card frames as what the row owes, so ADR 0206's refusal
is the loser and is rewritten in this unit. Availability is pack data (ADR 0222 §7): the
three ad Formats declare their frame, no other Format changes, and a video project never
meets a card.

---

## 1. The operation

The writer reads the ad they have written the way its reader will meet it: three headlines
on one line, two descriptions under them, the paths after the domain, at the width of a
search result; or a primary text folded over an image with a headline, a description and a
button, at the width of a phone. What changes in the work: a headline that reads badly
beside its neighbour, a description that runs past the line, a path with a space in it,
are seen before the copy deck leaves, and a press on any line drops the writer into that
section to fix it.

## 2. The real source

**The form is Yoast's snippet preview**, already in the corpus
(`research/packaging-metadata-editor-preview.md`, checked 2026-08-22): the writer's fields
drawn into the destination's own chrome, updating as they type. The corpus's copywriting
pass (`research/copywriting-studio-features.md` §Preview, 2026-09-03) records the same
form for ads specifically: Google Ads' own preview draws headline and description
combinations and states it does not show every one; Mailchimp's inbox row and the
Open Graph debuggers are the same shape for other destinations. The archive's own plan
lists Preview as pack data, "SERP card · ad card · email client · responsive web"
(`reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md` §2B).

**The anatomy of each card** is `research/ad-card-anatomy.md`, written today:

- A Bing search ad seen live on bing.com: site line (favicon, advertiser name, the URL),
  then the headline line with two headlines joined by ` - `, then the ad label at the
  start of the description line, then the description.
- Google's own page, read first-hand today from the Browser pane (support.google.com,
  "About responsive search ads"): up to three headlines "in the traditional headline
  position (for example, text that is positioned at the top of the ad, above the body
  text)"; "Try writing the first 3 headlines as if they'll appear together in your ad";
  "Not all combinations are shown, and some shortening may occur in some formats". A live
  Google result page was not reached: google.com answered with a bot check, which this
  studio does not bypass. The `Sponsored` label and the ` - ` separator on Google are the
  session's reading of Google's ads, not re-verified on a live page today; both are data on
  the frame record with that said in the source sentence.
- Microsoft's guide, read from its documentation source: "up to 3 headlines ... and 2
  descriptions"; "depending on the screen size, your ad may show without the third headline
  or second description". Its data object states a space in a path "will be replaced with
  an underscore (_) when the ad is shown" (already in `research/ad-copy-published-limits.md`).
- Meta: the fields and their plural forms are first-party from Meta's SDK
  (`research/ad-copy-published-limits.md`); the feed card's line order (page name and the
  label, primary text with See more, the image, then domain, headline, description and the
  button) is the trade's common description and the session's own reading. No Meta page was
  reachable. The fold's position is not published anywhere reached.

**Google's numbers, re-verified.** The same page states the caps first-hand: "The headline
fields for responsive search ads support up to 30 characters. The description fields
support up to 90 characters each, and the path fields support up to 15 each. Every
character in a double width language like Korean, Japanese, or Chinese counts as 2
characters"; "a minimum of 3 headlines ... up to 15"; "a minimum of 2 descriptions ... up
to 4". ADR 0206 shipped these on one transcription it could not re-open; this unit
rewrites the three Google cap sentences to say the page was read on 2026-09-12.

## 3. The shipped control it extends

- `apps/studio/src/pages/editor/packaging/PackagingPreview.tsx:1` is the frame law and the
  form to copy: a fixed mock frame with slots for the writer's own words; truncation shown
  by the browser clipping in the real width, never predicted by a number; nothing false
  drawn, a grey bar where the destination puts something the studio does not hold; every
  frame says it is a mock; a frame is data and never a file. `ChromePlaceholders`
  (`:143`) is the grey bar. `packaging.css:334` onward is its treatment: sunken plate,
  hairline, `-webkit-line-clamp` for the cut.
- `apps/studio/src/pages/editor/SkimView.tsx:80` is the press-to-open row: a real button
  per section, `aria-label="Open <title>"`, `onPick(section.id)` leaves the lens and puts
  the caret in that section. Every read lens with a row to press takes `onPick`.
- `apps/studio/src/app/commands.ts:2008` is `view.lens.preview`, the Preview lens, gated on
  `videoFrameDeclared` with the sentence "This format has no video frame to preview." The
  same sentence is spelled a second time at `EditorPage.tsx:4868` for the status-bar chip.
  It is the video type treated as the studio: the gate asks for a video frame when the
  question is whether the Format declares any frame at all.
- `apps/studio/src/pages/editor/EditorPage.tsx:3448` computes `videoFrameDeclared` from
  `Format.aspectRatio`; `:3447` computes `prompterDeclared` from `previewLenses`. The
  frame gate joins them there, one flag, resolved once.
- `apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:1061` mounts one lens per flag inside
  one `Suspense`; `readLenses.ts` is the chunk boundary every lens rides down in
  (ADR 0188). The card lens is one more export there.
- `packages/core/src/types.ts:290`: `previewLenses: string[]`, "the first is the Format's
  native default". ADR 0169 gave it its first reader (`'preview.teleprompter'`). The frame
  ids are its second.
- `packages/packs/src/formats.ts:781`, `:903`, `:976`: the three ad Formats, each
  `previewLenses: ['preview.skim']`, and the file comment at `:734` saying no preview is
  drawn, which this unit rewrites.

## 4. The data change

One new pack file, `packages/packs/src/previewFrames.ts`, exported from `index.ts`, the
shape `packagingProfiles.ts` uses for a surface: a record per destination, keyed by the
id the Format puts in `previewLenses`.

```ts
export type PreviewFrameKind = 'search-result-card' | 'feed-card'
export interface PreviewFrame {
  id: string                 // 'preview.google-search-result'
  kind: PreviewFrameKind
  label: string              // 'Google search result' · 'Bing search result' · 'Facebook feed'
  headlinesShown?: number    // search card: 3
  descriptionsShown?: number // search card: 2
  headlineSeparator?: string // search card: ' - '
  pathSpaces?: 'underscore'  // Microsoft only, as published
  note: string               // one sentence under the frame: drawn from what, who chooses, a mock
  noteSource: string         // where the note's facts come from, dated
}
export const PREVIEW_FRAMES: readonly PreviewFrame[]
export function previewFrameFor(format: Format | null): PreviewFrame | null
```

`previewFrameFor` returns the record of the first `previewLenses` entry that has one. The
three ad Formats declare `['preview.google-search-result', 'preview.skim']`,
`['preview.microsoft-search-result', 'preview.skim']`, `['preview.meta-feed',
'preview.skim']`. No Format field is added and no core type changes.

## 5. The form, line by line

**The lens.** The Preview lens, `view.lens.preview`, the same row, chip and label. Its gate
becomes "this Format declares a frame": `videoFrameDeclared || previewFrameFor(format) !==
null`, one flag `previewFrameDeclared`, and one sentence for the rest, declared once in
`shared/commandFacts.ts` beside `NO_LIVE_DOCUMENT_WHY`: "This format has no frame to
preview." A Format with a video frame keeps the video lens untouched; a Format with a card
mounts `AdCardLens` in its place. Both are the piece drawn in the frame its destination
gives it, which is what the word Preview has meant since ADR 0074.

**The search result card** (`ad-card--search`), at a desktop result's width, 37.5rem, on
the page's own surface:

1. The label line: one grey bar, the destination's own ad label. Not the word, because the
   word is the destination's to change; the note names it.
2. The site line: a small square plate for the favicon, a grey bar for the advertiser's
   name. The studio holds neither.
3. The URL line: a grey bar for the domain, then the writer's paths as `/path1/path2`,
   drawn as typed for Google and with each space shown as `_` for Microsoft, from
   `pathSpaces`. The second path is drawn only when the first is filled, the rule both
   destinations publish. No path: no paths drawn.
4. The headline line: the first `headlinesShown` headline sections in document order,
   each a press-to-open button, joined by `headlineSeparator` as plain text, one line that
   wraps at the width. No headline yet: one empty-state line, "No headline yet".
5. The description: the first `descriptionsShown` description sections joined by a space,
   each a press-to-open button, as a paragraph at the width. None: "No description yet".
6. Under the card, `w-note`: the frame's `note`, then the mock line every packaging frame
   already carries (copy its exact words from `PackagingView.tsx`).

**The feed card** (`ad-card--feed`), at a phone's width, 22.5rem:

1. The page line: a round plate for the page's picture, a grey bar for the page name, a
   shorter grey bar for the label under it.
2. The primary text: the first primary-text section, a press-to-open button, clamped by the
   browser to three lines with its ellipsis. The clamp is this frame's own fold and the
   note says so; Meta publishes no number and none is stated.
3. The image: a square sunken plate, `aria-hidden`, nothing drawn on it.
4. The link bar: a grey bar for the domain; the first headline section in the reading
   weight; the first description section quieter; the first call-to-action section drawn
   inside a button-shaped box. Each writer's-words slot a press-to-open button; an empty
   slot its own "No … yet" line, the button box a grey bar when empty.
5. Under the card, the same `w-note` as the search card.

**Both cards.** Writer's words go through `<Bidi>` on `dir="auto"` blocks; the chrome
stays in the interface language and its direction (`research/rtl-and-localization.md`).
No colour carries meaning; over a cap nothing changes here, because the cap row in the
Inspector is that fact's one home (ADR 0208). Nothing is a file, nothing exports, nothing
scores. The Formats' own hints already say "Google shows three of these at a time and
chooses which"; the card is where the writer sees it.

## 6. Guards and tests

- `precedents.test.ts`: one census row, `pages/editor/AdCardLens.tsx`, whose head carries
  `Precedent:` citing `research/packaging-metadata-editor-preview.md`,
  `research/ad-card-anatomy.md` and the shipped `PackagingPreview.tsx`.
- `vocabulary.test.ts`: no new reserved word; check "card" and "frame" are free before
  using either in a writer-facing string, and prefer the destination's own words.
- `patterns.test.ts`: no new interactive pattern. The press-to-open row is `SkimView`'s
  button; a native `<button>` with `aria-label`, no role attribute.
- `viewRailCommands.test.ts`: the gate sentence; an ad Format enables Preview; a
  Newsletter greys with the new sentence.
- New: `previewFrames.test.ts` (every ad Format declares a frame that resolves; every
  frame's note and source are sentences; every kind is one of two) and
  `AdCardLens.test.tsx` (the first three headlines joined, the fourth absent; Microsoft's
  underscore; path 2 needs path 1; empty states; `onPick`; the feed card's four slots; a
  Format with a video frame still mounts `PreviewLens`).
- `.size-limit.json`: the read-lenses row, 12 kB, raised only to the measured next whole
  kB (ADR 0129).
- `helpContent.ts`: the lens facts list has no Preview row today; add one sentence saying
  what Preview shows for a video and for an ad.

## 7. What is out

No desktop-and-phone switch for the search card and no placement switch for the feed card:
one frame each, the limit stated in the ADR. No rotation of combinations: the destination
does not publish how it chooses, so the frame draws the first ones and says so. No
`Sponsored` word, no invented domain, no image, no "See more" link, no count of headlines
against fifteen (ADR 0206's own left-open row). No Meta cap or fold number. The
Newsletter's inbox row and the web page's result row are C3's and C2's; the seam built here
is the one they will declare through.

## 8. Limits of this pass

Google's live result page was not reached (a bot check), so the label word and the
separator on Google's card are not first-hand today; the frame record says so. Meta's feed
anatomy was not seen on a live page. Both are one look away for a session that can reach
them, and both are data, so nothing in code changes when they are.
