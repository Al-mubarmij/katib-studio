# A dubbing script

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-14 of ADR 0257 (roadmap row P34-dub): the Dubbing script, on the desk and on a phone (`apps/studio/src/pages/editor/deliverables/DubbingScriptView.tsx`, `PhoneDubbingScript.tsx`), and its files (`packages/core/src/dubbingScript.ts`). Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** a table that tells a dubbing studio who says what, when, in the original and in the language it is dubbed into. One row is one person's words.
- **Sources:**
  - Netflix Partner Help, "As Recorded Dubbing Script Scope of Work", https://partnerhelp.netflixstudios.com/hc/en-us/articles/4407306862611-As-Recorded-Dubbing-Script-Scope-of-Work (read first-hand 2026-12-24). A row, an event, has an in and an out timecode, the character, the dialogue and notes. One event has one character. A row without dialogue is not allowed. The language belongs to the script, not to the row.
  - ElevenLabs, "Dubbing Studio", https://elevenlabs.io/docs/eleven-creative/products/dubbing/dubbing-studio (read first-hand 2026-12-24). The original and the translation stand together, by speaker. Its CSV has speaker, start, end, transcription and translation.
  - Descript Help, "Speaker labels", https://help.descript.com/script-editing/speaker-labels.md (read first-hand 2026-12-24 for `who-speaks-a-line.md`). A name holds for its whole paragraph.
  - W3C, "Dubbing and Audio description Profiles of TTML2" (DAPT), Candidate Recommendation Draft, 17 December 2026, https://www.w3.org/TR/2026/CRD-dapt-20261217/ (read first-hand 2026-12-24). The script type `preRecording`; an event is a `div`, a character is an `agent`, the words in each language are a `p`.
  - A table on a phone is `a-table-or-grid-on-a-phone.md` (Numbers' form): a row opens a record, with Previous and Next.
  - **Where they differ:** Netflix's script is made after the recording, in one language, and has timecodes. ElevenLabs' has both languages. This one is made before the recording: both languages, and every time an estimate, which its heading says.
  - **Not confirmed:** the order of the columns in Netflix's "Dialogue List Style Guide" (in, out, source, dialogue, then notes), and the character, timecode and dialogue columns of a Word dubbing script. Both were seen in search results only, since the pages could not be read. The order here, the time, who, then the words, agrees with both.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Dubbing script | The page's name. |
| 2 | text | [how many events there are, and how many have a cell empty] | What is missing, counted once. |
| 3 | field | Language | Which translation the table shows. |
| 4 | button | Download CSV | Saves the table for a spreadsheet, every language in it. |
| 5 | heading | [Start] · [End] · [Speaker] · [the original] · [the language] · [Notes] | The columns. |
| 6 | text | [an event's number, times, speaker and words] | One row for each event. |
| 7 | button | Previous event | On a phone, the event before. |
| 8 | button | Next event | On a phone, the event after. |

## Steps

1. The writer opens Dubbing script in Deliverables. The table has the script's paragraphs in order, with who says each, about when, and its words in both languages.
2. They look at the counts at the top: the events with no speaker, and the ones not translated. The shot list and Translations are where those are filled in.
3. With more than one translation they choose the language to show.
4. They download the CSV, the Word file, or the DAPT file of the language shown, or hand off the project's folder.
5. On a phone the events are a list. A tap opens one, with Previous and Next at the foot. The files are in More.

## Sizes, states and gestures

- The table is only read. A section's title over its events goes to the section on the page.
- Each cell is in its own words' direction, so an Arabic line beside an English one starts from its own side.
- An empty cell is empty. It never holds back a file.
- The table scrolls in its box where the panel is narrow, and the page does not.
- Notes is there once a row has one: more than one speaker, a speaker for part of the words, or a quote with no attested translation.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Estimated times | Beside the name, as Captions says Untimed draft. There is no recording to time. | ADR 0004; ADR 0257 |
| 4 | Download Word | Dubbing studios work in Word tables too. | ADR 0257 |
| 4 | Download DAPT | The standard's file, for the language shown. | ADR 0257 |
| 6 | Nothing written yet. | There are no words to put in a row. | ADR 0247 |
| 2 | [n] event | On a phone, how many there are, in the deliverables' list. | ADR 0247 |
| 2 | [n] events | The same, plural. | ADR 0247 |
| 6 | Untitled section | The studio's word for a section with no title. | ADR 0242 |
| 6 | — | On a phone, a part of the event that is empty. | ADR 0247 |
| 7 | Event [n] | On a phone, the open event's name. | ADR 0247 |
