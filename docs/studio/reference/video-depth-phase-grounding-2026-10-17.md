# The video type's depth phase, grounded

_Grounding, 2026-10-17, Opus 5.5 (subagent), one batched pass under ADR 0222 §5. Evidence for the builders of eighteen roadmap rows; what is decided goes into each row's ADR when it is built, never here._

**Rows:** P34-read, P34-title, P34-brief, P34-motif, P34-source, P34-voice, P34-names with AR12, P34-quote, P34-ledger, P34-dialect, P34-typing, P34-tashkeel, P34-digits, P34-dub, P34-attest, AR5, and P34-docx's open half. All for the YouTube video type, on the desk and the phone, in English and Arabic. The owner's order of 2026-10-17 sets the bar: everything possible, nothing humble. The scope ruling: the video type and the account, no new project types.

**New web evidence this pass,** one entry per topic, each with its sources and dates:

- [`../research/dubbing-script-dapt-and-attested-translation.md`](../research/dubbing-script-dapt-and-attested-translation.md): W3C DAPT read first-hand, Weblate's translation states.
- [`../research/read-aloud-and-rehearsed-timings.md`](../research/read-aloud-and-rehearsed-timings.md): Word's Read Aloud, PowerPoint's Rehearse Timings, the Web Speech API, W3C PLS aliases, YouTube's 30-second intro.
- [`../research/names-mentions-merges-and-spelling-variants.md`](../research/names-mentions-merges-and-spelling-variants.md): Obsidian's mentions and aliases, Logseq's merge on rename, PerfectIt's Spelling Variations.
- [`../research/writer-set-rules-claim-marks-and-reports.md`](../research/writer-set-rules-claim-marks-and-reports.md): Vale's substitution rule, Wikipedia's citation needed, ProWritingAid's Echoes, Zotero's reports.
- [`../research/arabic-display-and-proofing-profiles.md`](../research/arabic-display-and-proofing-profiles.md): a face and size per script (Word, Firefox), Word's numeral shapes, Hijri dates, Word's proofing language, Word's locked range, the W3C Arabic gap analysis on selection.

Reused from the corpus without re-buying: Netflix's dubbing script spec and Arabic speaking rates ([`../research/arabic-read-aloud-and-handoff.md`](../research/arabic-read-aloud-and-handoff.md)), YouTube's Test & compare ([`../research/youtube-platform-artifacts-and-upload-surface.md`](../research/youtube-platform-artifacts-and-upload-surface.md) §5), the prompter's controls ([`../research/teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md), [`patterns/the-prompter-on-a-phone-and-a-tablet.md`](patterns/the-prompter-on-a-phone-and-a-tablet.md)), Zotero's drag of an annotation into a note ([`patterns/linking-a-passage-to-the-writing.md`](patterns/linking-a-passage-to-the-writing.md)), the writer's own words across the trade ([`../research/writers-own-words-dictionaries-and-glossaries.md`](../research/writers-own-words-dictionaries-and-glossaries.md)), forbidden terms ([`../research/forbidden-and-required-terms-in-writing-tools.md`](../research/forbidden-and-required-terms-in-writing-tools.md)), ALReq's numerals ([`../research/arabic-script-standards-and-typography.md`](../research/arabic-script-standards-and-typography.md)), digit families across a pair ([`../research/source-target-pair-checks.md`](../research/source-target-pair-checks.md)), Arabic varieties ([`../research/register-and-language-variety.md`](../research/register-and-language-variety.md)), partial diacritisation (Elgamal and Habash, in the read-aloud entry).

## 0. What every unit of this phase shares

**The seams that carry it as data (ADR 0002, ADR 0222 §7).** Every capability below is declared, never hardcoded:

- `Format.checks` (`packages/core/src/types.ts`, pinned by `formatChecks.test.ts`) for every new Findings check: `quote`, `consistency`, `motif-rest`, `review-list`. The video's Format (`packages/packs/src/formats.ts`) declares them; the campaign's Formats decide for themselves.
- `ProjectType.rootNodes` and `documentNodes` (`packages/packs/src/projectTypes.ts`) for a page in the project tree. Names and terms (`terms`) is already declared by every type.
- `DeliverablesProfile` (`packages/packs/src/deliverableSpecs.ts`) for the dubbing script, the speakers, the digit profile (`numeralSystems` is already there) and the Arabic varieties (`arabicRegisters` is already there, ADR 0067).
- `PackagingProfile` (`packages/packs/src/packagingProfiles.ts`) for the hook window and Test & compare's limit.
- `BriefProfile` (`packages/packs/src/briefProfiles.ts`) for what the prep sheet gathers.
- `publishRecipeId` and `publishRecipes.ts` for what the hand-off carries.

**The three guards.** `vocabulary.test.ts` for every new noun (one word, one thing, ADR 0039), `patterns.test.ts` for every new control (one pattern, one implementation, ADR 0046), `precedents.test.ts` for every new surface (one named precedent, the ADR 0046 addendum). A builder adds the rows before the code.

**Bytes.** Read against `apps/studio/.size-limit.json` at HEAD `71a8e2e6`:

