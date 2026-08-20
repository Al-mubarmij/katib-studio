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
