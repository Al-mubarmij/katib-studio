# ADR 0194 — Options carry their reasons, and the lines you kept come back on the slot they belong to

- **Status:** Accepted
- **Date:** 2026-09-04
- **Numbering:** 0194, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Authority:** roadmap row **M6**, the copywriting programme's answer to pain 6
  (`reference/copywriting-studio/01-pains-and-answers.md` §6). Taken under the owner's
  decision rule of 2026-09-04: the three answers are below.
- **Grounding:** `research/copywriting-studio-features.md` (its 2026-09-04 addendum, run
  for this unit), `research/alternate-versions-and-takes-across-tools.md`,
  `research/ideation-and-thinking-tools.md` §C, and
  `research/copywriting-deliverables-and-tools.md` §1. Extends **ADR 0140** (the tucked
  switcher) and **ADR 0158** (the Campaign); nothing in either is reversed.

## The pain, in the writer's terms

Twelve subject lines are written and one ships. The other eleven survive — this studio
already keeps every one of them, kept or killed (`takes.ts`, the Cuts tray) — but **why**
each was set aside survives nowhere. A month later the writer has the lines and none of
the thinking, and the client, reading the deck, sees one headline with no sign that
eleven others were weighed.

The second half of the same pain: the lines a writer keeps are filed in one flat memory
that deliberately shows them **only when writing something else** (`resurfacedLine`'s own
rule). So the propositions written for six past campaigns never appear while a writer is
sitting on a Proposition slot — the one moment they are worth anything.

## The decision

**One.** A version — a `Take` — carries two more fields, both free text, both empty by
default: a **name** the writer gives it, and a **note** saying why it exists or why it was
set aside. Either can be written alone. A **removed** version can be named too, because
the killed line is precisely the one whose reason goes missing.

**Two.** The memory scoped to the slot in hand. When a section is selected, the Craft
drawer's Memory panel draws from that slot's own pool: lines kept from a section of the
same name in **any** piece, plus every version filed against **this** slot and not
presently in it, kept and cut alike. What is on the page is never offered back, and the
same words never appear twice. With no slot selected — or a slot with nothing of its own —
the ambient rule stands exactly as it was.

**Three.** The Campaign's deck prints **Options considered**: per slot, the line that is
in the deck and every option beneath it with its reason. Only versions the writer has
**named or explained** appear. A version nobody said anything about is working history and
stays home, which is what `CAMPAIGN_PUBLISH_RECIPE.neverIncluded` has always promised of
Cuts; that promise is amended in the same commit to name this one exception. A campaign
whose writer never said why hands off exactly the bytes it always did.

## What the form is transcribed from, and the one thing this unit refuses

The roadmap row says the label is "the headline's kind: question, how-to, number, after
Caples". **It is not, and this unit does not build a kind picker.** The addendum run for
this unit checked four tool families — ad and CRO experimentation, UX copy, design, and
screenwriting — and found **no product anywhere that offers a closed list of kinds to tag
an alternate with**. What every confirmed tool ships is a **name**: Ditto's Variants carry
`variant_name` and `variant_description`, both writer-authored free text; Optimizely gives
a renameable "Variation 1"; Figma writes free text on both halves of a property pair;
Scrivener's snapshot is a timestamp with an optional title; Final Draft labels an alternate
with nothing but its ordinal. And the eight-item list the archived pass attributed to
Caples could not be traced to Caples or to any single named source — his own citable
taxonomy is **three** classes, not eight, and the widely circulated formula lists carry a
third party's byline.

So a closed kind list would be a control invented here and dressed as a convention, which
is the exact defect ADR 0046's precedent rule exists to stop. The studio ships the name and
the note, which are transcribed, and refuses the picker, which is not. Judged against the
audience rather than one workflow (CLAUDE.md), the name is also the better instrument: a
copywriter's real reason is "too close to theirs", which no taxonomy has a word for.

