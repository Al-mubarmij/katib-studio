# 0053 — Captions per language; the transcript is cut

**Status:** Accepted (2026-08-21, owner) — item #6 of the owner-directed de-personalization pass. **Supersedes ADR 0036 §3** (the two transcripts).

**Relates to:** ADR 0004 (honest labelled values; no AI, no fabricated timecodes) · ADR 0008 (nothing dropped by omission; deferred things are named) · ADR 0013 (one fact, one home) · ADR 0025 (Deliverables; captions are derived, untimed) · ADR 0027 (the Hand off packet) · ADR 0037 (records hang under the document) · the pre-production principle in CLAUDE.md's working rules (the studio ends at Hand off, before the shoot).

## Context

The de-personalization audit (`research/transcripts-captions-and-translation.md`) checked the transcript/caption/translation area against the trade. Its findings:

- **Captions derive from the script — CONFIRMED**, and already how `captions.ts` works.
- **N translations, never one slot — CONFIRMED.** YouTube carries unbounded caption-language tracks; Netflix tracks per-language files in parallel. A single hardcoded translation field has no precedent anywhere checked.
- **Translations align to a shared structure — CONFIRMED**, at segment/section granularity, never a flat blob. The studio has no timeline, but it has the SECTION — the peg every other cross-reference already uses.
- **The as-recorded transcript** is a post-production record (it certifies what was *actually said*, which a pre-shoot script cannot). The audit had explored *seeding* it from the script; the owner overruled that on the **pre-production principle**: this studio ends at Hand off, before the shoot, so a transcript has no place here.

The owner's reframe, adopted into `roadmap.md`: **cut the transcript; captions derive from the script; add any number of translations aligned by section; captions fall out per language; no machine translation.**

## Decision

### 1. The transcript is cut

The `Transcripts` record (`recorded`, `translated`, `translatedLanguage`), its view, its `transcript` root tree node, its `.ktb` persistence, and its `05-transcripts/` Hand-off packet folder and two serializers are all removed. `transcripts.ts` is deleted. This is the pre-production boundary made concrete: what was actually said needs the shot video, which this studio never has.

### 2. Translations of the script, aligned by section

A new `translations.ts` holds `Translation = { id, language, sections: Record<sectionId, string> }` — the script's words in another language, the writer's own, keyed by section. N languages. The document gains `translations?: Translation[]` (residue-free, tolerant reader `translationsOf`, writer `withTranslations` — the same document-owned pattern as `brief`/`packaging`/`deliverables`). Operations: add / remove / rename / set-a-section, all pure, ids minted by the provider.

**Section-level, not sentence-level.** Sentence alignment is the CAT-tool ideal but a materially bigger feature (an alignment UI, mismatch handling, re-segmentation); the section is the studio's own existing anchor and matches its "plain text, hand-reconciled, no automation" pattern everywhere else. Sentence-level is a legitimate later refinement, named, not built.

**No machine translation, no transcription, no alignment automation** — the writer types or pastes each language (ADR 0004, no AI). A translation is excluded from the word count and both clocks by construction: it lives here, not in `Section.body`.

### 3. Captions fall out per language

`captions.ts` gains `captionsFromSections(sections, rules)` — the one deriver — and `derivedCaptions(doc, rules)` becomes a thin wrapper over it. A translation's captions are `captionsFromSections` over that language's per-section text (`translationSectionBodies`), so the script's captions and a translation's captions are split by identical rules and only the words differ.

The **Captions deliverable** gains a language switcher: `null` is the original (the script), and each translation is one language. The switcher only appears once a translation exists, so an untranslated script reads exactly as before. `translationCaptionsText` produces one language's caption file, named by its language.

### 4. Where it lives — its own view under Deliverables

