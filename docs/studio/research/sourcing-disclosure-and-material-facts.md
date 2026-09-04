# Sourcing, disclosure, and honest material facts — the real standards behind Phase 5

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P5. FTC sponsorship/endorsement disclosure (16 CFR 255.5 + .com Disclosures), DACS archival description, First Draft News' five pillars, DAM rights/expiry practice, and the archival "unknown provenance" label. Checked 2026-08-22.

**Why this entry exists.** Grounding Phase 5 ("sourcing & disclosure" — sponsor/funding
disclosure, a claim bound to its caveat, a Materials rights & expiry tracker, richer
honest material facts, an unknown-provenance label) needed real, citable precedent for
five ideas the corpus did not yet carry: what a creator disclosure statement actually
says, how a caveat stays bound to a claim in professional practice, how archives record
where a source came from and what limits it carries, how digital-asset-management tools
track a licence's expiry, and what a real institution calls a source whose origin is not
known. Checked 2026-08-22, for `reference/p5-grounding-2026-08-22.md`.

## 1. Sponsor/funding disclosure — the FTC's own rule, and YouTube's own control

**16 CFR 255.5** (Disclosure of material connections): a disclosure is required whenever
a connection between the endorser and the seller "might materially affect the weight or
credibility of the endorsement" and is not already obvious to the audience. Plain words —
"sponsored," "ad," "paid partnership" — conspicuous, never buried in a long caption.
Source: [16 CFR 255.5, eCFR](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255/section-255.5).
Checked 2026-08-22.

