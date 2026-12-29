# ADR 0191 — Checks are declared per Format, and copy's own checks arrive

- **Status:** Accepted. Which pages a Must say line is asked of is ADR 0259 point 6 since 2026-12-29: §2 below, last paragraph.
- **Date:** 2026-09-04
- **Numbering:** 0191, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Authority:** the owner asked on 2026-09-04 whether the Campaign is "only this
  message", and roadmap row **M10 · Mandatories and disclosure as a plain check** —
  pain 10 in `reference/copywriting-studio/01-pains-and-answers.md`, whose "to build"
  line names seam 2 of `02-feature-map.md` §5: *checks declared per format, with a
  finder that reads a brief field. Today `runChecks` runs one list for every document.*
- **Grounding:** [`research/forbidden-and-required-terms-in-writing-tools.md`](../research/forbidden-and-required-terms-in-writing-tools.md)
  and [`research/superlative-and-unsupported-claims.md`](../research/superlative-and-unsupported-claims.md),
  both 2026-09-04, reusing the corpus's existing
  [`sourcing-disclosure-and-material-facts.md`](../research/sourcing-disclosure-and-material-facts.md)
  and [`copywriting-deliverables-and-tools.md`](../research/copywriting-deliverables-and-tools.md)
  rather than re-deriving them.
- **Builds on:** ADR 0002 (a Format is data), ADR 0004 (no score, no verdict), ADR 0013
  (one fact, one home), ADR 0026 (the brief's fields as data), ADR 0158 (the Campaign),
  ADR 0163 and ADR 0171 (what the checks can and cannot read in Arabic), ADR 0169 (the
  Format is where a capability is declared). Reverses nothing.

## The three questions this was decided against

**Does it augment the writer?** A client's brief says two things the copy has to obey: a
line that must run, and a claim that may never. Today the writer holds both in their head
across every asset in the job, and pain 10 is what that costs — "a must-say phrase missing
from one asset, a must-not-say word present in another". The studio already reads a
manuscript and says what it noticed; this gives it the writer's OWN terms to notice.

**Does it follow the studio's soul and purpose?** Two of the studio's laws decided the
shape. A capability that belongs to some kinds of writing and not others is DATA saying
which kinds carry it, never a wire into every document (CLAUDE.md's feature-availability
rule). And a finding is a plain observation: "this word is here", "this line is not" —
never a grade, never blocking, never a modal (ADR 0004). Both checks sit in the Findings
list beside every other observation, and either can be ignored.

**Is it verified and grounded?** The mandatories half is grounded in what real tools
actually ship, and the superlative half is grounded in a NEGATIVE finding that changed
what got built — see §4, which states plainly what evidence stands behind the five words
and what does not.

## 1. The Format declares which checks run over it

`runChecks` ran ONE list over every document, whatever it was. That is the hardcoding the
feature-availability rule names, and it was not hypothetical: without it, a check reading a
client's must-say terms would fire on a video script, and a check about advertising claims
would fire on a documentary.

So `Format.checkIds` (`packages/core/src/types.ts`) — the same optional shape, and the same
reading, as `deliverableSetIds` and `packagingProfileIds` beside it: absent means this
Format declares none. Every Format the studio ships declares its list, and
`apps/studio/src/app/formatChecks.test.ts` fails the build when one does not, when one
declares an id that is not declarable, and when a check sits in the engine that no Format
reaches.

**Two checks are deliberately NOT declarable**, and this is the half of the rule that is
easy to get wrong. Bidi and Arabic hygiene gate themselves, paragraph by paragraph, on
whether the paragraph is Arabic — and that condition has nothing to do with what kind of
writing this is. An Arabic paragraph in a video script is exactly as bidi-hazardous as one
in an advert. Naming them per Format would be gating a universal capability on the wrong
thing, which is the same rule read from its other side: gate on the REAL condition, not on
nothing and not on something adjacent. `DECLARABLE_CHECKS` and `UNIVERSAL_CHECKS` in
`checks.ts` are the two halves, and the guard holds them apart.

**The seam paid for itself the day it landed.** Coverage calls a section a stub when its
body is under a quarter of the piece's average section length. Between comparable stretches
of prose that comparison means something. Between the slots of a message hierarchy it does
not: a one-sentence Proposition is SUPPOSED to stand above paragraph-length Pillars, and
the moment the pillars average about four times the proposition, Coverage reported the one
line the whole job hangs on as too short. The Message now declares every check a written
Format declares EXCEPT Coverage, and `formatChecks.test.ts` writes that document out and
shows both halves: that Coverage would fire, and that it does not.

The honest cost: Coverage is one check doing two jobs, and the empty-section half would
still have been useful on a Message. Splitting it is not this unit's. A Message has four
slots, which is few enough to see empty at a glance.

## 2. The brief holds the terms, and the profile says which field is which

The campaign brief shipped with ONE field, "Must say, must not say" (ADR 0158). Nothing
read it, so one box was fine. A check reading it is not fine: it would have to guess which
half a line belongs to, and both ways of guessing are bad — invent a syntax the writer has
to learn, or be wrong.

So the field is two: `mandatories` keeps its id and becomes **Must say**, and
**Must not say** arrives beside it. The id does not move because an id is the key the
writer's text is stored under (`briefProfiles.ts`'s own rule), so what a writer has already
typed stays exactly where it was and the new box arrives empty.

