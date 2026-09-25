# Tutorial full-capacity build — grounding and the owner's ruling (2026-08-29)

_Preserved from the rewrite agent's verified change log before its scratchpad dies; the owner's ruling and the chosen mechanism appended below it. This is the working spec for the next session's top unit._

# Tutorial project rewrite — what changed and why

Draft only. Not applied to the repo. Target file: `packages/packs/src/tutorialProject.ts`.
Verified to type-check against the real `ProjectType`/`ProjectTypeSeedContent`
(`packages/packs/src/projectTypes.ts`, copied verbatim into a scratch build and
compiled with `tsc --strict`, then executed to check the shape) — see "Verification"
at the end for exactly what was and was not run.

## The governing fact this rewrite is built on

`ProjectTypeSeedContent` (`packages/packs/src/projectTypes.ts`) and its core mirror
`DocumentSeedContent` (`packages/core/src/document.ts:565-582`) can seed exactly three
things, and nothing else:

- `sections`: `{ title, body, role?, reel? }[]`
- `materials`: `{ title, source?, body }[]`
- `brief`: `Record<string, string>`

`createDocument` (`packages/core/src/document.ts:598-644`) is the only place this data
becomes a real `StudioDocument`, and its mapper reads only those three keys. Every other
field `StudioDocument` can hold — comments, packaging, deliverables, promises, held
beats, marks, threads, translations — has **no seed path from this module**, regardless
of what the pack file writes. This is not a gap found during this pass; the original
file's own header names it as deliberate ("pre-performs nothing the lesson asks the
writer to do"), and `apps/studio/src/app/helpAndPreferences.test.ts` (the only test that
covers this file) asserts it directly. So the instruction "exercise every feature the
data model supports" and the instruction "never invent fields" point the same way here:
maximize what is genuinely reachable, and say plainly what is not.

## What is now SEEDED (real data, verified field-by-field)

| Feature | Before | Now | Verified against |
|---|---|---|---|
| Section roles | 3 of 6 roles used (hook, context, payoff, cta) across 5 sections | All 6 roles the Video script Format declares — hook, context, payoff, section, sponsor, cta — across 9 sections | `format.long-video.structureTemplate`, `packages/packs/src/formats.ts:39-67` |
| Hook / CTA cap | 1 each (already correct) | 1 each (kept — the Format caps both at `max: 1`) | same |
| Short mark | 1 section, thin content | Still exactly 1 (`Section.reel`, `document.ts:143`) — held at 1 on purpose, see "Kept as-is" below | `helpAndPreferences.test.ts:231` |
| Brief | All 4 fields of `brief.long-video` filled, thin wording | Same 4 fields (`key-message`, `audience`, `call-to-action`, `angle` — the profile has no others), rewritten to be a genuine worked example | `briefProfiles.ts:84-114` (`LONG_VIDEO_BRIEF_PROFILE`) |
| Arabic content | 1 short section, monolingual | 1 section, longer, includes a real mixed-bidi line (an English product name inside an Arabic sentence) — the actual hard case Arabic scriptwriters hit, not just an RTL block | Section 8, "الكتابة بالعربية" |
| Materials / sources | 1 item, thin | Still exactly 1 item (see "Kept as-is"), rewritten with real teaching depth | `MaterialItem`, `document.ts:181-222` |

## What is INVITED BY PROSE (the reader is walked to the real command; nothing pre-performed)

These features have no seed path (see governing fact above), so the original design's
answer was to tell the writer which command performs the act and let them do it — the
same device the original file already used for comments. This rewrite extends that
device to every command a real script would use. Every label below is checked against
`apps/studio/src/app/commands.ts`:

