# Transcripts, captions, and translation — is "the script is the transcript," and should there be many aligned translations?

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** weighed the owner's "the script IS the transcript" against the trade and found it **MIXED, not simply true**: YouTube's own transcript is downstream of the caption track (a post-publish artifact, not a pre-production one) and captioning guidance asks for verbatim delivery — including intentional stutters in scripted work — so a transcript's job is to certify what actually happened, which a pre-shoot script cannot do by construction. But the trade's own tooling treats the script as the transcript's **expected starting point**: Descript's "Replace transcript" diffs a pasted script against reality rather than starting blank, and 3Play/Rev sell "alignment" (sync a provided script to the recording) as their cheapest tier — evidence the shipped design (`TranscriptView.tsx`, a blank textarea) does not use, even though this studio's own `captions.ts` already treats the script as the spoken-text source for the one thing it derives today. **CONFIRMED, unambiguously:** a single hardcoded translation slot has no precedent — YouTube supports unlimited caption-language tracks and Netflix tracks translations as parallel per-language files, never one field. On alignment granularity: CAT-tool practice aligns at sentence/segment level (a different, earlier stage than the ~42-char caption cue), while this studio has no shared timeline to anchor to the way Netflix does — its own natural anchor is the SECTION, the peg every other cross-reference (comments, materials, captions) already uses, making section-level alignment the right-sized first version and sentence-level a legitimate but bigger later refinement, not an evidenced requirement. Also notes the honest gap: no precedent found for a PRE-PRODUCTION multi-language script-authoring tool specifically — every cited source is post-production, so extending the pattern to the writing stage is this studio's own move, consistent with how it already treats captions and shot lists. Checked 2026-08-20; **as shipped** (de-personalization #6, ADR 0053) — the confirmed halves were built (N per-section translations aligned by section; captions per language through one deriver), and the "seed the transcript from the script" recommendation was NOT taken: the owner cut the transcript entirely on the pre-production principle, closing the premise the seeding idea rested on. See the entry's dated "As shipped" section. **Extended 2026-08-21, "Translation editing UI"**: checked the owner's post-ship report ("where will I translate FROM?") against subtitle editors (Amara, Netflix's defunct Hermes — CONFIRMED source always shown beside/paired with target, per cue), localization grids (Crowdin, Lokalise, Phrase, Weblate — CONFIRMED the bilingual source-target pane is the individual-translator norm; N-languages-at-once is real but only as a secondary reviewer/lead grid over short strings, in just two of seven tools) and CAT tools (Trados, memoQ, OmegaT — CONFIRMED, source-target always paired, per segment). Verdict: the shipped `Translations` view (`DeliverablesView.tsx:584-678`) never reads or renders `section.body` and the Deliverables full-view swap (`EditorPage.tsx:3212-3232`) hides the Canvas too, so the owner's complaint matches the code exactly; the owner's first sketch (source beside/above target) matches the universal standard, the second ("captions-page style," N languages per cue) does not — no tool combines N-simultaneous-languages with long-prose granularity, and cues are chunker-DERIVED with no stable cross-language id or CAT-tool-style re-segmentation machinery, making cue-level translation the worst-fit granularity of the three (explains, rather than reopens, why ADR 0053 chose section-level). The fix the evidence points to is a layout change at the existing section granularity, not a granularity change. **Extended 2026-08-22** for the script-timed preview grounding: the caption-overlay's on-screen BOX position is WebVTT's own `line`/`position`/`align`/`size` cue-settings default (bottom-centre, full width), laid over `captionsFromSections()`'s already-derived per-language cue text — detail in [Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md).

_Written 2026-08-20, during a read-only audit of the Transcripts/Captions area (owner
brief: transcripts and captions personalized to one workflow; the owner's hypothesis was
"the script already IS the transcript" and "there should be MANY transcripts, each
aligned to the original"). The coordinator corrected the framing mid-audit: the owner's
statement is one candidate to weigh against the standard and the studio's actual goal —
not a foregone conclusion. This entry records what the trade actually does, so the
verdict is evidence-first._

## What "transcript" and "captions" mean in the trade — and which is prior

**On YouTube itself the transcript is DOWNSTREAM of the caption track, not the reverse.**
Captions/subtitles are **timed** text synced to playback; a transcript is the same words
as a scrollable, un-timed reading panel, generated FROM the caption data — "on YouTube,
transcripts are derived from captions, using the same underlying data but with different
presentation" ([Mapify — YouTube Captions vs. Transcripts vs.
Subtitles](https://mapify.so/blog/youtube-captions-vs-transcripts-vs-subtitles)). YouTube
ships the transcript as a feature of the **published video** — it does not exist until
there is a caption track to derive it from.

**Multiple caption LANGUAGE TRACKS per video is the ordinary case, not an edge case.**
YouTube Studio's own flow is Subtitles → Add language → upload one SRT per language, and
there is no published cap on how many language tracks a video may carry — "no limit on
the number of language tracks you can add to a single video" ([YouTube Help — Add
subtitles & captions](https://support.google.com/youtube/answer/2734796?hl=en); summarised
via [Lara — Add Multilingual Subtitles on
YouTube](https://blog.laratranslate.com/add-multilingual-subtitles-on-youtube/)).
**Verdict: CONFIRMED.** A single hardcoded translation slot has no precedent anywhere
checked; every real captioning surface treats "how many languages" as unbounded.

**Netflix's professional pipeline makes the same point at industry scale.** Multiple
language versions are tracked as **parallel timed-text files against one shared
timeline**, never as edits to a shared source document; for hard language pairs a
**pivot template** — "a timed and edited subtitle template in a language other than the
source language" — bridges source and target ([Netflix Partner Help — Timed Text Style
Guide: Subtitle
Templates](https://partnerhelp.netflixstudios.com/hc/en-us/articles/219375728-Timed-Text-Style-Guide-Subtitle-Templates)).
The shape is N parallel texts anchored to one shared structure (Netflix: a timeline;
this studio has no timeline, but does have one shared structure of its own — the
section), not "the original plus one translation field."

## Is "the script IS the transcript" a real practice? — mixed, and the nuance matters

**The industry's default answer is no, and the reason is substantive, not habit.** A
script states intent; a transcript states what happened. "The script tells the team what
was supposed to happen, while the transcript tells the team what actually happened" —
ad-libs, corrections, retakes and guests going off-script are exactly what a transcript
exists to capture, and this holds for scripted material too: captioning guidance for a
**scripted show** says to include "every 'um,' every stutter, and every stammer because
they are intentionally included," while unscripted material gets more editorial leeway
([Digital Nirvana — What Are Broadcast
Transcripts](https://digital-nirvana.com/blog/what-are-broadcast-transcripts/); [Rev —
Closed Captioning Guidelines and
Rules](https://www.rev.com/blog/closed-captioning-guidelines-for-tv-movies-and-video-platforms)).
So the owner's plain claim — "the script already is the transcript, full stop" — is
**not** how the trade treats it, even for tightly scripted content: a transcript's whole
job is to certify what was actually delivered, and a pre-production script cannot do
that by construction (it exists before the take). This is exactly the finding R5
(`docs/studio/reference/video-script-workflow-research-2026-08-17.md`) already banked and
ADR 0036 §3 built from, and it still holds: keeping the two texts distinct, never silently
merged, is the trade-correct design, not a personalization.

**But the trade's own tooling treats the script as the OBVIOUS, EXPECTED STARTING POINT
for building that transcript — and this is the half the shipped design does not use.**
Three independent, converging pieces of evidence:

- **Descript's "Replace transcript"/"Use your own transcript"** is built for exactly
  this case: paste in a pre-written script, and Descript "looks for significant
  differences between the current script and the new script... and updates the
  transcript accordingly" — a real diff/reconciliation step, not a blank paste box. Its
  own caveat doubles as a prediction about scripted content: "your transcript should
  closely match the underlying audio or video. Minor differences... are okay, but major
  mismatches may cause issues" ([Descript Help — Replace
  transcript](https://help.descript.com/hc/en-us/articles/10165786610061-Replace-transcript);
  [Descript Help — Use your own
  transcript](https://help.descript.com/hc/en-us/articles/10249406128781-Use-your-own-transcript)).
- **Professional captioning vendors sell this exact shortcut as a named, cheaper tier.**
  If a customer already has an accurate transcript (a script counts), the vendor doesn't
  re-transcribe from audio — they run **alignment**: sync the provided text to the
  recording's timing. 3Play Media prices plain alignment at "$0.90/min," cheaper and
  faster than transcription from scratch ([3Play Media — Available Output
  Formats](https://support.3playmedia.com/hc/en-us/articles/360012043914-Available-Output-Formats-Captions-and-Transcripts);
  general vendor-comparison summary via [Rev vs. 3Play
  Media](https://www.rev.com/blog/rev-vs-3play-media)).
- **This studio's own captions.ts already treats the script as the primary spoken-text
  source** for the ONE thing it currently derives (untimed captions): "The caption draft
  IS the script's prose, re-chunked" (ADR 0025, `packages/core/src/captions.ts:2`).
  Nothing about that decision was wrong — it is just not extended to the as-recorded
  transcript, which starts from an empty textarea today
  (`apps/studio/src/pages/editor/transcripts/TranscriptView.tsx:82-90`) even though the
  same words already live in the same document.

**Net verdict: MIXED, and specific.** "The script IS the transcript" is false as an
identity claim (an as-recorded transcript's whole point is to certify actual delivery,
which a script cannot do). But "the script should be the transcript's starting point,
not a blank page" is **trade-correct and evidenced** (Descript, 3Play/Rev alignment
pricing, and the studio's own captions.ts precedent) — and that half is the real, fixable
gap: nothing today lets the writer start the as-recorded field from the words already on
the page and edit it down to what actually happened. A **seed-once copy** (script text
copied into the transcript field as a one-time starting draft, never kept in sync,
exactly like Descript's replace-then-reconcile rather than a live merge) would use the
real precedent without reopening R5's "no auto-merge, no silent overwrite" finding, which
still stands on its own evidence.

## How translation is aligned to a source — segment/sentence level, not a flat blob

**Professional translation tooling (CAT tools) aligns at SEGMENT — usually
sentence — granularity, producing paired "translation units."** "Alignment means lining
up each sentence in [the source] with the correct [target] sentence so your translation
memory can recognize them as a pair"; a segment "does not necessarily have to be [a]
whole sentence," but sentence-level is the default working unit, with automatic alignment
needing manual correction where it mismatches ([POEditor — What is translation memory
alignment?](https://poeditor.com/blog/what-is-translation-memory-alignment/)). This is a
different, EARLIER granularity than a caption cue: subtitle segments are capped at ~42
characters for display and "may not correspond to sentence boundaries" — cue-length
chunking is a downstream re-flow of already-translated sentence-level text, not the unit
translators work in ([POEditor, above]). This matches the shape this studio's own
`captions.ts` already keeps separate: `splitSentences` first, character-limited line-wrap
second (`packages/core/src/captions.ts:150-165`) — the same two-stage shape, just not yet
applied to a second language.

**Netflix's parallel-file model is anchored to a shared TIMELINE** because post-production
translation has one — every language's cues point at the same timecodes. This studio has
deliberately refused timecodes for the same reason ADR 0025 already gives (no recorded
audio exists yet to measure), so a timeline cannot be the shared anchor here. **The
studio's own natural anchor is the SECTION** — it is already the one unit every other
document-owned record hangs off (comments, materials, delivery marks, captions'
`sectionId`, shot-list rows), so aligning a translation section-by-section is not a new
data shape, it is the same peg every other cross-reference in this codebase already uses.
Sentence-level alignment inside a section is the CAT-tool ideal but is a materially bigger
feature (an alignment UI, mismatch handling, re-segmentation) than this studio's other
"plain text, hand-reconciled, no automation" fields; the honest position is that
section-level is the right-sized answer for a writing tool's first version of this, and
sentence-level is a legitimate later refinement, not a requirement the evidence forces on
day one.

**No source checked describes a PRE-PRODUCTION, multi-language SCRIPT-WRITING tool** —
every cited precedent (Descript, Netflix, CAT tools, YouTube Studio) operates on already
-recorded or already-translated material, not on a script before it is shot. Applying the
segment-alignment pattern to a writing-stage document is an extrapolation from
post-production practice, consistent with what this studio already does elsewhere
(captions and shot lists also import post-production concepts into the writing stage),
but it is not itself a found precedent, and that gap is stated plainly rather than papered
over.

## Honest summary of verdicts

| Claim | Verdict |
| --- | --- |
| A transcript should be a verbatim record of what was actually said, kept apart from the script, never silently merged | **CONFIRMED** — industry-standard, and already how ADR 0036 built it |
| "The script already IS the transcript," as an identity | **REFUTED** — a transcript's job is to certify actual delivery; scripted-content guidance still asks for verbatim including deviations |
| The script should be the STARTING POINT the transcript is built/edited from, not a blank page | **CONFIRMED** — Descript's replace/reconcile feature, 3Play/Rev's alignment tier, and this studio's own `captions.ts` precedent all converge here; this is the real, fixable gap |
| A studio should support only one translated transcript | **REFUTED** — no precedent anywhere checked; YouTube (unlimited caption tracks) and Netflix (parallel per-language files) both support N |
| A translation should be aligned to the original at some structural granularity, not a flat unrelated blob | **CONFIRMED** — CAT-tool practice (sentence/segment units) and Netflix (per-cue against a shared timeline) both align; a flat unaligned blob has no precedent |
| The alignment granularity should be per-sentence like a CAT tool | **MIXED / OPEN** — sentence-level is the professional-tool default, but section-level reuses this studio's own existing anchor and matches its "plain, hand-reconciled" pattern elsewhere; sentence-level is a legitimate but materially bigger later step, not evidenced as required for a first version |
| Multi-language, pre-production SCRIPT authoring (as opposed to post-production translation) is itself an established genre with a citable precedent | **NOT FOUND** — every precedent here is post-production; extending it to the writing stage is this studio's own move (consistent with what it already does for captions/shot lists), not a copied pattern |

## Sources

- [YouTube Help — Add subtitles & captions](https://support.google.com/youtube/answer/2734796?hl=en)
- [Mapify — YouTube Captions vs. Transcripts vs. Subtitles](https://mapify.so/blog/youtube-captions-vs-transcripts-vs-subtitles)
- [Lara — How to Add Multilingual Subtitles on YouTube](https://blog.laratranslate.com/add-multilingual-subtitles-on-youtube/)
- [Netflix Partner Help — Timed Text Style Guide: Subtitle Templates](https://partnerhelp.netflixstudios.com/hc/en-us/articles/219375728-Timed-Text-Style-Guide-Subtitle-Templates)
- [Netflix Partner Help — Timed Text Style Guide: General Requirements](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements)
- [Digital Nirvana — What Are Broadcast Transcripts & Why They Matter](https://digital-nirvana.com/blog/what-are-broadcast-transcripts/)
- [Rev — Closed Captioning Guidelines and Rules](https://www.rev.com/blog/closed-captioning-guidelines-for-tv-movies-and-video-platforms)
- [Descript Help — Replace transcript](https://help.descript.com/hc/en-us/articles/10165786610061-Replace-transcript)
- [Descript Help — Use your own transcript](https://help.descript.com/hc/en-us/articles/10249406128781-Use-your-own-transcript)
- [Descript Help — Replacing an edited composition's transcript](https://help.descript.com/hc/en-us/articles/10503053996045-Replacing-an-edited-composition-s-transcript)
- [3Play Media Support — Available Output Formats: Captions and Transcripts](https://support.3playmedia.com/hc/en-us/articles/360012043914-Available-Output-Formats-Captions-and-Transcripts)
- [Rev — Rev vs. 3Play Media: Service Comparison](https://www.rev.com/blog/rev-vs-3play-media)
- [POEditor — What is translation memory alignment?](https://poeditor.com/blog/what-is-translation-memory-alignment/)
- Already in the corpus/repo, re-used not re-bought: ADR 0025 (captions are derived, untimed, no fabricated timecodes), ADR 0036 §3 (the two-transcript decision and its R5 evidence), `docs/studio/reference/video-script-workflow-research-2026-08-17.md` R5 (the Descript/YouTube/Netflix survey ADR 0036 was built from — this entry extends it with the alignment/starting-point question R5 did not ask), `packages/core/src/captions.ts` (the studio's own sentence-then-linewrap two-stage chunker).

## As shipped (2026-08-21, de-personalization #6 — ADR 0053)

The confirmed halves were built; the mixed half was decided by a principle above the audit.

- **Captions per language, N translations, section-level alignment — all built as the
  audit confirmed.** A new `translations.ts` holds `Translation = { id, language, sections:
  Record<sectionId,string> }`, N languages, aligned by SECTION (the studio's own anchor, as
  the entry argued). `captionsFromSections` became the one caption deriver, and each
  language's captions are that same chunker over its per-section text — so the words differ
  and nothing else. A language switcher on the Captions deliverable, a `deliverable.translations`
  view to author them.
- **The "seed the transcript from the script" recommendation was NOT taken — overruled by
  the pre-production principle.** This entry's most specific finding was that the real,
  fixable gap was seeding the as-recorded transcript from the script (Descript/3Play
  precedent) rather than starting it blank. The owner cut the transcript ENTIRELY instead,
  on the higher-level principle that this studio ends at Hand off, before the shoot: a record
  of what was *actually said* needs the finished video, which a pre-production tool never has.
  The audit's seeding idea presumed keeping a transcript; the principle removed the premise.
  This is recorded honestly — the audit was not wrong about the trade, it was answering a
  question the pre-production boundary had already closed.
- **Deferred, named:** per-language caption FILES in the Hand off packet (the recipe is
  static; dynamic per-language files are a packet-revision pass — OPEN-QUESTIONS B10), and
  sentence-level alignment (the CAT-tool ideal, a bigger feature than section-level).

_No new web research was needed for #6 — this entry held the answers. The corpus rule
working as intended._

## Translation editing UI — checked 2026-08-21

_The owner tested the shipped Translations/Captions views (ADR 0053, above) and reported:
"Where will I translate FROM? It should be side by side, or below one another in tighter
viewports... And per caption line... there should be as many inputs as added languages...
Or maybe make it like the captions page: each caption shows the original text, and below
it an input per language." Two candidate sketches, weighed against how real tools lay out
translation of segmented content — a plain source-target pair per unit, or an N-language
grid per unit. Findings below are written as they were checked; each has its own date and
verdict._

### 1. Subtitle/caption translation editors — is the source always visible?

**Amara — CONFIRMED, and precisely.** Amara's translation mode is a two-panel layout:
"your original subtitle lines appear on the left and an empty input field sits on the
right," with a **Scroll Lock** that keeps both panels moving together line-for-line so the
source line being translated is always the one on screen — "when it is on..., subtitles
in the reference and the editing panels will scroll up and down simultaneously"
([Amara Support — Create captions and
translations](https://support.amara.org/support/solutions/articles/195345-create-captions-and-translations);
[Amara Support — Aligning original & translation in the Subtitle
Editor](https://support.amara.org/support/discussions/topics/303622)). The source is never
optional or hidden — the whole editor exists to keep it paired with the target, per cue.

**Netflix's own translator-qualification tool (Hermes) — CONFIRMED the same shape, at
industry scale, before it was closed.** "The subtitling interface presents the original
video and original subtitles on the left hand side, with the translated subtitles to be
filled in on the right hand side, requiring the translator to match the timings of each
subtitle" ([Engadget — Netflix has a new translation test to avoid subtitle
fails](https://www.engadget.com/2017-03-31-netflix-has-a-new-translation-test-to-avoid-subtitle-fails.html);
background on the test itself: [Netflix TechBlog — The Netflix HERMES Test: Quality
Subtitling at
Scale](https://netflixtechblog.com/the-netflix-hermes-test-quality-subtitling-at-scale-dccea2682aef)).
Hermes shut down in March 2018 (LSPs took over vendor qualification), but the interface
shape is the direct Netflix-adjacent precedent the brief asked for, and it agrees with
Amara: video/original left, target right, one cue at a time.

**YouTube Studio's own translation-editor layout is NOT well documented publicly.** The
official help page for captions ([YouTube Help — Add subtitles &
captions](https://support.google.com/youtube/answer/2734796?hl=en), already in this
entry's earlier pass) and the one for titles/descriptions ([YouTube Help — Translate your
own video titles &
descriptions](https://support.google.com/youtube/answer/6289575?hl=en)) both describe the
*steps* (Add language → Add → enter the translated text → Publish) but neither states
whether the original text is shown beside the entry field. Third-party walkthroughs
describe the caption-creation editor as video-left/text-right but do not specifically
document the translation-of-existing-captions screen. **Honest gap, named rather than
guessed at**: this is the one surveyed tool where the layout claim cannot be sourced
precisely; it is not treated as counter-evidence, only as unconfirmed.

**Verdict for this section: CONFIRMED for the two tools that ARE documented (Amara,
Netflix Hermes) — the source is always visible beside the target, paired per cue, never a
blind entry field. No exception found anywhere checked.**

### 2. Localization grids — Crowdin, Lokalise, Phrase, Weblate

**Crowdin — CONFIRMED grid, unlimited languages, and paginated.** Crowdin's "Multilingual
(Grid) mode" is literally a spreadsheet: "each language is shown in a separate column,"
one row per source string, supporting "an unlimited number of languages simultaneously,"
and the list is **paginated at 50 strings per page** ([Crowdin Docs — Editor
Overview](https://support.crowdin.com/online-editor/), fetched 2026-08-21). Hovering a
cell surfaces inline Save/Cancel/Approve/Copy-Source actions, and QA issues show inside
the cell. This is the one surveyed tool that puts N languages in view at once, by design —
but see the granularity note in §5 below.

**Lokalise — CONFIRMED a deliberate two-mode split, and the split itself is the finding.**
Lokalise ships **Bilingual view** ("source language... and target language... side by
side," aimed at "concentrat[ing] on translating into a single language") and
**Multilingual view** ("see translations for several languages at once," explicitly "ideal
for team leaders and contributors who work with multiple languages simultaneously") as two
named, switchable views, not one merged design ([Lokalise Help — Multilingual view and
bilingual view](https://docs.lokalise.com/en/articles/2107440-multilingual-view-and-bilingual-view),
fetched 2026-08-21). The individual translator's focused mode is source+one-target;
seeing every language at once is a *different, named* mode for a *different role*.

**Phrase (Strings/TMS) — CONFIRMED the same "grid" vocabulary and per-segment pairing.**
Phrase's CAT editor is called the **translation grid**; clicking a segment highlights the
matching text in a live preview pane, and the editor supports per-segment filtering and
regex search across source/target ([Phrase Support — Segments
(TMS)](https://support.phrase.com/hc/en-us/articles/5709678012828-Segments-TMS); [Phrase
Support — In-Context Preview
(TMS)](https://support.phrase.com/hc/en-us/articles/5709664002076-In-Context-Preview-TMS),
both fetched 2026-08-21). No public doc found describing an N-simultaneous-language grid
for Phrase the way Crowdin/Lokalise document one — noted as absence, not refutation.

**Weblate — CONFIRMED source-target pairing, but STACKED, not columned, and this is the
detail worth keeping.** Weblate's translate screen shows "the source string and an editing
area for its translation," with **the source string field placed above the target/editing
field**, not beside it in a column — "translation fields for any secondary languages...
will be shown above the source string... below the translation, translators will find
suggestions" ([Weblate Docs — Translating using
Weblate](https://docs.weblate.org/en/latest/user/translating.html), fetched 2026-08-21).
Weblate never puts source and target in side-by-side columns at all, at any viewport —
it is a **single-column, stacked-by-default** design, for one language at a time. This
matters because it shows "stacked" is not only a narrow-viewport fallback in the trade —
one major, mature tool ships it as the ONLY layout.

### 3. CAT tools — Trados, memoQ, OmegaT

**Trados Studio — CONFIRMED classic two-column grid.** "A row in the Editor pane consists
of a source segment, its corresponding target segment, a row number, status indicator";
the left column holds source, the right holds target, and you "click inside one of the
target segments... and simply start typing" ([RWS Docs — Editing target
segments](https://docs.rws.com/en-US/trados-studio-2022-sr1-1076802/editing-target-segments-354004);
[RWS Community — Editing segments in Studio
2022](https://community.rws.com/product-groups/trados-portfolio/trados-studio/f/studio/42922/editing-segments-in-studio-2022),
both fetched 2026-08-21). Source is locked by default; editing it needs an explicit
"Allow source editing" project setting.

**memoQ — CONFIRMED the same shape, three columns.** "The translation grid consists of one
row for every segment... source segment [left]... target segment [middle]... status
[right]," navigated with Tab between source/target cells or arrow keys between rows
([memoQ Docs — The Grid](https://docs.memoq.com/current/en/Workspace/the-grid.html);
[memoQ Docs — Translating with memoQ
editor](https://docs.memoq.com/current/en/webNext-help/memoQeditor-translating.html), both
fetched 2026-08-21).

**OmegaT — CONFIRMED source-target pairing, but a DIFFERENT paradigm worth naming: inline,
one active segment at a time, not an always-visible grid.** "The text is presented to you
one segment at a time... [only for] the 'active' segment, which is highlighted, are both
source text and translation displayed" — the source is shown, then the translation is
typed directly below it in the same flowing paragraph, and confirming (Enter) advances to
the next segment ([OmegaT Manual — Instant Start
Guide](https://omegat.org/files/guide/OmegaT_for_Beginners_en.pdf); source-below-target
detail via search digest of the OmegaT 2.0 manual's "The User Interface" chapter, fetched
2026-08-21 — flagged **mixed confidence**: the primary manual page itself would not
confirm the exact stacking order on a direct fetch, only a search-engine digest did, so
this one sub-detail is held at lower certainty than the others in this section).
Regardless of the exact stacking order, the substantive point holds across every source
checked: OmegaT never asks for a translation without the source in the same view.

**Verdict for this section: CONFIRMED, convergent across all three.** Every CAT tool
surveyed pairs source and target **per segment**, always in the same view. The three
differ only in whether many segments are visible in a grid at once (Trados, memoQ) or one
segment is active at a time inline (OmegaT) — never in whether the source is shown.

### 4. Segment granularity — sentence/cue, never a whole long section

This corpus's existing pass (above) already established, from POEditor, that CAT-tool
alignment is sentence/segment level, and that this is materially finer than section-level.
This pass adds two more data points, both still finer than "a whole section":

**Subtitle/caption tooling works at the CUE, always.** Netflix Hermes matched at "the
timings of each subtitle" (per-cue); Amara scroll-locks "the reference and editing panels"
per subtitle line. Neither ever asks for a block of many cues' worth of prose translated
as one field.

**The closest thing to a "whole passage" translation unit found anywhere is the
*bilingual table* — and even that is per PARAGRAPH, and it is a static review document,
not an authoring UI.** "A bilingual table is a document format... two columns: source
language text [left], target language text [right]... each row represents a single unit
of content to be translated," with the accepted convention being **one paragraph per
row** ([STAR Translation — What is a bilingual
table?](https://www.star-ts.com/translation-faq/bilingual-table/), fetched 2026-08-21;
corroborated by a Word-bilingual-formatting guide: [LangSol — Translating in Word:
Formatting a Bilingual Word
Document](https://langsolinc.com/translating-in-word-formatting-a-bilingual-word-document/)).
Even the loosest documented convention (a review artifact meant for a client to skim, not
a working translation interface) still pairs source and target **per paragraph**, in
adjoining table cells — never a paragraph of source collapsed away while a translation is
typed blind. **No tool or convention checked, anywhere, asks for translation of a long
multi-paragraph block with the source not shown.** This corroborates, rather than
supersedes, the existing entry's finding that section-level is already coarser than every
professional practice found — it is the studio's own deliberately chosen "biggest
reasonable unit," not a unit any external tool actually works at.

**Found along the way — one genuine precedent for section-sized units, from production
paperwork rather than translation tooling.** Subtitle/dub localization spreadsheets used
in production put **one row per cue/timecode**, with **one column per target language**
— "a spreadsheet approach provides a column per language for translations... translators
can enter their translations in the same row under their respective languages," or
alternatively one sheet per language ([Gridly — Google Sheets Localization
Templates](https://www.gridly.com/blog/localization-template-google-sheets/), fetched
2026-08-21). This is genuine N-languages-in-one-row structure, but it is anchored to the
CUE (a timed subtitle line), not a script section — see §5 and the studio-half tension
note below for why that distinction matters here.

### 5. Multiple target languages at once, or one pair with a switcher — the honest answer

**Mixed, and the split is informative rather than a coin flip.** Every tool surveyed that
serves the FOCUSED, INDIVIDUAL TRANSLATOR — Trados, memoQ, OmegaT, Amara, Lokalise's
Bilingual view, Weblate's default screen — shows **one source, one target language, at a
time.** None of them puts N target-language fields under one source segment.

**N-languages-simultaneously is real, but it is a SEPARATE, NAMED mode for a DIFFERENT
job, in the two tools that have it (Crowdin's Multilingual Grid, Lokalise's Multilingual
view) — never the only mode, and never the default for a translator actually producing a
language.** Both vendors describe it explicitly as for **leads/reviewers reconciling many
languages**, not the day-to-day single-language authoring flow. Crowdin's version is also
anchored at STRING/segment granularity with 50-per-page pagination — a grid of many short
rows, not a grid of long prose blocks.

**Verdict: the owner's two sketches are not equally supported.** The first sketch (source
beside — or, narrow, above — the target, one language at a time) is the **overwhelming
norm** across every category checked (subtitle editors, localization grids' primary mode,
CAT tools). The second sketch (N language inputs together under one shared unit) has real
precedent — but only as a secondary, admin/reviewer-facing GRID mode in exactly two of the
seven tools checked (Crowdin, Lokalise), and in both cases the grid's rows are short
translation strings, not the studio's long section prose. No tool anywhere combines "N
languages simultaneously" with "granularity = a long block of continuous prose."

### 6. Narrow-viewport behavior — side-by-side collapsing to stacked

**No translation-tool-specific documentation of a responsive breakpoint was found** — this
is an honest gap, not a refutation; none of Crowdin/Lokalise/Phrase/Trados/memoQ publish a
mobile/narrow layout spec for their editors (these are desktop-first professional tools).
**Weblate is the one directly relevant data point, and it cuts the other way from what a
narrow-viewport question assumes**: Weblate's source-above-target stack (§2) is not a
narrow-viewport fallback — it is the layout at every width. So "stacked" is independently
attested as a legitimate FULL-TIME layout, not merely a mobile compromise for a
side-by-side design.

**The general (non-translation-specific) responsive convention is well documented and
directly applicable.** A data table with column headers commonly collapses to
**vertically-stacked label/value blocks per row** below a breakpoint, using
`display: block` on table elements with the header text re-injected via CSS
`content:` on narrow viewports — the canonical writeup is [CSS-Tricks — Responsive Data
Tables](https://css-tricks.com/responsive-data-tables/) (fetched 2026-08-21, technique
attributed there to Chris Coyier, in wide circulation since). This is the same *shape* of
transform the studio's own `.dl-tr` grid already performs at its `44rem` container
threshold (`apps/studio/src/pages/editor/deliverables/deliverables.css:759-771`) — though,
as the studio-half section below notes, that collapse is on a different axis than the one
the owner is asking about.

### Studio half — what ships today (file:line)

**`Translations` (`apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx:584-678`)
never renders the original section text.** The component reads `doc.sections` only for
`section.id` and `section.title` (used as the field's `<label>`, `DeliverablesView.tsx:657-661`)
and the per-language `selected.sections[section.id]` value for the `<textarea>`
(`DeliverablesView.tsx:662-669`); a direct search of the file for `section.body` returns
**zero matches** — the source prose the writer is translating from is not read, let alone
shown, anywhere in this component. The writer sees the section's TITLE as a label above a
blank textarea and nothing else.

**This is not offset by the surrounding chrome — Deliverables is a full-view swap that
hides the manuscript, confirmed at the workspace level, not just the component level.**
`EditorPage.tsx`'s own comment states the swap plainly: "Whichever half of the swap is
SHOWING is the landmark" and, describing the fix that was needed for it, "with Packaging
or the Brief on screen the page had NO main landmark at all" because the manuscript's
wrapper is `hidden` (`EditorPage.tsx:3194–3211`), and the actual render is a single
mutually-exclusive ternary chain — `projectView === 'deliverables'` is one branch among
`'brief' | 'packaging' | 'deliverables' | ...` (`EditorPage.tsx:3212–3232`). So while the
Translations view is open, the Canvas (where `Section.body`, the original prose, lives)
is not merely scrolled away — it is not in the DOM's visible tree at all. The owner's "how
do I translate FROM the source" is not a matter of taste: two independent layers (the
component, and the page-level swap) both currently make the original inaccessible without
leaving the Translations screen.

**Alignment unit: per SECTION, matching ADR 0053 — one `<textarea>` per section per
language, for the ONE selected language at a time.** `translations.ts:27-43` defines
`Translation.sections: Record<sectionId, string>`; `DeliverablesView.tsx:592-596` picks a
single `selected` translation via `selectedId`/`translations[0]`; only that one language's
section editors render (`DeliverablesView.tsx:655-673`). This confirms the second half of
§5's finding in the studio's own code: **one language is edited at a time**, chosen from a
list, exactly the Lokalise-Bilingual/Trados/memoQ/OmegaT norm — not the Crowdin/Lokalise-
Multilingual N-at-once grid.

**Layout: a two-region CSS grid, language list beside section editor, collapsing to ONE
column under a 44rem container query** (`deliverables.css:759-771`, `.dl-tr` /
`@container (max-width: 44rem)`). This is worth being precise about, because it is easy to
mistake for the axis the owner is asking about and it is not: the grid's two regions are
**the language LIST** (`.dl-tr-langs`, the list of languages down the left) and **the
section EDITOR** (`.dl-tr-sections`, the stack of per-section textareas for whichever
language is selected) — `deliverables.css:772-808`. Collapsing this grid at 44rem stacks
the *language chooser* above the *editor*; it says nothing about source-vs-target, because
the source is not in this grid, or anywhere in this view, at all (previous finding).

**`Captions` (`DeliverablesView.tsx:430-570`) uses a language SWITCHER — a `<select>` —
not simultaneous languages, and not source-plus-target at all.** `languageId` state
(`DeliverablesView.tsx:444`) picks `null` (the original) or one translation; `shown`
resolves to at most one `Translation | null` (`DeliverablesView.tsx:445`); the `<select>`
offers "Original (the script)" plus one `<option>` per translation
(`DeliverablesView.tsx:490-501`); only ONE set of cues renders at a time
(`DeliverablesView.tsx:551-566`). Choosing "Arabic" replaces the English cues on screen —
there is no dual-language, no side-by-side, in Captions either. So the owner's second
sketch ("make it like the captions page") is, as shipped today, actually describing a
**switcher**, not a simultaneous multi-language view — the captions page does not
currently show "the original text, and below it an input per language" either; it shows
ONE of (original, language A, language B, …) at a time, chosen from a dropdown.

### The real tension: cues are DERIVED, not stored, so they have no cross-language identity

`captionsFromSections` (`packages/core/src/captions.ts:152-170`) computes cue boundaries
fresh, on every call, from whatever `section.body` text it is given: `splitSentences`
first, then `wrapWords` greedily packs words into lines up to `rules.charactersPerLine`
graphemes (`captions.ts:94-122`, `156-169`). Nothing about a cue — its index, its line
breaks, how many cues one sentence becomes — is stored; it is a pure function of the
CURRENT text and the character-limit rule. `Captions` calls this once for the original
(`derivedCaptions(doc, rules)`, itself `captionsFromSections(doc.sections, rules)` per
`captions.ts:172-175`) and, independently, once per selected translation
(`captionsFromSections(translationSectionBodies(doc.sections, shown), rules)`,
`DeliverablesView.tsx:446-452`) — **two completely separate derivations, run over two
different-language texts, through the identical chunker.**

This is exactly why a per-cue translation UI ("as many inputs as added languages" per
caption line) would fight the architecture, not merely need new UI chrome:

- **Word count and character length differ by language**, so `wrapWords`
  (`captions.ts:94-122`) will not, in general, produce the same NUMBER of cues, or the
  same line breaks, for a translated sentence as for its English original — a two-line
  English cue can translate into a one-line or three-line cue in another language purely
  from wrapping arithmetic, with no error anywhere. **Cue #7 in English and cue #7 in
  Arabic are not guaranteed to be the same content today, and nothing currently checks or
  aligns them** — confirmed by reading the two call sites above: each language's cue list
  is computed independently, with no shared index, no shared id, no reconciliation step.
- **This is the identical problem CAT-tool alignment exists to solve, and the identical
  reason this studio's own core comment says section-level was chosen instead
  (`translations.ts:8-10`): "Sentence-level alignment... is a materially bigger later
  step."** The CAT-tool answer, confirmed by this pass's sources, is to give the source
  segment a STABLE identity independent of later edits — a translation memory pairs a
  SPECIFIC source-segment version with its target; when the source text changes, the CAT
  tool does not silently re-flow the old translation onto the new segmentation, it
  recomputes a MATCH PERCENTAGE against the stored pair ("100% match, 95-99% match, etc.",
  [Phrase — What Is Segmentation in
  Translation?](https://phrase.com/blog/posts/translation-segmentation/), fetched
  2026-08-21) and a translator manually reconfirms anything below 100%. Realigning after a
  source edit is its own named step — "the software chops both into segments and tries to
  match them automatically. You will have to adjust the pairs, merge or split segments
  when needed" ([POEditor — What is translation memory
  alignment?](https://poeditor.com/blog/what-is-translation-memory-alignment/), already
  in this corpus). **A caption cue has none of that machinery — no stored id, no version,
  no match-percentage, no reconciliation UI — because it was never designed to be a
  translation-store key. It is a display artifact recomputed from `Section.body` on every
  render.**
- **The studio's SECTION anchor avoids this problem by construction, not by luck.** A
  section id is stable (minted once, unaffected by edits to the prose inside it), so
  keying `Translation.sections` off `sectionId` (`translations.ts:42`) needs no
  re-segmentation step at all: the writer can rewrite a section's English freely and the
  stored translation for that section simply stays where it was, ready to be revisited —
  exactly the CAT-tool guarantee (a stable key survives source edits), reached by choosing
  a unit the source text itself cannot silently re-shape. A cue-level store would not have
  this property: any edit to `Section.body` that changes word-wrap arithmetic would
  orphan or misalign stored per-cue translations with no detection mechanism, because nothing
  today computes a match percentage or flags a mismatch — that whole apparatus (ADR 0053's
  own words: "an alignment UI, mismatch handling, re-segmentation") is what would have to
  be built new, not reused.

### Honest verdict

**The standard layout, named:** a **source-target bilingual pane** — the source segment
always visible beside (wide) or directly adjoining (narrow/stacked) the field being typed
into, paired **per segment**, one language at a time for the person doing the actual
translating. This is confirmed convergently across every category checked: subtitle
editors (Amara, Netflix Hermes), the primary/individual-translator mode of every
localization grid checked (Lokalise Bilingual, and Trados/memoQ/OmegaT have no other
mode), and even the loosest static convention found (the bilingual table). No exception to
"source is visible" was found anywhere.

**Where the shipped view diverges — confirmed, not a nitpick.** The Translations view
(`DeliverablesView.tsx:584-678`) shows the section TITLE as a label over a blank textarea
and never reads or renders `section.body` (the original prose) anywhere; the surrounding
Deliverables full-view swap (`EditorPage.tsx:3212-3232`) additionally removes the Canvas
from the visible DOM while this screen is open. Both layers currently make "translate FROM
what" genuinely unanswerable without leaving the screen — the owner's complaint matches
the code exactly.

**Which sketch matches the standard: the FIRST one, clearly, not "maybe make it like the
captions page."** "Side by side, or below one another in tighter viewports" is precisely
the bilingual-pane pattern every source in §1–§4 converges on — Amara's two panels,
Weblate's stacked pair, the CSS-Tricks column-to-stack technique the studio already uses
elsewhere for other tables. The SECOND sketch's structural idea (N languages together) has
real precedent (Crowdin, Lokalise Multilingual) but only as a secondary grid/reviewer mode
over SHORT strings — never combined with long-prose granularity, and never as the primary
authoring surface for a single translator. And "like the captions page" does not currently
describe N-simultaneous anything — the Captions view (as shipped) is a one-at-a-time
switcher, the same single-language posture as Translations, just phrased as a dropdown
instead of a list-then-editor.

**What granularity the evidence supports: SECTION, the same unit ADR 0053 already chose —
reaffirmed, not merely repeated, now with the mechanism spelled out.** Sentence-level is
still the CAT-tool ideal and still a materially bigger feature (unchanged from the earlier
pass). Cue-level is, on this pass's evidence, actively the WORST fit of the three: cues
are chunker-derived from language-dependent word-wrap arithmetic, carry no stable id
across languages or across edits, and none of the reconciliation machinery CAT tools use
to survive re-segmentation (match percentages, manual re-confirmation) exists anywhere in
`captions.ts` today. Building "an input per caption line" would mean either inventing that
machinery from scratch — exactly the "alignment UI, mismatch handling, re-segmentation"
ADR 0053 already named and deliberately deferred — or displaying two independently-derived
cue lists side by side with no guarantee row N means the same thing in both, which is
worse than the section-blob problem it would replace. The fix the evidence points toward
is narrower than a granularity change: keep section as the anchor (already right), and
give the per-section EDITOR the bilingual-pane treatment (source beside/above the target
textarea) that every surveyed tool uses at whatever granularity it works at — the owner's
"where do I translate FROM" is a layout gap at the CURRENT granularity, not evidence for
changing the granularity.

#### Sources (this pass, 2026-08-21)

- [Amara Support — Create captions and translations](https://support.amara.org/support/solutions/articles/195345-create-captions-and-translations)
- [Amara Support — Aligning original & translation in the Subtitle Editor](https://support.amara.org/support/discussions/topics/303622)
- [Engadget — Netflix has a new translation test to avoid subtitle fails](https://www.engadget.com/2017-03-31-netflix-has-a-new-translation-test-to-avoid-subtitle-fails.html)
- [Netflix TechBlog — The Netflix HERMES Test: Quality Subtitling at Scale](https://netflixtechblog.com/the-netflix-hermes-test-quality-subtitling-at-scale-dccea2682aef)
- [YouTube Help — Add subtitles & captions](https://support.google.com/youtube/answer/2734796?hl=en)
- [YouTube Help — Translate your own video titles & descriptions](https://support.google.com/youtube/answer/6289575?hl=en)
- [Crowdin Docs — Editor Overview](https://support.crowdin.com/online-editor/)
- [Lokalise Help — Multilingual view and bilingual view](https://docs.lokalise.com/en/articles/2107440-multilingual-view-and-bilingual-view)
- [Phrase Support — Segments (TMS)](https://support.phrase.com/hc/en-us/articles/5709678012828-Segments-TMS)
- [Phrase Support — In-Context Preview (TMS)](https://support.phrase.com/hc/en-us/articles/5709664002076-In-Context-Preview-TMS)
- [Phrase — What Is Segmentation in Translation?](https://phrase.com/blog/posts/translation-segmentation/)
- [Weblate Docs — Translating using Weblate](https://docs.weblate.org/en/latest/user/translating.html)
- [RWS Docs — Editing target segments (Trados Studio)](https://docs.rws.com/en-US/trados-studio-2022-sr1-1076802/editing-target-segments-354004)
- [RWS Community — Editing segments in Studio 2022](https://community.rws.com/product-groups/trados-portfolio/trados-studio/f/studio/42922/editing-segments-in-studio-2022)
- [memoQ Docs — The Grid](https://docs.memoq.com/current/en/Workspace/the-grid.html)
- [memoQ Docs — Translating with memoQ editor](https://docs.memoq.com/current/en/webNext-help/memoQeditor-translating.html)
- [OmegaT for CAT Beginners (PDF guide)](https://omegat.org/files/guide/OmegaT_for_Beginners_en.pdf)
- [STAR Translation — What is a bilingual table?](https://www.star-ts.com/translation-faq/bilingual-table/)
- [LangSol — Translating in Word: Formatting a Bilingual Word Document](https://langsolinc.com/translating-in-word-formatting-a-bilingual-word-document/)
- [Gridly — Google Sheets Localization Templates (and How to Use Them)](https://www.gridly.com/blog/localization-template-google-sheets/)
- [POEditor — What is translation memory alignment?](https://poeditor.com/blog/what-is-translation-memory-alignment/) (already in this corpus, re-checked)
- [CSS-Tricks — Responsive Data Tables](https://css-tricks.com/responsive-data-tables/)
- Codebase, re-read for this pass: `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx` (`Translations` 584-678, `Captions` 430-570), `packages/core/src/translations.ts`, `packages/core/src/captions.ts`, `apps/studio/src/pages/editor/deliverables/deliverables.css:759-808`, `apps/studio/src/pages/editor/EditorPage.tsx:3194-3232`, `docs/studio/decisions/0053-captions-per-language-transcript-cut.md`.

_This pass answers a layout question, not a granularity question — it does not reopen
ADR 0053's section-level decision, it explains in more depth why that decision was right
and names the specific layout gap ("where do I translate FROM") the owner's report
actually points at. No decision is made here; that is the owner's / a future ADR's call._

### The segment below the section: paragraph is a real CAT grain — checked 2026-08-21

The owner's live test of the pairing layout raised the granularity again: a section can be a
wall of text, so a section-source beside a section-textarea still translates blind inside the
block. Verified for the decision this hinges on: **paragraph-based segmentation is a documented,
selectable CAT segmentation mode**, not an invention — RWS's own Trados Studio documentation
describes segmentation as splitting the document into paragraph units first, with
sentence-splitting rules applied on top, and offers paragraph-based segmentation as a
translation-memory setting that is mutually exclusive with the sentence rules
(docs.rws.com, "Segmentation" and "Segmentation rules", Trados Studio 2021/2022 docs); the
practice is discussed for both Trados and memoQ (translationtribulations.substack.com,
"Paragraph segmentation in Trados and memoQ"). Checked 2026-08-21.

So the ladder of grains, each with a named precedent: **cue** (subtitle tools — unstable here,
cues are chunker-derived), **sentence** (the CAT default — needs re-segmentation machinery,
deferred by ADR 0053 by name), **paragraph** (a CAT mode; the writer's own Enter key draws the
boundary), **section** (the studio's anchor). The studio's own definition of a paragraph is
precise and already law: `schema.ts` — a paragraph is what Enter makes, stored-body paragraphs
are separated by a BLANK LINE (`PARAGRAPH_BREAK = '\n\n'`), a single `\n` is ⇧⏎'s soft break
INSIDE a paragraph (ADR 0036 §4), and `sync.ts`'s `splitBody`/`joinBody` round-trip the exact
blank runs so nothing is reformatted. The caption chunker agrees (a blank line starts a new
caption). The pairing UI's unit moved to this paragraph on this evidence, splitting with the
one canonical splitter; storage stays one string per section, so the model and the captions
deriver are untouched.

## Translation coverage / progress views — checked 2026-08-21 (LANG-009)

_The owner adopted a "which sections still lack a translation/captions" readout (Atlas
LANG-009, Phase 3). Checked how localization tools present coverage/progress, to lift the
form rather than invent it — the corpus already surveyed these tools' editing layout above;
this pass is specifically their progress/untranslated views._

Every localization tool ships the same honest primitive: a COUNT (translated / total) plus
a filtered LIST of the specific untranslated units — never an opaque quality score.

- **Weblate** exposes translation state as plain filters — `state:empty` (untranslated)
  and the named alias `is:untranslated` ("Untranslated strings"), plus a per-language
  progress display; the words are "Untranslated" / "Not translated" / "Empty", never a
  grade. Sources: [Weblate — Translating](https://docs.weblate.org/en/latest/user/translating.html),
  [Weblate — Searching](https://docs.weblate.org/en/latest/user/search.html). Checked 2026-08-21.
- **Crowdin**'s editor ships the filters "Untranslated" ("Show only strings without any
  translations") and "All, Untranslated First", plus per-language progress bars on the
  project overview. Source: [Crowdin — Online Editor](https://support.crowdin.com/online-editor/).
  Checked 2026-08-21.
- **Lokalise / Phrase** carry the same per-language completion tables (language · progress ·
  counts), already noted in this entry's translation-UI pass — re-used, not re-bought.

**Verdict: a coverage readout is a plain COUNT plus a per-unit present/absent list, never a
score or colour grade.** This is also exactly what the studio's own source-lineage Coverage
lens already does ("presence, not a verdict", `CoverageView.tsx`), so the form is in-house.

**As shipped (LANG-009, ADR 0064):** a readout at the top of the Translations page — a
per-language count ("Arabic — 1 of 2") and a section×language grid of what is present (a
plain tick) vs absent (a muted dash), reusing the Coverage lens's "presence, not a verdict"
treatment (ADR 0004) and the shot-list table (`.dl-table`). It is NOT titled "Coverage" to
the writer — that word already names the source-lineage lens (ADR 0039); the surface reads
"untranslated sections". The denominator is only sections that have prose (a section with no
script text needs no translation), and "translated" = non-blank stored text — the same text
a language's caption draft is built from, so "lacks a translation" and "lacks captions in
that language" are one fact answered once. Zero machine translation, zero score.

## Source-change staleness — checked 2026-08-21 (LEX-035)

_The owner adopted a "source changed since this translation was confirmed" flag (Atlas
LEX-035, Phase 3, wave 1). Checked how localization tools handle a source edit landing on
an already-translated unit — the exact mechanism, not just the coverage view above._

The canonical, decades-old implementation is gettext PO's **`fuzzy`** flag:

- `msgmerge` sets `#, fuzzy` on an entry when the SOURCE (`msgid`) string changed since the
  translation (`msgstr`) was made, but the OLD translated text is left intact rather than
  cleared or overwritten — it is kept as a best-effort starting point for a human to check.
  `msgfmt` treats a fuzzy entry as untranslated when compiling for shipping (`.mo`), so a
  stale translation never silently ships as if it were current. The flag is cleared only by
  a human editing the entry (most tools clear it automatically the moment the translator
  touches the `msgstr`, but nothing clears it automatically on its own). Source: [GNU
  gettext manual — Fuzzy
  Entries](https://www.gnu.org/software/gettext/manual/html_node/Fuzzy-Entries.html). Checked
  2026-08-21.
- **Weblate** surfaces the identical mechanism under a plainer label, **"Needs editing"**
  (its own name for a fuzzy PO entry) — a per-string state, not a score. Source: [Weblate —
  Translating](https://docs.weblate.org/en/latest/user/translating.html). Checked 2026-08-21.
- **Poedit** calls the same state **"Needs Work"** in its UI, with the identical
  keep-the-old-text-flag-it-for-review behaviour. Source: [Poedit —
  Documentation](https://poedit.net/docs), general product documentation confirming the
  fuzzy-entry label. Checked 2026-08-21.
- **Explicitly NOT** translation-memory's "fuzzy match %" (a similarity SCORE a TM engine
  offers when proposing a match for a NEW segment against past translations) — a different
  mechanism entirely, and a score, which ADR 0004 already refuses. The gettext/Weblate/
  Poedit flag above is a boolean STATE on an EXISTING translated unit, never a percentage.

**Verdict: a source-change flag is a plain per-unit STATE — never overwritten, never
re-translated, cleared only by a human — never a score.** The mechanism (compare a stored
fingerprint of the source against its current text) is the studio's own anchor-detachment
precedent applied to a coarser grain: `RangeAnchor`/`ScreenNote` already detect "this quoted
text no longer matches the live document" by storing the exact original text and comparing
it verbatim (`documentDeliverables.ts`); LEX-035 reuses that same "store the exact string,
compare verbatim" idea at the WHOLE-SECTION grain (owner decision) rather than inventing a
diff or a hash.

**As shipped (LEX-035, ADR 0069):** an optional `Translation.reviewedSource` map, one
fingerprint per section, storing the exact source `section.body` at the moment that
section's translation was last captured — when the writer edits the translation, or when
they click "Mark reviewed". `translationStaleness(section, translation)` compares the live
`section.body` against the stored fingerprint; a mismatch shows "Source changed —
re-check." in the shot list's own detached-warning span (`.w-note--loud.dl-warn`, no colour,
no dot) beside a plain "Mark reviewed" `.dl-btn.dl-btn--quiet` button that re-captures. A
section with NO stored fingerprint — never reviewed, or translated before this feature
existed — reads as NOT stale (ADR 0008, tolerant migration), never a false alarm. Zero
machine translation, zero score, and the flag never touches the translated text itself.

## Marks survive translation — checked 2026-08-21 (LEX-038)

_The owner adopted "when a source paragraph carries a comment or a shot-list mark, show
that in the Translations grid" (Atlas LEX-038, Phase 3, wave 1, fourth item). Checked how a
localization STANDARD — not just a tool — treats an inline annotation that sits on a source
segment once that segment gets a translation, and reused this entry's OWN earlier "clicking,
not hovering" verdict (`annotated-text-interaction.md`) for how the indicator behaves._

**XLIFF 2.0's inline elements are the standard's own answer, and they say the identity is
what survives, not the annotation's content.** XLIFF (XML Localisation Interchange File
Format) 2.0 represents anything inline in a source segment — a placeholder, a paired span, a
standalone marker — as `<ph>`, `<pc>`/`<ec>` or `<mrk>`, each carrying an explicit `id`. The
core rule: **the TARGET segment is expected to reuse the SOURCE's own inline element ids**
(the spec calls this out explicitly under "inline elements" and the associated "tag
verification" processing expectation) — a translation tool (Trados, memoQ, and others) can
then verify the translator has not dropped, duplicated or mismatched an inline element,
because the ids are the SAME identities on both sides of the pair. Source: OASIS, [XLIFF
Version 2.0](https://docs.oasis-open.org/xliff/xliff-core/v2.0/os/xliff-core-v2.0-os.html),
"Inline Text" and the module's tag-verification guidance. Checked 2026-08-21. In other
words: **a mark is an identity that survives translation** — the standard's own framing for
exactly the owner's complaint ("translating a line hides the notes on it").

**How this maps onto the studio, honestly — not a literal XLIFF import.** The studio has no
XML inline-element pipeline, and LEX-038 does not build one: `RangeAnchor`-based records
(comments, exact source links, screen notes, shot-list passages) ALREADY carry a stable id
independent of any translation, and they already anchor to the SOURCE `section.body` only —
so the "identity survives" principle XLIFF states is already true of the studio's own data;
what was missing was SURFACING it beside the pair once a translation exists. LEX-038 is
therefore a READ, not a new anchor family: map each already-anchored record onto the source
paragraph its range overlaps (`sourceMarksByParagraph`, `documentDeliverables.ts`), and show
it there. No new data, no per-paragraph identity invented, no touch to the target string.

**The indicator itself is this entry's own earlier verdict, not a fresh design decision.**
`annotated-text-interaction.md` (2026-08-21, same pass) already checked seven tools and
found PERSISTENT + CLICKABLE is the convention (Word's anchor highlight, Google Docs'
tap-the-highlight, Scrivener's click-reveals-the-Inspector) and explicitly refuted "small
icons on hover" as the owner had proposed for the canvas — the same refutal applies here: a
translator working a paragraph at a time should not have to sweep the pointer over every
line hoping something lights up. Overlap (several records on one paragraph) is disambiguated
on the RECORD side, that entry's other verdict — here, a plain count.

**Verdict: reuse the shipped locator + a plain count, source-side only, read-only.** No new
control, no hover, no colour, no invented per-paragraph data model — only a reader over what
the studio already anchors.

**As shipped (LEX-038, ADR 0070):** a pure core reader, `sourceMarksByParagraph(section,
comments, passageLinks, screenNotes, shotRows)` in `documentDeliverables.ts`, splits
`section.body` the same way `TranslationSectionRows`' own `splitBody` does and returns, per
paragraph, the already-anchored records (`RangeComment`, `MaterialPassageLink`, `ScreenNote`,
`ShotRow`) whose ATTACHED anchor overlaps that paragraph's range (the shared `overlaps`
helper, exported rather than duplicated). Rendered in the Translations grid as the shot
list's own `.dl-locator` button holding a `.w-stamp` count ("2 marks") on the source cell —
PERSISTENT whenever the paragraph carries at least one mark, never a hover reveal, never a
colour tint. A click hands the records to the SAME `onOpenAnchoredRecords` route a canvas
mark click already uses (ADR 0054): one record opens its own home directly (a comment's
Inspector card, an exact link's Sources row, a screen note's or a shot row's own view);
several raise the identical pointer chooser. A detached anchor is excluded — its position is
no longer known, so it cannot be attributed to any one paragraph. No new writer-facing noun,
no new navigation, and the target string carries no marks of its own.

## Extended 2026-08-22 — caption-overlay positioning, for the script-timed preview grounding

Grounding the owner-adopted script-timed preview's caption layer confirmed WebVTT's own
cue-settings mechanism (`line`/`position`/`align`/`size`/`region`, defaulting to a
bottom-anchored, centred, full-width box) as the real spec behind every caption renderer's
default box position — the studio's `captionsFromSections()` (`captions.ts:152`, this
entry's own subject above) already derives the CUE TEXT per language; the preview only
needs to attach WebVTT's default box position and a per-section timing window (reusing
`sectionFrontTimeSeconds`/`derivedChapters`, not a new clock) to render it as an overlay.
Full detail in
[Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md#3-caption-overlay--confirmed-webvtts-own-cue-settings-mechanism),
checked 2026-08-22.
