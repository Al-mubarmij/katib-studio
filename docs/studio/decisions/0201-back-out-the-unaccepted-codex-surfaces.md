# ADR 0201 — Two surfaces go back, and what a rebuild owes

- **Status:** Accepted
- **Date:** 2026-09-05
- **Numbering:** 0201, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Reverts:** ADR 0199 (the Library redesign) and ADR 0200 (the Ad-Variant Matrix).
  Both records stay on disk, marked, with a dated note of their own.
- **Leaves standing:** the PWA storage acceptance correction merged the same morning.

## What happened

On 2026-09-05 three units written outside this repository's own sessions were merged
to `main` at the owner's request, and `app.katibstudio.com` rebuilt from them. The
owner read the live site and reported that the work did not follow the rules, was not
grounded, ignored the project-type instructions, added nothing that augments the
writer, and was inconsistent.

The audit that follows checked each unit against the studio's own decision rule and
against CLAUDE.md. One unit passes and stays. Two go back.

## What was done right, so nobody re-litigates it

The mechanical guards were all honoured, and the full gate was green on `main` at
`f5b76e1`: typecheck, 1,470 core tests, 2,590 studio tests, lint, build, all
seventeen size budgets under ceiling, and the Feature Register. Both ADR numbers were
claimed on the ledger before their ADRs were written, in the order ADR 0185 requires
(0199 claimed 10:11, written 10:23; 0200 claimed 10:24, written 10:49). The corpus
entry carries a Provenance line (ADR 0159). `.size-limit.json` was not touched.

The Ad-Variant Matrix's research pass is real work: primary Google Ads help, the
Microsoft `ResponsiveSearchAd` and `AssetLink` API contracts, and Meta's own SDK,
each with the date it was checked and an honest account of what could not be
reached. It is KEPT at `research/ad-variant-matrix-platforms.md`. A rebuild starts
from it (CLAUDE.md, "Research once, keep it").

This ADR is not about care. It is about the three questions.

## The Ad-Variant Matrix (ADR 0200)

**Does it augment the writer? No.** `AD_MATRIX_PROJECT_TYPE` seeds three documents —
Google, Microsoft, Meta — and declares `previewLenses: []`, `shipPresets: []`,
`methodTags: []` and `repurposeTargets: []`. Nothing derives from anything. There is
no Message: the Campaign's Proposition, Pillar and Proof (ADR 0158) are the thing every
asset is supposed to be cut from, and this type does not carry one, though it borrows
the Campaign's brief profile. A writer opening it gets three unrelated empty forms and
must retype the same claim into each. That is what the ad platforms already ship. The
studio's own promise is the opposite: write once, derive the rest.

**Does it follow the studio's soul? No.** `editorSurface: 'grid'` takes these formats
off the single continuous ProseMirror canvas that ADR 0014 makes law and CLAUDE.md
names as one of two standing facts, and puts native `input` and `textarea` fields in
the centre instead. The justification is that `'grid'` "already exists in the core
editor-surface vocabulary" — it existed as a member of a type union that no Format had
ever declared and nothing had ever rendered. Replacing the canvas for a whole project
type is a change to ADR 0014, and it needs an ADR that supersedes ADR 0014. What
leaves with the canvas is the point: Findings, the craft instruments (ADR 0187), Names
and terms (ADR 0186), and the Arabic checks (ADR 0171) all read prose. An ad written
in Katib Studio therefore receives none of the studio's craft, in the one family the
owner named as the wedge.

**Is it verified and grounded? Partly, and it was overruled where it counted.** The
grounding pass this unit commissioned says three things the implementation went past:
that a full grid "is unnecessary to deliver the writing task" and "if built, needs its
own demonstrated form and accessibility implementation rather than a declared precedent
by analogy"; that the character-slot work should be reused "through a dependency" and
"do not copy its implementation into a competing caps module"; and that no browser was
used. `AdField.textLimit` is the competing caps module, standing beside the unmerged
character-slots unit. `AdVariantMatrix.tsx`'s `Precedent:` line cites that same entry,
which declines to be the precedent for what was built.

