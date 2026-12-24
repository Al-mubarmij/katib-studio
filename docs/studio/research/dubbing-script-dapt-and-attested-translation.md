# A dubbing script in W3C DAPT, and a translation someone signs for

**Provenance:** Opus 5.5 · subagent · 2026-10-17

Grounds roadmap rows P34-dub and P34-attest (`../reference/video-depth-phase-grounding-2026-10-17.md`). What the corpus already held is reused, not re-bought: Netflix's as-recorded dubbing script spec and its terminology rule are in [`arabic-read-aloud-and-handoff.md`](arabic-read-aloud-and-handoff.md) ("What must an as-recorded dubbing script contain?"); segment states in CAT tools and Weblate's checks module are in [`transcripts-captions-and-translation.md`](transcripts-captions-and-translation.md) and [`source-target-pair-checks.md`](source-target-pair-checks.md).

## 1. W3C DAPT, read first-hand

Source: W3C, "Dubbing and Audio description Profiles of TTML2 (DAPT)", https://www.w3.org/TR/dapt/, read 2026-10-17 (the first 100,000 of about 398,000 characters; the data model and the syntax sections fall in that part).

- **Status.** A W3C Candidate Recommendation Draft dated 26 June 2026, from the Timed Text Working Group. Not yet a Recommendation. The studio's row says "toward DAPT", which is the honest word for it.
- **The model.** A DAPT Script holds Script Events. "A Script Event object represents dialogue, on screen text or audio descriptions to be spoken." A Script Event holds Text objects; "The Text object contains text content typically in a single language", either Original or Translation. A dubbing script also declares Characters.
- **Four script types** (`daptm:scriptType` on the root): `originalTranscript` ("a literal transcription of the dialogue and/or on-screen text in their inherent spoken/written language(s)"), `translatedTranscript` (a translation of that transcript "in a common language"), `preRecording` ("the result of the adaptation of an Original Language Transcript", ready for recording) and `asRecorded` ("the actual audio recording").
- **Timing is optional in the model.** Begin, End and Duration are optional properties; in the TTML syntax "The `begin` and `end` attributes SHOULD be present. The `dur` attribute MAY be present." An omitted begin defaults to zero, an omitted end is indefinite.
- **Languages.** `xml:lang` is the text's language and `daptm:langSrc` its source language. Original text has the two equal; the spec's own example: Arabic dialogue translated into Japanese gives `xml:lang="ja"` and `daptm:langSrc="ar"`. Text with no inherent language takes `zxx`.
- **What an event stands for.** `daptm:represents` (on `div`, `p`, `span` and up, inheritable), with values such as `audio.dialogue` and `visual.nonText`; `daptm:scriptRepresents` on the root says what the whole document is an alternative for.
- **Characters.** Declared in `head/metadata` as `ttm:agent` with `type="character"`, an `xml:id`, and a `ttm:name` of `type="alias"`; an event's `div` points at one with `ttm:agent`.

Verdict: CONFIRMED, first-hand. The format can carry everything the studio already holds per section (who speaks, the original words, each translation, an estimated time), and it allows an event without a firm time.

## 2. The honest script type for a script written before the shoot

None of the four types was written for a script that exists before any recording. `originalTranscript` and `asRecorded` describe audio that already exists, so they would be false. `preRecording` describes an adapted script prepared for recording, which is what a bilingual video's second-language script is when the writer prepares it before the dub. This entry records the mismatch; the choice between `preRecording` with estimated times and an untimed export is the builder's to write into the row's ADR, with this paragraph as its evidence.

## 3. A translation with a state, a person and a date

Source: Weblate, `weblate/utils/state.py`, https://raw.githubusercontent.com/WeblateOrg/weblate/main/weblate/utils/state.py, read 2026-10-17 (open-source code, first-hand).

| Constant | Value | Label |
|---|---|---|
| `STATE_EMPTY` | 0 | Empty |
| `STATE_FUZZY` | 10 | Needs editing |
| `STATE_NEEDS_REWRITING` | 11 | Needs editing (Needs rewriting) |
| `STATE_NEEDS_CHECKING` | 12 | Needs editing (Needs checking) |
| `STATE_TRANSLATED` | 20 | Translated |
| `STATE_APPROVED` | 30 | Approved |
| `STATE_READONLY` | 100 | Read-only |

