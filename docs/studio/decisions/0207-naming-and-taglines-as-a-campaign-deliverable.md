# ADR 0207 — Naming and taglines, as a Campaign deliverable

- **Status:** Accepted Superseded in part by ADR 0250 (2026-09-27): the Skim lens this reads as the board is now the Outline, and `preview.skim` is `preview.outline`.
- **Date:** 2026-09-05
- **Numbering:** 0207, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0158 (the Campaign), ADR 0135 (a Format born blank), ADR 0038
  (a Format is pack data), ADR 0014 (one continuous canvas), ADR 0004 (nothing is scored).
- **Answers:** roadmap M14, and the naming half of the archive's copywriting family.
- **Heeds:** ADR 0201, which backed out a copywriting surface for leaving the canvas.
- **Amended:** 2026-09-05, by the addendum at the foot of this file, after ADR 0191 made
  `Format.checkIds` a required declaration.

## The three questions

**Does it augment the writer?** Yes. A copywriter naming something writes dozens of
candidates and narrows them to three to five; the trade's own sequence puts the trademark
search AFTER that narrowing, not before it (`research/naming-and-tagline-craft.md` §1).
Nothing in the studio held that work: a campaign could write its message and its assets
and had nowhere to put the twelve names it was choosing between. It now has one, on the
page it already writes on, where the length of every candidate is visible at a glance, the
ones set aside are kept rather than deleted, and the studio's own checks read the
candidates the way they read everything else.

**Does it follow the studio's soul?** Yes, and the shape of this unit is the argument. It
adds ONE record to a pack and two lines to core. Everything a writer sees — the canvas,
the Skim board, Findings, the craft instruments, Takes, Cuts, Versions, Materials, the
Arabic checks — is already shipped and needed no naming-specific code, which is the
archived plan's own thesis proved: "the difference between 'a naming studio' and 'a
microcopy grid' is a manifest, not a codebase". It scores nothing, generates nothing, and
verifies no claim.

**Is it verified and grounded?** Yes. Every number a writer reads is the trade's, cited in
the pack's own comment and recorded in a corpus entry that states which of its sources it
could not open. The shipped behaviour was walked in a real browser in English and Arabic
(`reference/naming-sheet-walkthrough-2026-09-05.md`). Two things this unit was asked for
are NOT built, and §5 gives the source that says why not.

## What ships

**One Format, `format.naming`, labelled "Naming sheet"** (`packages/packs/src/formats.ts`).
Two roles, `name` and `tagline` — the two deliverables the trade separates, in one document
because a tagline is developed alongside the name rather than after it. Both repeatable and
uncapped: the instrument is divergent. Their hints carry the trade's own numbers the way the
Thread's hints carry X's 280 characters — a shortlist of three to five, a tagline of three
to seven words, and the two published slogan word-counts. None of them is a cap, a target
or a threshold, and the writer is never stopped.

**The `lines` length unit, spent for the first time** (`packages/core/src/runtime.ts`).
`LengthUnit` has reserved `'lines'` since the type was written and no Format had ever used
it — the Thread's `'posts'` case, one medium over. A naming sheet has no clock, so
`tempoWpm` and `tempoSource` are OMITTED, which is the case the `Format` type's own comment
names ("omitted where tempo is meaningless (a tagline)"). The status bar reads
`5 words · 3 lines`: how many candidates are on the table.

**From-scratch creation declared per project type** (`ProjectType.standaloneFormatIds`).
This is the seam the feature needed, and it was broken before the feature arrived — §3.

**The Skim lens as the board.** `previewLenses: ['preview.skim']`, and nothing else was
built. Skim already collapses every section to its role label, its opening line and an
honest word count, which over one-line sections IS "many one-liners side by side, length
beside each" — the roadmap's own words for M14. The browser walkthrough shows it: two rows,
`NAME · Baseet · 1 word` and `TAGLINE · … · 13 words`. A second gallery would have been a
hand-rolled copy of a shipped pattern (ADR 0046), and a surface of its own would have taken
the candidates off the canvas, which is what ADR 0201 backed out.

## Why it is written FOR the Message and not cut FROM it

