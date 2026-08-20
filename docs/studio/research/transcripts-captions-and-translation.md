# Transcripts, captions, and translation — is "the script is the transcript," and should there be many aligned translations?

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