- Add comment — `edit.addComment` (commands.ts:1152-1159)
- Add on-screen text — `edit.addOnScreenText` (commands.ts:1166-1176)
- Add quote card — `edit.addQuoteCard` (commands.ts:1178-1188)
- Add to shot list — `edit.addShotRow` (commands.ts:1192-1202)
- Add pronunciation guide — `edit.addPronunciation` (commands.ts:1224-1234)
- Keep as-is (do not translate) — `edit.addDoNotTranslate` (commands.ts:1208-1218)
- Add breath mark — `edit.addBreathMark` (commands.ts:1248-1259)
- Emphasis (delivery-stress mark) — `TextMarkKind = 'emphasis'` (`textMarks.ts:20-38`); referred to generically as "the formatting bar's Emphasis mark" since its exact command id was not located in this pass (see Not verified, below)
- Mark as a Short / Remove Short mark — `edit.toggleReel` (commands.ts:1275-1308)
- Make this a Short document — `edit.promoteShort` (commands.ts:1310-1358)
- Mark as setup / Mark as the payoff — `edit.markPromiseSetup` / `edit.markPromisePayoff` (commands.ts:1360-1409)
- Add take — `edit.addTake` (commands.ts:1113-1132)
- Cuts tray — described from `apps/studio/src/pages/help/helpContent.ts`'s own "craft" page wording (helpContent.ts:364-367); exact command id not located in this pass
- Add Held Beat — `edit.addHeldBeat` (commands.ts:1135-1150)
- Preferences — `file.preferences` (commands.ts, "Preferences…")
- Version history / Compare selected versions — `file.versionHistory` / `file.compareVersions` (commands.ts:829-838)
- Hand off — the export/handoff route (`HANDOFF_LABEL`, commands.ts:709)
- Link to source / Link source passage — described from `helpContent.ts`'s "research" page (helpContent.ts:296-321); exact command id not located in this pass
- Read beside — described from the same page (helpContent.ts:293-295)
- Coverage — `View > Coverage`, described from the same page (helpContent.ts:312-314)

