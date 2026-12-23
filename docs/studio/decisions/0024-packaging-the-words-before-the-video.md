# 0024 — Packaging: the words a video is met by, owned by the document it packages

**Status:** Accepted (2026-08-16). ADR 0257 (VD-12, 2026-12-24) adds the mark for the destination's A/B test and the hook's takes.

Supersedes nothing. It fills the Packaging node that ADR 0023 created as a labelled destination, and it fills the promise strip that ADR 0022 shipped and ADR 0023 re-homed. ADR 0011's explicit-save model, ADR 0013's containers and budgets, and ADR 0012/0016's lifecycle and `.ktb` contracts are all untouched.

## Context

Phase 1 (ADR 0023) built the project environment and left three nodes deliberately empty: Brief, Packaging, Deliverables. Packaging is the first of them, and it is first for a reason the ledger states plainly (§5.1, §4d): a video is met by its title and thumbnail before anyone watches a second of it, so those words are decided early and then kept in front of the writer while they write the thing that has to deliver them. That is what the pinned promise strip is for; until now it had nothing to pin.

Two research passes ran before any of this was designed.

**What YouTube actually enforces.** The hard, citable numbers are: title 100 characters; description 5,000 (stated as characters in the Help pages and as *bytes* in the Data API — very different numbers for Arabic); tags 500 characters across all tags including the commas; chapters must start at `00:00`, number at least three in ascending order, and run at least 10 seconds each. Everything else in circulation is estimate: YouTube publishes **no** number for how much of a title shows before it is cut off, nor for where "Show more" falls in a description — those figures come from creator tooling, disagree with each other, and genuinely depend on the viewer's screen. YouTube's own statement about tags is that they "play a minimal role in your video's discovery" and that the title, thumbnail and description matter more. "3–5 words on a thumbnail" is practitioner convention, not a rule. And on disclosure the US FTC is explicit that a description-only disclosure is **not** sufficient for a video — it has to be in the video itself.