Three smaller things, each its own rule. Feature availability arrived as a derived
boolean, `proseLensesAvailable = activeFormat?.adProfile === undefined`, rather than as
pack data at the seam that already gates its neighbours, and the comment directly above
it still reads "Focus, Skim and Coverage carry no condition". The Meta profile ships
with no verified limit on any text field, sourced from a Python SDK file, so a matrix
whose subject is fitting copy to a platform's room says nothing about Meta's room. And
`Format.timelineLanes: ['takes']` was copied onto all three ad formats; a printed ad
has no takes.

## The Library redesign (ADR 0199)

**Does it augment the writer? Unproven, and unprovable as merged.** The change is
presentation. Its own ADR says "the PR must remain a draft while that check is
unavailable", and the NOW entry it wrote says "this is not visually accepted yet". It
was merged and served to the live site with the look-pass never done. A presentation
change that nobody has looked at is not finished, whatever its tests say; the 107
passing cases prove DOM and behaviour, which is what the ADR itself says they prove.

**Does it follow the studio's soul? No.** The stacked launch composition it replaced —
the name on top, the symbol below it at the name's width — is the owner's own, ruled
directly on 2026-08-31 and recorded as such in the comment the change deleted. In its
place the ADR, NOW.md and roadmap.md each assert that "the owner retired the stacked
launch composition", with no date, no message and no evidence. CLAUDE.md's owner-decision
rule runs the other way: check where a divergence came from before touching anything,
and record a real owner decision as a dated note carrying what was said. Nothing is
asserted on the owner's behalf. The product name also moved from `w-stamp w-stamp--accent`
to `w-card-title`, the class the "Projects" section label wears, so the studio's identity
now sits at the weight of a list heading.

**Is it verified and grounded? No.** It declares ADR 0138, ADR 0141 and ADR 0152
superseded and touches none of them, so three live records describe a front door the app
no longer has — the precise failure the owner-decision rule exists to stop, since the next
session reads ADR 0152 and "fixes" the app back. `LibraryPage.tsx` keeps its old head
comment describing text-only cards, Heydon Pickering's card pattern and the card-grid
launcher survey, directly under a new comment saying the card grid is gone, so the file
documents two front doors. The `trash-card` classes survive on a surface with no cards.

## What a rebuild owes

The Ad-Variant Matrix belongs in the studio. The archive plan puts it among the eight
copywriting packs sitting **over the shared Campaign core**, not beside it as a rival
project type. The rebuild is therefore a deliverable of a Campaign: the Message is
written once, and headlines, descriptions and Meta copy are cut from its Proposition,
Pillars and Proof, on the prose canvas, with the studio's checks and craft reading them
like any other writing, and with the platform's room shown against the writing rather
than replacing it. Availability is declared in pack data per project type. The caps come
from the one character-slot mechanism, once it lands. The form is transcribed from a real
product's screen that somebody looked at.

NOW.md §3 already named that route before this unit ran, and named it as the reason an
ad set was not built with the Campaign: "an ad set is only real once its slots carry the
platform's published caps", which needs "the destination profile generalised past
YouTube, and a `chars` length unit with a `hardCap`". The seams were written down. The
unit went around them.

The Library may well need to change; the owner may have asked for exactly this. The
rebuild carries the owner's actual words with their date, writes the supersession into
ADR 0138, ADR 0141 and ADR 0152, and does not land before somebody has opened it at
phone width in both themes with a long Arabic name in it.

## What this costs, said plainly

`app.katibstudio.com` loses the Ad-Variant Matrix project type on merge. Any project of
that type created since 07:31 today keeps its text — the assets are ordinary sections —
but its documents no longer resolve a format and fall back. The Library returns to the
card grid the owner has been looking at all week. The PWA acceptance fix stays.

## Numbering

0201 is the ledger's next number, taken with `pnpm run studio:adr-claim` from this
unit's branch before this file existed (ADR 0185: highest plus one, never a gap).
ADRs 0199 and 0200 keep their numbers; a reverted decision is still a decision, and
releasing the numbers would let a later unit reuse them and hide this turn.
