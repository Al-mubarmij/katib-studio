# ADR 0257 — The video type's depth phase

- **Status:** Accepted (2026-10-17). Absorbs AR12's remainder into P34-names and P34-ledger. Gives AR5 its own ADR in place of ADR 0163, which never named a face or size. Narrows FR-U121's owner gate to planting a deliberate echo.
- **Date:** 2026-10-17
- **Numbering:** 0257, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Authority:** the owner's standing order of 2026-10-17: "i need everything done, everything possible to add added ... set the goals ... go with what you recommend by default and don't recommend humble things". Inside the scope ruling: the video type on desk and phone, and the account; no new project types.
- **Evidence:** `reference/video-depth-phase-grounding-2026-10-17.md` (one section per row: the job, the precedents read first-hand, the seams, the surfaces, the checks, the bytes). Five research notes: `research/read-aloud-and-rehearsed-timings.md`, `names-mentions-merges-and-spelling-variants.md`, `writer-set-rules-claim-marks-and-reports.md`, `arabic-display-and-proofing-profiles.md` and `dubbing-script-dapt-and-attested-translation.md`.

## Context

The roadmap's phase-3/4 rows for the video type, P34-read to P34-attest with AR5 and AR12, were planned or deviated with no build order and, for most, no ADR. Several were "reclaimed" register entries whose texts had gone stale: FR-U184's mention list said it needed every document loaded, which ADR 0225 and 0229 now provide. FR-U248 said the tashkeel overlay needed a model, which holds only for the automatic overlay. One pass grounded the whole phase on named products (Word's Read Aloud, PowerPoint's Rehearse Timings, PerfectIt's consistency check, Logseq's merge, Zotero's report, Netflix's dubbing script and the W3C's DAPT, Wikipedia's citation-needed mark, YouTube Studio's Test & compare) and on what the studio already ships.

## Decision

1. **The phase is built as 21 units, in the grounding's order (§18), one unit per commit on `main`.** Units that share files run one after another (VD-2 to VD-4, VD-5 and VD-6, VD-7 to VD-11, VD-13 and VD-14). The pairs the grounding names run side by side, two agents at most (HANDOFF 10a).
2. **Everything is mechanical.** A unit holds what the writer wrote, counts, matches, times and speaks it with the platform's own voice. No unit generates text, scores the writing or detects a dialect. Machine translation, automatic diacritisation and dialect detection stay held as AI (the Charter; AR7).
3. **Every capability is declared at a pack seam**, never hardcoded: `Format.checkIds` for each new Findings check, `ProjectType` nodes for a page, `DeliverablesProfile` for the dub, the speakers, digits and varieties, `PackagingProfile` for the hook, `BriefProfile` for the prep sheet, the publish recipes for the hand-off (grounding §0).
4. **Bytes.** A new Findings check loads when Review writing runs, not at the start. Every new phone part is an on-demand chunk with its own row by ADR 0129's ten-per-cent method, and the phone family row is re-measured in an ADR 0129 addendum in the same commit. The grounding estimates 14 to 22 kB across the phase.
5. **Defaults the owner can overturn by a line here:**
   - P34-dialect's "validation gate" means the MSA checks stay off a passage marked as a dialect. It never blocks writing or the hand-off.
   - A recorded read (VD-9) stays on the device, the latest one only, about 2.4 MB for ten minutes. Syncing it would cost about $18 a month at 10,000 writers with 50 reads each on R2, and is not built.
   - An exact quote is protected by a drift finding with "Restore the source's words" and by the tools that leave it alone, never by a lock (ADR 0003).
   - FR-U121's owner gate covers only planting a deliberate echo; VD-16 builds the tracking.
6. **Every new on-screen word gets its record before it ships** (ADR 0237, grounding §21), and every Arabic string joins the owner's native-speaker pass (A12).

## Units

| Unit | Row | What the writer does | State |
|---|---|---|---|
| VD-1 | P34-typing | The Arabic typing qualification: every Arabic input case in Chromium, Firefox, WebKit and the Pixel 7 profile, each beside a plain textarea as the control | landed 2026-10-17 at the desk and 2026-12-23 whole: the page matches its control step by step in all three engines and both phone profiles. The control is a plain textarea; for four cases that go past the paragraph's end, where a textarea has nothing, it is a plain editable page with none of the studio's code. Two faults found and fixed: the caret lost its side of an Arabic and English seam in Firefox (`caretSide.ts`), and a word delete in WebKit took the next section's heading (`deletesStayInside`, `shared/canvas/keymap.ts`) |
| VD-2 | P34-names | A page per name: its other spellings ("Also written") and every place the job writes it in any of them, with context and a jump to those words, on desk and phone | landed 2026-12-23. A place is what "Rename in every document" would change for that spelling, by the same matcher (`termPlaces.ts`); the form is `reference/patterns/a-names-own-page.md` |
| VD-3 | P34-names | Merge: a rename onto a name that exists keeps both notes and the old spelling; an alias can be split back out | landed 2026-12-23. The offer is read from the list and never kept (`lexiconMerge.ts`), the acts are one set for the page, the row and the phone (`termActs.tsx`); the form is `reference/patterns/two-names-into-one.md` |
| VD-4 | P34-ledger | The consistency check in PerfectIt's form, Change and Change all, over forms equal under the shipped Arabic fold or listed as aliases, and a pass over every other word | landed 2026-12-23. A form is counted exactly, attached letters apart (`writtenForms.ts`); the check is `consistency` in every format's list, fetched when Review writing runs; the name's page changes one form in every document through the shipped rename. The form is `reference/patterns/one-name-in-two-forms.md`; what is a second form and what is not is below, with the count |
| VD-5 | P34-quote | Exact quotes: a drift finding with "Restore the source's words"; Replace all, the Arabic tools and Hide diacritics leave a quote alone | landed 2026-12-23. Words put in from a material are an exact quote; any other link is one when the writer marks it (`MaterialPassageLink.exact`), and a link from before the mark is not, so an old project opens with nothing new. The check is `quote` in every format's list, fetched when Review writing runs over a document that has one (`exactQuotes.ts`, `exactQuotes.tsx`). What rewrites words leaves a quote by one rule (`editsInPlace.ts`). The form is `reference/patterns/an-exact-quote-against-its-source.md`; how a link follows its words is ADR 0245's amendment |
| VD-6 | P34-attest | A translation on a quote, Draft or Attested with name and date, carried to quote cards, captions and the hand-off; an edit returns it to Draft | planned |
| VD-7 | P34-read | Read Aloud in Word's form: play, pause, previous and next by section, speed and voice, from the caret, the spoken word marked | landed 2026-12-23. The words are the prompter's own (`autocueBlocks`), cut into stretches with each letter's place on the page and the one seam VD-11 needs, `speakAs` (`spokenText.ts`); one reader serves the desk and the phone (`readAloud/reader.ts`); the form is `reference/patterns/hearing-the-writing-read-aloud.md`. A phone's controls stand at the foot of the document's own page, where Word's phone app has them, not on a screen of their own. Word's keys are not taken: each is the system's or the browser's |
| VD-8 | P34-read | Rehearse timings in the prompter, PowerPoint's "Keep these timings?"; a third clock, "Your read", and "Use as my pace" | landed 2026-12-23. The clock is a few pure steps over the time of day (`packages/core/src/rehearsal.ts`), one hook serves the desk's toolbar and the phone's bars (`rehearsal/useRehearsal.ts`), and VD-9's seam is that same start, pause and end. The script stands still while it is read and Next moves it. A kept time is the section's own field (`Section.read`: seconds, words, day, whose), so it goes where the section goes; on a shared project the last kept read is the one shown, under its reader's name. The form is `reference/patterns/timing-a-rehearsal.md` |
| VD-9 | P34-read | Record the read: the rehearsal with the microphone, the latest recording kept on the device | planned |
| VD-10 | AR5 | Font and size for Arabic and for English in the prompter, applied per line and remembered per device | planned |
| VD-11 | P34-tashkeel | The pronunciation guide's vocalised forms shown in the prompter and spoken by Read Aloud, display only | planned |
| VD-12 | P34-title | A Hook group in Packaging: the hook's takes, a meter against YouTube's 30-second intro, and Test marks carried into the hand-off | planned |
| VD-13 | P34-dub | A speaker per shot row, and the job's list of speakers | planned |
| VD-14 | P34-dub | The dubbing script: a table, CSV, Word and one DAPT file per target language, times stated as estimates | planned |
| VD-15 | P34-source | "Needs a source", cleared by linking one; what each line rests on; a sources table in the hand-off; never a verdict | planned |
| VD-16 | P34-motif | Mark as motif: its uses with times and gaps, the writer's own rest rules in Findings, exempt from Echo, a Timeline lane | planned |
| VD-17 | P34-voice | A "Check before air" review list beside the shipped wording rules, and copying rules from another project | planned |
| VD-18 | P34-dialect | An Arabic variety per script and per passage, "Do not check", and the variety as `lang` in every output | planned |
| VD-19 | P34-digits | The script's digit profile, with timecodes, chapter stamps and IDs never changed; hand-off dates Gregorian, Hijri or both | planned |
| VD-20 | P34-brief | A prep sheet in Zotero's report form: the brief, materials, marked passages, names, keywords and back-catalogue hits, printable | planned |
| VD-21 | P34-docx | Drag a selection from the material reader onto the page, landing as Insert passage does; drag a material onto a section to link it (ADR 0239's I-11 is the same drag) | planned |

## What counts as a second form (VD-4)

Decided on real writing, 2026-12-23. The measure ran the pass over every word on two writers' scripts and their translations (26,715 words, read on this machine, counts only) and on public Wikipedia articles: twelve in Arabic, about 127,000 words, and three in English, 27,667 words.

- **Counted:** a letter written another way (hamza and alef forms: أحمد, احمد), a spelling the writer listed under Also written, and in Latin letters the capitals of a listed name or of a phrase.
- **Not counted:** diacritics and tatweel, which would have given between 9 and 509 words in every Arabic text; the style of a digit; a capital a sentence, a title or a line in capitals asks for; and, in the pass over every word, the capitals of a single word, which would have given 376 in the three English articles and 28 in one script. PerfectIt compares capitals by phrase for the same reason. ى with ي and ة with ه stay apart, as in the shipped fold.
- **The count of the pass as built:** 2 in an Arabic script of 6,616 words, 1 in its translation into Arabic of 6,706, 0 in its translation into English of 10,053, 1 in another writer's script of 3,340. In the public Arabic articles 123, about one word in a thousand (0 to 24 an article); in the English ones 3, 13 and 17. Words Arabic keeps apart by the hamza alone (إن, أن) are told apart by the shipped word list, and its gaps leave a few false pairs, so it stays a pass the writer asks for and never part of Run.

## Stated limits

- The grounding could not confirm six things first-hand: Word's per-word highlight (read since, for VD-7: it marks each word), PowerPoint's Record controls, Logseq's merge (read since, in its own code, for VD-3), which Arabic voices each platform ships (a Mac has one, Majed; no other was measured), `islamic-umalqura` in each engine, and whether YouTube's chapter stamps need ASCII digits. Each is its builder's first check.
- Read Aloud speaks with the platform's voices. Which Arabic voices a writer has depends on their device. A voice the browser marks as not on the device sends the words to a server, so it is neither listed nor used; where a language has no other, the controls say that language is not read.
- Read Aloud was heard in Chromium, Firefox and WebKit on one Mac. A real iPhone, an Android phone, Windows and Edge were not. Safari on an iPhone is reported to need a press before it speaks and to stop when the screen locks: the controls then stand paused with Play, and Play goes on from that word.
- The voice is Arabic or English. French or another language in Latin letters is read by the English voice. One or two Latin words inside an Arabic line stay with the Arabic voice, which reads them, because a change of voice costs a third to half a second; Arabic inside an English line always changes voice, because an English voice does not read it.
- In Chromium, a tab that stops speech stops every tab's. The studio cancels only while its own voice speaks, and a second studio tab that starts to read pauses the first; it cannot see another site's speech.
- What a commenter suggests is not read until it is accepted, as the prompter does not show it.
- A read kept is the writer's whole read: their pauses and a held beat they sat through are in its seconds, while Runtime leaves held beats out. So "Use as my pace" from a script with long held beats gives a slower pace than the speaking alone. The pace is one for both languages, as the shipped one is.
- A time is in whole seconds, and a section passed in under a second gets none. No page read says what PowerPoint keeps of a slide left half way, so LibreOffice's rule stands: only a section the reader ended has a time.
- A copy of the app older than VD-8 opens the project and shows no read. The `.ktb` it writes leaves the times out, as it does every field it does not know.
- The rehearsal was run in Playwright's engines on one Mac with a controlled clock and a real one. A real phone's locked screen was not: the clock is the time of day, so it reads right when the page shows again.

- Search and the check read a name differently, on purpose. The one matcher (`findReplace.ts`) reads alef forms, diacritics and tatweel as one spelling even with the case matched, and finds a name inside a longer word, so that nothing is missed; a name's page lists its places by it and "Rename in every document" changes them. VD-4's check counts whole words by their exact letters and tells those forms apart, because أحمد and احمد are the variants a writer wants found, and nothing is changed until they press. So a name's page can list more places than its forms add up to.
- The check does not see a name with a pronoun or a case ending written onto it (محمداً), a name that begins with ال after لل, or an attached س. An Arabic word with nothing known about it is read with ال and لل only until the word list has loaded. Packaging's fields and the translations are not read. A form inside an exact quote is neither counted nor changed.
- A name's spellings in Arabic letters and in Latin letters are counted apart: «الخرطوم (Khartoum)» is one name given twice, not one name in two forms.
- A copy of the app older than VD-2 drops a name's other spellings when it edits the list of a shared or account project, because it writes back only the fields it knows (ADR 0240 §1: the wire's version rises for a frame an older copy cannot read, and this is not one).
- A split makes a name of the spelling with no note: two notes joined by a merge stay where they are, and places a rename has already given one spelling cannot be told apart.
- After a rename that merges, one Undo brings back both entries and the open document. The other documents are saved, as for every rename (ADR 0225), and History is their way back.
- An exact quote is told of only while its link holds. A section written anew, or a quote with more than half its words cut away in one act, lets go of the link, and that is said under Source links as before.
- A copy of the app older than VD-5 that types inside a quote of a shared project may let go of its link, as it always did. The mark stays on the link, and works again when the link is put back on its words.
- The checks of how words are written (filler, echo, openings, clichés, filter words, marks of direction, Arabic spelling and marks) pass over an exact quote. The checks of what the job asks for (what must or must not be said, constraints, superlatives, numbers, coverage) read it, because the piece says those words too.
- A quote card's words are the card's own (ADR 0052). A card says when they are not the source's, and is not a finding. A part of the source's words is a trim and not a change.
- "Restore the source's words" puts back what differs and leaves the rest, so formatting and comments on the rest stay; formatting on a word that changed goes with that word.
- The list travels whole inside the project's record, so when two people change it at the same moment the later change stands, a merge or a split included, as every other change to it did.

## Consequences

- The roadmap's P34 rows and AR5 point here; AR12 is absorbed into P34-names and P34-ledger.
- FR-U184, FR-U185, FR-U192 and FR-U248 are rewritten in the register as their units land.
- The phone family's row is re-measured in the commit of each unit that adds a phone part (Decision 4), with what was won back first said in ADR 0129's addendum. The start budget is not raised.
