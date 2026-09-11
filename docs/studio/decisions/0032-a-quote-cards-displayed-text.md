# ADR 0032 — A quote card's displayed text: three labelled states

- **Status:** Accepted, then superseded by **ADR 0052** (2026-08-21). The three labelled states are gone: a quote card prints its own field as an outside voice, pinned by position. This file stays as the record of why the three states were built. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- **Date:** 2026-08-17
- **Phase:** N4 of the next build sequence (`roadmap.md`; `docs/_archive/2026-09-11/next-phases-proposal-2026-08-17.md`, archived 2026-09-11 §N4, decision **D6**)
- **Builds on:** ADR 0004 (honest labelled values, never a verdict), ADR 0008 (complements ship together), ADR 0013 (one fact, one home; greyed-with-a-reason, never hidden), ADR 0019 (the durable range substrate and visible detachment), ADR 0020 (exact Material-passage links), ADR 0024 (the mock-frame drawing law), ADR 0025 (**the anchored family this extends**), ADR 0026 (`FR-U166` Direct quotation and `FR-U250` Rights on a Material), ADR 0031 (reading beside the script — the sibling ADR of this phase)
- **Supersedes:** nothing. It **narrowly extends** ADR 0025's "the quote is never a field" rule, which is quoted in full below so the extension is a decision and not a drift. No anchor lifecycle, no undo route and no container changes.

## Why this needed an ADR, and what is being un-refused

ADR 0025 wrote the rule this one extends:

> The QUOTE is never a field. It is `anchor.quote`, so a quote card cannot drift from
> what the script says: rewriting the line either moves the note with it or shows it as
> detached, by the identical rules a comment follows (ADR 0019).

And the Feature Register wrote the matching refusal, twice:

> **`FR-U166` retained copy of what a source said / `FR-U251` source rights and
> cautions travel with a quote** — both still `candidate`. A quote card carries the
> exact quote **from the script** plus the source the script already records
> (ADR 0020), and that is attribution only. It does **not** retain what the source
> said…

The owner approved D6, which **knowingly un-refuses half of that** — the card's
displayed TEXT, and nothing else. An ADR is required because a recorded refusal must be
reversed in writing, by the same kind of record that made it, and because the reversal
adds two fields to a shipped persisted record.

## The evidence, which is that the refusal had the trade backwards

R2 collected it. **"What is said" and "what is shown" being different texts is not an
edge case — it is the default shape of the trade**, and every cited system keeps the
graphic's words as an independently authored, independently sourced object:

- The standard **AV script is two columns**, video and audio, written as two
  independent row-aligned tracks (Celtx, StudioBinder).
- **Newsroom systems** (iNEWS, ENPS, Octopus, Dalet) keep graphics as a separate **cue
  list** attached to a story, populated by the graphics desk, distinct from the anchor
  copy — a different person from the one speaking typically owns it.
- **Lower thirds / CG** are refreshed independently of what is being said under them,
  and held "long enough to read aloud twice" — a decision with nothing to do with the
  spoken words.
- **Rundown/prompter tools** (Cuez, Rundown Studio) formalise the split as separate
  modules, the prompter reading only the copy.
- **Documentary practice** makes the same split for a sourcing reason: the on-screen
  quote card is written from the source document while the narration paraphrases
  around it, and editing theory flags the card as needing *its own* accuracy rather
  than inheriting the narration's.
- **Citavi** splits it one stage earlier still, at note-taking: a **direct quotation**
  (verbatim) is a different object from a paraphrase — which is exactly the split this
  product's Material already carries as `quotation` versus `body`, shipped in ADR 0026.

So the refusal was not protecting the writer from a bad idea. It was making a presenter
who paraphrases aloud — which is most of them — retype the source's exact words into a
card that already had the source's exact words recorded one link away.

## What is decided

**A quote card's displayed text has three states. All three are labelled on screen, all
three are editable, and the writer chooses which per card. Nothing matches, checks,
compares or generates anything.**

| State | What the card shows | Where it comes from |
|---|---|---|
| **The script's words** (default) | `anchor.quote` | the manuscript line the card was made from |
| **The source's exact words** | the linked Material's **Direct quotation** (`FR-U166`) | the exact passage link the script already records (ADR 0020) |
| **Your own words** | the writer's stored text | typed by the writer, on top of either of the above |

### The chooser is visible, and both texts are on screen before it is used

This is the owner's own condition and the recorded comment-discoverability lesson
(NOW, 2026-08-15) applied before the fact: **no invisible entry.** The chooser is a
labelled radio group on the card, reading "Card shows:", with the three options in the
order above. Above it, both available texts are printed in full — the script's words
and, when there is one, the source's words — so the choice is made by reading them, not
by guessing what the other option holds.

