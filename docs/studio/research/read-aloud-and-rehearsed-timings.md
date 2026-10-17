# Hearing the script read, and timing a rehearsal

**Provenance:** Opus 5.5 · subagent · 2026-10-17

Grounds roadmap rows P34-read and the hook's meter in P34-title (`../reference/video-depth-phase-grounding-2026-10-17.md`). The corpus already holds Arabic speaking rates by study and the prompter's controls ([`arabic-read-aloud-and-handoff.md`](arabic-read-aloud-and-handoff.md), [`teleprompter-apps-and-view-controls.md`](teleprompter-apps-and-view-controls.md)); this entry adds the two products that read a document aloud or time a rehearsal, the browser's speech engine, and the W3C lexicon format a spoken form can be kept in.

## 1. Word's Read Aloud

Source: Microsoft Support, "Listen to your Word documents", https://support.microsoft.com/en-us/office/listen-to-your-word-documents-5a2de7f3-1ef4-4795-b24e-64fc2731b001, read 2026-10-17.

- Where: the Review tab, "Read Aloud" (Microsoft 365, Office 2019 and 2021), on Windows and Mac.
- Controls: Play, Pause, Previous and Next (by paragraph), and Stop (×). A gear at the top right holds "Reading speed" (a slider) and "Voice Selection".
- Where it starts: from the selection, or from the cursor.
- Windows keys: Ctrl+Alt+Space starts it, Ctrl+Space plays or pauses, Ctrl+Left goes to the start of the paragraph (twice, the previous one), Ctrl+Right the next, Alt+Left and Alt+Right change the speed. Mac: Ctrl+Option+Space, Option+Space, Option+Up and Option+Down.
- Word for the web offers Immersive Reader instead (View ▸ Document Views), with Play and Pause and a Voice Speed slider.
- The page read this pass does not say whether each word is highlighted; a search summary of another Microsoft page says it is. Not confirmed first-hand.

## 2. PowerPoint's Rehearse Timings

Source: Microsoft Support, "Create a self-running presentation", https://support.microsoft.com/en-us/powerpoint/training/create-a-self-running-presentation, search summary of the page, 2026-10-17.

- Slide Show ▸ Rehearse Timings starts a timer at once. The Rehearsal toolbar has Next, Pause, Repeat (restart this slide) and a Slide Time box the presenter can type into.
- At the last slide a message gives the total running time and asks whether to keep the timings. Yes keeps them and Slide Sorter shows each slide's time; No discards them.
- A community guide adds that a new rehearsal overwrites the last one.

This is the mature form of a measured read: one timing per part, kept only when the presenter says so, shown beside each part. Verdict: CONFIRMED on a search summary of the vendor's own page.

## 3. The browser's speech engine

Source: MDN, "SpeechSynthesisUtterance", https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance, read 2026-10-17.

- Baseline, widely available since September 2018.
- An utterance has `text`, `lang`, `voice`, `rate`, `pitch` and `volume`; `speechSynthesis.getVoices()` lists the device's voices.
- Events: `boundary` ("when the spoken utterance reaches a word or sentence boundary"), `start`, `end`, `pause`, `resume`, `mark`, `error`.
- A search pass (2026-10-17) adds: the voice list is per device and loads late in Chrome, Edge and Firefox (`voiceschanged`), Chrome on iOS uses WebKit's list, and Chrome may add network voices when online. **Not verified: which Arabic voices each platform exposes.** A builder's first check logs `getVoices()` in each engine and on a phone before designing the voice row.

## 4. A spoken form kept beside the written one

Source: W3C, "Pronunciation Lexicon Specification (PLS) Version 1.0", https://www.w3.org/TR/pronunciation-lexicon/, W3C Recommendation 14 October 2008, read 2026-10-17.

- A `lexeme` holds one or more `grapheme` (the written forms, spelling variants included), `phoneme` (a pronunciation in an alphabet such as IPA) and `alias`, which "contains acronym expansions and orthographic substitutions".
- The spec's example: `<grapheme>W3C</grapheme>` with `<alias>World Wide Web Consortium</alias>`.

A fully or partly vocalised Arabic word is an orthographic substitution of the bare word in exactly this sense, so a writer's vocalised spelling can be kept as an alias, read by a speech engine, and shown on a prompter without touching the stored text. Verdict: CONFIRMED, first-hand.

## 5. What YouTube measures as a video's opening

Source: YouTube Help, "Measure key moments for audience retention", https://support.google.com/youtube/answer/9314415, search summary, 2026-10-17; with answer 12942217 for the typical-intro figure.

- The Intro key moment reports how many viewers are still watching after the first 30 seconds.
- YouTube's advice beside it is to keep the opening close to what the title and thumbnail promise.

A hook's spoken length can therefore be stated against a window YouTube itself publishes, as a fact and not a grade. Verdict: CONFIRMED on a search summary of YouTube's own pages.
</content>
</invoke>
