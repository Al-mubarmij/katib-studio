# Naming and taglines — what the trade measures, what it refuses to measure, and who clears a name

**Provenance:** claude-opus-5 · main session · 2026-09-05

**Date checked: 2026-09-05.** Written for roadmap M14 (ADR 0207). Two of its four sources
are in this repository already and are transcribed rather than re-bought; the other two are
web searches run on the date above. **The honest limit, stated first: the network policy in
these sessions blocked every page the searches named** — `marketingweek.com`,
`brandingmag.com`, `duocollective.com`, `wikipedia.org` and the rest all refused — so §2 and
§3 below rest on SEARCH-RESULT SUMMARIES, not on pages read end to end. Where a summary is
all there is, this entry says so on the line, and no decision in ADR 0207 rests on a number
it could not corroborate against a second source.

## 1. The deliverables and the sequence — from this repository, already checked

`docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
§2A, whose own sources are Ignyte, The Identity Bureau, Catchword and KickCharge:

| | Length | How it is worked | The risks named |
|---|---|---|---|
| Brand name | one word, sometimes coined | screened, then shortlisted to about three to five finalists against meaning, sound, recall, distinctiveness, pronounceability and scalability | legal and trademark clearance, domain availability, category-cliché avoidance |
| Tagline / slogan | three to seven words | values-driven and memorable, developed ALONGSIDE the name | must survive out of context; must be ownable |

**The load-bearing line for a studio: the trademark and URL check happens AFTER the creative
narrowing, not before it.** The same file's §2.9 records Squadhelp's sequence the same way.
That is why a naming surface that stops on clearance stops at the wrong moment.

`research-2026-08-11-copywriting-craft.md` §D1–D2 carries the craft under it: sound symbolism as
public-domain linguistics (Lexicon Branding's process is proprietary, and the example names
are trademarks — cite, never reuse), and tagline mechanics as generic consolidated craft —
brevity, rhythm, rhyme, alliteration, assonance, contrast. Its own proposed tool shape is
marked `[Inference]` and includes a device HIGHLIGHTER that "detects/suggests". §4 below is
why this studio did not build that half.

## 2. The two published slogan word-counts, and the finding that sits under them

Search-summary sourced, 2026-09-05, pages unreachable:

- A study reported in the **Journal of Business Research** puts the most-LIKED slogans at
  **4.9 words** and the most-RECALLED at **3.9 words**. The archived craft pass states the
  same pair as "≈ 3–4 words most recalled, ≈ 5 most liked", from `duocollective.com` — two
  independent write-ups of the same figures, which is the corroboration this entry has.
- Research from **Bayes Business School with the University of Missouri and the University
  of Arizona** reports the trade-off underneath: the most LIKED slogans are often the least
  MEMORABLE. To be remembered a slogan should be relatively LONG, include the brand name,
  and use rare and concrete words; readers PREFER shorter ones, without the brand name,
  built from frequent and abstract words. (Reported by Marketing Week; the page is blocked
  here, so the institutions and the direction are what this entry vouches for, not any
  number from it.)

**What that means for a tool.** Length pulls recall and liking in OPPOSITE directions, so
there is no single good number and a "band" a candidate passes or fails would be a verdict
the evidence does not support. A word count is a fact worth showing; a target is not.

## 3. Nobody has a way to measure pronounceability — the test is people

Every naming-process guide the 2026-09-05 search surfaced (marketful, Wantbranding,
Inkbot, Spellbrand, Bigeye, Tiepograph, Bizonym) scores candidates on a rubric: 1–5 across
memorability, distinctiveness, pronounceability, scalability, strategic fit. The same
results carry two findings that matter more than the rubrics:

- **What actually surfaces a pronunciation or spelling failure is a person.** Say the name
  aloud to five to ten people, then ask them the next day to recall it and spell it. The
  summaries state plainly that this catches what "no scoring framework catches".
- **Trademark clearance is owned by a qualified attorney**, and a tool "narrows the field
  but does not clear the name". A name perfect on every other dimension but unregistrable
  is worthless, which is why clearance is the expensive mistake and not a feature.

Both are negative findings, and they are the useful ones: they say what a writing studio
must NOT claim to do.

## 4. Found along the way

- The rubric convention is near-universal in the naming trade, which makes ADR 0004's
  no-scores rule a real differentiator here rather than a restriction: every commercial
  naming aid the search returned scores, and one guide says outright that a rubric
  "replaces taste with judgement", with gut feel demoted to a tiebreaker. The studio's
  position is the opposite one and should be stated as a position.
- The archived deliverables pass already contains the pack thesis this entry's feature was
  built on: "the difference between 'a naming studio' and 'a microcopy grid' is a manifest,
  not a codebase."
- `docs/studio/research/copywriting-studio-features.md` (checked 2026-09-03) records that
  headline tools in the wild are "mostly scored verdicts" — the same finding one deliverable
  over, which makes this a family trait rather than a naming quirk.

## 5. What this entry does NOT establish

- No number here is a cap, a target or a threshold, and none was used as one.
- Nothing was verified about ARABIC naming or Arabic slogan length: no Arabic-language
  source was reachable, and the searches were English. A future pass owes that.
- Sound-device DETECTION (alliteration, rhyme, meter) was not researched for feasibility,
  because ADR 0207 does not build it: the roadmap's own M14 row says the devices are marked
  BY HAND with the shipped highlight marks.