The brief for this unit said "cut from the Message", and it is not, for a reason the code
gives plainly. `deriveDocumentFromSource` places a source section by ROLE where two Formats
share a role id, and otherwise into the target's first repeatable slot. A naming sheet
shares no role with a Message, so deriving one would drop the Proposition, every Pillar,
every Proof and the Boilerplate paragraph into the `name` slot as name candidates. Nobody
derives a brand name by copying a paragraph, and a menu row that opens onto that is a
promise broken on the page — this pack file's own header rule.

So the sheet is born blank, which is the Short's relation to an episode one medium over
(ADR 0135): related by PRODUCTION, not by derivation. What it takes from the Message it
takes by being in the same project — the proposition is pinned above the work by the promise
strip, the pillars are the same `threads` lane, and clearance notes are Materials linked to
a candidate. **One line overturns it:** add `'format.naming'` to `MESSAGE_FORMAT.repurposeTargets`.

## The seam this unit had to fix first

`Format.standaloneCreation` (ADR 0135) says a Format CAN be born blank. It never said which
kind of JOB offers it, because one Format declared it and one project type existed to be
wrong about. `File ▸ Add document` read every registered Format that declared the
capability, so **a Campaign already offered "Add a Short"** — a video's companion in a job
with no video in it — and the second Format to declare the capability would have put a
campaign's document in a video's File menu. That is exactly the leak CLAUDE.md's
feature-availability rule names.

So the capability is DATA per project type, with one home each: the Format says it can be
born blank, the TYPE says it offers it (`standaloneFormatIds`). The video type names the
Short, the campaign names the naming sheet, and a type that says nothing offers nothing.
`standaloneFormatsFor` intersects the two, so a type can never offer a row the Format
refuses. Verified in the browser: a YouTube project's rows are `Add a Short` alone; a
Campaign's are `Add a Naming sheet` alone.

The library keeps its old behaviour deliberately: with no project open there is no type to
ask, so every Format that declares the capability is listed and every row greys itself with
"Open a project first." A row that does not apply is greyed, never hidden (ADR 0013,
ADR 0047).

## What is deliberately NOT built, and the source that says so

**No pronounceability measure.** The unit was asked for one. Every naming guide found
scores candidates 1–5 on a rubric that includes pronounceability, and the same sources say
what actually catches a pronunciation or spelling failure: say the name aloud to five to
ten people and ask them the next day to recall it and spell it — a test "no scoring
framework catches" (`research/naming-and-tagline-craft.md` §3). A number the studio
invented here would be a verdict with nothing under it, which is ADR 0004's whole subject.
What the studio does instead is what it already does: the writer records that read-aloud
result as a note on the candidate, or as a Material linked to it.

**No trademark database, and no clearance claim.** Clearance is owned by a qualified
attorney; a tool "narrows the field but does not clear the name", and a name that fails
registration is the trade's most expensive mistake (§3 again). The studio holds the
clearance evidence — a search result, a registry printout, an attorney's note — as a
Material linked to the candidate, which is the shipped mechanism and the one the roadmap
row already named.

**No length band, and no verdict on length.** The two published word-counts (most-liked
4.9, most-recalled 3.9) sit in the tagline slot's hint as facts. They are not a band,
because the research under them says length pulls recall and liking in OPPOSITE directions
(§2): a rule a candidate passed or failed would assert something the evidence contradicts.

**No sound-device detection.** The roadmap's own M14 row says the devices are marked BY
HAND with the shipped highlight marks (ADR 0035), and they are: the marks work on this
Format because it is prose. The archived craft pass proposes a detector, marked as its
author's inference; detecting and suggesting is the half this studio does not do.

**No second copy of anything already in flight.** Three mechanisms this deliverable wants
are being built in units that are open right now, and each arrives here as ONE data line
rather than a second implementation — the mistake ADR 0201 backed out. Checks declared per
Format, and the ASA superlative words a tagline claiming "best" should raise, are ADR 0191's
(`Format.checkIds`). A candidate clashing with a term the project spells its own way is ADR
0186's. A candidate carrying the writer's written reason for keeping or setting it aside is
ADR 0194's `Take.name`/`Take.note`, which the Takes panel on this Format is already wired
for. Until they land, this Format runs every check the studio runs, exactly as the
Newsletter, Thread, Article and Message do.

## What this leaves, and to whom

