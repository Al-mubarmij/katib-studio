# ADR 0214 — The load-bearing line, and its lengths

- **Status:** Accepted Superseded in part by ADR 0250 (2026-09-27): the Skim lens this reads as the board is now the Outline, and `preview.skim` is `preview.outline`. Amended by ADR 0258 (2026-12-26): Caption and Bio leave the Line sheet's Add section menu.
- **Date:** 2026-09-05
- **Numbering:** 0214, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0158 (the Campaign), ADR 0038 (a Format is pack data), ADR 0014
  (one continuous canvas), ADR 0149 (the birth record), ADR 0194 (a Take's name and
  note), ADR 0208 (a slot and its published cap), ADR 0207 (the naming sheet, whose
  shape this follows).
- **Answers:** roadmap C6, the archive's Line/Fragment Bench, and the gap the
  2026-09-05 audit named: the organic social caption had no surface anywhere.
- **Heeds:** ADR 0201, which backed out a copywriting surface for leaving the canvas.

## The three questions

**Does it augment the writer?** Yes. A campaign's positioning line, the words under a
post and a client's bio are each one sentence that every other asset quotes, and each is
rewritten shorter and longer for the places it has to fit. The studio had nowhere to put
any of them. The caption is the plainest case: `deliverable.teaser` requires
`spoken-surface` (`packages/packs/src/deliverableSpecs.ts`), so the one caption the studio
knew how to write belongs to a video's announcement and a campaign got none of it. A
writer now cuts these sentences out of the Message, works each one where the studio's
checks and craft can read it, and keeps its lengths beside it.

**Does it follow the studio's soul?** Yes, and the size of this unit is the argument. It
adds ONE record to a pack and one id to the Message's derive list. No component, no lens,
no surface: the canvas, the Skim board, Findings, the craft instruments, Takes, Cuts,
Versions and the Arabic checks are already shipped and needed no line-specific code. It
scores nothing, generates nothing and verifies no claim, and it takes only the kinds of
line that have no home — §3.

**Is it verified and grounded?** Yes, including where the answer was "then it does not
ship". The surface is transcribed from nothing: it is the prose canvas already there. The
one number a caption slot could have carried is a platform's character limit, and a
verification pass over ten platforms (`research/social-caption-published-limits.md`,
2026-09-05) found that from this studio's sessions only three publish their counting rule
as inspectable source, and none of them is a platform a campaign copywriter writes for. So
the Caption ships with no cap — §4. The shipped behaviour was walked in a real browser in
English and Arabic (`reference/line-sheet-walkthrough-2026-09-05.md`).

## 1. What ships

**One Format, `format.lines`, labelled "Line sheet"** (`packages/packs/src/formats.ts`),
registered like every other and named in `MESSAGE_FORMAT.repurposeTargets`, so
`File ▸ Add document ▸ Add document from Message` offers it beside Newsletter, Article and
Thread. Four roles, `line` · `caption` · `positioning` · `bio`. `positioning` is capped at
one section, the rest are repeatable, and only `line` seeds, so a derived sheet opens on
the words rather than on three placeholders nobody asked for. The other three are given to
a section from the Inspector's Role select, the way a Video script's Sponsor read is.

**`lengthUnit: 'lines'`, and no tempo**, the naming sheet's declaration for the naming
sheet's reason: nobody performs a positioning line, and the `Format` type's own words for
`tempoWpm` are "omitted where tempo is meaningless (a tagline)". The readout for that unit
arrives with ADR 0207 — §5.

**The Skim lens as the board.** `previewLenses: ['preview.skim']` and nothing built. Skim
collapses every section to its role label, its opening line and a word count, which over
one-line sections is the side-by-side read of every line with its length beside it. The
walkthrough shows it in Arabic: `LINE · Proposition · استأجر الأدوات، لا المستودع. · 4 words`.

**Its checks are the Message's list** (ADR 0191, which landed on `main` while this branch
was open): the six writing checks, the writer's constraints, the brief's must-say and
must-not-say terms, and Superlative. Coverage is omitted for a sharper version of the
Message's reason — Coverage calls a section a stub against the document's average section
length, and every section here is one line by design, so a two-word caption beside a bio
would be reported as too short for being exactly what it is. Superlative is declared
because a caption and a positioning line are the shortest and most exposed claims a
campaign makes.

## 2. The canonical line and its lengths are Takes

§2A of the archived pass separates this deliverable from the naming sheet for one stated
reason — "a canonical + length-variants link" — and that link has shipped since N5. A Take
is an alternate of one section with one active, and ADR 0194 gave a Take a name and a note,
so "40 characters, for the profile" and the reason it was chosen are written where the
alternate is. `timelineLanes` therefore declares `takes`, and this Format adds no mechanism
of its own. A second variants mechanism beside Takes is what ADR 0201 backed out one field
over, in `AdField.textLimit`.