The deck's form is named trade practice: a copy deck presenting more than one option
states each **with a short prose rationale, in the delivered document**, so the client
reads not only what the line says but why it was written (Belinda Weaver, addendum §3 —
this extends the copy deck's already-confirmed "prose change-notes past the first draft").
The two prefixes are the studio's own already-shipped, already-localised pair from the
packaging option lists (`candidateLines`) rather than a second wording invented for this
file, so "Option A / Option B" is not minted as a second vocabulary for what the studio
already calls chosen and also considered.

## Where the fields live, and why not in a list

ADR 0140 replaced the always-expanded stack of take rows with one tucked "N of M"
switcher, and the owner rejected the row-per-version shape by name. This unit does **not**
bring it back. Saying why joins **Remove** in the switcher's own menu — the place a writer
already acts on ONE named version without disturbing the page — and opens two fields for
that one version beneath the switcher. Nothing is visible until it is asked for, and
`InspectorTab.test.tsx` still asserts that no version is a row until the menu is opened.
Removed versions, which already have rows, gain a **Say why** beside **Put back**.

## Feature availability

The name and the note are **universal** and gated on the real condition — a section that
has versions at all — rather than on a project type. A reason for a version is not a
copywriting idea; a screenwriter trying a line three ways wants it identically, and
`Take` is a studio-wide record. What IS data per type is the **deck section**: only a
recipe that declares the `publish.campaign.options` file prints one, and only
`CAMPAIGN_PUBLISH_RECIPE` declares it. A second project type gets the fields by being a
project, and gets the deck section only by asking for it (CLAUDE.md's data-per-type rule,
and its stated exception for genuinely universal capabilities).

## The three questions (owner's decision rule, 2026-09-04)

1. **Does it augment the writer?** Yes. It keeps the thinking that today survives only in
   the writer's head, hands it to the client in the deck, and puts a writer's own past
   lines in front of them at the one moment they are useful — on the slot they were
   written for.
2. **Does it follow the studio's soul and purpose?** Yes. Nothing is scored, nothing
   leads, nothing appears until it is asked for (Charter principle 6, ADR 0004). Both
   fields are the writer's own words in either script, `dir="auto"` throughout. It ends
   at hand off. It models no other product: where no precedent exists, it ships nothing.
3. **Is it verified and grounded?** Yes, with one stated ceiling. Every form above is
   transcribed from a named source, and the refusal is grounded in a negative finding
   rather than in taste. The ceiling: the addendum's own citations are search-aggregated,
   because this session's egress policy refused every general-web domain — the entry says
   so in its method note, and a later pass with working egress should re-verify Ditto's
   field names, Caples' three classes and Weaver's Option A/B format first-party.

## What this does not do

- No closed kind list, for the reason above.
- No cross-project swipe file of other people's ads. The trade's own swipe file is
  competitor work (Foreplay's unit is a saved competitor ad); this is the writer's own
  lines, which is what pain 6 asks for. Cross-project reuse stays roadmap **M15**, out.
- No labelling of the live body. A version is a filed slot; the words on the page are the
  words on the page, and naming them would mint a slot behind the writer's back.
- No change to how a version is chosen, stepped, removed or restored.

## The record

- `packages/core/src/takes.ts` — `Take.name`, `Take.note`, `labelTake`, `isLabelledTake`,
  `sectionOptions`; `migrateDocTakes` reads both forward.
- `packages/core/src/craft.ts` — `slotMemory`, `resurfacedFrom`, `RememberedLine`.
- `packages/core/src/publish.ts` — the `publish.campaign.options` serializer and
  `PublishContext.takes`.
- `packages/core/src/ktb.ts` — both fields read through the archive, absent as `''`, so a
  name and its reason survive export and re-import (ADR 0190).
- `apps/studio/src/shared/persistence/takesStore.ts` — the same defaults for a document
  read for a hand-off without being opened.
- `packages/packs/src/publishRecipes.ts` — the deck item, and the amended Cuts promise.
- `apps/studio/src/pages/editor/InspectorTab.tsx`, `CraftTab.tsx`, `takes.css`,
  `publish/PublishView.tsx`, `EditorPage.tsx`, `features/session/StudioProvider.tsx`.