Weblate's real rule is a small closed ladder of states on each translated string, with "Read-only" as its own state for a string nobody may change. That is the shape of a protected original beside an attested translation: the original read-only, the translation carrying a state ("Approved" is the attestation), and, as every CAT tool and Weblate's history record it, the person and the date of the change. Verdict: CONFIRMED, first-hand, for the states; the person-and-date half rests on the corpus's existing CAT-tool section.

## 3a. What happens to a translation when it, or its original, changes (added 2026-12-23, VD-6)

Read first-hand 2026-12-23, by Opus 5.6 as a subagent.

- Weblate, "Translation workflows", https://docs.weblate.org/en/latest/workflows.html: a changed source string marks its translations as needing editing, and keeps them. CONFIRMED.
- Weblate, "Translating using Weblate", https://docs.weblate.org/en/latest/user/translating.html: the source stands above the translation's field, "Needs editing" is a check box, and every change is in the string's history. CONFIRMED.
- memoQ, "The grid", https://docs.memoq.com/current/en/Workspace/the-grid.html: a confirmed segment that is changed is "Edited", changed and not confirmed since. CONFIRMED.
- American Translators Association, "What is a certified translation?", https://www.atanet.org/client-assistance/what-is-a-certified-translation/: the signed statement has the translator's name and the date. The page never says "attest". CONFIRMED.
- Slavic and East European Journal, style guide, https://styleguide.seej.org/translation: original first, translation beneath, the translator credited after it. CONFIRMED.
- Legal translators in the UAE, Saudi Arabia and Egypt sell an "attested" or sworn translation with the translator's stamp, signature and registration. From search results only, so UNCONFIRMED.

The form built from these is `reference/patterns/a-translation-under-its-original.md`.

## 3b. Who speaks a line: naming a speaker, and renaming one (added 2026-12-24, VD-13)

Read first-hand 2026-12-24, by Opus 5.6 as a subagent, unless a line says otherwise.

- Descript, "Speaker labels", https://help.descript.com/script-editing/speaker-labels.md, and "Speakers", https://help.descript.com/script-editing/speakers.md: a label opens the speakers of the project, with "New speaker" for a name. A rename is its own act, from any label with the name, and changes every one in the project; "Replace with speaker throughout project" makes two one. A label holds for its paragraph and those after it until the next label. CONFIRMED.
- Microsoft, "Edit speakers in Azure AI Video Indexer", https://learn.microsoft.com/en-us/azure/azure-video-indexer/edit-speakers: "Assign a new speaker" and another speaker from the list change the one line; "Rename selected speaker" changes every line with the name. Names should be unique. CONFIRMED.
- Final Draft, on SmartType, https://www.finaldraft.com/blog/using-final-draft-smarttype-maximizing-efficiency-and-consistency-in-your-final-draft-workflow: the list of characters is made from the script's own names and offered as one is typed. CONFIRMED. That Return takes the offered name is from search results only (kb.finaldraft.com refuses automated reading), so UNCONFIRMED.
- W3C, ARIA Authoring Practices, "Combobox", https://www.w3.org/WAI/ARIA/apg/patterns/combobox/: Down opens and moves, Enter takes, Escape closes, focus stays in the field; with manual selection what was typed stands. CONFIRMED.
- Happy Scribe's and Adobe Premiere's speaker pages refuse automated reading and were not read.

What the three agree on: a name chosen for a line is that line's, and a rename is a separate act that reaches every line. They differ on whether a name runs on to the next lines. Descript's does; Video Indexer's does not, and neither does Netflix's one character to an event (`arabic-read-aloud-and-handoff.md`). The studio's row says who speaks its own passage only.

The form built from these is `reference/patterns/who-speaks-a-line.md`.

## Found along the way

- DAPT's `zxx` for text with no language fits the studio's on-screen text that is a number or a name only.
- DAPT names on-screen text as an event kind (`visual.nonText`), so the studio's screen notes could ride the same export later; not in this phase's rows.
</content>
</invoke>