- The phone family ("Phone studio, all on-demand chunks") is at 128.4 of 128.5 kB. Every phone part below is a new on-demand chunk with its own row by ADR 0129's ten-per-cent method, pinned in `startupChunks.test.ts`, and the family row is re-measured in an ADR 0129 addendum in the same commit, the way PH-1, S-12 and MB-1 did it. That is the codebase's own idiom, not a raised budget; but the phase adds an estimated 14 to 22 kB to the family, so the main session should expect the family row to grow by that much across the phase.
- What a writer loads at the start ("all JS a writer loads", 347 kB) has had less than 10 kB of room since C-4 and MB-1 (ADR 0129's addenda). The Findings checks live in `packages/core/src/checks.ts`, which the start loads. A new check's code therefore goes into its own module loaded when Review writing runs, as `packagingInstrument.ts` and `backCatalogueWordImport.ts` were split (ADR 0129). Any Inspector group added here goes on demand the same way.
- Named on-demand chunks this phase touches: `readLenses` (15.6 kB, the prompter and Preview), `projectViews` (5.1 kB, Names and terms), `PhoneTerms` (1.9 kB), `PhoneDeliverables` (11 kB), `PhonePackaging` (5.3 kB), `handoffSurfaces` (37 kB), `MaterialReader` (7.6 kB), `PhoneBrief` (2.2 kB), `propertiesSheet` (9 kB), `reviewSheet` (5.5 kB).

**No AI, no score.** Every unit below is mechanical: it holds what the writer wrote, counts, matches and times. Two capabilities in these rows would need a model; both are held, with the mechanical form built instead (§11, §12).

**The checks every unit writes first** (ADR 0246, run until they pass, real browser, on a port of the builder's own): the unit's surfaces in English and Arabic, at the desk (1280 wide, fine pointer) and the phone (375 wide, coarse pointer, Pixel 7 profile), in Chromium, Firefox and WebKit, each with a positive control beside the negative one (HANDOFF 8). The Arabic project is the one `arabic-project.spec.ts` seeds. Every string is checked against `ai-writing-signs.md` and is a first-pass Arabic string for the owner's A12 pass.

## 1. P34-read: the cold read

**The writer's job.** Rehearse: hear the script read by a voice that is not yours, time your own read part by part, and play it back.

**Precedents.**

- Word's Read Aloud (Microsoft Support, "Listen to your Word documents", read 2026-10-17): Review ▸ Read Aloud; Play, Pause, Previous and Next by paragraph, Stop; a gear with "Reading speed" and "Voice Selection"; it starts at the selection or the cursor; Ctrl+Alt+Space, Ctrl+Space, Ctrl+Left and Right, Alt+Left and Right.
- PowerPoint's Rehearse Timings (Microsoft Support, "Create a self-running presentation", search summary 2026-10-17): Slide Show ▸ Rehearse Timings; a Rehearsal toolbar with Next, Pause, Repeat and the slide's time; at the end the total and "keep the timings?"; kept timings show beside each slide. PowerPoint's Record (narration with timings per slide) is the same journey with a microphone; it was not read first-hand this pass and the builder confirms its controls before building the recording half.
- The browser's engine: `speechSynthesis` and `SpeechSynthesisUtterance` (MDN, read 2026-10-17), Baseline since 2018, with `boundary` events for the word being spoken. `MediaRecorder` for the recording.
- W3C PLS's `alias` (Recommendation, 2008) for a spoken form kept beside the written one.

**How the studio adapts it.** Three instruments, one journey, on the one continuous page:

1. **Read aloud.** Word's control, whole: View ▸ Read Aloud (the studio has no Review menu; ADR 0013 caps the bar at six, and View already holds Review writing), Play and Pause, Previous and Next by section, Stop, and a gear with Reading speed and Voice. It starts at the caret. The word being spoken is marked on the page from `boundary` events, and the page stays editable (ADR 0003). It reads the script as the prompter does: delivery marks, breath marks and screen notes are not spoken (FR-U264's exclusion, already asserted for `toAutocue()`), and an Arabic word with a vocalised form in the pronunciation guide is spoken from that form (PLS alias; §12). Each line is spoken in its own language, from the script-derived `lang` of `passageLanguage.ts`.
2. **Rehearse timings.** PowerPoint's toolbar on the studio's prompter, because the prompter is where the script is read aloud: in the Teleprompter, "Rehearse timings" starts a timer per section with Next, Pause, Repeat and the section's time; at the end it gives the total and asks "Keep these timings?". Kept, each section carries its measured seconds, and a new rehearsal replaces the last, as PowerPoint's does. The measured time becomes a third clock beside the two ADR 0015 ships: "Your read" in the Inspector's section facts and as a column in the Outline (`outlineColumns.ts`, hidden by default like Runtime). It is a measurement, labelled as the writer's, never a grade. One extension: "Use as my pace" sets the writer's speaking pace (`pace.ts`, Preferences ▸ General) from the kept read's words over its seconds, since the studio already lets the writer state a pace.
3. **Record the read.** The same rehearsal with the microphone on. The recording is kept per section on this device only and plays back from the section's facts. Sized to the studio (principle 6): audio is not synced to the account and not put in the `.ktb`; one recording per document, the latest, replaced by the next. Opus audio at 32 kbit/s is about 2.4 MB for a ten-minute script; kept on the account it would cost about $0.015 per GB-month on R2, roughly $18 a month for 10,000 writers keeping 50 reads each, which is why it stays on the device. The kept timings (a few numbers) do travel with the document.

**What the studio has.** `apps/studio/src/pages/editor/TeleprompterLens.tsx` and `teleprompterView.ts` (the reading surface, its transport and settings), `packages/core/src/pace.ts` and `runtime.ts` (the two clocks), `apps/studio/src/pages/editor/outlineColumns.ts`, `InspectorTab.tsx` (section facts), `packages/core/src/textExports.ts` (`toAutocue`), `packages/core/src/passageLanguage.ts`, `features/preferences/PreferencesProvider` (the writer's pace). Nothing speaks or records today (no `speechSynthesis` or `MediaRecorder` in `apps/studio/src`).

**The seam.** A Format that `statesAPace` (`types.ts`) offers the three; the video's does. The Outline column is declared in `outlineColumns.ts` as the others are.

**Where it lives.**

- Desk: View ▸ Read Aloud, its transport docked at the head of the page (Word's control sits over the document's top trailing corner; precedent: Word's Read Aloud). Rehearse timings and Record in the Teleprompter's transport and in View (precedent: PowerPoint's Rehearse Timings and Record). "Your read" in the Inspector and the Outline (precedent: PowerPoint's Slide Sorter showing each slide's kept time).
- Phone: the document's More, first group, beside Teleprompter, Preview and Side by side (ADR 0247 point 5: views are full screens). Read aloud is a full screen with the page and its transport at the foot; Rehearse timings and Record are rows in the prompter's settings sheet (`patterns/the-prompter-on-a-phone-and-a-tablet.md`). The builder's first pass checks whether Word for iPhone ships Read Aloud and copies its placement if it does.

**Checks first.** `getVoices()` logged in each engine and on the Pixel profile, to learn which Arabic voices exist (not known; headless engines may have none, so the control must say when no voice reads Arabic, in the form of a greyed row with its reason, ADR 0247 point 2); Read aloud plays from the caret and marks the spoken word, English and Arabic; Previous and Next move by section; delivery and breath marks are not spoken; a rehearsal kept shows "Your read" per section and its total; a rehearsal declined leaves nothing; Record asks for the microphone, plays back, and a second recording replaces the first; nothing audio enters the `.ktb` or the account's sync; the phone's three entries in More and the prompter sheet.

**Size and bytes.** Medium, three sittings. All of it rides `readLenses` (15.6 kB; about +3 to 4 kB) or a new on-demand `readAloud` chunk; the phone adds about 1.5 kB to the family.

**AI or a verdict.** Neither. The voice is the device's own; the times are measured.

## 2. P34-title: titles, thumbnail text and the hook, as one pack

**The writer's job.** Write the candidates a video is met by, the titles, the thumbnail words and the opening lines, and choose the set to test.

**What already ships, so this row is mostly built.** Packaging (ADR 0024, ADR 0082, ADR 0208): title and thumbnail-text candidate lists, three to start, never deleted, one marked as chosen; a grapheme count under each against YouTube's 100-character title limit (`apps/studio/src/pages/editor/packaging/CharacterCount.tsx`); the thumbnail-words convention (`packagingProfiles.ts`, `thumbnailTextWords`); safe-area and crop previews; the promise strip with the hook derived from the hook section (`packages/core/src/packaging.ts`, `videoPromise`). Hook candidates already exist as takes on the hook section (`packages/core/src/takes.ts`, Final Draft's Alternate Dialogue).

**What remains.**

1. **The hook in the pack.** Packaging gains a Hook group that lists the hook section's takes and switches the live one, as the section's own Previous and Next do. One fact, one home: the takes stay on the section, and Packaging points at them ([`../research/pointing-at-a-fact-that-lives-elsewhere.md`](../research/pointing-at-a-fact-that-lives-elsewhere.md)).
2. **The hook's length meter.** The hook's spoken seconds at the writer's pace, stated against YouTube's own window: Analytics measures the intro as the first 30 seconds (YouTube Help 9314415, search summary 2026-10-17). It says "About 22 seconds. YouTube measures the first 30." as a count, in `CharacterCount`'s form (quiet until near the window, words not colour over it). The window is pack data with its `limitSource`.
3. **The test set.** YouTube's Test & compare takes up to 3 titles and thumbnails for one video, not for Shorts or Premieres (corpus §5). Each candidate gains "Test" beside "Chosen"; at most three of each kind; the hand-off's packaging file lists the test set under its own heading. Mailchimp's and Google Ads' variant sets are the same shape (ADR 0024's research).

**What it builds on.** `packaging.ts`, `packagingInstrument.ts`, `PackagingView.tsx`, `PhonePackaging.tsx`, `takes.ts`, `pace.ts`, `deliverableExports.ts` (the packaging file in the hand-off).

**The seam.** `PackagingProfile`: the intro window (30 s, with its source) and Test & compare's limit (3, with its source and its exclusions), in `packaging.youtube`.

**Where it lives.** Desk: the Packaging view (precedent: YouTube Studio's details page with Test & compare's set). Phone: the Packaging screen (ADR 0247 P3; precedent: the same).

**Checks first.** The hook group lists every take and switching one changes the page; the meter states seconds at the writer's pace and changes when the pace changes; a fourth Test mark is refused with its reason; the hand-off lists the test set; Arabic hook timed at the Arabic pace; phone and desk.

**Size and bytes.** Small, one sitting. `packagingInstrument` (2 kB row; about +0.6 kB), `PhonePackaging` (+0.5 kB).

**AI or a verdict.** Neither. ADR 0024 already refused a title-matches-script grade (FR-U142, cut).

## 3. P34-brief: the piece-prep brief

**The writer's job.** Before writing, gather what you already have on this subject into one sheet to read: the brief, your sources and the passages you marked, the names, and what you have said about it before.

**Precedent.** Zotero's reports (zotero.org/support/reports, read 2026-10-17): "Generate Report from Collection" builds a read-only HTML page of the items' metadata, notes and attachments, opened in its own window, saved with File ▸ Save and printed with File ▸ Print, sorted as the collection is.

**How the studio adapts it.** "Prep sheet" on the Brief: a read-only page made from what the job holds, nothing generated:

- the brief's fields (`brief.ts`), in the profile's order;
- each material with its sources and its marked passages and their keywords (`MarkedPassage`, ADR 0228), in the materials' own order;
- the names and terms with their notes (`lexicon.ts`);
- the job's keywords (`renameKeyword.ts`, `jobKeywordPlaces`);
- what the back-catalogue already says: for each name and keyword the writer ticks, the concordance's hits across the library (`search.ts`, `searchDocuments`, FR-U170), five per term, each with its document and section.

It opens in the middle pane as a page, with Print and the PDF and Word exports the script already has (ADR 0143). It is the writer's working material, so the hand-off holds it back by default, as it holds back the brief (FR-U059's held-back list).

**The seam.** `BriefProfile` gains which parts the prep sheet gathers; the video's profile names all five.

**Where it lives.** Desk: a "Prep sheet" act in the Brief view's header, the page in the middle pane (precedent: Zotero's report window). Phone: the Brief screen's More ▸ Prep sheet, a pushed read-only screen with the share sheet (ADR 0247 point 6; precedent: the same report, as Zotero's iOS app has no report the phone takes the desk's page in the phone's reading form; the builder records this in the precedent line).

**Checks first.** The sheet lists every part, in order, in both languages; a ticked term shows its hits from other projects; an empty project shows the brief alone; Print and the PDF export carry the sheet; the hand-off does not carry it unless ticked.

**Size and bytes.** Medium, one sitting. In `projectViews` (5.1 kB; +1.5 kB) and `PhoneBrief` (+0.8 kB). The library read is the one `renameTermEverywhere` uses, on demand.

**AI or a verdict.** Neither. U234's unranked angles stay an owner-decision row (FR-U234) and are not part of this.

## 4. P34-motif: motifs and callbacks, with rest rules

**The writer's job.** Plant a phrase on purpose, see every time it returns along the run time, and space its returns by a rule you set.

**Precedents.**

- ProWritingAid's Echoes (search summary, 2026-10-17): repeats within a set word count, customisable. The studio's echo check is this form (`ECHO_WINDOW = 40` in `checks.ts`).
- Markers along a timeline: Final Cut's Timeline Index and Premiere's Markers panel ([`../research/marker-panels-and-selects-reels.md`](../research/marker-panels-and-selects-reels.md)).
- The studio's own Promises group in the Inspector (ADR 0015, `InspectorTab.tsx` `PromisesGroup`), "Mark as setup" from where the writer is.
- No product sets a minimum distance for a phrase repeated on purpose. The rest rule is a mechanism this studio designs (Charter: adapt and extend), with Echoes as its nearest form. The Deewan registry specified one (per-piece cap, minimum gap; `docs/_archive/2026-08-12/studio-vision/feature-audit/INV-D-deewan-full-features.md` #138).

**How the studio adapts it.**

- Select words, "Mark as motif". The motif is the phrase as the writer wrote it, matched through the shipped normaliser (Arabic definite-article forms and the search fold, `checks.ts` `phraseSpans`), so an Arabic motif finds its returns.
- The Inspector's Motifs group lists each motif with every use, its front-time from the speaking clock, and the gap since the last use, in seconds and in words. Each use jumps to its place.
- A rest rule per motif, both optional: "at least N seconds apart", "at most N times". A use that breaks it is a Findings line in the writer's own terms ("returns 40 seconds after its last use; your rest is 2 minutes"), dismissable and judged-stays-judged (AR11).
- A marked motif is exempt from the Echo finding: the repetition is deliberate.
- The Shelf's Timeline gains a Motifs lane with a tick at each use (HANDOFF 3: the Shelf holds time and sequence instruments).
- Callbacks to an earlier moment are the Promises the studio already ships (setup and payoff); this row does not duplicate them, and FR-U121 (planting a cadence) stays its own owner-decision row.

**What it builds on.** `checks.ts` (`findEchoes`, `phraseSpans`), `InspectorTab.tsx`, `TimelineLanes.tsx`, `runtime.ts`, `findingDismissals.ts`, `document.ts` (a `motifs` record beside `promises`).

**The seam.** `Format.checks` declares `motif-rest`; the Inspector group shows where the Format is a spoken one, as the Promises group's rule already reads.

**Where it lives.** Desk: the Inspector's Motifs group (precedent: the studio's Promises group, ADR 0015), Findings (precedent: ProWritingAid's Echoes report), the Timeline lane (precedent: Final Cut's markers on the timeline). Phone: the properties sheet's Inspector and the Review writing sheet (ADR 0247 point 3); no Timeline on the phone, as today.

**Checks first.** Marking a phrase lists its uses with times; an Arabic motif with and without ال finds both; a rest rule broken shows one finding and a dismissed one stays dismissed; a marked motif makes no Echo finding while an unmarked repeat still does; the lane ticks match the list; phone sheet.

**Size and bytes.** Medium, one sitting. The group and the check go on demand (start budget); about +2 kB desk, +1 kB phone.

**AI or a verdict.** Neither. It counts and times the writer's own phrase.

## 5. P34-source: sourcing status, never a verdict

**The writer's job.** Mark a claim that still needs its source, and see what each line rests on.

**Precedents.**

- Wikipedia's "citation needed" (Template:Citation_needed, read 2026-10-17): an inline mark after the words, with a month and year and an optional reason; a span form for exact words; removed when a citation is added. The templates that judge a source (Dubious, Failed verification) are a different kind and are refused here (ADR 0004; FR-U164's grading is refused in the reconciliation).
- The journalist's TK ("to come"), the same mark in print practice.
- Zotero's item types (Interview, Web page, Report, Book, Newspaper article, Letter and the rest) for what kind of source a material is.

