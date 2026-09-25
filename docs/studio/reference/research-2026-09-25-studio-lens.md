# What makes it a studio: the discovery pass

**Provenance:** Fable 5.1 (claude-fable-5-1) · subagent · 2026-09-25

Brief: `scratchpad/studio-lens-brief-2026-09-25.md`. Read-only on the main checkout at `/Users/monzirbashir/Downloads/deewan-local`; no worktree read, no browser, no edit, no web fetch. Every path below is under that checkout. No web page was fetched in this pass: every product named is cited to the on-disk research entry or report that read it, with that entry's own address and the date it was checked. Where an entry says a page was reached by search and not opened, this file says so too.

## Method log

1. Read whole: CLAUDE.md, the brief, CHARTER.md, NOW.md, roadmap.md, FEATURE-REGISTER.md, improvement-plan-2026-09-25.md, research/INDEX.md, ai-writing-signs.md, ADR 0238, open-questions A and B.
2. Read whole: packs `registry.ts`, `projectTypes.ts`, `formats.ts`, `deliverables.ts`, `deliverableSpecs.ts`, `publishRecipes.ts`, `sequenceProfiles.ts`, `craftProfiles.ts`, `previewFrames.ts`, `briefProfiles.ts`, `packagingProfiles.ts`.
3. Read whole: the eleven reports the brief names (features, platforms V/D/K/C, the three podcast groundings and their brief, the podcast design, unmapped-untapped).
4. Read whole or in their deciding parts: ADR 0003, 0013, 0017, 0022, 0023, 0024, 0025, 0026, 0036, 0045, 0074, 0083, 0088, 0095, 0132, 0133, 0135, 0136, 0137, 0140, 0141, 0144, 0149, 0154, 0169, 0193, 0198, 0199, 0205, 0222, 0223, 0231.
5. Read the editor's instruments: `readLenses.ts`, `shelfTabs.ts`, `handoffSurfaces.ts`, `Shelf.tsx`, `TimelineLanes.tsx`, `NavigatorDock.tsx`, `projectTreeModel.ts`, `PropertiesPanel.tsx`, `InspectorTab.tsx` (head and its group list), `CoverageView.tsx`, `SkimView.tsx`, `ReelsLens.tsx`, `ClipsTab.tsx`, `CutsTab.tsx`, `RhythmTab.tsx`, `TensionStrip.tsx`, `PromiseStrip.tsx`, `RuntimeTargetPointer.tsx`, `IdeatePanel.tsx`, `CraftTab.tsx` (head), `VersionHistoryPanel.tsx` (head), `SideBySideLens.tsx` (head), `PreviewLens.tsx` (head), `TeleprompterLens.tsx` (head), `FindingsPanel.tsx` (head), `MenuBar.tsx` (head), `brief/BriefView.tsx`, `deliverables/DeliverablesView.tsx` (head), `deliverables/HandoffView.tsx`, `keywords/KeywordBoardView.tsx`, `materials/MaterialReader.tsx` (head), `packaging/PackagingView.tsx` (head), `publish/PublishView.tsx` (head), `sequence/SequenceView.tsx`, `terms/TermsView.tsx` (head), `sharing/roleLimits.ts`.
6. Read core's derived values: `runtime.ts`, `targets.ts`, `sequence.ts`, `tension.ts`, `breathMarks.ts`, `takes.ts` (head), `craftInstruments.ts` (head), `ideaSets.ts` (head), `documentDeliverables.ts` (head), `handoffPage.ts` (head), `lineage.ts` (head), `canvasSchema.ts` (head); grep for `DocStatus`, materials scope, `ClipsTab` use, music/sound/storyboard/approval words.
7. Harvested addresses and dates from the research entries this file cites (`grep` over `docs/studio/research/` and the three podcast groundings).

## 0. Where the studio stands, in code

- Two real project types: `project.long-video` ("YouTube video") and `project.campaign`; `blank` and `tutorial` are hidden (`packages/packs/src/registry.ts`, `projectTypes.ts`).
- Fifteen Formats; six are not campaign copy: long video, short, newsletter, thread, article, message (`formats.ts`). Short, Newsletter, Thread and Article have no project type of their own (`NOW.md` §2).
- One packaging destination, YouTube (`packagingProfiles.ts`). Two deliverables profiles: the video's nine nodes (shot list, on-screen text, quote cards, untimed captions, translations, pronunciation, shorts, teaser, hand-off) and the campaign's one (translations) (`deliverableSpecs.ts`). Two hand-off recipes (`publishRecipes.ts`). One sequence profile, email (`sequenceProfiles.ts`). Brief fields per type (`briefProfiles.ts`).
- The workspace is ADR 0013's five containers: a Navigator that is one project tree plus a Cuts panel (`NavigatorDock.tsx`); the page with seven read lenses (Skim, Coverage, Shorts, Teleprompter, Preview, Side by side, Ad card; `readLenses.ts`) and Focus; a Shelf with two tabs, Findings and Rhythm, the Rhythm tab holding the Timeline lanes (`shelfTabs.ts`, `Shelf.tsx`); a Properties dock with Inspector, Version history and Craft (`PropertiesPanel.tsx`); project views that fill the centre: Brief, Sequence, Packaging, Deliverables, Hand off, a Material, Names and terms, Keywords (`projectTreeModel.ts` `ProjectViewId`).
- The bottom bar is the view rail: six lenses, three project views, three panel toggles (ADR 0137). Actions live in the menu bar, the right-click menus, the toolbar and its overflow, and the palette, all from one command registry (ADR 0136, `MenuBar.tsx`).

## 1. Per type

Columns: the operation, as the writer's act · the step of the piece's life · has / half / missing / not reachable, with the file · the products that do it, with the on-disk source · what it gives the writer.

### 1a. Long video (`project.long-video`)

