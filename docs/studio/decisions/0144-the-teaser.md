# ADR 0144 — The teaser: the episode announced before it airs

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27, issue 16 of
  [`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md)
  — in the owner's own words: *"i see creators make posts on youtube that has photo and
  caption, and put the thumbnail and time for the episode, like a teaser."*
- **Grounding, twice before a line was written:** the discovery pass
  [`reference/owner-feedback-grounding-2026-08-27.md`](../reference/owner-feedback-grounding-2026-08-27.md)
  §T8, the build spec
  [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G7 (binding), and the corpus entry both rest on,
  [`research/episode-teaser-and-announcement-assets.md`](../research/episode-teaser-and-announcement-assets.md).
  The landscape around it is
  [`reference/youtube-episode-coverage-map-2026-08-27.md`](../reference/youtube-episode-coverage-map-2026-08-27.md).
- **Builds on:** ADR 0002 (packs are data; a capability is declared per project type),
  ADR 0013 (one fact, one home), ADR 0024 (the preview law), ADR 0025 + the owner's
  static-template-frame directive (a visual is a drawing with slots, never a file),
  ADR 0030 (`ShortPlan`, the record this one is shaped after), ADR 0039 (one word, one
  thing), ADR 0046 (one pattern, one implementation).
- **Amends:** ADR 0025 gains its second cited frame — see "The frame" below. Nothing is
  reverted.

## Context

The studio could carry an episode from idea to hand-off, but it had nothing for the one
artifact that goes out BEFORE the episode does: the post a creator makes to announce it.
The owner noticed the gap while using the app and described it exactly — a photo, a
caption, and the time.

The discovery pass (§T8) found two facts that decide the whole design, and one honest
absence:

1. **YouTube ships TWO different announcement mechanisms, and they are not the same
   shape.** A **community post** is UNSTRUCTURED — an image and a free caption box, with
   no title field, no tag field and, crucially, **no premiere-time field**: a creator who
   wants to state a time simply types it into the caption. A **Premiere page** is
   STRUCTURED — a real 1280×720 thumbnail, a real scheduled date-time, and a countdown
   length of one to five minutes, all platform-enforced.
2. **The premiere time is not derivable from anything the studio already knows.** The
   corpus says so in as many words: no source ties a premiere moment to any figure this
   studio computes. It is authored, or it is invented.
3. **No creator tool anywhere was found that PREPARES either artifact as a
   pre-production step** — every source found is either the platform mechanism itself or
   a downstream video-editing template (CapCut's "coming soon" clips). Reported as a
   genuine absence, not proof none exists. So the FORM here is transcribed from the
   platform's own artifact rather than from a rival tool, and the entry says why.

## Decision

**1. One new deliverable, and it is DATA.** `deliverable.teaser` — label **"Teaser
post"** — joins `LONG_VIDEO_DELIVERABLES_PROFILE.nodes` in
`packages/packs/src/deliverableSpecs.ts`, the same `{id, label, blurb}` row every other
deliverable already is, sitting after Shorts export and before Editor handoff. That is
the whole of the feature-availability rule (ADR 0002): a second project type that does
not announce its episodes this way simply does not carry the node, and no code anywhere
knows the id by heart outside the one `switch` that renders it.

**2. The node holds the WRITING half only — two fields.** `TeaserPlan` in
`packages/core/src/documentDeliverables.ts`, at `ShortPlan`'s own grain but
document-level rather than keyed by section, because a teaser announces the whole
episode:

- **`picture`** — which still, thumbnail or behind-the-scenes shot goes in the slot, **in
  words**. This is `ShortPlan.coverLine`'s own rule applied again: the studio holds the
  decision, and whoever makes the image holds the image (ADR 0025).
- **`caption`** — the post's own words. **Hashtags live here, and so does the premiere
  time**, because that is what the platform does: a community post has no time field, so
  a creator writes the time into the caption. Modelling a second time field on the post
  would be inventing a platform feature.

Residue-free like every field beside it: blanking both halves deletes the key.

**3. The Premiere page's structured field joins PACKAGING, not the teaser.** §G7's own
split, followed exactly. `Packaging.premiereAt` holds the scheduled moment, and
`PackagingProfile.premiere` (label, note, source) is the OPTIONAL pack declaration that
says a destination has such a mechanism at all — a destination without one shows no
field. A premiere moment is a structured platform fact about the VIDEO, the same kind of
thing as the title, description and tags it now sits beside; giving the teaser its own
copy would be two homes for one fact (ADR 0013). The teaser page READS it back and says
where it is set. **The countdown length is deliberately absent** — §T8 §3 item 4 is
explicit that it is a platform SETTING, not written material.

The stored value is a **local wall-clock string, `YYYY-MM-DDTHH:mm`** — exactly what the
browser's own `datetime-local` control produces and reads back. No zone, because a
premiere is announced in the local time of whoever schedules it and a zone the writer
never stated would be a fact the studio made up (ADR 0004). `premiereTimeText` reads the
same five numbers back out through `toLocaleString`, the convention every other date the
studio prints already uses; a value that is not a moment prints ITSELF rather than
becoming "Invalid Date".

**4. The frame is a drawing, and it is the SAME drawing.** ADR 0025's second cited
instance. `ShortFrame.tsx` now holds a shared `MockPlate` + `MockChrome` that both the
short's frame and the new `TeaserFrame` render — one implementation, not two (ADR 0046).
The aspect is pack data (`DeliverablesProfile.teaserFrame`, **16:9**, from YouTube's own
published 1280×720 premiere-thumbnail spec — the same figure
`packaging-safe-area-and-crop-zones.md` already uses), and the page carries the identical
disclosure sentence the Shorts preview already carries: *"A drawing, not the real thing —
and never a file."* The teaser frame draws the post's own order — channel row, words,
then the picture — and draws **no title and no clock**, because a community post has
neither.

**5. Nothing is derived, and that is a finding.** §G7: a teaser announces the EPISODE,
not one passage, so no line of the manuscript is its natural source the way a marked
section is the source of a Short's opening line. No derive-from-script wiring exists.
Writing the caption for the writer would be the studio inventing words.

## What changed in the code

- `packages/packs/src/deliverableSpecs.ts` — the `deliverable.teaser` node and the
  optional `teaserFrame` aspect on `DeliverablesProfile`.
- `packages/packs/src/packagingProfiles.ts` — the optional `premiere` declaration on
  `PackagingProfile`, and YouTube's own (label / note / Help-sourced sentence).
- `packages/core/src/documentDeliverables.ts` — `TeaserPlan`, `EMPTY_TEASER_PLAN`,
  `teaserPlanOf`, `setTeaserField`, `isBlankTeaserPlan`, the tolerant read, the
  empty-record check, and the copy path in `remapDeliverables`.
- `packages/core/src/packaging.ts` — `premiereAt`, `setPremiereAt`, `premiereTimeText`,
  the tolerant read, the empty check, and the copy path in `remapPackaging`.
- `packages/core/src/ktb.ts` — **both new fields parsed in the archive validator.** This
  was not bookkeeping: `parseDeliverables` and `parsePackaging` build their records from
  scratch, so a field nobody names is a field the `.ktb` file silently DROPS. The
  round-trip test caught exactly that, on the first run, before either field had a parser.
- `apps/studio/src/pages/editor/deliverables/ShortFrame.tsx` — the shared plate/chrome
  and `TeaserFrame`.
- `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx` — the `Teaser` view,
  its two fields, the premiere read-back, and the `Precedent:` line.
- `apps/studio/src/pages/editor/packaging/PackagingView.tsx` — the premiere field,
  rendered only when the destination declares one.
- `apps/studio/src/pages/editor/EditorPage.tsx` — `packaging`/`packagingProfile` passed
  to Deliverables read-only, the mirror of PackagingView's own read-only `deliverables`.
- `apps/studio/src/pages/help/helpContent.ts` — the Teaser post page, plus one naming
  correction (below).

## Guards

- **`vocabulary.test.ts` — two new rows, and one real collision found and closed.**
  "Teaser" arrived free: a grep of the whole source tree found ZERO prior occurrences.
  **"Premiere" did not.** `helpContent.ts` already said *"Premiere's marker colours"* —
  Adobe's editing application, a genuinely different meaning. Rather than license two
  senses, that one sentence now names the product in full (**"Premiere Pro"**), and the
  row's ban carries a `(?!\s+pro)` lookahead that lets the product name through — the
  same technique the `youtube` row uses for "YouTube video". Both rows carry a
  positive-control test.
- **`precedents.test.ts`** — `DeliverablesView.tsx`'s head gains its `Precedent:` line
  citing `research/episode-teaser-and-announcement-assets.md`. `ShortFrame.tsx` is
  outside the suffix net and covered by that page's citation, as `ProjectRow.tsx` is by
  the library's.
- **`titleAttribute.test.ts`** — no new `title=` was added; the two new fields carry
  visible labels only.
- **Core** (`documentDeliverables.test.ts` +7, `packaging.test.ts` +6, `ktb.test.ts` +2
  and two extended): the record's shape and residue rule, the same-reference no-op,
  tolerance of damaged data, survival through Duplicate, NOT following a section into
  the Cut tray, the `.ktb` round trip with an Arabic caption, and refusal of a malformed
  teaser or a non-string premiere.
- **Studio** (`DeliverablesView.test.tsx` +9, `PackagingView.test.tsx` +3): the pack-data
  pins (node label, 16:9 frame, position before hand-off), exactly two fields and no
  invented third, both write paths, the frame's aspect read from the pack, the honest
  empty slots, **Arabic in both halves through `dir="auto"` and the shared `<bdi>`**, the
  premiere read-back and its "not set" state, no premiere control on the teaser page, no
  countdown field anywhere, and an axe-clean pass (ADR 0123).

## Deliberately NOT done, each with its reason

- **The hand-off packet does not carry the teaser.** Neither §T8 nor §G7 puts it in the
  publish recipes, so no recipe changed and no builder revision moved. Whether an
  announcement belongs in a folder meant for the person who EDITS the video is a real
  question, and it is the owner's, not this unit's.
- **`HandoffView` does not show it either**, for the same reason: that page gathers what
  the edit needs.
- **No countdown length, no countdown theme** — platform settings, per the corpus.
- **No Feature Register row.** Every unit of this owner-review pass (ADRs 0132–0143) has
  landed without one; the guard was run and is green.
- **The other rows the coverage map found** — playlist assignment, A/B-test candidates,
  category, cards, end screens — stay exactly where that map left them: reported, and
  waiting on the owner.

## Honest limits

- **The form is transcribed from the PLATFORM's artifact, not from a rival tool**, because
  the discovery pass found no tool that prepares one. That is stated in the corpus entry
  and repeated here so nobody later mistakes the citation for a survey of competitors.
- **The premiere field has had no human look yet** — the native `datetime-local` control
  renders differently per browser and per locale, and how it reads in an Arabic,
  right-to-left page is exactly the kind of thing only a person looking at it can settle.
- **`premiereTimeText` follows the reader's own locale**, like every other date the studio
  prints. Whether an Arabic script's teaser should say its date in Arabic numerals
  regardless of the reader is the same open question the numeral-family work already
  carries, and is not decided here.

## Addendum, 2026-08-28 — the frame corrected to 1:1, and the teaser joins the packet

**Where this came from.** The owner judged the shipped teaser "improvised" (register
row 58, [`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md)):
*"if you did your fucking research you wouldn't have asked, it seems that you just
improvised this one, and as an evidence for that you used the same word i called it
and developed it as i described instead of grounding what is it and how it should be
made."* Named as the origin, in full, per the row's own instruction. A discovery pass
was dispatched with the open question, not a pre-loaded answer (per this file's own
research-finds-unknowns rule); it widened the landscape and then read the shipped
surface against it — [`research/episode-teaser-and-announcement-assets.md`](../research/episode-teaser-and-announcement-assets.md),
"Second pass, 2026-08-28".

