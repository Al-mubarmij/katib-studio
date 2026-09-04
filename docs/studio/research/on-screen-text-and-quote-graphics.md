# On-screen text (lower thirds) vs quote graphics (quote cards)

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** whether the studio's two on-screen-words kinds are a real distinction or an invention: **CONFIRMED standard** — a lower third/chyron identifies a person in two lines (name + role, which is literally what Vizrt stores), a quote graphic/**fullscreen** (NBCU's word) is a quotation with speaker + source, and they are distinct broadcast objects (don't merge them). The owner's "the quote on screen is not necessarily said word for word" is **trade-correct, not a personalization** — spoken narration and the card's displayed text are independently authored; but "not word-for-word" splits by attribution (a pull quote *may be paraphrased* per Wikipedia; an *attributed* direct quote *must be exact* per journalism standards), which is exactly why an attributed card shows the source's recorded exact words. The **three-state radio chooser** (script's / source's / your own words) is **beyond-standard and over-built, not personalized** — real tools give one editable quote field plus an optional pull-from-source — and is simplifiable without losing the capability or the honesty label. Checked 2026-08-20; **as shipped** (de-personalization #5, ADR 0052) — the chooser was cut to one editable field plus a copy-on-pull (the owner chose copy over ADR 0032's live link), and the frame gained a picture slot; the entry's dated "As shipped" section records what was built and the one owner decision the audit left open. **Extended 2026-08-22** for the script-timed preview grounding: the on-screen DURATION question this entry never asked — CONFIRMED a 3–7s bounded broadcast display window — with the timing/overlay mechanism in [Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md).

_Written 2026-08-20, during the on-screen-text vs quote-cards audit. The question the
audit came for: is the studio's split between **On-screen text** and **Quote cards** a
real, standard distinction, or an artifact invented from one owner remark ("the quote on
screen is not necessarily said word for word")? And is the "your own words vs
word-for-word" wording standard or personalized? This entry records what the trade
actually does so neither question has to be re-bought._

## The convention

**1. Lower thirds and quote graphics are two distinct, standard on-screen objects.**
Not one thing with a toggle, and not an invention of this studio.

- A **lower third** (US newsroom synonym: **chyron**, after the Chyron Corporation's
  character generators; UK: **aston**/**super**) is a graphic in the title-safe lower
  band of the frame. Its canonical shape is **two text lines — a name and a
  title/role/affiliation/location** — used to *identify who is speaking* or to headline a
  story. It is about the PERSON or the CONTEXT, and it carries no quotation and no source
  line ([Wikipedia — Lower third](https://en.wikipedia.org/wiki/Lower_third); [StudioBinder — What is a Lower Third](https://www.studiobinder.com/blog/what-is-a-lower-third/); [NBCU Academy — Lower Thirds, Chyrons, Banners](https://nbcuacademy.com/chyrons-lower-thirds/)).
- A **quote graphic** is a different object: a **quotation held on screen with its
  speaker and its source/attribution**. When it needs the whole frame it becomes a
  **fullscreen** — NBCU Academy names the fullscreen as a *separate* option a producer
  reaches for "if you need more space" than a lower third gives, and journalism practice
  treats an on-screen quote as a thing that *needs an attribution* ([NBCU Academy](https://nbcuacademy.com/chyrons-lower-thirds/)). The print/design cousin of the same object is the **pull quote** ([Wikipedia — Pull quote](https://en.wikipedia.org/wiki/Pull_quote)).

  This studio's pack already names the broadcast word for it correctly: *"In a newsroom
  this is a 'fullscreen', which is the word NBCU uses for a quotation held on screen"*
  (`packages/packs/src/deliverableSpecs.ts:417`).

  **Verdict: CONFIRMED standard.** The two are genuinely different objects with
  different fields (identify-a-person vs quote-with-attribution). Merging them into one
  toggle would erase real structure the trade keeps apart. What is NOT standard is making
  them look nearly identical on screen — a differentiation/labelling problem, not a model
  problem.

**2. "What is spoken" and "what is shown on the quote graphic" are legitimately
different texts — the owner's instinct was trade-correct, not a personalization.**
The on-screen quote is authored as an independent object from the narration: a presenter
routinely paraphrases aloud while the card carries the source's own words (the two-column
AV script; newsroom CG cue lists owned by the graphics desk; dedicated prompter/rundown
modules — the R2 evidence ADR 0032 cites). So "the quote on screen is not necessarily
what is said" describes a real split and is a good reason for the displayed text to be its
own field rather than a transcript of the voice-over.

**3. But "not word-for-word" splits by whether the quote is ATTRIBUTED — this is the
nuance the trade actually draws:**

- A **pull quote may be reworded.** Wikipedia, verbatim: *"Pull quotes may be abbreviated
  for space or paraphrased for clarity, with or without indication."* An unattributed
  emphasis pull is a design element; freedom to trim is expected ([Wikipedia — Pull quote](https://en.wikipedia.org/wiki/Pull_quote)).
- An **attributed direct quote must be exact.** Journalism standards: a direct quote
  "must be exactly what a source says … readers trust quotes because they expect the words
  to be exact, not approximate," and on video the source is attributed both verbally and
  with a lower-third super ([American Journalism Handbook — Quotes and Attribution](https://ajh.rodrigozamith.com/creating-journalistic-content/quotes-and-attribution/); [KU OpenText — Attribute All Sources](https://opentext.ku.edu/becredible/chapter/attribute-all-sources/)).

  So the moment a card shows a **speaker + source**, the standard flips FROM "reword
  freely" TO "these had better be the source's exact words." That is exactly why the
  broadcast-correct move is *show the source's recorded exact words on the attributed
  card while the narration paraphrases* — which is the capability D6/ADR 0032 wired.

## What this says about the studio's current design (audit conclusion)

- Keeping **two kinds** is right and standard. The fix for "I can't tell them apart" is
  sharper definitions/labels and less visual sameness, **not** merging.
- The **displayed-text-is-its-own-object** idea is standard. The owner's remark was a
  correct read of the trade, not a bent-around-one-person artifact.
- The **three-state radio chooser** (`script's words / source's exact words / your own
  words`, ADR 0032) is where the design goes BEYOND the standard. No real quote-graphic
  tool (StudioBinder templates, Vizrt lower-third fields, subtitle/CG editors) asks "which
  of three sources does this text come from?" — they give **one editable quote field**,
  and richer newsroom systems add the ability to **pull** the source's recorded words into
  it. The studio's third state, "Your own words," is functionally just "the field is
  editable" — which is the *only* thing the standard tools offer. The three-way chooser is
  not a personalization to the owner's workflow; it is over-built relative to the trade,
  constructed to reconcile the studio's own rules (derived-not-duplicated `anchor.quote`,
  FR-U166 reuse, attribution honesty). It can be simplified toward the standard — one
  editable field defaulting to the captured words, plus an optional "use the source's
  recorded exact words" pull and the honest which-words label — without losing any
  standard capability or the honesty rules.

## Found along the way

- **Vizrt's shipped lower-third template fields are literally "name" and "role"** — the
  pack already cites this (`deliverableSpecs.ts:402`), and it corroborates the two-line
  name+role canonical shape from a graphics-systems vendor rather than a blog.
- **Attribution on a lower third is standard on video specifically:** the source super
  IS the attribution mechanism for a spoken quote, so the studio's derive-the-source-line
  behaviour on a quote card matches broadcast practice ([American Journalism Handbook](https://ajh.rodrigozamith.com/creating-journalistic-content/quotes-and-attribution/)).
- **"Chyron" is a genericised trademark** (Chyron Corp., 1966) — relevant to the reserved
  words / no-genericised-brand rule (ADR 0004, ADR 0039): the studio's neutral "Lower
  third" is the correct label choice, and "chyron" should stay out of writer-facing text.

## Sources

- [Wikipedia — Lower third](https://en.wikipedia.org/wiki/Lower_third) — checked 2026-08-20
- [Wikipedia — Pull quote](https://en.wikipedia.org/wiki/Pull_quote) — checked 2026-08-20
- [NBCU Academy — Lower Thirds, Chyrons, Banners: What Are They?](https://nbcuacademy.com/chyrons-lower-thirds/) — checked 2026-08-20
- [StudioBinder — What is a Lower Third](https://www.studiobinder.com/blog/what-is-a-lower-third/) and [What is a Chyron](https://www.studiobinder.com/blog/what-is-a-chyron-definition/) — checked 2026-08-20
- [American Journalism Handbook — Quotes and Attribution](https://ajh.rodrigozamith.com/creating-journalistic-content/quotes-and-attribution/) — checked 2026-08-20
- [KU OpenText, Be Credible — Attribute All Sources](https://opentext.ku.edu/becredible/chapter/attribute-all-sources/) — checked 2026-08-20

**Verdict: the two-kind distinction and the spoken-vs-displayed split are CONFIRMED
standard; the three-state chooser is CONFIRMED as beyond-standard (over-built, not
personalized) and simplifiable. Corpus entry, not build authority.**

## As shipped (2026-08-21, de-personalization #5 — ADR 0052)

The audit's conclusion was built, with one owner decision the audit had left open.

- **The three-state chooser was cut, exactly as the audit said it could be** — down to
  the standard shape it named: **one editable quote field, plus an optional pull of the
  source's recorded exact words.** `quoteFrom` and the `script | source | edited` triad
  are gone; a quote card carries one `quoteText` field the writer authors.
- **The two kinds were kept.** Lower third and quote card stay distinct; only the quote
  card was reframed. The lower-third frame was left untouched (a headshot slot on it is a
  named, deferred follow-up).
- **The owner's decision the audit did not settle: the pull is a COPY, not a live link.**
  The audit's phrasing ("one editable field … plus an optional *use the source's recorded
  exact words* pull") is neutral on whether the pull copies once or keeps deriving live.
  ADR 0032 had chosen live derivation (a card that "cannot drift" from its Material). On
  2026-08-21 the owner chose **copy-on-pull**: the pull fills the field once and the writer
  then owns and edits it. The trade-off is recorded honestly — the can't-drift honesty
  property is lost — and justified: a creator is responsible for a quote they put on a
  card, and a copy-then-edit is how the surveyed quote-graphic tools actually work. The
  **attribution line still derives live** (provenance is not the same as the card's words).
- **The static frame gained a picture slot**, matching the audit's "quote graphic /
  fullscreen" object (a portrait beside the quotation): a labelled placeholder,
  "Photo of {speaker}", never a picture and never a file (the studio's drawing law,
  ADR 0024). This is the one thing the audit did not name and the roadmap reframe added.

_No new web research was needed for #5 — this entry already held the answer, which is why
it was written. That is the corpus rule working as intended._

## Extended 2026-08-22 — on-screen TIMING, for the script-timed preview grounding

This entry grounded the two OBJECTS but never their on-screen DURATION, which the
script-timed preview needs. Broadcast practice converges on a **3–7 second display window**
per lower third (sources vary — "5 to 10 seconds," "3 to 6 seconds" — but agree on a short,
bounded window, never left up indefinitely). [Be.Live — Lower Third: Definition and Design
Strategies](https://blog.be.live/lower-third-definition-and-design-strategies-for-your-live-stream/),
[School of Motion — Sports Lower Thirds](https://schoolofmotion.com/blog/sports-lower-thirds),
checked 2026-08-22. Both `LowerThirdFrame` and `QuoteCardFrame`
(`apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx:389-455`) already draw the
OBJECT; a preview overlay needs only a start (the anchor's front-time,
`sectionFrontTimeSeconds`) plus this bounded, honestly-labelled default window — not a
words-based computation. Full detail, plus the quote-card's Remotion-`<Sequence>`-shaped
timing mechanism, is in
[Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md#4-on-screen-text-lower-third-overlay--timing-convention-added-to-the-existing-entry).