| Operation | Step | State | Products (source) | What it gives |
|---|---|---|---|---|
| Write the four brief lines and pin the one idea over the page | idea and brief | has: `brief/BriefView.tsx`, `briefProfiles.ts`, `PromiseStrip.tsx` | IPA brief, Y&R work plan (ADR 0026) | the promise stays in front of the writing |
| Set the runtime target and read the word budget against it | timing | has: `packages/core/src/targets.ts`, `InspectorTab.tsx` `TargetGroup` | Scrivener Project Targets, Ulysses Goals (ADR 0026) | a goal that never gates |
| Capture an idea into the project's inbox before there is a script | idea | missing: FR-U011 candidate (`FEATURE-REGISTER.md:13`), roadmap L7 | Spotter Studio and 1of10's save-for-later bins (`research/ideation-and-thinking-tools.md`, checked 2026-09-03: techcrunch.com/2024/09/03/spotter-launches-ai-tools…, 1of10.com/features) | ideas land in the studio, not in a notes app |
| Keep sources beside the page, link a passage to a section, see which parts rest on a source | research | has: `materials/MaterialReader.tsx`, `core/lineage.ts`, `CoverageView.tsx`, `keywords/KeywordBoardView.tsx` | Scrivener Research folder and Copyholders, Ulysses material sheets, Zotero (`research/research-materials-and-reference-readers.md`, 2026-08-21: literatureandlatte.com/blog/use-copyholders…, blog.ulysses.app/material-sheets/) | research is in the project and the page says what it rests on |
| Lay down the beats with roles; reorder them | structure | has: `formats.ts` LONG_VIDEO roles, `ProjectTree.tsx` drag and Move up/down, `SkimView.tsx` | Scrivener Binder and Outliner, Docs outline (`research/outline-and-overview-views.md`) | the outline is the script |
| Spread beats as cards and cluster them by hand | structure | missing: B23 names "a canvas control the writer arranges things on" as the gap (`open-questions/B-left-open-on-purpose.md`) | Scrivener Corkboard, Final Draft Beat Board, Milanote (`research/ideation-and-thinking-tools.md`, 2026-09-03: finaldraft.com/blog/how-to-use-final-draft-the-beat-board, milanote.com/product). Every prose tool ships it as a canvas view mode (`research/bottom-panels-across-studios.md`, 2026-08-21), so it conflicts with ADR 0003 unless drawn as a lens whose only stored fact is the section order the tree already owns | thinking in space, not in a column |
| Read the running order: each item with its front time, its length, and the back time | timing | half: front times exist (`core/runtime.ts` `frontTimes`; `ReelsLens.tsx` position; Packaging chapters) but there is no rundown table; P7 Feature A "the pre-shoot rundown lane" was deferred (ADR 0095 line 6) and its placement waits on the owner (roadmap W-P7) | ENPS and iNews rundowns, Rundown Creator, Rundown Studio (`research/timing-runtime-and-position.md`, 2026-08-20: rundowncreator.com/how-it-works/timing-101/, rundownstudio.app/broadcasting/; `research/broadcast-rundowns-status-and-delivery-marks.md`, 2026-08-22: nccnewslinks.syr.edu…ENPS-5-Essentials.pdf) | the piece as a clock, item by item |
| See the piece as a timeline beside the page | timing | half: `TimelineLanes.tsx` draws lanes whose card width is duration, jumpable; no playhead, no in and out, no drag | Premiere, Final Cut, Resolve, Avid timelines (`research/bottom-panels-across-studios.md`, 2026-08-21) | where things sit on the clock |
| Mark moments in the script: a Short, a setup and payoff, a held beat, a breath, a keyword, a shot passage, on-screen text | structure and recording | has: `InspectorTab.tsx` groups, `core/breathMarks.ts`, `documentDeliverables.ts`; badges on the heading (ADR 0017, 0133) | Premiere markers, Final Cut keywords (`research/marker-panels-and-selects-reels.md`, 2026-08-22: helpx.adobe.com/premiere/…find-move-and-delete-markers.html, support.apple.com/guide/final-cut-pro/add-keywords-ver68416335/mac) | marks made while writing |
| Read every mark of the piece in one jumpable index | structure | half: the lanes read one kind each; Findings lists comments, source links, and only the detached screen notes and shot rows (`Shelf.tsx` lines 64–73); the marker panel `ClipsTab.tsx` is mounted by no surface (`grep ClipsTab apps/studio/src` finds only `projectTreeModel.ts` and `precedents.test.ts` naming it) | Final Cut's Timeline Index (`research/bottom-panels-across-studios.md`, 2026-08-21) | one list, every mark, click to go |
| Play the marked Shorts end to end as one reel | structure | has: `ReelsLens.tsx` | Frame.io stringouts, selects reels (`research/marker-panels-and-selects-reels.md`, 2026-08-22: workflow.frame.io/guide/stringouts) | what the short would be |
| Declare a silence with exact seconds | timing | has: ADR 0017, `TimelineLanes.tsx` held-beats lane | broadcast pause cues (ADR 0017) | runtime that counts silence |
| Plan the picture over a passage: what is seen, its footage type, its source, how it is delivered | visual plan | has: `documentDeliverables.ts` `ShotRow`, `deliverables/DeliverablesView.tsx` | StudioBinder shot list, Celtx AV script, Boords (`research/shot-lists-av-scripts-and-paper-edits.md`, 2026-08-20: studiobinder.com/blog/how-to-make-a-shot-list/, blog.celtx.com/essential-av-script-template…) | the edit knows what goes over each line |
| See where footage is planned across the runtime, and where nothing is | visual plan | has: `TimelineLanes.tsx` Exposure (ADR 0095) | NLE gaps, SponsorBlock's bar (`research/coverage-and-exposure-views.md`, 2026-08-23: wiki.sponsor.ajay.app/w/Creating_segments) | the holes before the shoot |
| Break the script down by category (cast, props, locations, wardrobe, sound) and roll it up | visual plan | missing: nothing in packs or core | StudioBinder breakdown, Movie Magic (`reference/research-2026-09-25-platforms-V.md` §1) | the shoot's list from the script |
| Draw the storyboard frame with a picture | visual plan | refused by design: no image in the model (ADR 0179; platforms-V excludes Boords) | Boords (`reference/research-2026-09-25-platforms-V.md`) | said here so it is not rediscovered |
| Write the on-screen text and quote cards, set how long each holds | visual plan | has: `ScreenNote.holdSeconds`, `deliverables/ScreenNotesView.tsx` | broadcast CG windows (`research/editorial-time-models-and-markers.md`, 2026-08-23) | graphics with an authored out |
| Write the music and sound cue lines per section | audio plan | missing: no cue field anywhere; the only trace is the `[MUSIC]` caption convention (`core/deliverableExports.ts:703`) | NPR's radio script form carries MUSIC and SFX lines (`reference/podcast-grounding-work-2026-09-25.md`: npr.org/…/what-does-a-radio-script-look-like, read 2026-09-25) | the sound plan leaves with the script |
| Play the script as a mock video with the overlays timed to it | visual plan | has: `PreviewLens.tsx`, transport bar, per-layer eyes (ADR 0074) | native video player, Video.js, Plyr (`research/video-player-and-preview-patterns.md`, 2026-08-22) | see the piece before it exists |
| Read it on a prompter: speed step, cue line, dim, countdown, clocks, mirror, jump to section | recording | has: `TeleprompterLens.tsx` (ADR 0083, 0132) | Teleprompter Pro, Elgato, Cuevora, Eyevinn (`research/teleprompter-apps-and-view-controls.md`, 2026-08-23: guide.teleprompterpro.com/teleprompter/settings/; github.com/Eyevinn/teleprompter) | the read as the presenter meets it |
| Rehearse: record the real read time of each section against the estimate | recording | missing | PowerPoint Rehearse Timings, Keynote (`reference/research-2026-09-25-platforms-D.md`) | the estimate meets the writer's own clock |
| See the next section beside the current one in the prompter | recording | missing: ADR 0083 jumps between sections, shows one | prompter apps (`reference/research-2026-09-25-platforms-D.md`) | the read does not fall off a cliff |
| Pause the prompter when the reader stops speaking | recording | missing; needs a microphone at recording time, which ADR 0074 deferred as Voice Sync. Conflict named: the studio ends at hand-off and holds no audio | BIGVU, PromptSmart VoiceTrack (`reference/research-2026-09-25-platforms-V.md`) | a prompter that waits |
| File alternate takes of a section; step between them; name one and say why | recording and versions | has: `core/takes.ts`, `InspectorTab.tsx` `TakesGroup`; these are text takes, not recorded ones | Final Draft Alternate Dialogue, Scrivener Snapshots (`research/alternate-versions-and-takes-across-tools.md`, 2026-08-27) | the other way of saying it is kept |
| Log the recorded takes and pickups; punch in on one paragraph | recording | missing: FR-U125 and FR-U050 candidates (`FEATURE-REGISTER.md:55, :20`). Conflict named: a recorder is past the studio's line; a log of takes typed by hand is not | Riverside markers while recording (`reference/podcast-grounding-tools-2026-09-25.md`: support.riverside.com/…/5286816799645-Add-markers-while-recording, read 2026-09-25); Descript markers | the shoot's record comes back to the script |
| Give a second person a page and let them comment on exact words | review | has: `core/handoffPage.ts`, ADR 0235; roles viewer, commenter, editor in a shared project (`features/sharing/roleLimits.ts`, ADR 0236) | Frame.io shares, Final Draft Editor and Reviewer, Google Docs (`research/handing-work-to-a-second-person.md`, 2026-09-03: help.frame.io/en/articles/9105232-shares-in-frame-io, kb.finaldraft.com/…46582420179988) | the editor's notes land on the words |
| Take the editor's time-coded notes back against the script | review | not found: comments anchor to words only (`handoffPage.ts` `captureCommentAnchor`) | Frame.io comments on a timecode (`research/handing-work-to-a-second-person.md`, 2026-09-03) | "at 3:12" maps to a line |
| Mark a piece approved, or at a review state | review | missing: ruled to M15 (ADR 0223 §3 item 11) | Flow Production Tracking statuses, CAVE Academy list (`research/broadcast-rundowns-status-and-delivery-marks.md`, 2026-08-22: caveacademy.com/wiki/production/production-statuses/, help.autodesk.com/…tu_tracking_statuses_html.html) | where the piece stands |
| Name a version, restore one, say what changed | versions | has: `VersionHistoryPanel.tsx`, ADR 0198 | Google Docs version history (`reference/shared-projects-grounding-2026-09-23.md` part A §7) | rounds with a note |
| See what changed since the editor's zip | versions | half: `productionFreshness` is computed and never called (`reference/research-2026-09-25-unmapped-untapped.md` U-2; roadmap L5) | not found on disk | the editor knows what moved |
| Cut the piece into a newsletter, a thread, an article, a Short, each section keeping its birth record | versions | has: `formats.ts` `repurposeTargets`, ADR 0149, ADR 0135 | Figma's per-property divergence model (ADR 0149 grounding, `research/derived-content-sync-models.md`) | one script, its other shapes |
| Translate section by section; keep phrases verbatim; leave a translator's note | versions | has: `deliverables/DeliverablesView.tsx` translations grid | Crowdin, Lokalise, Trados, memoQ (`research/transcripts-captions-and-translation.md`) | the Arabic and the English travel together |
| Translate the title and description per language | versions | missing (`reference/research-2026-09-25-platforms-C.md`; plan item 5) | YouTube Studio | the package in both languages |
| Package for YouTube: title options, thumbnail words, description, chapters, tags, pinned comment, premiere, sponsor line, the previews | hand-off | has: `packaging/PackagingView.tsx`, `packagingProfiles.ts` (ADR 0024, 0144) | YouTube Studio, vidIQ, TubeBuddy (ADR 0024) | the words the video is met by |
| Plan the cards and the end screen | hand-off | missing: no field in `core/packaging.ts` (`reference/research-2026-09-25-platforms-C.md` §2) | YouTube cards and end screens (support.google.com/youtube/answer/6140493, /6388789, per platforms-C) | the last twenty seconds are written |
| Write the teaser post | hand-off | has: ADR 0144 | YouTube community post (`research/episode-teaser-and-announcement-assets.md`, 2026-08-27) | the episode is announced |
| Hand off a named subset to the editor, the translator, the captioner; read what is ready first | hand-off | has: `publish/PublishView.tsx`, `publishRecipes.ts` turnover presets, preflight, "What's ready", manifest (ADR 0088, 0103) | InDesign Preflight (`reference/p8-grounding-2026-08-23.md`); film turnover slices (`research/film-post-production-turnover-packages.md`, 2026-08-23) | one folder per person |
| Derive the filming-day checklist from the shot list | hand-off | missing: roadmap L4 | StudioBinder call sheet and shooting schedule (`reference/research-2026-09-25-platforms-V.md`) | the shoot day on one page |
| Say a name the way it is said; keep the project's own terms; rename a term across the job | recording and hand-off | has: pronunciation node; `terms/TermsView.tsx` (ADR 0186, 0225) | BBC Pronunciation Unit; Spellbook's cross-file term update (`research/pronunciation-guides.md`; `research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md` F7) | the presenter and the translator get the list |
| Mark a sponsor read and see it in the package; diff the sponsor version | people | has for the mark and the FTC line (ADR 0026); missing for the diff (roadmap L3) | IAB host-read ad (ADR 0026) | the paid minute is visible |
| Keep an intro, outro or sponsor read for the next project | series | missing: plan item 16; M15 cross-project reuse | Kit, Ghost, Docs, Scrivener, beehiiv (plan item 16's own column; `reference/research-2026-09-25-features.md` items 12 and 13) | the channel's fixed parts |
| See the show: its episodes, a season, the order of pieces | series | missing: roadmap L2; a project holds documents, nothing holds projects; Library cards carry title, type, count, last worked (`pages/library/LibraryPage.tsx`) | YouTube's playlist assignment at upload (`research/youtube-platform-artifacts-and-upload-surface.md`: support.google.com/youtube/answer/57407, fetched); YouTube Studio's content list itself is not in the corpus, not found on disk; Captivate's episode planning (`reference/podcast-grounding-tools-2026-09-25.md`: captivate.fm/learn-podcasting/planning-podcast-episodes-guide, read 2026-09-25) | the channel, not one video |
| See every piece's stage on one board | series | missing: `DocStatus` draft, revised, final exists on the document (`core/document.ts:114`), set in the Inspector, shown in no list or tree (grep `projectTreeModel.ts`, `LibraryPage.tsx`) | Flow and CAVE statuses (above); Airtable's single-select Status field (`research/copywriting-discovery-tools-of-the-trade.md` F21, 2026-09-06, reached by search, pages not opened) | what is in progress, what is delivered |

### 1b. Short (`format.short-video`, a document inside a video project)

| Operation | Step | State | Products (source) | What it gives |
|---|---|---|---|---|
| Mark a moment of the long script as a Short; make it its own document | idea | has: Inspector mark, `ReelsLens.tsx` promote (ADR 0037 §4, 0135) | Final Cut keywords, stringouts (marker-panels entry, 2026-08-22) | shorts fall out of the long piece |
| Start a Short from nothing, inside a video project | idea | has: `standaloneCreation` on the Format (`formats.ts`) | — | a short without a parent |
| Write to the 45-second target in cold open, turn, call | structure and timing | has: roles and `hardCap` 45 s, the studio's own target, said so (`formats.ts`; B28) | — | the clock the short lives under |
| Write its title, cover line and caption; see its 9:16 frame | hand-off | has: `ShortPlan`, `deliverables/ShortFrame.tsx`, shorts CSV and HTML | YouTube Shorts safe zones (`research/packaging-safe-area-and-crop-zones.md`) | the short's own package |
| See where it appears in the long video | timing | has: `ReelsLens.tsx` front time (ADR 0051) | rundown front time (timing entry, 2026-08-20) | the cut point |
| Set in and out points, the safe area | hand-off | kept out by the owner, C-084 (`open-questions/A-waiting-on-the-owner.md` A6) | — | said so it stays a decision |
| Put hashtags in their own field | hand-off | missing (plan item 15) | Later, Buffer (`reference/research-2026-09-25-platforms-C.md` §3) | the caption's count is honest |
| Start a Short as its own project, with its own set | series | missing: roadmap road-4 | — | the short writer has a studio |

### 1c. Newsletter (`format.newsletter`; the email surface of a Campaign)

| Operation | Step | State | Products (source) | What it gives |
|---|---|---|---|---|
| Write subject, preheader, sections, P.S. under a read-minute clock | structure | has: `formats.ts` NEWSLETTER | Substack, beehiiv, Kit (`reference/research-2026-09-25-features.md` items 1 and 4) | the email's own parts |
| Order the issues of a series, set the gap in days, say why each is there | series | has, inside a Campaign only: `sequence/SequenceView.tsx`, `core/sequence.ts` (ADR 0205) | Kit Sequences (`research/email-sequence-surfaces.md`, 2026-09-05, search-checked) | the series as a plan, never a send |
| See the issue as a page, paginated | review | not reachable: `preview.paginated` is declared and never drawn; View ▸ Preview is greyed (`reference/research-2026-09-25-unmapped-untapped.md` U-1) | Docs print layout | the page as it prints |
| See the subject and preheader in an inbox frame; the email against the web version | hand-off | missing: no packaging profile but YouTube's (`packagingProfiles.ts`); `previewFrames.ts` holds ads only | the web and email versions are plan item 4 (`reference/research-2026-09-25-features.md`); an inbox preview frame is not found on disk | the words the issue is met by |
| Keep the footer, the intro block, the sign-off across issues | series | missing: plan item 16 | Kit, Ghost, Docs, Scrivener, beehiiv (plan item 16's own column; `reference/research-2026-09-25-features.md` items 12 and 13) | the fixed parts of a publication |
| Hand off as Word, PDF, email HTML | hand-off | half: email HTML and plain text ship; Word and PDF are a data edit away (B13 item 2) | — | the client's format |
| Start a newsletter as its own project | series | missing (`NOW.md` §2) | — | the newsletter writer's studio |

### 1d. Social thread (`format.thread`)

| Operation | Step | State | Products (source) | What it gives |
|---|---|---|---|---|
| Write one post per section under X's 280 limit, which refuses | structure | has: `formats.ts` THREAD caps with sources (ADR 0208), post-composer surface | X (`research/destination-caps-and-counting.md`) | the cap where the writing is |
| Split a long passage into posts at sentence ends under the cap | structure | missing (plan item 14) | Typefully (`reference/research-2026-09-25-features.md` item 11) | a passage becomes a thread |
| Write one version per platform against each platform's cap | versions | missing: roadmap road-3 | plan item 4 (`reference/research-2026-09-25-features.md`) | the same thread, three places |
| Reserve media slots with alt text per post | visual plan | missing: road-3; no image in the model | plan item 4 (features report) | the picture's place and its words |
| See the thread in a post frame | review | missing: `previewFrames.ts` draws ads only; the seam is that file | not found on disk | the thread as the feed shows it |
| Hashtags in their own field | hand-off | missing (plan item 15) | Later, Buffer (platforms-C §3) | an honest count |

### 1e. Article (`format.article`)

| Operation | Step | State | Products (source) | What it gives |
|---|---|---|---|---|
| Write headline, dek, sections, call under a word count | structure | has: `formats.ts` ARTICLE | — | the article's parts |
| Write the SEO title, description, slug, excerpt; see the search result | hand-off | missing: roadmap road-2; the packaging-profile seam takes a second destination as a data record (ADR 0024 §2) | Yoast and Mangools search previews (ADR 0024's survey); the field list is plan item 4 (`reference/research-2026-09-25-features.md`) | the words the article is met by |
| Pull quotes and image slots | visual plan | half: the quote-card record exists on the video's deliverables profile only (`deliverableSpecs.ts`); no image in the model (road-2) | — | the designer's slots |
| Export to a CMS | hand-off | missing: road-2 | not found on disk beyond the roadmap row | the article leaves as a post |
| See it paginated | review | not reachable (U-1) | Docs | the page as it prints |
| Word and PDF | hand-off | half (B13 item 2) | — | the client's format |

### 1f. Campaign and copy (`project.campaign`, the Charter's "and more")

| Operation | Step | State | Products (source) | What it gives |
|---|---|---|---|---|
| Cut the brief to one aim; read it back and mark it confirmed with the date | brief | has: `brief/BriefView.tsx` (ADR 0226) | IPA and BetterBriefs; HoneyBook's agreed state (`research/real-briefs-and-hand-offs.md` D1; `research/scope-confirmation-and-acceptance-blocks.md`, 2026-09-11) | one strategy, agreed |
| Mine the interviews: keyword a phrase, merge keywords, insert a passage with its source | research | has: `MaterialReader.tsx` (ADR 0228, 0230), `KeywordBoardView.tsx` (ADR 0229) | Dovetail tags board, Airstory clipper (`research/copywriting-discovery-tools-of-the-trade.md` F25, F7, 2026-09-06) | the customer's words in the copy |
| Lay the named skeleton; write two or three routes; read them side by side; cull to one; keep the rest | structure and versions | has: seeded sections, `SideBySideLens.tsx`, ADR 0231, 0232 | Ditto variants; "never send one" (F5, F13 of the client-edges entry) | options, then one |
| Rename a term across the job; write a house rule that fires on the exact span | people and hand-off | has: `TermsView.tsx` (ADR 0225), wording rules in Craft (ADR 0227) | Spellbook, Vale, ASD-STE100 (`research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md` F7, F8, F20) | the brand's words held |
| See a pillar's reach before cutting it; cut an asset from the Message; see where assets drifted from the Message | versions | has: `InspectorTab.tsx` `PillarCarriersGroup`, job findings (ADR 0193) | not found in any tool: "the one thing no other tool does" (ADR 0193) | the campaign that knows itself |
| Write the ads to each platform's caps and see them in the result and feed frames | visual plan | has: `formats.ts` ad Formats, `previewFrames.ts`, `AdCardLens.tsx` | Google Ads, Microsoft Ads, Meta (`research/destination-caps-and-counting.md`) | the ad as it shows |
| Shortlist names and lines on a board; cull | structure | has: naming gallery (ADR 0207), Skim as the board | — | the shortlist |
| Hand off the copy deck with the version panel and the change note; strings for the developer | hand-off | has: `publishRecipes.ts` CAMPAIGN, ADR 0198 | copy-deck front matter (`research/copywriting-deliverables-and-tools.md` §1) | client, designer, developer each get theirs |
| Order the emails, set the gaps | series | has: Sequence (ADR 0205) | Kit (email-sequence entry) | the series as a plan |
| Lay the copy in a safe-zone frame with a copy slot | visual plan | missing: roadmap C8 | — | the copy where the design puts it |
| Mark a piece approved; move it through review states | review | missing: M15 (ADR 0223 §3 item 11) | Frame.io, Flow statuses (above) | where each asset stands with the client |
| Reuse the brand object across jobs | series | missing: M15 | — | the client's rules travel |
| See every asset of the campaign by stage | series | missing (as 1a's last row) | Airtable Content Calendar status field (F21) | the campaign's board |

### 1g. Podcast (ADR 0238, proposed, not built)

The seven units map to the life of a piece as follows; the check is §4. P-1 the show and its episodes (series); P-2 the bank, guests, backlog, guest sheet (idea, research, people); P-3 the run of show with breaks, reads, teases (structure, timing, sponsor); P-4 the episode page, feed files, credits, soundbites, numbers (hand-off); P-5 the tape, the log, pickups, sources, the editor's pack (research, recording, hand-off); P-6 the table read in the prompter (recording); P-7 the drama page, sides, cue list (structure, audio plan, people). Products: Riverside, Descript, Captivate, Transistor, Spotify, Apple, the Podcast Namespace, NPR and BBC training (`reference/podcast-grounding-tools-2026-09-25.md`, `-hand-off-`, `-work-`, all read 2026-09-25).

## 2. The whole studio

| What a studio has | Operation | State | Products (source) | What it gives |
|---|---|---|---|---|
| A bin of the project's assets | put every source, still, clip reference and note in one place and drag from it | half: Materials are text only and belong to a document, not the project (`core/document.ts:568` `materials?`; `core/project.ts:5` names project-shared materials as later); listed in the tree, read beside the page, used/unused marked | Premiere's project panel, Scrivener's Research folder, Ulysses' material sheets (research-materials entry, 2026-08-21); Riverside's media board (podcast-tools grounding, support.riverside.com/…/5450109795613, read 2026-09-25) | one bin for the job |
| A timeline or running order beside the page | read the piece on a clock, jump from it | half: `TimelineLanes.tsx`; no rundown table (W-P7), no playhead over the page | NLEs; ENPS, Rundown Studio (timing and rundown entries, 2026-08-20, 2026-08-22) | the clock beside the words |
| Markers | mark while writing; read the marks as a list | has for marking; half for the list (1a) | Premiere markers, Final Cut Timeline Index (marker-panels and bottom-panels entries) | marks you can go to |
| A transport bar | play, pause, scrub, restart, with clocks | has in two lenses: `TeleprompterLens.tsx`, `PreviewLens.tsx` (ADR 0132, 0074); none over the page itself | Plyr, Video.js, native `<video>` (video-player entry, 2026-08-22: github.com/sampotts/plyr/…CONTROLS.md) | the piece played |
| Docked panels and a context-sensitive inspector | fold, close, resize; the right dock reads the selection | has: `NavigatorDock.tsx` (a stack of sections), `PropertiesPanel.tsx` (three tabs, budget full), `Shelf.tsx` (two tabs), saved layout; the owner is questioning the Inspector (A13) | VS Code views, After Effects Properties, Premiere Effect Controls (`research/inspector-and-properties-panels.md`, 2026-08-22; `research/view-switchers-and-window-chrome.md`) | the studio's frame |
| Progressive disclosure through menus | reach every action from the bar, the right-click, the palette, the toolbar's overflow; greyed says why | has: `MenuBar.tsx`, `app/contextMenus.ts`, ADR 0136, ADR 0047 | Docs, PatternFly overflow (`research/toolbars-and-formatting-controls.md`) | nothing hidden, nothing in the way |
| Drag and drop | drag a source onto the page, a mark onto the lane, a piece onto a stage | half: only the section outline reorders by drag (`ProjectTree.tsx`, `Binder.tsx`); no cross-surface drag exists (`KeywordBoardView.tsx` head; ADR 0223 context) | Premiere bin to timeline; Scrivener binder; Airstory's retired drag (F7) | the hand does the wiring |
| A view rail | go to any lens or view from anywhere | has: ADR 0137 | Resolve's page bar, Premiere's header tabs (view-switchers entry, 2026-08-27) | one press, there |
| A read-only page for a second person; roles | share, comment on exact words; viewer, commenter, editor | has: ADR 0235, 0236, `roleLimits.ts` | Frame.io shares, Docs roles (handing-work entry, 2026-09-03) | the next person is in |
| A trash that keeps everything | restore a section, a take, a document, a project | has: `CutsTab.tsx`, ADR 0141 | Notion, Figma, Drive trash (`research/trash-and-version-history-patterns.md`, 2026-08-27) | nothing is lost |
| A view of every piece in a series | see the show's episodes in order | missing: roadmap L2; the Library is a grid of projects, no group above a project (`LibraryPage.tsx`) | Captivate's episode planning; YouTube's playlist field; Airtable's table view (sources in 1a) | the channel |
| A production board with each piece's stage | set a stage on a piece; read every piece by stage | missing: `DocStatus` is set per document and shown nowhere else | Flow Production Tracking, CAVE Academy statuses, Airtable Status (sources in 1a) | what is where |
| A rooms bar (Plan, Write, Package, Hand off, Ship) | move between stages of one project | retired by the owner: ADR 0022 superseded by ADR 0023, "the project tree is how you move" | Resolve pages, Premiere workspaces (ADR 0022) | recorded so a board is not mistaken for it |

## 3. The old plan, re-sorted

Studio instrument = an operation past typing toward the finished piece and its hand-off. Floor = a text editor owes it; fix as a defect.

§4:

1. Lists, links, block quotes: floor. The page owes them.
2. Termbase with an approved translation per language: floor for the flag; the per-language column is the translator's hand-off list, which Names and terms already carries in part (ADR 0186). Floor.
3. Word, PDF, email exports for the written Formats: floor. A data edit (B13).
4. Each format's own package (Thread, Article, Newsletter): studio instrument. It is the packaging seam given to three more types.
5. Translated title and description: studio instrument. The package in the second language.
6. Changes since a named draft, marked in the page: floor. Track changes.
7. Cards and end-screen plan: studio instrument. The last screen is planned with the script.
8. Linked mentions: floor. A wiki's backlinks.
9. Rehearsal: real read time per section, next section in the prompter, pause on silence: studio instrument. The recording step.
10. Find options: floor.
11. Consistency checks: floor.
12. Length goals with a deadline and a per-day figure: the goal is floor (it ships); the deadline and per-day figure are a production board's fields on one piece. Floor as ranked; the deadline belongs to §5's board.
13. Breakdown by category rolled up at hand-off: studio instrument. Pre-production's own document.
14. Split a passage into posts: floor. A thread editor's convenience.
15. Hashtags field: studio instrument, small. A package field with an honest count.
16. Reusable blocks and "save as my starting shape": studio instrument. The channel's fixed parts across pieces.
17. Selection count, draft stamp, typeface, pasted-as-reference, duplicate materials, edit all occurrences: floor, every one.

Owner calls: read aloud with device voices, floor for the cold read but blocked by the no-AI line as the plan says; punctuation as you type, floor; the podcast type, studio; the recorded walkthrough for hand-off, studio instrument (Miro Talktrack, platforms-D).

§5, left out:

- AI drafting, rewriting, dubbing, captions, show notes: out by the owner's line. Correct.
- Grades, readability scores, pass/fail: out by ADR 0004. Correct.
- Scheduling and auto-posting: out; the studio ends before the send (ADR 0205). Correct. A plan with an order and gaps is in, and ships.
- Merge tags per subscriber: out. Correct.
- Autosave in a writer's own project: out by ADR 0011. Correct.
- Checks that send text to a server: out. Correct.
- Brand kits and generated layouts: the generated layout is out; the brand's words as data is in and ships (ADR 0227), and the brand object across jobs is M15. Half wrong as written.
- Kanban boards and block outliners: the block outliner is floor and rightly out. The kanban was dropped for the Charter's "card maze" and "forced stages" (`reference/research-2026-09-25-features.md` §4 kind c; `-platforms-K.md`). See below.
- Velocity dashboards: out by ADR 0004 and ADR 0009. Correct.

**The production board.** A board of a series' pieces by stage was dropped with the kanban, and that was wrong. What it is: one list of the pieces in a project or a show, each with a stage the writer set, sortable by stage, the way YouTube Studio's content list and Airtable's table view show it, and the way Flow Production Tracking keeps a named status per shot. Which principle it touches:

- "Forced stages" (Charter anti-goal) is broken only if a stage gates anything. The studio already has the answer: `DocStatus` draft, revised, final is a plain labelled value that gates nothing (ADR 0026's rule for the target). A stage is that value with a vocabulary per project type, as pack data, which the research itself asks for: three real tools use three different words for the same three ideas (broadcast-rundowns entry, 2026-08-22).
- "Card maze" is broken only if the board is a second navigation of cards. The precedented form is a list with a stage column, not a grid of cards you drag between columns. A drag between columns would also be the studio's first cross-surface drag (ADR 0223 context), so the list form is the one to transcribe.
- ADR 0013, one fact one home: the stage lives on the document; the board reads it, as the Sequence reads the project's own order (ADR 0205).
- ADR 0022's rooms bar is a different thing (stages of one project's chrome) and stays retired.
- ADR 0004: a count of pieces per stage is a fact; a velocity or a burndown is not and stays out.

So the board breaks nothing when it is a stage per piece, set by the writer, read as a list. It was dropped by name association, not by principle.

## 4. The podcast check

ADR 0238 gives the podcast a studio, not a document with podcast words, on the whole: the show is the project; the bank, the guests and the backlog sit at show level; the run of show is a clocked lens with breaks, reads and teases; the tape, its log and the pickups come back to the script; the feed files, chapters, credits and soundbites leave in the podcast's own hand-off. Each of those is an operation, not a form. One caution: P-1 alone (a show with episode documents) is a document with podcast words until P-2 and P-3 land, so the owner's go should read P-1 to P-3 as one arrival.

What its seven units miss, against §2's list:

1. An episode board: every episode of the show with its stage (idea, booked, recorded, edited, published). P-1 lists episodes; no unit gives them a stage. Captivate's episode ideas and planning (`reference/podcast-grounding-tools-2026-09-25.md`: help.captivate.fm/…/how-to-create-an-episode-idea…, read 2026-09-25); Flow and CAVE statuses (above). A podcast tool that shows a stage per episode across the show is not found on disk.
2. Music and sound cue lines for the frame, interview, conversation, solo, story and briefing Formats. Only the drama (P-7) gets a cue list. NPR's script form carries MUSIC and SFX lines for ordinary segments (`reference/podcast-grounding-work-2026-09-25.md`: npr.org/…/what-does-a-radio-script-look-like, read 2026-09-25).
3. The editor's time-coded notes coming back against the run of show. P-5 is outbound (log, pickups, editor's pack). Descript's comments and markers (`reference/podcast-grounding-tools-2026-09-25.md`: help.descript.com/…/10255722202381-Commenting-in-projects, …/10164735239693-Markers-and-chapters, read 2026-09-25).
4. A live clock during the run of show, and marking a moment as it is recorded. The clock is in the "later small" list, not a unit; the marking is the owner's call, recorded as "not now" (ADR 0238). Rundown Studio's broadcast clock (rundownstudio.app/broadcasting/, timing entry, 2026-08-20); Riverside's markers while recording (above). Named, not dropped.
5. The guest's own view of the prompter and the questions. P-2 has the guest sheet that leaves; nothing gives the guest a page to read from. Riverside shares the teleprompter with guests (`reference/podcast-grounding-tools-2026-09-25.md`: support.riverside.com/…/13314946566429-Share-teleprompter-with-guests, read 2026-09-25). The reader's link (ADR 0235) is the seam.
6. A season as an ordered set with counts. In the "later small" list (season counts), not a unit. Apple Podcasts Connect's episode fields (`reference/podcast-grounding-hand-off-2026-09-25.md`: help.apple.com/itc/podcasts_connect/#/itcb54353390, read 2026-09-25).
7. Review states on an episode (approved by the host, the sponsor). Same gap as M15 for every type.

Nothing in the seven units proposes a mode instead of a page; the run of show is a full-width lens by the owner's call, and the table read reuses the prompter. Good.

## 5. The ranking

Ranked by how far each takes the writer past typing toward the finished piece and its hand-off, and by how many writers of that type meet it. Format count is ignored. Missing and half-built only.

1. **The running order beside the page**, a rundown table with front time, length and back time per item, for the video (W-P7, ADR 0095 Feature A deferred) and the podcast's run of show (P-3). Every video and podcast writer meets it; it is the studio's clock. Half.
2. **The production board**: a stage per piece as pack data, read as a list across a project or a show. Every writer with more than one piece meets it. Missing.
3. **The series**: a show that holds episodes, in order, with a season (L2), the podcast's P-1 model made data for the video and the newsletter. Every channel and every publication meets it. Missing.
4. **The recording step**: real read times per section, a typed log of recorded takes and pickups, the next section in the prompter (FR-U125, FR-U050, platforms-D). Every writer who records meets it. Missing; the microphone half conflicts with the studio's line and is named.
5. **The review round**: time-coded notes back against the script, and a review state on a piece (M15). Every writer with an editor or a client meets it. Missing.
6. **The breakdown and the filming day**: categories rolled up from the script, the shoot-day checklist (plan 13, L4). Every writer of a shot video meets it. Missing.
7. **The project's bin**: materials shared across a job's documents, with references to stills and clips as entries. Every writer with more than one document in a job meets it. Half.
8. **The package for each written format**: the article's search result and slug, the newsletter's inbox frame, the thread's per-platform caps and media slots (road-2, road-3), on the packaging-profile and preview-frame seams that already exist as data. Every writer of that type meets it. Missing.
9. **Cards, end screen, and the translated package** for the video (plan 7, plan 5). Most YouTube writers meet it. Missing.
10. **The marker index**: one jumpable list of every mark, `ClipsTab` mounted or the Findings list widened past detached records. Every writer who marks meets it. Half.
11. **Music and sound cue lines** per section (video; podcast non-drama). Many meet it. Missing.
12. **Drag and drop across surfaces**: a passage from the bin onto the page, a mark onto a lane, a piece onto a stage. Everyone meets it. Half.
13. The Short as its own type (road-4); reusable blocks across projects (plan 16); sponsor-version diffs (L3); the delta since the editor's zip (U-2, L5). Missing.
14. The corkboard as a lens over the section order (B23). Missing; the mode conflict is named in 1a.
15. The idea inbox (L7). Missing.

The text-editing floor, kept apart and short: lists, links and block quotes; Find options; consistency checks; changes since a named draft; linked mentions; selection count, draft stamp, typeface, pasted-as-reference, duplicate materials, edit all occurrences; Word and PDF for the written Formats (a data edit); the termbase's flag; split a passage into posts; punctuation as you type (owner call). Fix as defects; never the plan.

## 6. The first twelve

1. **The running order** (video, podcast): a rundown table beside the page with each item's front time, length and back time, the deferred P7 Feature A (ADR 0095; W-P7; `research/timing-runtime-and-position.md`, 2026-08-20, rundowncreator.com/how-it-works/timing-101/).
2. **The production board** (every type): set a stage on a piece from a per-type vocabulary and read every piece of the project or show by stage as a list (`research/broadcast-rundowns-status-and-delivery-marks.md`, 2026-08-22, caveacademy.com/wiki/production/production-statuses/).
3. **The show** (video, podcast, newsletter): a series that holds its pieces in order with a season, ADR 0238's show model as pack data for the other types (roadmap L2; Captivate's episode planning, `reference/podcast-grounding-tools-2026-09-25.md`, captivate.fm/learn-podcasting/planning-podcast-episodes-guide, read 2026-09-25; YouTube's playlist field, `research/youtube-platform-artifacts-and-upload-surface.md`).
4. **The rehearsal** (video, podcast): record the real read time of each section against the estimate, and show the next section beside the current one in the prompter (`reference/research-2026-09-25-platforms-D.md`, PowerPoint and Keynote).
5. **The take log** (video, podcast): a typed log of recorded takes and pickups against the sections, brought back to the script (FR-U125, FR-U050; `reference/podcast-grounding-tools-2026-09-25.md`, support.riverside.com Add markers while recording, read 2026-09-25).
6. **The editor's notes** (video, podcast): time-coded notes from the editor mapped to the line by front time, on the reader's link (`core/handoffPage.ts`; `research/handing-work-to-a-second-person.md`, 2026-09-03, help.frame.io shares).
7. **The review state** (every type): mark a piece approved by the client, the host or the sponsor, ruled to M15 (ADR 0223 §3 item 11; Flow statuses, above).
8. **The breakdown** (video): categories from the script rolled up at hand-off, and the filming-day checklist derived from the shot list (plan item 13; roadmap L4; `reference/research-2026-09-25-platforms-V.md` §1, StudioBinder and Movie Magic).
9. **The project bin** (every type): materials shared across a job's documents, with stills and clips as referenced entries (`core/project.ts:5`; `research/research-materials-and-reference-readers.md`, 2026-08-21, Scrivener's Research folder).
10. **The written formats' packages** (article, newsletter, thread): search result and slug, inbox frame, per-platform caps and media slots, on the packaging-profile and preview-frame seams (roadmap road-2, road-3; `reference/research-2026-09-25-features.md` item 4).
11. **The cards and the end screen, in both languages** (video): a plan beside Packaging and a translated title and description per language (`reference/research-2026-09-25-platforms-C.md` §2 and §1, YouTube support 6140493 and 6388789).
12. **The marker index and the cue lines** (video, podcast): one jumpable list of every mark (Final Cut's Timeline Index, `research/bottom-panels-across-studios.md`, 2026-08-21) and a music and sound cue line per section (NPR's script form, `reference/podcast-grounding-work-2026-09-25.md`, read 2026-09-25).