Translations are AUTHORED, so they get their own home (the owner's call): a `deliverable.translations` node beside Captions, whose view lists the languages and gives one per-section editor for the selected one — the studio's own list-then-editor shape (shorts, screen notes). Per-document, which is more correct than the old project-level transcript node (a translation is of a specific document's script).

## Consequences

- Core loses `transcripts.ts` (`Transcripts`, `transcriptsOf`, `withTranscripts`, `setTranscriptField`, `isTranscriptsEmpty`, `hasOrphanTranscriptLanguage`, `TranscriptField`); gains `translations.ts` and `captionsFromSections` / `translationCaptionsText`. `document.ts`, `ktb.ts`, `deliverableExports.ts`, `publish.ts` follow.
- Packs: the `transcript` root node and `ProjectRootNodeId` member are removed from `projectTypes.ts` and `tutorialProject.ts`; a `deliverable.translations` node is added to the deliverables profile; the `05-transcripts` publish folder and its two recipes are removed.
- Studio: `TranscriptView.tsx` + `transcripts.css` deleted; `TranslationsView` added inside `DeliverablesView`; the Captions view gains the switcher; the provider swaps `editTranscripts` for four translation operations; `projectTreeModel`, `ProjectNodeView`, `ProjectBar`, `TeleprompterLens` and the Help content follow; the dead `.tr-view`/`.tr-text` scrollbar rules are removed.
- Browser-verified in a fresh tab: the Transcripts root node is gone; Translations sits under Deliverables; adding a language reveals it and focuses its name, with one per-section editor per script section (RTL-aware); the Captions switcher offers Original + the language and produces that language's captions by the same rules; zero app console errors.
- **No `FR-U###` row moves.** `FR-U267` (the two transcripts) is retired by this cut; the translations capability is new writer-facing structure, not a recovered named capability.

## Not included, deliberately (ADR 0008 — named, not dropped)

- **No per-language caption files in the Hand off packet yet.** The packet's static recipe would need dynamic per-translation files; that is a packet-revision pass (a `PUBLISH_BUILDER_REVISION` change, like #3's shorts-CSV column), not something to smuggle into this cut. Translations reach a recipient through the Captions deliverable's per-language download today; the packet folder is named for a later pass. The old `05-transcripts` folder is gone, not replaced.
- **Section-level, not sentence-level, alignment** — the CAT-tool ideal, a bigger feature, recorded as a legitimate later step.
- **No captions-timing anywhere.** Timecodes need recorded audio; a translation changes the words, not that rule (ADR 0025, ADR 0004).

## Addendum — 2026-08-21: the translation editor pairs source and target, per paragraph

**What the owner's live test found.** Two things, in order. First: the shipped Translations
view asked the writer to translate each section into a blank box with the script's own words
nowhere on the page — the manuscript is not even in the DOM while a Deliverables view shows,
so "translate from memory or flip back and forth" was the only possible workflow. The research
pass (`research/transcripts-captions-and-translation.md`, "Translation editing UI") found no
precedent for it anywhere: every subtitle editor, localization grid and CAT tool checked
(Amara, Crowdin, Lokalise, Phrase, Weblate, Trados, memoQ, OmegaT, Netflix's Hermes) pairs
source and target per segment, always visible together. Second, on seeing the first fix
in progress: **a section is too big a segment** — pairing a wall of text against one box is
still translating blind, just at a smaller scale.

**The unit below the section, decided from the trade and the studio's own law.** The grains
with named precedents: cue (subtitle tools — unstable here, cues are chunker-derived),
sentence (the CAT default — the re-segmentation machinery this ADR already deferred by name),
and **paragraph — a documented CAT segmentation mode in its own right** (RWS's Trados docs
ship paragraph-based segmentation as a TM setting; the corpus entry carries the citations).
The studio already defines the paragraph precisely: what Enter makes; stored-body paragraphs
separated by a blank line (`PARAGRAPH_BREAK`), a single `\n` being ⇧⏎'s soft break INSIDE one
(ADR 0036 §4); `splitBody`/`joinBody` round-trip the exact blank runs. The editor pairs at
that unit, splitting with that one canonical splitter — a soft-wrapped line stays one row.

**2026-12-24.** A row left empty between two others is stored as one space (`translationRows.ts`). Two blank lines
together are one cut, so an empty paragraph had no place in the string and the rows after it moved up.

**Nothing about the data changes.** `Translation = { id, language, sections }` stands; a
section's translation is still one string. Reading splits it; writing patches one paragraph's
chunk and rejoins, preserving every other chunk's own separator, so round-tripping reformats
nothing (Charter). The captions deriver is untouched by construction. If the script shrinks
after a translation outran it, the orphaned translated paragraphs still render (an empty
source cell beside them) and stay editable — words are never silently dropped (ADR 0008).

**The form is transcribed, not composed.** The owner rejected the first two layouts as
invented — a permanent language-card column, loose label/textarea blocks — and they matched
no tool. What shipped is the segment-editor form the surveyed tools share: ONE language
edited at a time — chosen by the same native-select shape the Captions switcher already
ships, and the switcher exists only once there are TWO languages to switch between (a
picker with one option differentiates nothing — the same rule A2e states for qualifiers);
with one language the row is just its name field (placeholder `Language`), Remove, and Add;
a full-width two-column grid, the only column heads being `Original (the script)` (the
Captions page's own existing string) and the language's name; a section's title as a group
row spanning both columns in the shot list's own group voice; source and target cells sharing
a grid row so their tops align; a hairline under each row; one column below the container
width, source above target. Target cells carry **no placeholder** (a CAT target cell is
empty; the language-name field keeps its one placeholder, since an empty name box beside
nothing must still say what it is), and no string or control was coined for this view —
every label already existed in the studio. The old `.dl-tr-langs` card list and both chatty placeholders are gone; the
pack blurb and the Help page were corrected from "section by section" in the same commit.

**Named as still open:** picking a language from a list instead of typing its name free-text
(YouTube's add-language flow) needs a language list as pack data — an owner decision, raised
in the session record, not smuggled in; and sentence-level pairing remains deferred exactly
as this ADR already states.