- **A per-candidate CHARACTER count.** Skim reads word counts, and "1 word" is true but
  uninformative for a brand name. The honest readout is characters, and it needs the
  per-slot `'chars'` unit with a `hardCap` that NOW.md §3 already owns as the ad-set unit's
  seam. Adding a second caps module here is what ADR 0201 named as the Ad-Variant Matrix's
  concrete error.
- **"Reading ≈ 0 min" in the status bar.** ADR 0015's two clocks print a reading figure for
  every Format, including one nobody reads end to end. This is a second instance of the
  defect NOW.md already records as unfixed and unowned — the speaking clock and Runtime
  target shown for a Format nobody speaks — and it is recorded rather than fixed here
  because a guess at that seam changes every Format.
- **Phone width.** The desktop walkthrough covers both languages and both themes; adding a
  sheet through the collapsed phone menu was not driven and is not claimed.
- **Arabic naming conventions.** No Arabic-language source on naming or slogan length was
  reachable under this session's network policy. The corpus entry says so and owes a pass.

## The cost, said plainly

A writer opening a naming sheet gets a document with two seeded sections and no instrument
that is unique to naming. Everything they use is a general studio mechanism doing a second
job. If the answer to naming turns out to need a real instrument of its own, this unit
bought a Format and a length unit and nothing else, and the Format is one file to delete.
The bet is the archived plan's: that the difference between one copywriting surface and the
next is a manifest.

## Addendum, 2026-09-05 — the checks this Format declares (ADR 0191)

This unit was written against a `main` where `runChecks` ran one list over every document.
ADR 0191 landed while it waited to merge and made `Format.checkIds` the declaration seam:
a Format now names the checks that run over it, `formatChecks.test.ts` fails any Format
that names none, and the two universal checks — bidi and Arabic — stay out of every list
because they gate themselves on has-Arabic-content rather than on a kind of writing.

**The naming sheet declares the Message's list exactly: every declarable check except
Coverage.** The reason is the Message's own, arrived at from the opposite direction.
Coverage calls a section a stub when its body runs under a quarter of the piece's average
section length, a comparison that means something between comparable stretches of prose.
The Message omits it because its slots are deliberately UNEQUAL — a one-sentence
proposition standing over paragraph-length pillars, which Coverage reports as the one line
the campaign hangs on being too short. A naming sheet omits it because its slots are
deliberately EQUAL and tiny: every section is one line by construction, so the average a
candidate would be measured against is itself a line, and the check would report nothing or
noise depending on which candidate happened to run longest that morning. Same check, same
absence of a comparison to make, opposite shape of writing. (ADR 0214 §2 reaches the same
list for the C6 line sheet, whose sections are one-line for the same reason.)

The other ten all earn their place over a line of copy, and one of them is why this
addendum is more than bookkeeping: the **superlative** check is ADR 0191's own, and a
tagline is the single place in a campaign where "the best" and "the number one" are most
likely to be written and most likely to need substantiating. Before the seam existed this
unit recorded that check as arriving later, as one data line. This is that line.

Nothing else about the sheet changes. No check was written for it, and it still ships no
naming-specific instrument.

### Second note, later the same day — ADR 0186 landed too

The paragraph above under "No second copy of anything already in flight" named three
mechanisms and said that until they landed this Format would run every check the studio
runs. Two of the three have now landed on `main`, and neither needed a line of naming-aware
code:

- **ADR 0191**, the checks-per-format seam and the superlative check — the addendum above.
- **ADR 0186**, a candidate clashing with a term the project spells its own way. It is
  inherited rather than declared: the Campaign type carries a `terms` root node, the
  editor passes the project's own words into `runChecks` for every document it opens, and
  the checks stop speaking about a coined product name because it is a word no stem list
  holds. A naming sheet is where coined words are written, so this is the Format that
  needed it most, and it arrived without this Format being mentioned anywhere in it. That
  is the manifest thesis holding: a naming sheet is a Format record, and the studio's
  mechanisms find it on their own.

ADR 0194's `Take.name`/`Take.note` — a candidate carrying the writer's written reason for
keeping or setting it aside — is on `main` as well, and the Takes panel on this Format is
already wired for it, so the sheet carries reasons with no second mechanism. Every
mechanism M14 asked for is now present, and none of them is a copy.