**How this kind of panel is built elsewhere.** YouTube Studio itself simulates no surface at all, which is why vidIQ and TubeBuddy exist; between them, plus Buffer, Hootsuite, Sprout Social, Yoast and Mangools, the conventions are settled and consistent: the preview sits beside the editor and updates live; the surface selector is a plain tab strip named after the real surfaces; the mock draws the *surrounding chrome*, because that is what reveals collisions and truncation; truncation is shown by clipping real text at the real width rather than predicted from a character count (Mangools' point: destinations truncate by drawn pixel width, so any character-based prediction is confidently wrong, and Yoast has the bug report to prove it); and every one of them disclaims the preview in words. For counters, the GOV.UK Design System component is the most thoroughly documented and user-tested: below the field, counting down, silent until ~75% of the limit, and — the part that matters — a visible message that is `aria-hidden` beside a visually hidden `aria-live` twin that only updates once the writer pauses. USWDS later added visible error styling to theirs because colour alone failed screen-magnifier and screen-reader users. For candidate lists, Google Ads' headline bank, Mailchimp's variations and YouTube's own "Test & compare" agree: rows added at the bottom, one marked as the choice, per-row counters, and the set is kept.

They also do a great deal we must not: click-likelihood scores, AI attention heatmaps, SEO grades, traffic-light verdicts on a sentence, generated titles, and A/B "Winner" language. All of it is forbidden here (ADR 0004, and the Charter's no-AI-now position).

The open question was **where the record lives.** The Packaging node is a project node, so the project record was the obvious home — and it is the wrong one.

## Decision

### 1. Packaging is DOCUMENT-owned writing

`StudioDocument.packaging` (optional, residue-free, read through `packagingOf`) holds the title candidates, thumbnail-text candidates, description, tags, pinned comment and chapter-label overrides.

The alternative was the Project record, which is where the tree node sits. It was rejected because of one invariant the studio already keeps: **every editable field in the workspace is covered by one undo route.** The shell claims ⌘Z globally, including inside text fields, precisely because the provider's ledger covers every field the writer types into. A project-owned record would not be in that ledger, so ⌘Z with the caret in the description would have reached back and undone an unrelated manuscript edit. Putting packaging on the document buys, in one line, the correct undo grain, the dirty mark, the debounced crash backup, explicit Save, History, Cuts, Duplicate/Trash/Move and `.ktb` — with **no second persistence model**, which is also what keeps ADR 0011 intact. Packaging is writing; the document is the studio's atom for writing.

The view acts on the OPEN document and names it ("For Script"), rather than resolving a project's script through a hidden rule. A project holding several scripts is a real future question and is logged, not answered.

### 2. The destination is pack DATA, not code

`PackagingProfile` (`packages/packs/src/packagingProfiles.ts`) holds one destination's limits, chapter rules, preview surfaces, and the plain sentences that say where each fact came from. `ProjectType.packagingProfileId` names it; "Long video" names YouTube. A type with no declared destination shows no Packaging node, because none of those numbers would exist for it. A second destination is a second record (ADR 0002).

The profile keeps **limits and estimates apart in the type system**: a limit has a `limitSource`, an estimate has an `estimateSource` that says why it is only an estimate. Nothing in the UI can accidentally present one as the other.

### 3. Facts, never verdicts

- A count is a count, in **grapheme clusters** — GOV.UK document mis-counting emoji and non-Latin characters as a defect in their own component, and it is not one to inherit when half the writing here is Arabic. The description also shows its UTF-8 byte count when it differs, because YouTube states that limit both ways.
- Over the limit changes the **sentence** ("40 characters too many — YouTube's limit is 100"), and the colour only agrees with it.
- The chapter list is checked against YouTube's three rules and reported as three plain findings marked "Met" / "Not yet", naming the chapters involved. It is not a score, and a list that does not satisfy a rule is not "bad" — YouTube will simply not read it as chapters.
- The title's ~60-visible figure and the description's ~157-character fold are labelled as estimates from creator tooling every time they appear.
- No score, no grade, no "does the title match the script", no generated text.

### 4. Chapters and sources are DERIVED, and offered rather than written

Chapters come from the script's own sections timed by the speaking clock (ADR 0015) plus any exact held silence (ADR 0017). Starts are cumulative whole seconds and each duration is the gap to the next start, so the durations are exactly what YouTube would compute from the timestamps themselves. Labels are an **override** keyed by section id, so renaming a section still moves its chapter, and blanking an override returns it to the section's title. Every section becomes a chapter, including an empty one — hiding it would make the list quietly disagree with the tree; instead it shows as a chapter with no time in it and the findings say so.

The sources block comes from the materials already attached, as plain text (a description is not rendered, so Markdown would publish literally). A material with only a body is left out: a line of private research is not a source credit.

Both, plus the FTC line, are **buttons that append text the writer can then edit** — never something written into their field behind their back, and never applied twice.

### 5. The preview is a fixed mock frame with slots, and it is DATA

Four surfaces from the profile — Search · Suggested · Mobile · Thumbnail only — behind a plain tab strip, live beside the fields. Truncation shows itself by clipping the real text at the real width. Candidates can be flipped **in the frame** without changing which one is chosen.

Nothing false is drawn. The studio has no image, no channel name, no view count and no upload date, so it draws none of them: the image slot carries the writer's own thumbnail *words* and says there is no picture, and obvious grey placeholder bars stand where the channel name and view count would be, with a line in the frame saying so. The duration badge is the speaking clock, sitting exactly where YouTube puts it, because covering the end of a thumbnail's own words is the most common thing it does. Every frame carries a plain line saying it is a drawing and that real surfaces vary.

A frame is data and **never becomes a file**: exports read sections, and only sections.

### 6. Nothing is deleted

A candidate list has no remove. Options are added at the bottom without limit, three blank ones to start, and exactly one is marked "Chosen" through real radio semantics. The point of a candidate list is that the line rejected on Tuesday is still there on Friday (ADR 0008's posture, at field scale). Beside Chosen, a candidate can be marked for the destination's own A/B test, up to the number that destination takes (`PackagingProfile.test`, ADR 0257).

The three starting candidates carry **fixed ids** (`title-1…3`, `thumb-1…3`). That is load-bearing, not tidiness: `packagingOf` supplies the empty record on every read, and if those reads minted different ids, an edit aimed at the row on screen would find no such row and the first keystroke into a fresh panel would vanish. The field is written only once the record differs from that supplied default — so a document nobody has packaged carries no key, while adding a blank candidate or moving the chosen mark onto one does persist.

### 7. The promise strip is filled, not rebuilt

It shows the chosen title and the script's own opening line — the first line of the section the Format declares as the hook, falling back to the first section. Both are read live and neither is a copy, so rewriting either updates the strip; a pinned promise that could go stale would be worse than none. Both render inside a bidi isolate.

## Consequences

- **Bidi is handled per line where it has to be.** The description fold preview uses `unicode-bidi: plaintext`, so an Arabic opening above a block of `00:00 Hook` lines keeps each line's own direction; a single isolate around the block resolved the whole preview as RTL and moved every timestamp to the end of its line. Found and fixed in the browser walkthrough.
- **The two-column layout is a CONTAINER query, not a viewport one.** With both side docks open the middle is far narrower than the window, and a media query kept two columns in a squeezed slot. Also found in the walkthrough.
- **`.ktb` validates packaging strictly by shape** — options are `{ id, text }`, with `test: true` on one marked for the A/B test, and unique non-empty ids, a chosen mark must name an option really in its list — but keeps a chapter label whose section is missing. Unlike a comment anchor, an orphan label is inert, and dropping it would destroy a line the writer typed. Duplicate and `.ktb` import both remint option ids, re-point the chosen marks, and re-key chapter labels through the same section map the promises and links use.
- **Packaging edits create manuscript versions on save.** That follows from document ownership and is honest: the packaging is part of the document's saved state. Version *comparison* still shows sections only, and does not claim otherwise.
- **Ordinary content exports are unchanged.** No export preset reads packaging, and a test asserts it.

## Not included

Thumbnail images (the studio holds words, not pictures), running an A/B test or reading its result, fake neighbour tiles, safe-area guides, a Home preview surface, hashtag handling, playlists, publishing to YouTube, and anything that would score, rank, generate or judge the writer's lines. Project-level packaging for a project holding several scripts remains an open product decision.

## Evidence

- 517 core tests and 484 Studio tests, all workspace typechecks, Studio ESLint and Stylelint, the production build, the Feature Register guard, and `git diff --check`.
- A fresh-browser walkthrough in English and Arabic: File ▸ New project ▸ Long video → wrote a script → opened Packaging from the tree → three title candidates with one chosen → typed past 100 characters and read "40 characters too many — YouTube's limit is 100" in red → ⌘Z in the field undid the *packaging* edit, not a manuscript one → chapters derived as `00:00 Hook / 00:18 Context / 00:55 Payoff beat / 00:55 CTA` with the two empty sections correctly reported as running under 10 seconds → "Add the chapters" appended once and did nothing the second time → an Arabic title and an Arabic description rendered RTL in the fields, the frame and the promise strip → all four preview surfaces drew → flipping to candidate 2 changed the frame and not the choice → zero horizontal overflow at 1440px and 700px → ⌘S saved → reload and reopen brought every field back.

---

## Addendum (2026-08-28) — the "it's a drawing" caption is CUT, studio-wide (register row 45, direction 16)

**Owner report (register row 45):** "Premiere time: not set · set on the Packaging page /
A drawing, not the real thing — and never a file. find those fucking labels and remove
them and don't write to me any of this disclaimer or explanatory shit anywhere on the
studio."

**This overrules §5's own last sentence** ("Every frame carries a plain line saying it
is a drawing and that real surfaces vary.") The owner's live decision outranks the
written record (CLAUDE.md, "the owner's live decisions outrank the written record"), so
the record moves here rather than the app reverting to the old text. The on-page
sentence is gone from `PackagingView.tsx`'s preview aside (`pk-preview__disclaimer`) and
from every sibling instance named in the same sweep
(`docs/studio/reference/second-batch-grounding-2026-08-27.md` §P4;
`docs/studio/reference/owner-feedback-2026-08-27.md` row 45).

**What §5 still means, unreversed:** "Nothing false is drawn" and "A frame is data and
never becomes a file" stand exactly as written — the RULE that a preview is a drawing,
never a finished graphic and never an exportable file, is unchanged and still enforced
in code (`PackagingPreview`, the export presets that never read packaging). Only the
PRINTED sentence announcing that rule on the page is cut; the crude, obviously-mocked
look of the frame itself is judged sufficient to say what it is, the same way a
wireframe or a template thumbnail needs no caption. The fact has a quieter home where a
reader genuinely wants it spelled out: `helpContent.ts`'s `packaging` Help page already
carries the equivalent paragraph ("The preview is a drawing, not the real thing…").