Packaging (title candidates + primary, description, tags, pinned comment, thumbnail-text
candidates, derived chapters) and the Teaser post are introduced in section 9 ("Where to
go next") the same way — named and pointed at, never pre-filled, because `Packaging`
and `TeaserPlan` have no seed path either (see next section).

## Cannot be seeded through this module — confirmed by type, not assumed

| Feature | Real type | Where it lives | Why it cannot be seeded |
|---|---|---|---|
| Comments | `RangeComment[]` | `StudioDocument.comments`, `document.ts:277-284,363` | Not a `DocumentSeedContent` key; `createDocument` never writes it. Test asserts `doc.comments` empty (`helpAndPreferences.test.ts:243`). |
| Passage links (exact source↔script spans) | `MaterialPassageLink[]` | `StudioDocument.passageLinks`, `document.ts:291-296,373` | Same. Test asserts empty (`:246`). |
| Packaging (titles+primary, description, tags, pinned comment, thumbnail-text+primary, chapter labels, sponsor disclosure, premiere date) | `Packaging` | `StudioDocument.packaging`, `packaging.ts:52-90`, `document.ts:479` | Not reachable from `DocumentSeedContent`. Test asserts `doc.packaging` is `undefined` (`:244`). |
| Teaser post | `TeaserPlan` (`picture`, `caption`) | inside `Deliverables`, `documentDeliverables.ts:296-303` | `Deliverables` itself is unreachable (below); the teaser is one layer further in. |
| Shot list rows | `ShotRow` | `Deliverables.shots`, `documentDeliverables.ts:79-110,330+` | `Deliverables` not reachable from `DocumentSeedContent`. Test asserts `doc.deliverables` is `undefined` (`:245`). |
| On-screen text / quote cards | `ScreenNote`, kind `'lower-third' \| 'quote-card'` | `documentDeliverables.ts:137-143` | Same — inside `Deliverables`. |
| Pronunciation guides (anchored) | `PronunciationTerm` / `PronunciationAnchorStamp` | `documentDeliverables.ts:195, 816` | Same. |
| Shorts plan (title, hook, cover line, caption) | `ShortPlan` | `documentDeliverables.ts:253-262` | Same — this is the structured record behind the Shorts export; section 4's prose names its four fields but cannot fill them. |
| Delivery cues (stress marks) | `TextMark`, kind `'emphasis'` | `Section.marks`, `textMarks.ts:20-38`, `document.ts:169` | `DocumentSeedContent.sections` items carry only `title/body/role/reel` (`document.ts:567-574`); there is no `marks` key to populate, and `createDocument`'s section mapper (`document.ts:606-613`) does not copy one even if a caller added it. |
| Keywords (threads) | `Section.threads: string[]` | `document.ts:126-132` | Same reason — no `threads` key in the seed shape. ("Keywords" is this studio's own word for `threads`; confirmed via `document.ts:2429-2431`'s "Keywords card" comment.) |
| Breath marks | `BreathMark[]` | `StudioDocument.breathMarks`, `document.ts:371` | Not a `DocumentSeedContent` key. |
| Takes and cuts | `Take` / `TakeAnchor` | `takes.ts:41-73` | Not even a field on `StudioDocument` — takes live in a separate app-level store (`takesStore.ts`, referenced in `takes.ts`'s own header), entirely outside anything a pack module can seed. |
| Held beats | `HeldBeat[]` | `StudioDocument.heldBeats`, `document.ts:262-268,361` | Not a `DocumentSeedContent` key. |
| Named versions | `DocumentVersion` | `version.ts:11-23` | Versions are written by an explicit save into a separate history store; nothing in `createDocument`/`ProjectType` can mint one. |
| Promises | `StoryPromise[]` | `StudioDocument.promises`, `document.ts:238-252,359` | Not a `DocumentSeedContent` key. |
| Per-language `Translation` records | `Translation[]` | `StudioDocument.translations`, `document.ts:533`, `translations.ts` | Not a `DocumentSeedContent` key. Distinct from writing Arabic prose directly in a section (which **is** seeded, section 8) — a `Translation` aligns a whole second-language document to the script section by section; nothing here can write that alignment. |
| Richer Material/source fields | `acquisition`, `accessLimits`, `unknowns`, `licenceSource`, `licenceNote`, `expiresOn` | `MaterialItem`, `document.ts:196-221` | `ProjectTypeSeedContent.materials` items carry only `title/source?/body` — the richer provenance fields are real, but this seed shape has no keys for them. The one seeded Material's body text explains they exist and invites the reader to fill them in on a Material of their own. |

None of the above was worked around by adding a field the type does not declare. Where a
feature could not be seeded, the prose invites the real command instead (previous
section) — it is never claimed as already done.

## Kept exactly as the current test requires — and the resulting tension

`apps/studio/src/app/helpAndPreferences.test.ts`, describe block "the tutorial project"
(lines 181-248), is the only test covering this file (confirmed by
`grep -rn "tutorialProject|TUTORIAL_PROJECT|project.tutorial"` across the repo — the
other two hits, `newProjectRows.test.ts` and `AppShell.tsx`, only reference the type by
id/label and assert nothing about its content). Two of its assertions are exact counts
and constrained this rewrite directly:

- `doc.materials).toHaveLength(1)` (line 214) — the seed keeps exactly one Material.
- `sections.filter((s) => s.reel === true)).toHaveLength(1)` (line 231) — the seed keeps
  exactly one Short mark.

Every other assertion in that block (registration/resolution, hidden from
`File ▸ New project`, `rootNodes`/`documentNodes`/`packagingProfileId`/
`deliverablesProfileId`/`publishRecipeId`/`singleDocumentFormatIds` values,
`sections.length > 3`, every section body non-empty, Arabic content present, and the
"pre-performs nothing" checks on `comments`/`packaging`/`deliverables`/`passageLinks`)
was re-verified against the rewritten data by compiling the draft and running the same
checks the test runs (see Verification) — all pass.

**The tension worth naming plainly.** The owner's verdict was that the tutorial should
show every feature "in full capacity." This rewrite goes as far as the data shape and
the standing test allow: all 6 section roles instead of 3, 9 sections instead of 5, a
materially deeper Material and brief, richer Arabic with a real bidi-mixing example, and
prose that walks the reader to every remaining command by name. But richness in
**count** for Shorts and Materials is capped at 1 by the test itself, which encodes the
ORIGINAL design's own minimalism (N6, ADR 0034: "pre-performs nothing the lesson asks
the writer to do"). This draft did not override that test — only the owner or a
committed ADR update can decide whether that boundary itself should move. If it should,
`helpAndPreferences.test.ts` lines 214 and 231 need to change in the same commit as an
ADR note recording the decision.

## Verification actually performed (and its honest limit)

- Copied `packages/packs/src/projectTypes.ts` verbatim into a scratch build (read-only —
  the repo itself was never written to) and ran `tsc --strict --noEmit` against the
  draft: **zero errors.** The draft type-checks against the real `ProjectType` and
  `ProjectTypeSeedContent` interfaces as they exist on disk today.
- Compiled the draft to JS and executed it, reproducing the test file's own checks by
  hand: section count 9 (>3 ✓), every section body non-empty ✓, materials length 1 ✓,
  `brief['key-message']` truthy ✓, reel count exactly 1 ✓, Arabic character present ✓,
  all 6 roles present (`hook, context, payoff, section, sponsor, cta`) ✓, and
  `JSON.stringify` of the whole seed contains no case-insensitive `"tutorial"` anywhere
  (title, body, material, or brief text) ✓ — the exact string the test forbids on the
  built document.
- Grepped the seeded prose against the AI-writing-signs register
  (`KATIB-STUDIO-360/14-AI-WRITING-SIGNS.md`): no em dashes, no curly quotes, no
  "rather than"/"not just X but Y" constructions, and none of delve/intricate/
  underscore/pivotal/tapestry/landscape/boasts/groundbreaking/seamless/leverage/
  utilize/additionally in the actual seeded content (code comments, which are never
  user-facing and never enter the built document, were left in the original file's own
  style and were not held to the same bar).
- **Not run:** `pnpm -r typecheck`, `pnpm --filter @katib/core test`,
  `pnpm --filter @katib/studio test`, lint, build, or the size gate. The repository was
  read-only for this task, so the actual repo test suite (which exercises `createDocument`
  itself, not a hand-reproduction of its logic) was never executed against this draft.
  The implementing session should run the full gate before landing, per this repo's own
  commit rule.
- **Not verified:** the exact command ids for "Link source passage", "Read beside",
  "Coverage", the Cuts tray, and the Emphasis mark — referenced in the prose by their
  real menu wording (from `helpContent.ts` and the `TextMarkKind` type) but their
  `commands.ts` entries were not individually located in this pass. Worth a quick check
  before landing, though the prose does not depend on the id, only the label.
- **Not verified:** the Arabic. It is a first pass, written to the same register bar as
  the English, and is flagged as such in the file's own header comment — the house
  convention this repository already uses for unverified Arabic strings. It needs the
  owner's native-speaker check before being treated as final, exactly like every other
  first-pass Arabic string in this codebase.

---

## The owner's ruling, and the mechanism chosen (2026-08-29, main session)

**The ruling, verbatim in spirit:** "when I say all features, I mean ALL features —
every one the user can use should already be there in the tutorial project. It should
be an example — how is it different otherwise from the Help window?" The seed shape's
limits above are therefore a build order, not a boundary.

**The mechanism: the tutorial PERFORMS the real acts at birth.** Do not widen
`DocumentSeedContent` field-by-field into a parallel data format. After the base seed
creates the documents, a tutorial-only seeding routine runs the SAME domain
operations a writer's own hands run — add the comments, file the takes, remove one
section into Cuts, hold a beat, name a version, mark the promises and keywords, fill
Packaging (title chosen AND considered, description, chapters note, pinned comment,
thumbnail words, teaser), attach the translations — through the store's existing
action layer, so every record is born valid and every future schema change hits the
tutorial the way it hits real projects. The hooks are already in the code's own
comments: `StudioProvider.tsx` ("Seeding reuses `createDocumentAction` unchanged")
and ADR 0034 ("the option exists so the tutorial project can be a REAL project").

**Scope the ruling adds beyond one document:** the tutorial project also carries a
derived **Newsletter** document and a promoted **Short** beside the Script (the
multi-format identity made visible; ADR 0149's links where the shipped model
supports them), so Deliverables and Packaging show real per-format differences.

**The two deliberate test pins** (one material, one reel in
`helpAndPreferences.test.ts`) change WITH this unit, recorded in its ADR — they
encoded the old "pre-performs nothing" design the owner has now overruled.

**Register rules bind:** every sentence in both languages measured against
`docs/studio/reference/ai-writing-signs.md`; Arabic flagged first-pass per the house
convention; every claim verified against the shipped types before it ships.