**How the studio adapts it.**

- "Needs a source" on a selection: a quiet mark on the words, its date, and an optional reason, shown as Wikipedia shows it, after the words. Linking a source over those words (an exact passage link or Edit ▸ Link to source) takes the mark off in the same act, as Wikipedia's rule says.
- A material's kind, chosen from Zotero's list (pack data), optional.
- What a line rests on, derived and stated: "Rests on 2 sources: an interview and a report", from the links that already exist (ADR 0020, ADR 0170). Nothing says whether that is enough.
- Findings lists the open marks (a `sourcing` group); the Outline's Source column (W-A2) shows the count.
- The hand-off gains a sources table for whoever checks the facts: each linked line, its sources, and every open mark. FR-U143 and FR-U179 already state which sources reached the writing.

**What it builds on.** `document.ts` (`MaterialPassageLink`, `SectionLink`, `MaterialItem.sources`), `anchoredRecords.ts`, `outlineColumns.ts`, `FindingsPanel.tsx`, `deliverableExports.ts`, `commands.ts` (Edit ▸ Link to source, the Markers menu).

**The seam.** The material kinds are pack data in `DeliverablesProfile` beside the footage types; `Format.checks` declares `sourcing`; the hand-off's table is a `publishRecipes.ts` item.

**Where it lives.** Desk: Markers ▸ Needs a Source on a selection, the mark on the page, the Inspector's sources for the selected line (precedent: Wikipedia's inline tag). Phone: the "+" on the bar above the keyboard holds "Needs a source" (ADR 0247 point 5), and the Review sheet lists them.

