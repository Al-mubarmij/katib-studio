# ADR 0213 — A campaign has deliverables of its own, and the profile says what a kind does not have

- **Status:** Accepted
- **Date:** 2026-09-05
- **Extends:** ADR 0025 (the deliverable set as pack data), ADR 0002 (formats and packs are
  data), ADR 0169 (a node is offered when what it needs and what the Format is meet).
  It corrects one recorded absence in ADR 0158 (the Campaign declaring no deliverables
  profile) and unblocks the writer-facing half of ADR 0203 for a Campaign.
- **Authority:** the owner's decision rule, 2026-09-04: "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?"
- **Numbering:** 0213, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it. The numbers below it that look free are
  other threads' claims, taken the same way on the same day.

## The three questions

**Does it augment the user?** Yes, and it removes something a copywriter could not do at
all. A Campaign's Deliverables button was greyed, with the reason "This kind of project has
no deliverables to derive." Everything a campaign derives from its Message hangs off that
view, and the first of them is the second language: a writer working in Arabic and English
— the studio's own first case — could write the Arabic of a video script and not of a copy
job. The same absence emptied the Hand-off view's delivery-language picker, which reads its
list off the profile, so a campaign's deck could only be handed over in English.

**Does it follow the studio's soul and purpose?** Yes, and it is the rule the studio
already states, applied where it had not been: feature availability is DATA per project
type (CLAUDE.md, sharpening ADR 0002). The Campaign now declares its own profile with the
one thing a copy job derives, and declines every field that belongs to a shoot. Nothing is
borrowed from the video and nothing is invented: a campaign is not offered a shot list
because it declares none, not because a component checks which type it is.

**Is it verified and grounded?** Yes. The gap is `CAMPAIGN_PROJECT_TYPE`'s missing
`deliverablesProfileId` (`packages/packs/src/projectTypes.ts`), the greyed reason is
`NO_DELIVERABLES_WHY` in `apps/studio/src/shared/commandFacts.ts:47`, and the empty picker
is `PublishView.tsx:211`'s `deliverablesProfile?.languages ?? []`. What a copy deck holds
is the practitioner sources already in the corpus, read through
`reference/copywriting-studio/03-copy-deck-and-hand-off.md` §1. Two tests in a real
Chromium show the page opening on a Campaign, the Arabic typed there resolving to
`direction: rtl` under the LTR chrome, the deck's Arabic delivery language, and the
YouTube type's own page listing its nine nodes in the order it always did.

## The change

**One: the video-shaped half of `DeliverablesProfile` is optional.** The profile required
every kind of production to answer questions about a shoot — shot columns, a shot-list
note, footage types, delivery marks, screen-note specs, a default graphic hold, caption
norms, short columns and a short frame. A campaign has honest answers to none of them, and
declaring empties would have been a shot list with no columns rather than no shot list.
Required now: `id`, `label`, `nodes`, and the `languages` those nodes are written in with
the Arabic register and numeral options that ride with a language. A studio whose first law
is that both languages are one writer's work (ADR 0183) has no production kind that answers
"none" to which languages it writes in.

**Two: the optional fields are PAIRED with the nodes that read them.** `NODE_DATA_NEEDS` in
`deliverableSpecs.ts` says which data each node needs; `profileDataGaps` reports what a
profile declares and does not carry; `apps/studio/src/app/deliverablesProfileData.test.ts`
fails the build for any registered profile with a gap, and proves the guard can fail. So
"optional" never becomes a node with nothing behind it — the same posture ADR 0169 took for
a node whose Format cannot carry it.

**Three: the Campaign declares `deliverables.campaign`,** with one node, Translations, and
no `requires` on it: the Message and every asset cut from it are handed over in the
languages the campaign runs in. The language list, the Arabic registers and the numeral
families are the same arrays the video profile reads (`WRITTEN_LANGUAGES` and its two
neighbours), shared rather than copied — which language a campaign runs in is not a fact
about video, and two copies would drift.

**Four: what absence looks like has one home.** `NO_SHOT_COLUMNS`, `NO_SHORT_COLUMNS` and
`NO_CAPTION_NORMS` are the empty headings and zero norms `exportLabels.ts` already used for
a project type with no profile at all (ADR 0158); they moved into the packs and both paths
read them. A table drawn with a visibly blank heading is honest; one quietly labelled
"Footage type" for a copy job is not.

`LONG_VIDEO_DELIVERABLES_PROFILE` is now `satisfies DeliverablesProfile` rather than
annotated, so the Help pages that read the constant by name still read its fields as
present. Its contents did not change.

## What the Campaign deliberately does NOT declare

- **No editor handoff node.** A campaign's hand off is the deck — one folder per document,
  `publish.campaign` (ADR 0158) — and a second read-only page beside it would be a second
  home for one fact (ADR 0013).
- **No per-asset notes node.** The designer's note shipped as a section field declared by
  the publish recipe (`PublishRecipe.sectionNote`, ADR 0195), written in the Inspector
  beside the section it belongs to. ADR 0158 gave those notes as the reason to wait; they
  arrived somewhere else, so nothing was waiting on them, and a second copy here would be a
  second mechanism for one thing.
- **No shot list, on-screen text, quote cards, caption draft, pronunciation guide, shorts
  export or teaser post.** Each is paperwork for a shoot.
- **No packaging profile.** Unchanged from ADR 0158, and the destination profiles for copy
  are still their own unit (NOW.md §3).

## What this does not do, and what it leaves open

- **The deck does not yet carry the Arabic.** `toMarkdown` reads the manuscript, not the
  translations; PR #81 (ADR 0203) is the unit that changes that, and it is independent of
  this one. Written here so the pair is not assumed: after this unit a copywriter can WRITE
  the Arabic in a Campaign; after that one it also LEAVES in the deck.
- **The Deliverables overview lists one row for a Campaign.** That is what the type derives
  today, and it grows a row when a unit gives it one — the destination profiles, the deck's
  own pages. Nothing here shortcuts to the single node, because a second row is expected.
- **No Feature Register row moves.** The Deliverables node is new work from the build-plan
  ledger (ADR 0025), not a recovered capability, and this unit recovers none either.
- **No `.docx` or print sheet of a campaign's translations**, which ADR 0203 already holds
  back with its reason.

## Evidence

- `pnpm -r typecheck`, `pnpm --filter @katib/core test`, `pnpm --filter @katib/studio test`
  (2,637 passing), lint, build, size, feature-register, adr-numbers — all green at the
  commit this ADR lands in.
- `apps/studio/e2e/campaignDeliverables.spec.ts`, both cases passing in Chromium
  (`reference/campaign-deliverables-walkthrough-2026-09-05.md` records the run and the
  three things the browser proved that jsdom cannot).