**1. A real, sourced mismatch, found and fixed.** §4 above states this ADR chose to
model the Community post, not the Premiere page, on purpose — and was right to. But
§4's own frame aspect (**16:9, from "YouTube's own published 1280×720
premiere-thumbnail spec"**) was the spec for the mechanism this ADR deliberately does
NOT model. YouTube's own Community-post Help page
(`support.google.com/youtube/answer/7124474`, fetched directly, 2026-08-28) states
the opposite figure for the artifact actually built: **"We suggest 1:1 ratio because
that's how images are shown in the feed."** Corrected at the drawing site, red first:
- `packages/packs/src/deliverableSpecs.ts` — `DeliverablesProfile.teaserFrame` is now
  `{ aspectWidth: 1, aspectHeight: 1 }`, with the citation corrected at the field's own
  doc comment and at `LONG_VIDEO_DELIVERABLES_PROFILE`'s value.
- `apps/studio/src/pages/editor/deliverables/ShortFrame.tsx` — the general aspect
  rationale and `TeaserFrameProps`'s own doc comment, corrected.
- `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx` — the file-head
  `Precedent:` citation now points at this addendum's §2 finding, not the premiere
  figure.
- `apps/studio/src/pages/editor/deliverables/deliverables.css` — one comment corrected
  (no rule changed; the plate's aspect was always read from the pack, never
  hardcoded in CSS).