**YouTube's own shipped control**: a creator ticks "includes paid promotion" in the video
details; YouTube then shows an automatic on-screen disclosure banner for the first several
seconds of playback. This is DATA the studio already cites by name —
`packagingProfiles.ts`'s `paidPromotionNote`: *"If the video is sponsored, YouTube asks
you to tick 'paid promotion' in the upload details. That is separate from what you write
here."* Sources: [YouTube Help — Add paid product placements, sponsorships & endorsements](https://support.google.com/youtube/answer/154235),
[YouTube Blog — A new, optional feature for paid promotion disclosure](https://blog.youtube/news-and-events/a-new-optional-feature-for-paid/).
Checked 2026-08-22. **Verdict: confirmed, and already partly cited in-code** — the studio's
own FTC note (ADR 0024/0026) is the correct citation; what it lacks is a way to COMPOSE the
disclosure line from structured facts (who funded/supplied/restricted) rather than one
fixed sentence.

## 2. Binding a caveat to a claim — the FTC's proximity rule

**FTC ".com Disclosures" (2013)**: a disclosure must be placed "as close as possible to
the triggering claim," and — the load-bearing detail for PUB-008 — if the claim moves (a
dynamic page, a re-ordered ad), the disclosure has to move with it; a disclosure separated
from its claim by intervening text, graphics or a click is not "clear and conspicuous."
Source: [FTC — .com Disclosures: How to Make Effective Disclosures in Digital Advertising (2013)](https://www.ftc.gov/system/files/documents/plain-language/bus41-dot-com-disclosures-information-about-online-advertising.pdf).
Checked 2026-08-22. **This is the real-world statement of "a caveat can't be dropped when
a line is trimmed"** — the regulator's own reasoning is the same failure mode PUB-008
names, just for a different medium (a shifting web page vs. a trimmed script line).

**A structurally close but not load-bearing second precedent**: schema.org's
`ClaimReview` binds a `claimReviewed` sentence permanently to a `reviewRating` via
`itemReviewed` — a real, deployed (Google-recognized) mechanism for keeping a claim and
metadata about it as one inseparable unit. Source: [schema.org — ClaimReview](https://schema.org/ClaimReview),
[Google Search Central — Fact Check (ClaimReview) Markup](https://developers.google.com/search/docs/appearance/structured-data/factcheck).
Checked 2026-08-22. **Corroborating only** — `ClaimReview` binds a claim to a third
party's VERDICT about it, which is exactly the credibility-scoring shape ADR 0004 forbids;
it is cited here only for the "claim + bound metadata, one unit" structure, not as a model
to copy for the rating half.

## 3. Archival practice for "how was this acquired, and what limits it" — DACS

**DACS** (Describing Archives: A Content Standard, the Society of American Archivists'
own standard, the US implementation of ISAD(G)) names exactly the facts INTEL-002 asks
for, as separate, named, required-or-added-value elements:

- **Acquisition** — "the source(s) from which the materials being described were
  acquired, the date(s) of acquisition, and the method of acquisition" (a required-context
  sibling element, **Immediate Source of Acquisition**, is written in practice as "Gift of
  [Name], [date]" / "Purchased from [Name], [date]").
- **Scope and Content** (required) — what the material actually covers, so a reader can
  judge its relevance without reading all of it.
- **Conditions Governing Access** (required) — restrictions from the donor, the
  repository, or a statute.
- **Physical Access** / **Technical Access** (added-value) — a physical or technical
  barrier to using the material (a location, a required piece of equipment).

Sources: [DACS 4.1 — Conditions Governing Access](https://saa-ts-dacs.github.io/dacs/06_part_I/05_chapter_04/01_conditions_governing_access.html),
[DACS 4.2/4.3 — Physical/Technical Access](https://saa-ts-dacs.github.io/dacs/06_part_I/05_chapter_04/02_physical_access.html),
[DACS 3.1 — Scope and Content](https://saa-ts-dacs.github.io/dacs/06_part_I/04_chapter_03/01_scope_and_content.html),
[UF Libraries — Finding Aid Notes](https://guides.uflib.ufl.edu/archivalprocessing/notes).
Checked 2026-08-22. **Verdict: confirmed, directly maps.** "How acquired" = DACS
Acquisition; "access limits" = DACS Conditions/Physical/Technical Access. Every one is a
plain, writer-authored FACT — DACS never scores a collection's trustworthiness, matching
ADR 0004 exactly.

## 4. "Named unknowns" — First Draft News' five pillars

**First Draft News** (the journalism-verification methodology, funded by the Google News
Initiative, used across newsroom training) names five pillars for checking a piece of
online material: **Provenance** (is this the original?), **Source** (who made/captured
it?), **Date**, **Location**, **Motivation**. The point of the framework is not that a
journalist always answers all five — it is that a verifier NAMES which pillars are known
and which are not, rather than presenting an unexamined item as equally solid across all
five. Source: [First Draft News — Verifying Online Information](https://firstdraftnews.org/long-form-article/verifying-online-information/).
The **BBC's UGC Hub** runs the same five questions in practice (source, date, location
corroboration) before content airs. Source: [ijnet — The BBC's best practices for verifying user-generated content](https://ijnet.org/en/story/bbcs-best-practices-verifying-user-generated-content).
Checked 2026-08-22. **Verdict: confirmed as the naming precedent for "unknowns," refuted
as a thing to build wholesale** — the studio does not VERIFY (that is Deewan's job, out of
scope here); what this licenses is a small, honest, writer-declared field per pillar
("how I got this" / "when" / "where" / "what I don't know"), never an automated check or a
verification workflow.

## 5. Rights & expiry tracking — digital asset management

Stock-footage and DAM (digital asset management) systems carry a **licence type,
licensor/source, acquisition date, expiration date, permitted channels, territorial
restrictions, and attribution requirements** per asset, and flag or hide an asset once its
expiration date passes. Source: [Aprimo — How to Manage Digital Rights and Usage
Expiration in DAM](https://www.aprimo.com/blog/manage-digital-rights-usage-expiration-dam),
[Orange Logic — Asset Usage Rights Management](https://www.orangelogic.com/usage-rights-in-digital-asset-management).
Checked 2026-08-22. **Verdict: confirmed, directly maps to ROOM-019** — the studio's old
free-text `rights` field (cut by A4) was ONE unstructured line; a real DAM's shape is a
short, NAMED set of facts (what licence, from whom, until when), still plain and
writer-declared (never a machine-readable licence a workflow enforces — the studio checks
nothing, per ADR 0026's own original refusal), with an expiry DATE specifically being the
one fact worth a field of its own (a plain date the writer can compare against "today,"
never a countdown or an automatic block).

## 6. Unknown provenance — the real archival term

Archives have a real, named way to say "we don't know where this came from," short of
inventing a fact: an unidentified creator/collector is recorded as **"Private Collection"**
(name withheld or unknown) or **"Unidentified [Dealer/Creator]"**; an item with no clear
individual origin, gathered from many places, is filed as an **"artificial collection"**
rather than assigned a false single provenance. Source: [Saint Louis Art Museum — Provenance Research, Keywords & Terminology](https://research.slam.org/provenance/keywords),
[SAA Dictionary of Archives Terminology — provenance](https://dictionary.archivists.org/entry/provenance.html).
Checked 2026-08-22. **Verdict: confirmed** — "unknown provenance" is a real, named,
honest STATE a real institution records, not a gap it hides; it corroborates CORE-013's
whole premise (state the unknown plainly, do not fabricate or silently omit it).

## Found along the way

- **The studio's own `MaterialPassageLink.material.quote`** (`document.ts:250-252`,
  `textRange.ts:6-14`) already IS a verbatim, machine-captured excerpt of a Material's
  body, already shown in the Materials pane ("In this source," `MaterialReader.tsx:345`),
  already carrying an honest attached/detached state (`MaterialReader.tsx:355`, ADR 0019).
  This was found while tracing A4's consequences (see `p5-grounding-2026-08-22.md`), not
  while researching Phase 5's own five items, and is the single most load-bearing find of
  this pass — it answers, with evidence, the standing worry that cutting the free-text
  `quotation` field kills the ADR 0052 quote-card pull for good.
- **`derivedDocument.ts:43-55`'s own comment** — "an anchored record copied onto words in
  another document would anchor at nothing" — is the architectural reason NONE of the
  studio's existing anchored-record kinds (comments, screen notes, shot rows,
  do-not-translate) survive N9's repurpose (`File ▸ New from Script`). This is a direct
  hazard for PUB-008 if its caveat is built as a seventh anchored kind: the caveat would
  silently NOT travel into a repurposed Thread/Newsletter/Article, which is close to the
  exact failure PUB-008 exists to prevent. Flagged in the grounding spec as a design fork,
  not resolved here.
- **DACS's "Immediate Source of Acquisition" written form** ("Gift of X, date" /
  "Purchased from X, date") is a plain-English TEMPLATE, not a controlled vocabulary — a
  useful placeholder/example string for whatever field the build gives "how this was
  acquired," matching the studio's own placeholder convention (a quiet example, never
  text a writer could mistake for their own, `briefProfiles.ts`'s own stated rule).