**Checks first.** The mark sits after the words with its date; linking a source over them removes it; a line with two links states both kinds; the hand-off's table lists marks and links; Arabic words marked with the mark on the reading edge.

**Size and bytes.** Medium, one sitting. +1.5 kB desk (on demand), +0.8 kB phone, +1 kB `handoffSurfaces`.

**AI or a verdict.** Neither: presence and kind, never whether a source is good.

## 6. P34-voice: the writer's own voice guide and review list

**The writer's job.** Keep the channel's own rules for words, what to avoid, what to say instead and why, plus the terms to check before air, and see where the script meets them.

**What already ships.** ADR 0227's wording rules: avoid, instead, reason and the date changed, at the job's scope, in the Craft drawer's constraint rack, read by the `constraint` check through the Arabic-aware normaliser (`packages/core/src/craftInstruments.ts`, `checks.ts`). Every type has the rack; the video seeds no rule (`projectTypes.ts`). So the voice guide half is built.

**Precedent for what remains.** Vale (docs.vale.sh, read 2026-10-17): a rule file with a `swap` map, a message, a level and a replace action. Vale's existence rule with a low level is the review list: words reported, nothing proposed. The CAT tools' forbidden-term QA is in the corpus.

**What remains.**

1. **A review list.** A second rule kind beside "say instead": "check before air", a term and why. It reports each use as a Findings line with the writer's reason ("On your review list: legal names need a check"). It never suggests a replacement. Sensitive names, a religious term, a brand under embargo.
2. **Moving a guide between projects.** One channel's rules serve every video. The rack gains "Copy rules from another project…", reading the other project's rules once (the library read `jobObservationsFor` uses), since the studio has no cross-project record (ADR 0186's reason) and a copy stays true when one project is shared and another not.
3. **The hand-off** names the rules the script was checked against, in the editor's notes, as Netflix's terminology list is named to the translator.

**What it builds on.** `craftInstruments.ts` (`WordingRule`, `ConstraintScope`), `checks.ts` (the `avoid` match), `CraftTab.tsx`, `propertiesCraft.tsx` (the phone), `findingDismissals.ts`.

**The seam.** `ProjectType.constraints` seeds; `Format.checks` declares `review-list`.

**Where it lives.** Desk: the Craft drawer's rack (precedent: ADR 0227's own, Vale's rule file). Phone: the Craft tab of the properties sheet and the Review sheet.

**Checks first.** A review term in Arabic with ال is found; it offers no fix; a dismissed use stays dismissed; rules copied from another project arrive whole and can be edited here without changing there.

**Size and bytes.** Small to medium, one sitting. `CraftTab` (12 kB; +1 kB), `propertiesCraft` (+0.5 kB).

**AI or a verdict.** Neither. The list is the writer's; the studio matches it.

## 7. P34-names with AR12: one page per name, its mentions, and merging

**The writer's job.** Open a name and see every place the job says it, in any of its spellings, then merge two entries that are one person, or split one that is two.

**What already ships.** Names and terms (ADR 0186): a word and a note per entry at the project, three ways in, respected by the Arabic spelling check, carried into the hand-off (`packages/core/src/lexicon.ts`, `apps/studio/src/pages/editor/terms/TermsView.tsx`, `PhoneTerms.tsx`). Rename across the job (ADR 0225, `renameTerm.ts`). The keyword board's places per keyword and its merge-as-rename (ADR 0229, `renameKeyword.ts`, `KeywordBoardView.tsx`, `StudioProvider.tsx` `readJobKeywords`).

**Records this corrects.** FR-U184 says the mention list "needs every document in the project loaded"; ADR 0225 and ADR 0229 have since shipped that job-wide read. FR-U185 says an entry has "no identity behind it" to merge; aliases give it one.

**Precedents.** Obsidian's Backlinks (linked and unlinked mentions; Collapse results, Show more context, Change sort order, Show search filter) and Aliases (other names as a list, their mentions found too), both read 2026-10-17. Logseq: rename onto an existing page merges, after a confirmation (forum, search summary). Dovetail's merge as ADR 0229 records it. JetBrains' Find Usages for the grouped list ([`../research/where-used-lists-before-an-edit.md`](../research/where-used-lists-before-an-edit.md)).

**How the studio adapts it.**

- An entry opens as its own page in the Names and terms view: the word, its note, "Also written" (its aliases), a pointer to its pronunciation entry if one exists (the deliverable's record stays its home), and Mentions: every place in the job the word or an alias appears, grouped by document then section, with a line of context, Show more context for the whole paragraph, and a jump to the place.
- Matching is exact for the word, case included (ADR 0225's rule), plus the aliases the writer lists. The fold-equal spellings appear on the page as "Written another way" (§8), so the page shows them without guessing.
- Merge: rename an entry to a word already listed; the page says "“X” is already a name here, so the two become one" before the press (ADR 0229's sentence form); the notes join, the old word stays as an alias, and the writer chooses whether the text is renamed too (ADR 0225's job-wide rename, one ⌘Z on the open document).
- Split: move an alias out to its own entry, with its own note.
- Redirect is the alias itself: the old spelling points at the entry.
- AR12's remains (the mention index and the term-consistency check) are this section and §8; the roadmap carries one capability in three rows (see the record lines at the end).

**The seam.** `rootNodes: 'terms'`, already declared by every type.

**Where it lives.** Desk: the Names and terms view, a list and the entry's page (precedent: Obsidian's note with its Backlinks pane; for the merge sentence, ADR 0229's board). Phone: Names and terms is a list whose row pushes the entry's page (ADR 0247 point 1, the navigation stack; precedent: Obsidian mobile's backlinks under the note).

**Checks first.** An entry's page lists mentions in two documents with context; an alias's mentions appear; a jump lands on the words; merging two entries keeps both notes and an alias, and the rename is offered and undoable; splitting an alias makes an entry; Arabic names; phone push and back.

**Size and bytes.** Medium, two sittings (the page with mentions; merge and split). `projectViews` (+2 kB), `PhoneTerms` (1.9 kB row; +1.2 kB).

**AI or a verdict.** Neither.

## 8. P34-ledger: one name, spelled one way

**The writer's job.** Find a name written two ways and settle on one.

**Precedent.** PerfectIt's Spelling Variations and Accents, and its correcting steps (read 2026-10-17): the forms found, "select the preferred form", the locations (up to 500), Fix per location and Fix All "with caution", Next.

**How the studio adapts it.** A `consistency` check in Findings, with no similarity threshold, so it needs none of the near-match measuring ADR 0186 refused to guess:

- For each name and term, the script's forms that equal it under the shipped fold (the alef forms, tatweel, diacritics, bidi controls; ى/ي and ة/ه kept apart, `searchNormalization.ts`) or under case, but differ in exact form, and every listed alias.
- The finding names the forms with their counts ("Written two ways: غوغل 12, جوجل 3"). Its fix is AR10's: "Change to غوغل" per place, and "Change all", with PerfectIt's caution as the row's second line.
- A pull pass over every word, PerfectIt's own scope: Review writing ▸ Spelling variations lists words the fold makes one but the page writes two ways, each with "Add to names and terms" for the form the writer keeps. Whether it floods on real Arabic is measured first on the owner's seeded episodes (ADR 0186 measured the hamza class at about one word in a hundred); if it does, it stays a pass the writer runs and never a standing check.
- Across the job, on the name's page (§7), the forms and counts in every document.

**What it builds on.** `searchNormalization.ts`, `checks.ts`, `findingFix.ts` (AR10), `findingDismissals.ts` (AR11), `lexicon.ts`, `arabicSpelling.ts`, `lexiconInChecks`.

**The seam.** `Format.checks` declares `consistency`.

**Where it lives.** Desk: Findings (precedent: PerfectIt's check pane). Phone: the Review writing sheet.

**Checks first.** Two Arabic forms differing by hamza on alef make one finding with both counts; ى/ي do not; "Change all" rewrites every place and one ⌘Z undoes it; an alias is not a finding when the writer lists it as allowed; the pull pass on the seeded episodes is counted and the count written into the row's ADR.

**Size and bytes.** Medium, one sitting. The check on demand (+1.5 kB), the phone sheet +0.5 kB.

**AI or a verdict.** Neither. Consistency, never correctness.

## 9. P34-quote: exact-quote protection

**The writer's job.** Keep a quoted passage word for word as its source has it.

**Precedents.** The passage link's own captured quote (`DurableTextRange.quote`, the W3C Web Annotation quote-selector shape, `textRange.ts`), which ADR 0077 already made the quote card's source. Word's "Do not check spelling or grammar" on a selection (Microsoft Support, search summary 2026-10-17) for keeping checks off quoted words. INV-E #80's rule from the Katib audit, "tashkeel-strip-except-quotation", for the prompter. Word's locked content control was weighed and refused: it is a forms-and-templates control, and a locked range would be a gate on the one continuous page (ADR 0003).

**How the studio adapts it.**

- A passage inserted from a material is an exact quote by construction; any passage link can be marked "Exact quote" or unmarked.
- A `quote` check: when the page's words and the source's words differ after NFC, Findings says "The quote in “Opening” no longer matches its source", with "Restore the source's words" as its fix and "Mark as edited" for a quote the writer trims on purpose (AR10, AR11).
- What reads the page treats an exact quote as untouchable: the Arabic operations and checks skip it (Word's no-check rule), the prompter's Hide diacritics keeps its diacritics (INV-E #80: a Qur'anic or hadith quotation keeps its vocalisation), Find and replace's Replace all leaves it unless the writer includes quotes.
- The quote card already takes the link's captured words; it now shows when they drifted.

**What it builds on.** `document.ts` (`MaterialPassageLink`, `insertPassageIntoSection`, `reanchorPassageLinksForSection`), `textRange.ts`, `checks.ts`, `arabicOperations.ts`, `teleprompterView.ts` (`DIACRITICS`), `findReplace.ts`, `documentDeliverables.ts` (quote cards).

**The seam.** `Format.checks` declares `quote`.

**Where it lives.** Desk: the mark on the passage, Findings, the Inspector's link facts (precedent: the studio's passage link, `patterns/linking-a-passage-to-the-writing.md`). Phone: the Review sheet and the passage's sheet.

**Checks first.** Editing one letter of an inserted quote makes one finding; Restore puts the source's words back and one ⌘Z undoes it; Mark as edited silences it; Hide diacritics leaves an Arabic quote vocalised and strips the rest; Remove tatweel and Replace all leave it; Arabic and English.

**Size and bytes.** Medium, one sitting. The check on demand (+1 kB); `readLenses` +0.3 kB.

**AI or a verdict.** Neither: an exact comparison after NFC.

## 10. P34-attest: a protected original with an attested translation

**The writer's job.** Quote a source in its own language, give your translation beside it, and sign for the translation.

**Precedent.** Weblate's states (`weblate/utils/state.py`, read 2026-10-17): Empty, Needs editing, Translated, Approved, and Read-only for a string nobody may change; its editor shows the source above the translation with the state beside it. The CAT tools' confirmed segment with its user and date (corpus). Netflix's rule that a title uses the approved translation (corpus).

**How the studio adapts it.**

- On an exact quote (§9), "Add a translation": the language (the pack's languages, ADR 0067), the text, and its state, "Draft" or "Attested". Attested records who (the account's name, or the name the writer types when signed out) and when.
- The original stays as its source has it (§9). The translation can change; changing an attested one returns it to Draft, as Weblate returns an edited string to its earlier state.
- The quote card shows the original, the translation beneath it, and "Translation: Name, 17 October 2026" once attested. The captions in that language use the attested words for that quote. The hand-off carries both, and the dubbing script (§14) takes them for that event.

**What it builds on.** `documentDeliverables.ts` (quote cards), `translations.ts`, `captions.ts`, `deliverableExports.ts`, `features/account` (the name).

**The seam.** `DeliverablesProfile.languages`; the quote-card spec in `deliverableSpecs.ts`.

**Where it lives.** Desk: the quote card in Deliverables, and the passage's facts in the Inspector (precedent: Weblate's translation editor). Phone: the quote card's record screen with Previous and Next (ADR 0247 point 6).

**Checks first.** An Arabic quote with an English translation shows both on the card; Attested shows the name and date; editing an attested translation returns it to Draft; English captions use it; the hand-off carries both, directions kept (`bidiIsolate.ts`).

**Size and bytes.** Medium, one sitting. `PhoneDeliverables` (11 kB; +1 kB), desk deliverables +1.5 kB.

**AI or a verdict.** Neither. The translation is the writer's; "Attested" is their own word for it.

## 11. P34-typing: the Arabic-typing qualification check

**The writer's job.** Type, move, select, copy and paste Arabic and mixed text on the page and get what the browser's own text field gives. This row is a test suite that qualifies the page, not an instrument on screen.

**Precedent.** The Katib audit's own definition, "Arabic Editing Qualification (AEQ) gate": caret traversal, grapheme boundaries, word selection, quotation identity and clipboard round-trip, human-typed, before feature work (`docs/_archive/2026-08-12/studio-vision/feature-audit/INV-E-katib-script-studio.md` #184). The W3C Arabic gap analysis (read 2026-10-17) publishes no editing test list; it states that all major desktop browsers select a whole word on a double-click. So the reference is the engine's own `<textarea>`: the page must do what it does with the same keys.

**How the studio adapts it.** A Playwright spec over Chromium, Firefox, WebKit and the Pixel 7 profile (ADR 0126), pressing real Arabic keys (`e2e/arabicKeys.ts`, `pressArabic`, D-B12), each case run twice, once on the page and once on a plain textarea beside it as the positive control:

1. Arrow keys across Arabic, English and mixed lines, start and end of a line, Home and End.
2. Backspace and Delete over a letter with shadda and fatha, over لا, over ZWNJ and tatweel.
3. Double-click selects an Arabic word, triple-click the paragraph, Shift+arrows extend.
4. Copy and paste within the page is byte-identical after NFC; to plain text; a Word HTML paste in.
5. A quote inserted from a material equals its source after a copy and paste (ties to §9).
6. Composition with a mark toggled, on a real Android device with the stock keyboard: HANDOFF 7's standing obligation, which emulation cannot meet.

Failures become debt rows, each with the engine and the case.

**What it builds on.** `apps/studio/e2e/arabicTyping.spec.ts`, `arabicKeys.ts`, `keyboard.spec.ts`, `marks.spec.ts`, `mobile.spec.ts`.

**The seam.** None; it is a test.

**Where it lives.** `apps/studio/e2e/`, per-phase and pre-release like the rest of `studio:e2e` (HANDOFF, Run and verify).

**Size and bytes.** Small, one sitting. No bytes.

**AI or a verdict.** Neither.

## 12. P34-tashkeel: the reading-aid overlay (FR-U248)

**The writer's job.** Show the presenter how to say a word without changing what is written.

**The record, and why this form.** FR-U248 holds the overlay that adds diacritics to text that lacks them, and says it "needs a model". Automatic diacritisation is AR7, blocked until a bundled model is acceptable, and stays held. But the trade's practice is partial: native annotators keep 19 to 26 percent of the diacritics, and "it is often enough to add only one well-chosen short vowel" (Elgamal, Habash and others, 2022, in the corpus). The writer knows which words need it. So the mechanical form is the writer's own vocalised spelling, shown where the word appears.

**Precedents.** W3C PLS's `alias` (an orthographic substitution kept beside the written form, read 2026-10-17). The prompter's own Show or Hide diacritics, a display transform that never touches stored text (ADR 0163, `teleprompterView.ts`; Mishkal's "Strip Tashkeel" and Tanzil's "Simple Clean" text are its precedents). The pronunciation guide's first-mention pronouncer (ADR 0073).

**How the studio adapts it.**

- The pronunciation guide's respelling of an Arabic term is its vocalised form (an Arabic respelling is written with harakat). Nothing new to type for a writer who already keeps the guide.
- The prompter's settings gain "Reading aids": on, every appearance of a guide term reads in its vocalised form, display only. Hide diacritics still hides the writer's own; the two combine as "show only the aids".
- The Preview lens's captions stay as written; reading aids are for the reader of the prompter.
- Read aloud speaks the vocalised form (§1).

**What it builds on.** `documentDeliverables.ts` (`PronunciationTerm`), `teleprompterView.ts`, `TeleprompterLens.tsx`, `arabicText.ts`.

**The seam.** The prompter's options are already declared in `teleprompterView.ts`; the guide is a deliverable of the video's profile.

**Where it lives.** Desk: the Teleprompter's settings (precedent: ADR 0163's Diacritics control, the studio's own). Phone: the prompter's settings sheet.

**Checks first.** A guide term with harakat shows vocalised in the prompter at every appearance and the page keeps the bare word; turning it off restores the bare word; Hide diacritics plus Reading aids shows only the aids; a quote (§9) is untouched.

**Size and bytes.** Small, one sitting. `readLenses` +0.6 kB.

**AI or a verdict.** The model form needs AI and stays held as AR7. The built form has none.

## 13. P34-digits: digit and date profiles (FR-U271)

**The writer's job.** Choose how digits and dates look in what the script becomes, the prompter, the captions, the files, without changing what you typed.

**What already ships.** `packages/core/src/numerals.ts`: `toNumerals` (latn, arab, arabext, display only, the CLDR blocks), `numeralFamiliesIn` and the mixed-families finding (`checks.ts`), `chromeCount` (the chrome counts in Western digits, ADR 0243); a translation's numeral choice for its captions (ADR 0068, `translations.ts`, `DeliverablesProfile.numeralSystems`); the Arabic hand-off chrome in Arabic-Indic digits (`publishChrome.ts`).

**Precedents.** Word's numeral setting (`WdArabicNumeral`, read 2026-10-17): Arabic, Hindi, Context ("depends on text surrounding it") and System. Word's DATE field `\h` for the Hijri calendar (search summary). `Intl`'s calendars (MDN).

**How the studio adapts it.**

- The document's own outputs get the profile a translation already has: in the hand-off settings, Numerals for the script itself, with Word's four answers in the studio's words: "As typed", "0123", "٠١٢٣", "By the words around" (Context: Arabic-Indic inside Arabic text, Western inside English). "۰۱۲۳" stays offered where the pack offers it.
- The roles that never change: timecodes in SRT and VTT, YouTube chapter stamps (YouTube reads them, so they stay ASCII; the builder confirms with one upload-preview check or YouTube's chapters help), file names, ids, chrome counts.
- Dates the studio prints in the hand-off (the hand-off page, the Word export's title page, version names): Gregorian, Hijri (Umm al-Qura where `Intl` supports `islamic-umalqura`, else `islamic`), or both, set beside Numerals.
- Applies to the prompter, the Preview captions, the source-language captions, the hand-off page, the PDF and Word exports.

**What it builds on.** `numerals.ts`, `publishChrome.ts`, `captions.ts`, `deliverableExports.ts`, `shared/exportDocx.ts`, `TeleprompterLens.tsx`, `DeliverablesView.tsx`, `PhoneTranslations.tsx`.

**The seam.** `DeliverablesProfile.numeralSystems` (already there) gains `context`; a `calendars` list beside it.

**Where it lives.** Desk: the Hand off view's settings, where the translation's Numerals already sit (precedent: Word's Numeral option). Phone: the Hand off screen's settings (ADR 0247 point 6).

**Checks first.** "By the words around" shows ٣ in an Arabic line and 3 in an English line of the same prompter; SRT stamps stay ASCII under every choice; the stored text is unchanged after an export; Hijri date printed in Arabic and English hand-offs; `Intl.supportedValuesOf('calendar')` logged per engine.

**Size and bytes.** Small to medium, one sitting. `handoffSurfaces` +0.8 kB, `PhonePublish` +0.4 kB, `readLenses` +0.2 kB.

**AI or a verdict.** Neither.

## 14. P34-dub: the dubbing script

**The writer's job.** Hand the dubbing studio a table of who says what, when, in both languages, as a file their tools read.

**Precedents.** W3C DAPT (Candidate Recommendation Draft, 26 June 2026, read 2026-10-17): a script of events, each with a character (`ttm:agent`), original text (`daptm:langSrc` equal to `xml:lang`) and translations (`daptm:langSrc` the source), times that SHOULD be present, and four script types. Netflix's as-recorded dubbing script (corpus): one character per event, a new event after a pause of two seconds, reactions in brackets that do not anchor timing, TTAL delivery.

**How the studio adapts it.**

- **Who speaks.** A shot row gains a Speaker (the AV script's audio column already carries the delivery: "To camera", "Voice-over", ADR 0058). The job's speakers are a short list (Presenter, the narrator, each interviewee), chosen per row. An interviewee's quote card speaker is offered.
- **The events.** One event per paragraph within a speaker's row, the CAT grain the translations research names; where a translation is aligned only by section, the event is the section. Each event: number, estimated start and end from the speaking clock, speaker, original, each translation.
- **Times.** The studio ends before the shoot (HANDOFF 6), so every time is an estimate from the writer's pace and says so in the table's heading; the dubbing studio re-times against the cut. DAPT's types have none for a script before recording (`originalTranscript` and `asRecorded` describe audio that exists); the builder writes into the row's ADR whether the file is `preRecording` with estimated times or untimed, from the research entry's §2.
- **The files.** A "Dubbing script" deliverable: the table on screen, CSV and Word files, and one DAPT TTML file per target language. Delivery and breath marks stay out of the text, as Netflix's reactions stay out of the timing. Attested quote translations (§10) are used for their events.

**What it builds on.** `documentDeliverables.ts` (shot rows, delivery marks, quote cards), `translations.ts`, `captions.ts` (the derived cue times), `runtime.ts`, `deliverableExports.ts`, `csv.ts`, `shared/exportDocx.ts`, `DeliverablesView.tsx`, `PhoneDeliverables.tsx`, `phoneScreens.ts`.

**The seam.** The deliverable is declared in `deliverables.long-video`'s set (`deliverableSpecs.ts`) and its file in `publish.long-video`; the speakers' list in `DeliverablesProfile`.

**Where it lives.** Desk: Deliverables ▸ Dubbing script, a table (precedent: Netflix's dubbing script as a timed table; DAPT for the file). Phone: a list whose row opens an event with Previous and Next (ADR 0247 point 6, wide desk tables), added to `PHONE_DELIVERABLE_SCREENS`.

**Checks first.** Two speakers make two characters in the DAPT file with `ttm:agent` on their events; an Arabic original with an English translation gives `xml:lang="en"` and `daptm:langSrc="ar"`; the estimate heading is present; a breath mark is absent from the text; the file parses as XML; the CSV opens in a spreadsheet with Arabic intact (BOM per `csv.ts`); phone list and record.

**Size and bytes.** Medium to large, two sittings (speakers on shot rows; the deliverable and its files). `handoffSurfaces` +2.5 kB, desk deliverables +2 kB, `PhoneDeliverables` +1.5 kB.

**AI or a verdict.** Neither. No machine translation; the translations are the writer's.

## 15. AR5: a prompter face and size per language

**The writer's job.** Set the prompter's typeface and size for each language once, so an Arabic line and an English line each read at their best.

**Precedents.** Word keeps a complex-script face and size beside the Latin ones (OOXML `w:cs` and `w:szCs`; the studio's Word export already writes `sizeComplexScript`, `shared/exportDocx.ts`). Firefox's Fonts ▸ Advanced keeps a face and size per language group ("Fonts for"). Autocue QMaster's Format ▸ Font over named faces (corpus). Pages' Presenter Mode has size and line spacing and no face (read 2026-10-17).

**How the studio adapts it.**

- The prompter's settings gain Font and Size for Arabic and for English, Word's two rows. The faces are the studio's own (`packages/ui/src`): Arabic, Noto Naskh Arabic (the book face) or IBM Plex Sans Arabic; English, Newsreader or IBM Plex Sans. Today the prompter reads in the interface's sans (`teleprompter.css`, `--w-font-ui`).
- Each line takes its language's face and size from the line's own language (`passageLanguage.ts`), as the line already takes its own direction.
- Kept for this reader on this device, as Firefox keeps them, in the Preferences store beside the writer's pace. The prompter's other settings stay as they are; whether they too should be kept is not this row (set aside, below).
- The accessibility faces (A8's OpenDyslexic and Lexend) stay deferred with A8; this row offers only faces the studio ships.

**What it builds on.** `TeleprompterLens.tsx` (`SIZES`, `useState` per setting), `teleprompterView.ts` (`SIZE_MIN_PT` 24 to `SIZE_MAX_PT` 120), `teleprompter.css`, `packages/ui/src/fonts*.css`, `features/preferences/PreferencesProvider`.

**The seam.** The faces offered are a list in `teleprompterView.ts` beside `DIACRITICS`, read from the families `packages/ui` ships.

**Where it lives.** Desk: the Teleprompter's settings (precedent: Word's Latin text and Complex scripts rows; Firefox's Fonts for). Phone: the prompter's settings sheet.

**Checks first.** An Arabic line in Naskh at 56 pt beside an English line in Plex Sans at 48 pt, in one prompter; the choice survives a reload; the phone sheet; the mirror and the reading line still hold with two sizes.

**Size and bytes.** Small, one sitting. `readLenses` +0.4 kB.

**AI or a verdict.** Neither.

## 16. P34-dialect: the variety of Arabic a passage is in

**The writer's job.** Say which Arabic a passage or a script is written in, so the checks do not correct it toward Modern Standard Arabic and the hand-off tells the voice and dubbing team.

**What already ships.** A translation's variety (ADR 0067): `Translation.register` with the BCP 47 subtags `ar`, `arz`, `apc`, `afb`, `ary` from `DeliverablesProfile.arabicRegisters`. A passage's language from its script (`passageLanguage.ts`, ADR 0164). The document's own Arabic has no variety today.

**Precedent.** Word's Set Proofing Language on a selection or the whole document, with "Do not check spelling or grammar" (Microsoft Support, search summary 2026-10-17). The vendor rule that documentary and news take MSA and marketing and drama a dialect (Industry Arabic, corpus).

**How the studio adapts it.**

- The script's variety, chosen where its language is shown (`patterns/a-documents-language-and-direction.md`), from the same `arabicRegisters` list.
- A passage's variety, set on a selection (Word's dialog, in the studio's Edit ▸ Arabic submenu), stored as a `lang` on the passage, and "Do not check" on a passage.
- **The gate, read as the owner's goal:** the checks that assume MSA (the hamza check of ADR 0173, the Arabic word lists of AR2, the abbreviation list of AR3) run only where the variety is MSA or unstated. A dialect passage is never corrected toward MSA (the U192 intent: "suppress MSA-normative correction"). Nothing blocks writing or hand-off.
- The variety goes out as `lang` on the hand-off page, in the Word export's language, on the captions, and in the DAPT file's `xml:lang` (§14).

**What it builds on.** `translations.ts`, `passageLanguage.ts`, `projectLanguage.ts`, `arabicSpelling.ts`, `checks.ts` (the AR2 lists), `sentenceAbbreviations.ts`, `deliverableExports.ts`, `shared/exportDocx.ts`, `canvasSchema.ts` (a passage attribute).

**The seam.** `DeliverablesProfile.arabicRegisters` (one list, one home); the checks read the variety, not the Format.

**Where it lives.** Desk: Edit ▸ Arabic ▸ Set variety… on a selection, and the document's language row (precedent: Word's Set Proofing Language). Phone: the "+" acts on a selection and the document's language row in its More.

**Checks first.** An Egyptian passage with a dialect spelling makes no hamza finding while the MSA paragraph beside it does; "Do not check" silences every check on it; the hand-off page carries `lang="arz"` on that passage; the Word export carries it; the setting survives a save and reload.

**Size and bytes.** Medium, one sitting. Edit menu and schema on the start budget (small, +0.5 kB; measure); checks on demand.

**AI or a verdict.** Neither. Dialect identification by model exists and is inaccurate (corpus); the variety is declared by the writer.

## 17. P34-docx's open half: drag a source onto the page

**The writer's job.** Drag a passage from a source onto the page, and it lands with its link back.

**What already ships.** Insert passage from the material's reader, which places the words with an exact passage link (`InsertPassageButton.tsx`, `document.ts` `insertPassageIntoSection`); a paste that matches a material links its section (`StudioProvider.tsx` `capturePaste`); Edit ▸ Link to source; Word import and export (ADR 0143, ADR 0179).

**Precedents.** Zotero: drag an annotation into a note, and it arrives with a link back to its page (`patterns/linking-a-passage-to-the-writing.md`, read 2026-09). Scrivener's binder dragged to the page and Premiere's bin to its timeline (ADR 0239 I-11). ProseMirror's drop cursor (`prosemirror-dropcursor`, from ProseMirror's author) for where the words land; not installed today.

**How the studio adapts it.** A selection in the material's reader or in the pane beside the writing can be dragged; the drop cursor shows the place; the drop does what Insert passage does at that place, with the same exact link and the same ⌘Z. A material row dragged from the project tree onto a section links the section, as Edit ▸ Link to source does. Escape cancels. The keyboard way stays Insert passage.

**What it builds on.** `MaterialReader.tsx`, `ReadBesidePane.tsx`, `canvas/useProseCanvas.ts`, `ProjectTree.tsx` (its drag), `document.ts`.

**The seam.** None new; the materials node is declared per type.

**Where it lives.** Desk only (precedent: Zotero's drag into a note). The phone has no drag (ADR 0247 point 9 lists its gestures); Insert passage in the material's sheet stays its way.

**Checks first.** A drag from the reader into the middle of a sentence places the words there with a link, and the link opens the passage; ⌘Z removes both; a tree drag links the section; Escape cancels; Arabic passage into an English line keeps its direction; the drop cursor shows in three engines.

**Size and bytes.** Medium, one sitting. `prosemirror-dropcursor` about 1 kB gzip on the start (measure; it can load with the reader instead); `MaterialReader` +0.5 kB.

**AI or a verdict.** Neither.

## 18. The build order

Each unit is one sitting for one builder, lands as one commit with its ADR, row state, log line and walkthrough, and runs its own checks in three engines. Most valuable first, with what each needs before it.

| # | Unit | Row | What it delivers | Needs first |
|---|---|---|---|---|
| 1 | AEQ suite | P34-typing | The Arabic typing qualification in four profiles, textarea as control | none |
| 2 | A name's page and its mentions | P34-names, AR12 | Entry page, aliases, mentions across the job, desk and phone | none |
| 3 | Merge, split, redirect | P34-names | Merge as a rename, alias kept, split an alias out | 2 |
| 4 | One name, one spelling | P34-ledger, AR12 | The `consistency` check with Change and Change all; the variations pass, measured | 2 |
| 5 | Exact quotes | P34-quote | The `quote` check, Restore, the quote kept through checks, tools and the prompter | none |
| 6 | Attested translation | P34-attest | Draft and Attested translations on a quote, on the card, captions and hand-off | 5 |
| 7 | Read aloud | P34-read | Word's Read Aloud on the page, desk and phone | none |
| 8 | Rehearse timings | P34-read | PowerPoint's rehearsal in the prompter, "Your read" in the Inspector and Outline, Use as my pace | none |
| 9 | Record the read | P34-read | The rehearsal with the microphone, kept on the device | 8 |
| 10 | Face and size per language | AR5 | Font and Size for Arabic and English in the prompter, kept | none |
| 11 | Reading aids | P34-tashkeel | The guide's vocalised forms on the prompter and in Read aloud | 7 for the speech half |
| 12 | The hook and the test set | P34-title | Hook group, the 30-second meter, Test marks, the hand-off list | none |
| 13 | Speakers | P34-dub | A speaker per shot row and the job's speaker list | none |
| 14 | The dubbing script | P34-dub | The table, CSV, Word and DAPT files, desk and phone | 13, uses 6 |
| 15 | Needs a source | P34-source | The mark, the material kinds, what a line rests on, the hand-off table | none |
| 16 | Motifs | P34-motif | Mark as motif, uses with times, rest rules, the Echo exemption, the lane | none |
| 17 | Review list and copied rules | P34-voice | Check before air, rules copied from another project | none |
| 18 | Arabic varieties | P34-dialect | Variety per script and passage, the checks honour it, the hand-off carries it | none |
| 19 | Digits and dates | P34-digits | The script's own numerals with Context, the fixed roles, Hijri dates | none |
| 20 | Prep sheet | P34-brief | Zotero's report of the brief, materials, names, keywords and said-before hits | 2 for names |
| 21 | Drag a source onto the page | P34-docx | Drag from the reader and the tree, the drop cursor | none |

At most two builders at once on disjoint files (HANDOFF 10a): units 2 to 4 share `lexicon.ts` and the terms view and run in order; 5 and 6 share the passage link; 7 to 11 share the prompter and run one at a time; 13 and 14 share the deliverables. Disjoint pairs that can run together: 1 with any; 2 with 5; 7 with 12; 13 with 15; 16 with 18; 19 with 20.

## 19. Records that now disagree, for the main session

- **One capability in three rows.** AR12's remains ("the mention index and the term-consistency check, FR-U184 and FR-U185") are P34-names' mentions and P34-ledger's check. Rule 7 asks one home: AR12 absorbed into the two.
- **P34-docx's open half and ADR 0239's I-11** ("a passage goes from the bin onto the page") are one drag. Row I waits on the owner's go; P34-docx is planned. One of them carries it.
- **FR-U184**'s "needs every document in the project loaded" is out of date since ADR 0225 and ADR 0229 shipped the job-wide read.
- **FR-U185**'s "nothing yet to merge" stops holding once aliases exist (§7).
- **FR-U192**'s "near-match detection the studio has not measured" is answered for listed names without any threshold (§8); the dialect half becomes P34-dialect.
- **FR-U248**'s "needs a model" holds for the automatic overlay (AR7); the writer's-own form (§12) needs none. Its disposition stays candidate until unit 11 lands.
- **P34-title** is mostly shipped (ADR 0024, 0082, 0208, takes); its remains are §2's three items.
- **P34-voice** is mostly shipped (ADR 0227); its remains are §6's three items.
- **The 2026-08-12 reconciliation** (`feature-reconciliation-2026-08-12.md`, U078) calls the read-aloud "shipped"; nothing in the studio speaks.
- **AR5's row cites ADR 0163,** whose text says nothing about a face or size per language; the row's ADR will be the unit's own.
- **FR-U121** (deliberate echo, owner-decision "motif overlap"): §4 leaves planting alone and builds tracking; the gate's question narrows to planting only.

## 20. Set aside, and why

- **Keeping every prompter setting across sessions.** AR5 keeps face and size; the other twelve settings stay per session as ADR 0083 shipped them. Changing that is outside these rows.
- **Series-wide motifs and rest rules across videos.** The rest rule here is within one script; across a series is L2 (series and episode management), a later row.
- **Voice-following scroll** in the prompter (PromptSmart's VoiceTrack): the pattern record rules it out.
- **Machine translation for the dub, automatic diacritisation, dialect identification:** AI, held (Charter; AR7).
- **A locked quote range:** refused for ADR 0003 (§9).
- **Word's per-word highlighting in Read Aloud** was not confirmed first-hand; the studio's marking of the spoken word rests on the Web Speech API's `boundary` event and on the search summary of Microsoft's page.

## 21. Words on screen with no source yet

Every one needs its record before it ships (ADR 0237) and its Arabic in the A12 pass: "Your read", "Use as my pace", "Rehearse timings" (PowerPoint's own words), "Keep these timings?", "Read Aloud" (Word's), "Reading speed" and "Voice" (Word's), "Test" (YouTube Studio's own word is "Test & compare"; the builder copies its label), "Prep sheet", "Mark as motif", "Needs a source" (Wikipedia's "citation needed" in the studio's plain voice), "Rests on", "Check before air", "Also written", "Written another way", "Exact quote", "Restore the source's words", "Mark as edited", "Attested", "Reading aids", "By the words around", "Dubbing script", "Speaker", "Set variety…", "Do not check". The builder of each unit checks each against `vocabulary.test.ts` and `ai-writing-signs.md` and replaces any the precedent words better.
</content>
</invoke>