**The source option is enabled only when the selection carries an exact source link
whose Material holds a Direct quotation.** When it is not, it is **disabled with the
reason in one sentence** and a control that jumps to where the missing half is fixed —
ADR 0013's greyed-with-a-reason rule, which is what N1 applied to the selection bar.
There are two distinct reasons and they get two distinct sentences, because "no link"
and "linked, but that source recorded no quotation" are fixed in different places:

- no link touching these words → *"These words are not linked to a source passage yet."*
  with **Link source passage** as the way on.
- linked, but the Material's Direct quotation is empty → *"«Material» has no Direct
  quotation recorded."* with **Open the source** as the way on, landing in that
  Material's reading view (ADR 0031) where the field is.

### The shape of the chooser, which took three attempts and one rule

Recorded because two of the three attempts were improvisations, and the working rule
they broke — *research familiar, established patterns before designing a UI* — is the
one that catches exactly this.

**What was built and rejected.** First a filled sunken slab holding the two texts with a
chip row under them: it put a second grey panel immediately beside the preview frame's
own grey stage, two unrelated filled rectangles at different heights, which is the
identical-surface mistake the design audit already measured (DA-A). Then a horizontal
segmented control: three long labels, each owning a paragraph of text, crammed onto one
line.

**What the evidence says.** Radio groups run **vertical, one choice per line**, because a
vertically-listed set is easier to read than a horizontal one, and the group is presented
visibly as a group. An option that needs explaining **carries its own description or
preview beside it**, so the reader understands each choice before picking — which is
precisely the owner's "both texts shown before choosing". A label longer than one line
sits **top-aligned beside its control** rather than vertically centred.

**And the studio had already decided it.** Packaging's candidate list (ADR 0024) is a
`<ul role="radiogroup">` of rows, each a native radio plus that candidate's own text,
with exactly one marked Chosen — and its own code comment gives the reason: *"the radio
wins here because the whole list is visible at once and choosing between visible
alternatives is precisely what a radio group is for."* That is this problem, already
solved, in this codebase. **The chooser is that shape**, and the third row's text is the
editable field.

### One preview, not one per row

The same pass corrected a shape that predates D6 and was made visible by it: the quote
cards view drew **a preview frame on every row**, so a small frame floated at the top of
each tall form with dead space beneath it.

No tool that really does this works that way. Every subtitle/cue editor has **two areas —
the list of cues, and the preview** — and Subtitle Edit ships twelve layouts for
arranging *those two areas*, which only means anything because they are two; Sublarr,
Smartcat and the browser SRT/VTT editors are the same shape; Premiere splits it
Browse-list / Edit-properties with the program monitor as the one preview.

This studio had also decided it twice already: Packaging's frame is one frame for the
open document (ADR 0024), and N3's short frame is *"one selected short at a time, beside
its fields, the shape Packaging uses"* (ADR 0030). Quote cards and on-screen text were
the one place disagreeing. They now use `.dl-preview` — N3's own sticky preview panel —
showing **the entry you are working in**, which is simply the row your caret is in; no
second "select" control, and removing an entry falls back to the first rather than
leaving the frame drawing a record that is gone.

### Always editable, and typing is the third state

The card's text field is editable in every state. Typing into it while the card is
showing the script's words or the source's words **moves the card to "your own words"
and keeps what was typed** — the third state is not a mode you enter first, it is what
editing means. Switching back to either derived state **parks** the writer's text
rather than destroying it, so choosing "your own words" again returns it. This is the
same posture `ShortPlan` already takes toward a plan on an unmarked section: a record
the writer made is not deleted by a change of view.

### The card prints which state it is in — everywhere

A card that shows the source's words while the script paraphrases is only honest if it
says so. Every surface that prints a quote card prints its state beside it, and for the
source state also **which Material** the words came from:

- the Quote cards view (the card, and its labelled mock frame),
- the downloaded text list and the quote-cards HTML page,
- the editor handoff page,
- and therefore the Hand off archive, which is built from those.

The wording is one sentence in the writer's own vocabulary — *"Showing the source's
exact words, from «Material»"* — never a badge, never a colour, never a score.

## What is NOT decided, and stays out

- **No matching.** The studio never compares the script's words to the source's words,
  never reports that they agree or differ, never suggests one because of the other, and
  never scores a paraphrase. There is no similarity anywhere in this (ADR 0004).
- **No checking.** Recording where words came from is attribution. Nothing here claims
  a source or a claim was verified — ADR 0020's ninth clause, unchanged.