The other half of §2A's sentence is "provenance", and that is already built too: a document
derived from the Message carries the birth record ADR 0149 phases 1 and 2 write — which
Message sentence each line came from, in its exact words, and whether it has since moved or
been rewritten.

## 3. What it takes, and what it leaves alone

The bench is the home of the lines with no other home, and only those. Each of these was
checked against the Format that already owns it, because a second home for one word is
what ADR 0039 fails the build over:

| Line | Where it already lives |
|---|---|
| Tagline, slogan | the naming sheet's `tagline` slot (ADR 0207) |
| Email subject line | the Newsletter's `subject` slot |
| Article headline | the Article's `headline` slot |
| Ad headline, description | the ad Formats' own capped slots |
| The campaign's proposition | the Message's `proposition` slot (ADR 0158) |
| The client's standing paragraph | the Message's `boilerplate` slot |

What was left over is the positioning line, the bio and the caption, which §2A names
("Value prop, positioning, boilerplate, bios") minus the two the Message took. The generic
`line` role carries §2A's own remainder, "any other single load-bearing line", and is the
slot a derive lands in.

**And it is CUT from the Message rather than born blank**, which is the opposite of the
naming sheet's answer one Format up, for a reason the placement rule gives plainly.
`deriveDocumentFromSource` puts a source section in the target slot sharing its role, and
everything else in the target's first repeatable slot. For a naming sheet that rule was
wrong: a Boilerplate paragraph is not a name candidate (ADR 0207 §3). Here it is exactly
right — a proposition, a pillar and a proof ARE the sentences the campaign leans on, and
they arrive as Lines with their birth records. So `standaloneCreation` is undeclared and
`repurposeTargets` is empty: nothing is cut FROM a line sheet either, because its lines are
quoted into other assets by the writer, which is not a derivation.

## 4. The Caption ships no cap, and that is the finding

ADR 0208 gave a slot a published cap and `caps.ts` its rule: a number the studio cannot
cite is not a cap. A caption's cap is a platform's, so a verification pass went looking for
platforms' own words (`research/social-caption-published-limits.md`, checked 2026-09-05).
The result, with the environment as the reason:

- **Verified first-hand**, because these three publish the counting rule itself as
  inspectable source: X, 280 weighted units (`twitter/twitter-text` `config/v3.json`, whose
  table also settles that Arabic counts at weight 1); Bluesky, 300 graphemes and 3,000
  UTF-8 bytes, whichever binds first (`bluesky-social/atproto` lexicon); Mastodon, 500
  graphemes (`mastodon/mastodon` `status_length_validator.rb`).
- **Unverified**, because every page that states them is outside this environment's egress
  allowlist and only search summaries remain: Instagram 2,200, LinkedIn 3,000, Facebook
  63,206, TikTok 2,200, Threads 500, Pinterest 500, YouTube 5,000.

The three that are citable are not the three a campaign copywriter writes for, and X's 280
is already the Thread's `cap` — a single X post is a thread of one. Declaring Instagram's
2,200 on the strength of a search snippet would put an uncited wall in front of a writer,
which is the practice ADR 0208 exists to end. So the Caption carries no `cap` and no number
in its hint, and `theLineSheet.test.ts` pins both, including that no hint states a digit —
because a cap in a hint is a cap nothing counts.

**What would change it**: a platform publishing its limit as code, or the owner widening
the egress allowlist so its own help pages can be read. Either is a data change to one
slot.

## 5. Left open on purpose

Both are shared with the naming sheet rather than introduced here, and neither is this
unit's to fix without widening it into two other in-flight branches:

1. **The `lines` readout.** The status bar prints `6 words · 0 min` for a line sheet on
   this branch, because `formatTickerReadout` has no `case 'lines'` until ADR 0207 lands;
   with it, the same document reads `6 words · 2 lines`. Nothing to do here beyond landing
   in the order the queue already has.
2. **"Reading ≈ 0 min" on a sheet of single lines.** The status bar and the Inspector's
   Time row state a reading estimate for every Format that is not a spoken surface. ADR
   0206 removed it for a Format measured in characters, gating on
   `activeFormat?.lengthUnit === 'chars'` (`EditorPage.tsx`, `InspectorTab.tsx`). The
   honest condition is not a list of units but the Format's own declaration: a Format that
   omits `tempoWpm` has said a pace is meaningless for it, and both `lines` Formats do
   omit it. Widening that gate is its own unit, and it improves the naming sheet and the
   ad Formats in the same line.

## Consequences

- A campaign has a document for its load-bearing lines, and the organic caption has a home
  for the first time. Every check, instrument and Arabic pass reads them, because they are
  ordinary prose on the ordinary canvas.
- The studio ships no caption cap. That is a deliberate absence with a dated pass behind it
  rather than an oversight, and the corpus entry is where the next session looks before
  re-buying the search.
- The C6 roadmap row is PR #76's and does not exist on this branch, so it is not ticked
  here; whichever of the two lands second carries the tick.
