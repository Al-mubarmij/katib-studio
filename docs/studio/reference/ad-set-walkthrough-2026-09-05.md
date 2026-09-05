# Walkthrough — the ad set in a real browser (ADR 0206, 2026-09-05)

Chromium, the dev server at `localhost:5175`, driven with Playwright. Every line below is
something that was on screen, not something the tests assert. Screenshots were taken at
each step and read.

## The route a writer takes

1. **New project ▸ Campaign.** The chooser offers two types, "YouTube video" and
   "Campaign"; the campaign lands on its Message with Proposition and Pillar seeded.
2. **File ▸ Add document ▸ Add document from Message.** The submenu, which is pack data
   and not a written list, now reads: Newsletter, Article, Thread, Google search ad,
   Microsoft search ad, Meta ad. The wording is "from Message" and not "from Script" —
   ADR 0167's fix, still holding.
3. **Google search ad.** A document opens titled "Google search ad", with a Headline
   section and a Description section seeded, and the Message's own sections carried across
   with the words copied — the ordinary derive behaviour every asset gets (ADR 0149), and
   the banner says so: "Started from 'Message'. The words are copied — this document is
   yours now, and the Message is untouched."

## What the writer sees at a slot

Typing "Bread worth the walk" into the Headline, the Inspector's SECTION card reads:

> **Role** Headline · **Words** 4 · **Length** 10 characters left of 30.
>
> Google Ads Help: a responsive search ad takes 3 to 15 headlines, each up to 30
> characters — transcribed from that page on 2026-09-05 …

Typing on to " from the oldest oven" — 41 characters — the same row reads:

> **Length** 11 characters too many of 30.

**Over the cap is a DIFFERENT SENTENCE, not a colour and not a red number.** No class
changes on the row (checked in the DOM: the over-limit row carries the same class as the
under-limit one), which is the whole of ADR 0208's rule and the opposite of what the
reverted work did, where "39 / 30" was drawn exactly like "23 / 30". Nothing was refused:
the keystrokes past thirty all landed, because the page is always editable (ADR 0003).

## Arabic

The same Headline, cleared and retyped as `خبز يستحق المشي إليه من أقدم فرن`:

- the paragraph carries `dir="auto"` and computes to `direction: rtl`, and the words sit
  to the right of the canvas — the studio's ordinary bidi, reached because an ad headline
  is a section of an ordinary document;
- the cap row reads **"2 characters too many of 30."** for 32 characters, which is the
  grapheme count a reader would make;
- the chrome around it stays English (FR-U216).

## The clock that is no longer quoted

Before this unit, both the Inspector's Time row and the status bar read "Reading ≈ 0 min"
for a thirty-character headline. Both are gone for a Format measured in characters, and
the status bar now reads `8 words · 41 characters` — the number the destination is actually
counting. A Newsletter, Thread or Article is untouched: a reading estimate is real for
them.

## Hand off

`Hand off` opens with the ad set listed among the campaign's documents, so it goes into the
copy deck as its own folder under `01-copy-deck` with no recipe change — the campaign
recipe already writes one markdown file per document (ADR 0158).

## What the look pass found and did NOT fix

- The **promise strip** at the top of an ad shows the ad's own first line rather than the
  campaign's proposition. That is the strip's existing behaviour for every document, not
  something this unit introduced, and it is not this unit's to change.
- The derived ad carries the Message's own **Proposition and Pillar sections** across, empty
  in a fresh campaign. That is what deriving means here and every asset does it; a writer
  deletes what they do not want. Noted rather than special-cased, because special-casing it
  for one Format is the hardcoding ADR 0002 forbids.
- **The three ad Formats derive differently, and both behaviours are right.** A Google or
  Microsoft ad keeps the Message's sections beside its slots; a **Meta** ad pours them into
  Primary text, because Meta's slots declare no `max` and `deriveDocumentFromSource` uses
  the first unbounded slot as the one that takes the words. Checked in the browser: a Meta
  ad derived from a Message opens with the proposition already in its primary text.
- **The Meta ad was measured in words at first**, and the status bar duly read "Reading ≈ 0
  min" — the very thing this unit removes. Caught here, not by a test: it is now measured in
  characters like the other two, and the status bar reads `11 words · 54 characters`.
- The Inspector shows **two rows labelled "Length"** — the section's cap and the document's
  own length — in two different cards. It reads correctly in place; the word means the same
  thing in both, so no vocabulary row is claimed.

## Re-checked on the merged base, 2026-09-05 09:30

PR #45 merged, so the counted slot arrived under its final number, 0208, and this branch
took `main` rather than that branch. The surface was walked again on the merged build, in a
fresh Chromium against `vite preview` of `dist/`, because the base had changed under it.

Everything above still holds. What was read this time, verbatim:

- `File ▸ Add document ▸ Add document from Message` lists **Newsletter · Article · Thread ·
  Google search ad · Microsoft search ad · Meta ad**.
- A derived Google search ad opens on the ordinary canvas with Sections in the Navigator,
  and a Headline slot reads `30 characters left of 30.` above its whole cited sentence,
  Google's transcription caveat included.
- Typing 92 characters into a Description reads `2 characters too many of 90.`; deleting
  back reads `18 characters left of 90.` **The two sentences share a class and a computed
  colour** — `w-value ed-insp-val`, `rgb(236, 237, 240)` in both states — so over-cap is a
  different sentence and never a colour verdict (ADR 0004).
- The status bar reads `Google search ad · Unsaved changes · 14 words · 72 characters`, with
  **no reading estimate**.
- Arabic typed into a slot computes `direction: rtl` from `dir="auto"` and counts as a
  reader counts.
- Zero page errors across the whole walk.

One thing seen again and still not this unit's: a Campaign's `File ▸ Add document` offers
**"Add a Short"**, because the menu reads a Format's `standaloneCreation` without asking
which project type is open. That is PR #79's seam (`ProjectType.standaloneFormatIds`), and
the three ad Formats are derive-only, so they are correctly absent from it.