**Said plainly, because the grounding pass checked:** the trade bundles mandatories into
ONE brief field, and no brief template found publishes this split. What IS published is the
split on the CHECKING side — memoQ, Trados, Xbench and Verifika all ship a forbidden-term
pass separate from any required-term pass, because a blacklist scan and an absence test are
two different tests. The two fields are this studio's move, made to feed those two tests,
and this paragraph exists so nobody later reads them as a transcription of somebody's brief.

**Which field is which is declared by the brief profile**, not known by the engine:
`BriefProfile.mustSayFieldId` and `mustNotSayFieldId`, the same seam `promiseFieldId` and
`storySpineFieldId` already use. Core's `runChecks` takes plain words, never a `Brief` — a
check has no business knowing what a brief is. The video's profile declares neither field,
so both checks are silent in a video job, and the day a video brief asks for a sponsor's
required line the check works with no code touched.

**One line per term, and no syntax to learn.** `briefTerms` reads a line as a term, drops a
blank one, and strips a leading `-`, `•` or `1.` because that is what people type in a text
box. Nothing else is parsed: no marker that flips a line to must-NOT-say (there is a second
field for that), no quoting, no wildcards.

**A line is asked of the pieces that owe it** (ADR 0259 point 6). A brief profile may name the kinds of piece it asks
(`BriefProfile.mustSayKinds`), and a Format which kind it is (`Format.piece`). In a Campaign a page owes every line, an
email, an ad and a post those ticked for them at the line's end, and every piece only the lines in a language it has words
in. The caller hands `runChecks` the lines this page owes, so the check itself still takes plain words. A profile that
names no kinds asks every page for every line. A fact's condition is asked by the same check, on any page that says the
fact.

## 3. What the two checks say, and in which languages

**Must say** is the one document-level observation in this engine. Absence has no place in
the text to point at, so the finding points at the brief that asks for it — pseudo-section
`brief:must-say`, the device the Packaging checks already use, and clicking the row opens
the Brief, which is the one place the answer is. Per document, not per job, because that is
the pain: eight assets missing the same line is eight findings, and each is true. A heading
counts as the document saying it.

**Must not say** is the ordinary shape: one finding per occurrence, in the section it is
in, with the words around it, in reading order.

**Both read Arabic and English equally**, and get it for free: the terms go through
`normalize` and `phraseSpans`, the matcher ADR 0171 taught to read Arabic, so a term written
without its proclitic still matches the copy that carries one and diacritics inside a word
do not hide it. This is the language-equality law holding without a second implementation,
because the terms are the WRITER's own words in whichever script they wrote them.

## 4. Superlatives — and the negative finding that shaped it

The feature map asked for "vague superlatives". The discovery pass went looking for the
authority behind that phrase and found the useful answer: **nobody publishes a list.** The
FTC, the US NAD, the UK ASA and CAP Code, the EU's UCPD, the UAE's National Media Council,
Saudi Arabia's regulators and Egypt's consumer-protection law all state a PRINCIPLE — a
superlative is actionable when a reader would take it as an objective, measurable claim, and
puffery when they would not, so the same word is either depending on what stands around it.
The EU's Annex I is a real 31-item blacklist and it blacklists deceptive PRACTICES, never
vocabulary. The FTC's Green Guides are the one confirmed enumeration anywhere and they cover
environmental terms only.