Red first: `DeliverablesView.test.tsx`'s own pack-data pin
(`PROFILE.teaserFrame`) was changed to expect `{1, 1}` and failed against the
unmodified pack data before the fix landed.

**2. §A19 is ruled: the teaser joins the hand-off packet.** Point 1 above ("The
hand-off packet does not carry the teaser") is superseded — the owner ruled YES
(register row 58; [`OPEN-QUESTIONS.md`](../OPEN-QUESTIONS.md) §A19). Built exactly at
§A19's own sizing:
- `packages/packs/src/publishRecipes.ts` — a new `teaser` item, folder
  `02-packaging` (§A19's own reasoning: an announcement post is the creator's own
  marketing artifact, closer to Packaging's own items than to a shot list an editor
  acts on), `nature: 'out'`, one file: `teaser-post.txt`.
- `packages/core/src/publish.ts` — `publish.deliverables.teaser`, a new serializer
  reusing the SAME labelled-block shape `publish.internal.brief` already writes for a
  labelled field ("Picture\n\<words\>", a blank line, "Caption\n\<words\>"), plus the
  premiere moment read back from Packaging through the exact reader-facing sentence
  the teaser page itself already reads it through (`premiereTimeText`) — never a
  second date formatter, and never printed when no premiere is set. Blank when the
  writer has written neither field, so an empty teaser leaves the file out of the
  archive entirely, the same way every other empty item already does.
  `PUBLISH_BUILDER_REVISION` moved to `2026-08-28` (ADR 0021 §5).
- `packages/packs/src/publishRecipeVocab.ts` — the Arabic overlay's `items.teaser`
  entry ("منشور تشويقي"), so the packet's own Arabic delivery names it too.
- The packet round-trip test, extended: `productionPacketFoundation.test.ts`'s
  existing recipe/registry-consistency test (which already fails the build the moment
  a recipe promises an artifact with no serializer behind it) now names
  `publish.deliverables.teaser` explicitly; `publish.test.ts` gained three new tests
  on the serializer itself (writes both fields and the premiere line; writes nothing
  when blank; writes both fields with no premiere line when none is set).

**Red-first evidence, all three claims:** `DeliverablesView.test.tsx`'s frame pin
failed (`{16,9}` shipped vs. `{1,1}` expected) before the pack-data fix;
`productionPacketFoundation.test.ts`'s new `toContain('publish.deliverables.teaser')`
failed before the recipe item existed; `publish.test.ts`'s two new content
assertions returned `''` (no serializer registered) before the serializer was added.
All green after.

**Two small guard-table entries, found by the gate itself, not anticipated in
advance:** the vocabulary guard (ADR 0039) flagged the new artifact id
`'publish.deliverables.teaser'` and the label text `"Premiere time:"` in
`publish.ts` — the first added to the `teaser` row's technical-literal allowlist
(a stored id, never read by a writer, the same class as `deliverable.teaser`
already there), the second resolved by adding `packages/core/src/publish.ts` to the
`premiere` row's homes (the packet file is now a real place a writer reads this
word's one meaning) and by writing the label as "Premiere time" — the row's own
registered phrase — rather than the bare noun. The standing-prose line-pin table
(`standingProse.test.ts`) needed four line-number updates in
`DeliverablesView.tsx` after its head comment grew by two lines — a mechanical
consequence of the citation fix, not a behaviour change.

**What is unchanged.** Nothing about the writing fields, the caption, the "no title,
no clock" drawing rule, or point 5 (nothing derived from the script) moves. The
teaser-campaign/multi-touchpoint landscape finding the research pass also reports is
recorded context only, exactly as the brief that ordered this addendum said —
not scope for this unit, and not decided here.
