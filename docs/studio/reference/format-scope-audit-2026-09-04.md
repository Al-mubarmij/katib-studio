# What a written Format inherits from the video — the scope audit, 2026-09-04

> **What this is.** The census behind ADR 0161. The owner's report was one sentence: *"in
> the YouTube video project, the newsletter and thread are treated like the script as they
> have the full feature scope; is that really how it should work? This was not checked;
> it's a big leakage."* This file answers it capability by capability, at `990970d`, with
> `file:line` for every claim, and names the pack seam each one should be declared at.
> It supersedes nothing: [`format-capability-leakage-audit-2026-08-29.md`](format-capability-leakage-audit-2026-08-29.md)
> is the earlier census that ADR 0149 phase 2b built two pieces from, and §1 below
> re-verifies every one of its rows at HEAD.
>
> Produced by four parallel read-only passes (checks, craft and the spoken figures,
> packaging and the hand-off packet, the app's own surfaces), each briefed to quote real
> code and to say "unverified" rather than guess. Three of its findings CONTRADICT the
> brief those passes were given, and they are reported as contradictions rather than
> quietly dropped — §5.

## 0. The cause, in one paragraph

A capability reaches a document through one of three routes: the **project type** declares
it (`packagingProfileId`, `deliverablesProfileId`, `documentNodes`), the **Format** declares
it (`timelineLanes`, `previewLenses`, `shipPresets`, `reelCapable`, `deliverableSetIds`), or
**nothing** declares it and it is simply on. A project holds one job's documents (ADR 0029)
— a script and the newsletter, thread and article cut from it — so route one hands every
document in a YouTube video project the video's own paperwork, and route three hands it to
every document in the studio. Route two is the only one that asks what this document IS.
Every leak below is a capability on route one or route three that belongs on route two.

## 1. The 2026-08-29 census, re-verified at HEAD

| # | Surface | 2026-08-29 | At `990970d` | Evidence |
|---|---|---|---|---|
| 1 | `edit.toggleReel` "Mark as a Short" | LEAK | **FIXED** | `commands.ts:1301` `c.editor?.reelCapable === true`; why: "This format does not use Shorts." |
| 1b | Inspector `ReelRow` | LEAK | **FIXED (hidden)** | `InspectorTab.tsx:1154` `if (activeFormat?.reelCapable !== true) return null` |
| 2 | `edit.promoteShort` | LEAK | **FIXED** | `commands.ts:1338-1345`, `reelCapable` checked before the mark test |
| 3 | Packaging view + tree row | project-type proxy | **STILL A LEAK** | `EditorPage.tsx:3174-3176`; `projectTreeModel.ts:422-432`; profile from `EditorPage.tsx:869-872` |
| 4 | Spoken clocks | LEAK | **STILL A LEAK, and wider** | `EditorPage.tsx:4628` `unit === 'run-min'`; and `InspectorTab.tsx:1674` with no test at all |
| 5 | Teleprompter lens | LEAK | **STILL A LEAK** | `commands.ts:1608` `...NEEDS_PROJECT`; rail twin `EditorPage.tsx:3740`, no `disabled` |
| 6 | Preview lens | LEAK at the gate | **STILL A LEAK** | `commands.ts:1622`; rail twin `EditorPage.tsx:3741` |
| 7 | Shorts lens | LEAK | **STILL A LEAK** | `commands.ts:1578`; rail twin `EditorPage.tsx:3738` |
| 8 | Coverage lens | called a LEAK | **NOT A LEAK — the 2026-08-29 row was wrong** | see §5.3 |
| 9 | Held beats | GATED | **GATED** | `commands.ts:1145-1146` `heldBeatsDeclared` |
| 10 | Breath marks | GATED | **GATED** | `commands.ts:1255` `spokenSurface === true` |
| 11 | Pronunciation guide | LEAK | **STILL A LEAK** | `EditorPage.tsx:3643-3648` `canAddPronunciation: canAddComment`; its own comment's premise is stale |
| 12 | Deliverables tree node | project-type proxy | **STILL A LEAK** | `EditorPage.tsx:2069` `deliverablesProfile?.nodes ?? []`; `projectTreeModel.ts:434-452` |
| 13 | Export presets | GATED | **GATED** | `export.ts:947` `for (const id of format?.shipPresets ?? [])` |
| 14 | Add document from Script | GATED | **GATED** | `commands.ts:594-620` over `repurposeTargets` |
| 15 | Promises | LEAK | **FIXED** | `commands.ts:1377` `promisesDeclared`; `InspectorTab.tsx:1230` |
| 16 | Takes | GATED (moot) | **GATED (moot)** | `Shelf.tsx:186` lanes-driven; `TakesGroup` has no lane gate — latent |
| — | `ThreadsGroup` | LEAK | **FIXED** | `InspectorTab.tsx:376` |

## 2. What was never censused, and is the larger half

### 2a. The Deliverables node list — nine outputs, seven of them a shoot's

`LONG_VIDEO_DELIVERABLES_PROFILE.nodes` (`packages/packs/src/deliverableSpecs.ts:342`) is
read straight into the tree (`EditorPage.tsx:2069`) and the Deliverables rail
(`DeliverablesView.tsx:307`) for **every** document in the project.

| Node | file:line | Belongs to | Verdict |
|---|---|---|---|
| `deliverable.shot-list` | `:345` | a camera and an edit | video-only |
| `deliverable.on-screen-text` | `:351` | words over a picture | video-only |
| `deliverable.quote-cards` | `:357` | a graphic the edit builds | video-only |
| `deliverable.captions` | `:363` | words somebody says out loud | video-only (ADR 0156 agrees) |
| `deliverable.translations` | `:370` | any text | **universal** |
| `deliverable.pronunciation` | `:376` | "for whoever reads it aloud" — its own blurb | video-only |
| `deliverable.shorts` | `:382` | sections MARKED as Shorts | `reelCapable` only |
| `deliverable.teaser` | `:391` | announcing an episode before it airs | video-only |
| `deliverable.handoff` | `:401` | the piece, handed over | **universal** |

So a Newsletter is offered a shot list, lower thirds, quote cards, a caption draft, a
pronunciation guide, a Shorts export and a teaser post. Two of the nine are its own.

### 2b. Packaging — the whole YouTube record, on every document

`Packaging` (`packages/core/src/packaging.ts:52-91`) holds `titles`, `thumbnailTexts`
(`:58`), `description` (`:60`), `tags` (`:61`), `pinnedComment` (`:62`), `chapterLabels`
(`:68`), `sponsor` (`:76`), `premiereAt` (`:90`). `packaging.ts` never imports `Format` and
never reads `editorSurface`; `derivedChapters` (`:607`) makes chapters for any document at a
speaking clock, and `chapterFindings` (`:698`) states YouTube's rules against them.

The profile is chosen by the project type alone — `ProjectType.packagingProfileId`
(`projectTypes.ts:176`, declared `:249`), resolved once at `EditorPage.tsx:869-872` — and
`Format` had no packaging field at all. A Newsletter, Thread or Article in a YouTube video
project therefore got thumbnail-text candidates, a 500-character tag field, a pinned-comment
field, YouTube chapter findings and a premiere-time field.

### 2c. The spoken figures — five sites, one wrong fact

`clockTempos` (`packages/core/src/document.ts:2131-2137`) hands a speaking clock to every
Format: where a Format names no spoken tempo it falls through to the core constant
`SPEAKING_WPM` (150). Nothing in core has a "this Format has no speaking clock" state, so
every surface that prints one prints a number for a delivery that never happens.

| Site | file:line | Condition today | True for |
|---|---|---|---|
| Status-bar clocks | `EditorPage.tsx:4628` | `unit === 'run-min'` | Video script only — so a Short, a Newsletter, a Thread and an Article all print "Speaking ≈ …" |
| Ticker basis tooltip | `EditorPage.tsx:4641` | `unit === 'run-min'` | a Short's seconds ticker IS a speaking figure and carried no basis, which ADR 0042 §1 forbids |
| Status-bar Runtime target | `EditorPage.tsx:4648` | a target record exists | any Format. **An Article shows one** |
| Inspector Runtime target | `InspectorTab.tsx:1957` | none | any Format — this is where one is SET |
| Inspector Two Clocks | `InspectorTab.tsx:1674` | none | any Format, the Video script included |
| Inspector section Runtime | `InspectorTab.tsx:1913` | none | any Format, counted at 150 wpm — **ignoring the 240 the Newsletter itself declares** |

The `lengthUnit === 'run-min'` test is wrong at both ends: it excludes the Short, which is
spoken, and it does not exclude the written Formats, which are not.

### 2d. The hand-off packet

Four of the twenty-five files are already Format-gated: `teleprompter.txt`
(`publish.ts:343`), `chapters.txt` (`:410`), `shot-list.csv`/`.html` (`:465`, `:469`), plus a
partial on `description.txt` (`:399`, which suppresses the appended chapter block and still
ships the file). PR #4 (ADR 0156) adds the caption gates.

Every other video-shaped file is gated on CONTENT, not on Format:
`on-screen-text.*` and `quote-cards.*` on `hasScreenNotes` (`publish.ts:279-281`),
`pronunciation.*` on `hasTerms` (`:283-287`), `shorts.*` on `hasShorts` (`:289-291`),
`teaser-post.txt` on its own text, and the five packaging files on whether the writer typed
anything. **That is why closing the INPUT surfaces closes most of the packet**: a document
whose Packaging node and video deliverable nodes never appear accumulates none of that
content, so `buildPublishRegistry` leaves each artifact out. It is not airtight for a
document that already carries such data — see ADR 0161's stated limits.

## 3. The seams

| Leak | Seam | Already existed? |
|---|---|---|
| Packaging node, view, tree row, packaging files | `Format.packagingProfileIds` × `ProjectType.packagingProfileId` | new field, exact shape of `deliverableSetIds` |
| Seven of nine deliverable nodes | `DeliverableNodeSpec.requires` × `editorSurface` / `reelCapable` | new field; both answers are shipped pack data |
| Teleprompter lens | `previewLenses.includes('preview.teleprompter')` | **declared since ADR 0002, read by nothing** |
| Preview lens | `Format.aspectRatio` — its own comment says a newsletter omits it | shipped |
| Shorts lens | `Format.reelCapable` | shipped (ADR 0149 phase 2b) |
| Pronunciation | `isSpokenSurface` | shipped (ADR 0081) |
| Spoken clocks, Runtime target, section Runtime | `isSpokenSurface` | shipped |

## 4. Checks and Craft — audited, and the answer is different from the question

### 4.1 There is no video-only check

`runChecks` (`packages/core/src/checks.ts:641`) runs eight checks for every Format, and
**none of the eight is video-only in its mechanism, and none emits a string naming video, a
camera, a shoot or speech**: `filler` (`:372`), `echo` (`:397`), `weak-opening` (`:430`),
`number` (`:484`), `cliche` (`:525`), `filter-word` (`:542`), `coverage` (`:586`), `bidi`
(`:292`). `bidi` is already gated on the real condition — Arabic share per paragraph
(`:321`) — exactly as the data-per-type rule prescribes. There is no string a Newsletter
writer wrongly sees on video grounds, so **no per-format check seam is built here**; building
one with nothing to put in it would be inventing a mechanism to answer a question the code
does not ask. Two real findings that are NOT this leak are recorded in §5.

### 4.2 There is no video-only craft template

`CRAFT_TEMPLATES` (`packages/core/src/craft.ts:58`) holds three: `act-ruler` (`:59`),
`beat-sheet` (`:65`), `scene-card` (`:72`). All three measure words and structure; the
brief's examples — talking to camera, b-roll, a hook that earns the next 30 seconds, a
sponsor read, a thumbnail — are **not in this catalogue**. They are `structureTemplate` roles
in the Format pack (`formats.ts:39`, `:61-66`), which is already per-Format data and already
correct. The catalogue is served unfiltered to all five Formats (`CraftTab.tsx:145`, which
does not read `activeFormat` at all), and `Format.methodTags` (`types.ts:149`) is a declared
field no production code reads — so the seam for a per-format catalogue is half-built and
waiting. Nothing goes through it today, and none is built here for the same reason as §4.1.

## 5. Three findings that contradict the brief, reported as such

**5.1 The `filter-word` message is biased the OTHER way.** `checks.ts:556` reads *"The filter
word "…" distances the reader in "…"."* — a written-surface word shown to a Video script and
a Short, whose audience listens. Same cause (one string for every Format), opposite
direction. Not fixed here: the honest replacement word is a research question, not a guess.

**5.2 `coverage` fires on correct Thread writing.** A Thread's section IS one post
(`editorSurface: 'post-composer'`, `formats.ts:257`), so "very short compared with the rest of
the piece" (`checks.ts:618`) is a nudge against the Format's own shape. Real, and a
WRITTEN-format problem rather than a video one.

**5.3 The Coverage LENS is not a leak, and the 2026-08-29 row saying so was wrong.**
`commands.ts:1583-1595`'s own comment: *"Coverage reads the whole page and says which parts
rest on a source — the other half of the Material↔Section link (ADR 0008)."* That is
materials, not footage. The earlier audit read it as the `exposure` lane, which is a
different instrument and is correctly declared long-video-only (`formats.ts:98`); the
deliverables pack says as much in its own words (`deliverableSpecs.ts`: *"Not called
'Coverage': that word is already the sections-linked-to-a-Material lens"*). A newsletter
rests on sources like anything else, so the lens stays live on every Format.

## 6. Verified negatives

- `runChecks` has one production call site (`EditorPage.tsx:1957`) and the Format is already
  in scope there — no plumbing would be needed if a seam is ever wanted.
- `previewLenses` and `methodTags` are the two `Format` fields declared by all five Formats
  and read by no production code.
- `isSpokenSurface` was called from exactly ONE app site before this unit
  (`PublishView.tsx:519`) and hand-inlined once (`EditorPage.tsx:2528`).
- The tree draws per-document nodes for the ACTIVE document only
  (`projectTreeModel.ts:567`, `if (!active || !isOpen(nodeId)) continue`), so filtering the
  node list at the page is complete, not partial.
- Not verified by execution: no browser was driven for this audit (the delegated-agent rule
  in HANDOFF.md). Every claim above is a code claim.