So the list is not derived from a rule. It is the set of terms ONE regulator has thought
worth its own guidance page: the UK ASA/CAP publishes named pages for **Best**, **No. 1**,
**Leading**, **Premier** and **Best-selling**, and those five are exactly what ships.
Nothing was added to round it out — "world-class", "revolutionary" and "unrivalled" are the
obvious next words and not one of them is published by anybody, which is the line between a
craft heuristic and an invention. The ASA's sixth page, "Parity and top parity", names a
SHAPE of claim rather than a word, so there is nothing to match on.

**What that evidence is worth, stated rather than implied.** This environment's network
policy blocks `asa.org.uk` outright, so those pages are known through search results and
were not read first-hand; the corpus entry says so at its head. That is exactly why the
finding says only what it can see — `The superlative "best" appears in "Opening".` — and
never what a regulator would make of it. A check that quoted guidance nobody in this
repository has read would be inventing the one thing it exists to avoid.

**Arabic is honestly silent here**, and the panel says so. The same pass searched in Arabic
and across the Gulf and Egyptian regulators for an enumeration or a parallel doctrine of
puffery, and found the international principle restated in Arabic statute and nothing else.
`ARABIC_SUPERLATIVES` is empty on purpose and must never be filled by translating the
English five — the identical refusal `ARABIC_CLICHES` and `ARABIC_FILTER_WORDS` already
carry (ADR 0171). Superlatives joins the Findings panel's standing line naming the checks
that read English only, so an Arabic writer meets a stated silence rather than a clean pass.

Superlatives is declared by the Message, the Newsletter, the Thread and the Article, and not
by the two video Formats. The three written Formats belong to two job kinds since ADR 0158,
and both of them are writing that makes claims to a reader — a Format carries what its
writing needs, not what the project it happens to sit in is called.

## 5. What is NOT built, and why

- **The coverage bar's mandatories column.** M10's second half is a column on a bar that
  reads a WHOLE JOB, and no check in this studio has ever seen more than one document.
  That is M1's cross-document seam, listed in `02-feature-map.md` §5 as one of the three
  things copy needs that cross documents for the first time. Building half of it here
  would be building it wrong. The roadmap row records what shipped and what is left.
- **Number consistency between the Message and its assets.** Cross-document, for the same
  reason, and the bilingual pair check beside it is M11's. The within-document Numbers
  check is unchanged.
- **Composing a disclosure line automatically.** Pain 10 names a sponsored line without its
  disclosure. Today a required disclosure IS servable: it is a must-say line, which is what
  the brief field's own placeholder asks for. Composing it from sponsor fields, the way
  YouTube packaging does (ADR 0080), needs a destination profile the Campaign's Formats do
  not have — seam 1, and the next unit's.
- **A fix button on either check.** ADR 0176 is in flight and adds fixes to findings; a
  must-say line has no place to be inserted, and a must-not-say term has no replacement the
  studio could know. Both are honestly Ignore-only.

## Honest limits

- The superlative list is five words and will over- and under-report, exactly as Filler
  does. One light rule takes out the commonest verb reading of "leading" ("leading to") and
  nothing more; "Premier" in a proper noun will be reported.
- The Message loses the empty-section half of Coverage along with the stub half (§1).
- `briefTerms` matches a term as written. A must-say line the writer paraphrased in the copy
  reads as missing, which is the right answer for a legal line and the wrong one for a loose
  requirement. Nothing here guesses.
- The guard proves every Format declares a list. Only a person reading the list beside the
  writing can say the list is the right one.

## The record this moves

`roadmap.md` M10, `NOW.md` §2, the Feature Register row for the checks engine, and
`reference/copy-checks-walkthrough-2026-09-04.md` (the browser pass). Two oversized rows in
`research/INDEX.md` moved verbatim into their own entries in the same commit — the index is
one line per entry by its own rule and its byte budget was two rows from failing.