- **No AI.** Nothing is generated, summarised, rewritten or suggested.
- **`FR-U251` — source rights and cautions travelling with a quote — stays OUT,
  explicitly.** A Material records its Rights (`FR-U250`, shipped in ADR 0026) and that
  is still where they stay: they do not appear on a card, in a frame, in an export or
  in the handoff, and nothing gates anything on them. Approving the card's TEXT is not
  approving travelling rights, and the two are deliberately separable — the text is a
  thing the writer chooses to show, rights are a thing somebody could rely on, and this
  studio does not yet say anything reliable about them. The row keeps its `candidate`
  disposition and the gap stays the whole substance of it.
- **Lower thirds are untouched.** The chooser is a quote-card control only. A lower
  third's two lines are the writer's own words about a person and have no second source
  to come from.

## The record, and why it is shaped this way

`ScreenNote` gains two optional fields, both residue-free in the way every field beside
them is (a blanked value deletes its key rather than storing an empty string):

```ts
/** Which text the card SHOWS. Absent = the script's words, the default. */
quoteFrom?: 'source' | 'edited'
/** The writer's own words for the card. Kept while another state shows (parked). */
quoteText?: string
```

Three things follow from that shape, and each was the reason for it:

1. **The default costs nothing on disk.** A card nobody has touched the chooser on
   carries neither key, so every quote card already saved reads forward as "the
   script's words" — which is exactly what it was.
2. **The anchor is untouched.** `anchor.quote` is still the exact words captured from
   the script, still re-anchored by the one shared substrate, still detaching by
   ADR 0019's rules. ADR 0025's "the quote is never a field" is narrowly revised to
   what it was actually protecting: **the anchor is never a field**. What becomes
   choosable is which text the card *prints*, and the anchor keeps doing its job
   underneath every one of the three states — including telling the writer, in the
   words it already uses, when the script has moved out from under the card.
3. **The derivation is a function, not a copy.** The source state does not snapshot the
   Material's Direct quotation into the card; it reads it live through the link, the
   same way `screenNoteSource` already reads the attribution line. Editing the source's
   Direct quotation therefore updates every card showing it, which is what the writer
   means by "show the source's exact words". A card that wanted a frozen copy is the
   third state, and the writer reaches it by typing.

### When the source's words go away

A writer can choose the source state and later unlink the passage, or blank the
Material's Direct quotation. The card then has a state it cannot satisfy, and the
honest answer is neither to silently rewrite the writer's choice nor to print the
script's words as though they were the source's:

**the chosen state stays chosen**, the card falls back to showing the script's words,
and it says in one sentence that the source's words are no longer available and why.
This is the same posture as a detached anchor (ADR 0019): the record keeps what the
writer decided, and the surface says plainly that the world moved.

## Consequences

- **`FR-U166`'s bound widens** from "a Material records what the source said" to "…and
  a quote card may display it, by the writer's per-card choice, labelled". It was
  already `shipped` at the Material level (ADR 0026) and stays `shipped`; its evidence
  line grows to state the new bound, so "shipped" can never be read wider than what
  exists.
- **`FR-U251` does not move**, for the reason above.
- Quote-card exports gain the state line. The shot list, captions, pronunciation,
  shorts export and on-screen text are untouched.
- ADR 0025's records, anchor lifecycle, re-anchoring path, Cuts behaviour, `.ktb`
  remint/readback and preview-frame law are all unchanged; two optional keys join one
  record inside them.
- The studio still makes **words, data and specs, never a visual design** — a quote
  card is a quote, a speaker and a source, and now also a plain statement of which
  quote it is showing.
- **The on-screen-text view changed shape too**, and that is deliberate rather than
  collateral: it now shows one preview for the entry being worked on, like Packaging and
  Shorts already did. On-screen text gets it as well as quote cards, because they are
  one anchored family with one view (ADR 0025) and giving them two layouts would be the
  drift that rule exists to prevent.

**Sources for the two design corrections:** [Radio button UI design — Setproduct](https://www.setproduct.com/blog/radio-button-ui-design) · [Radio Button UI Design: Best Practices — Eleken](https://www.eleken.co/blog-posts/radio-button-ui) · [Radio buttons — U.S. Web Design System](https://designsystem.digital.gov/components/radio-buttons/) · [Subtitle Edit documentation](https://subtitleedit.github.io/subtitleedit/overview.html) · [Subtitle editor — Wikipedia](https://en.wikipedia.org/wiki/Subtitle_editor) · [Sublarr subtitle editor](https://sublarr.de/docs/user-guide/subtitle-editor/) · [Smartcat subtitle editor](https://help.smartcat.com/subtitle-editor-complete-guide/)
