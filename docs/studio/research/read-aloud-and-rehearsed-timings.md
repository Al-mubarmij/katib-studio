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
- The word being read is highlighted: CONFIRMED first-hand 2026-12-23, "Use Immersive Reader in Word", https://support.microsoft.com/en-us/accessibility/word/use-immersive-reader-in-word. Windows and the Mac mark each word of the document as Read Aloud says it; the iPad marks a passage.
- On a phone, from the first page again on 2026-12-23: Android and iPad have Read Aloud in the menu at the top, then Play; iPhone has it under Review; the gear holds a "Speech Rate" slider.
- Neither page says what happens to a sentence changed while it is being read.

## 2. PowerPoint's Rehearse Timings

Source: Microsoft Support, "Create a self-running presentation", https://support.microsoft.com/en-us/powerpoint/training/create-a-self-running-presentation, search summary of the page, 2026-10-17.

- Slide Show ▸ Rehearse Timings starts a timer at once. The Rehearsal toolbar has Next, Pause, Repeat (restart this slide) and a Slide Time box the presenter can type into.
- At the last slide a message gives the total running time and asks whether to keep the timings. Yes keeps them and Slide Sorter shows each slide's time; No discards them.
- A community guide adds that a new rehearsal overwrites the last one.

Read first-hand 2026-12-23 for VD-8 (Opus 5.6 · subagent), on that page and four others: Microsoft's "Rehearse and time the delivery of a presentation" and "Record a slide show with narration and slide timings", Indezine's guide to the 2010 toolbar, LibreOffice's "Rehearse Timings of Slide Changes" and Keynote's "Rehearse on your Mac". The points above hold. What they add (the keys, the pause's message, what Repeat and Close do, what LibreOffice keeps, Clear) and what no page says are in `../reference/patterns/timing-a-rehearsal.md`, with each address.

Read first-hand 2026-12-23 for VD-9 (Opus 5.6 · subagent): the same product's Record, on Microsoft's "Record a slide show with narration and slide timings" and "Record your presentation", beside Keynote's "Record presentations" (Mac) and "Record video and audio" (iPhone).

- Record is a rehearsal with a sound on it: a three-second countdown, then each slide's sound is its own. Recording a slide again erases what it had. A red circle shows while it records and a grey one while it does not.
- A slide with a sound carries a sound icon, and Play under it plays that slide. Clear takes the narration of one slide or of all, apart from the timings.
- No page of Microsoft's says that PowerPoint on a phone records a slide show; an answer on its forum (May 2021, not Microsoft's staff) says the iPhone's does not. Keynote on an iPhone plays a recording from its slide.
- The browser's side: WebKit's MediaRecorder gives MP4 with AAC (https://webkit.org/blog/11353/mediarecorder-api/), Chromium and Firefox give Opus. The browser is asked with `isTypeSupported`, never known by its name.

What was not confirmed, and every word with its source, is in `../reference/patterns/recording-a-read.md`. Verdict: CONFIRMED on the vendors' own pages.

This is the mature form of a measured read: one timing per part, kept only when the presenter says so, shown beside each part. Verdict: CONFIRMED on the vendor's own pages.

## 3. The browser's speech engine

Source: MDN, "SpeechSynthesisUtterance", https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance, read 2026-10-17.

- Baseline, widely available since September 2018.
- An utterance has `text`, `lang`, `voice`, `rate`, `pitch` and `volume`; `speechSynthesis.getVoices()` lists the device's voices.
- Events: `boundary` ("when the spoken utterance reaches a word or sentence boundary"), `start`, `end`, `pause`, `resume`, `mark`, `error`.
- A search pass (2026-10-17) adds: the voice list is per device and loads late in Chrome, Edge and Firefox (`voiceschanged`), Chrome on iOS uses WebKit's list, and Chrome may add network voices when online. Which Arabic voices each platform exposes was not verified then; what one Mac gives is below.

**Measured 2026-12-23 (VD-7, Opus 5.6 · subagent), on this Mac, in Playwright's engines; the two phone profiles are the same engines on the same Mac, so they say nothing of a real phone.**

| | Chromium 151 | Firefox 153 | WebKit 26.5 |
|---|---|---|---|
| Voices at once, then after `voiceschanged` | 0, then 180 | 0, then 184 | 0, then 68 |
| Arabic | one, Majed, `ar-001` | the same | the same |
| Not on the device (`localService` false) | 0 | 0 | 0 |
| `default` | one voice, Samantha | none | every voice |
| Speaks before any press | yes | yes | yes |
| `boundary` | each word, with its place and length | the same | the same |
| `pause()` and `resume()` | go on at the same word | the same | the same |
| After `cancel()` | `error`, "interrupted" | a plain `end` | `error`, "canceled" |
| `cancel()` in a tab that is not speaking | **stops the other tab's speech**, and `speaking` reads false there | leaves it | leaves it |

- Majed's boundaries are loose. A first word can get no event (`هذا`), a vocalised word can come as its last letter alone, and once a diacritic has gone by the places run a character early. The words come in order, so the word an event overlaps most is the right one; the raw place is not.
- A 1,124-character utterance ran 63 seconds to its end in Chromium with a voice on the device. The 15-second cut reported for Chromium was not seen; it is reported for network voices, and none was here to try.
- Samantha gives Arabic letters a boundary and about 0.3 s, which is not a reading. Majed reads "YouTube" inside an Arabic line, and a longer English name, in his own accent.
- Changing voice between two utterances costs 0.3 to 0.5 s: the silence at the end of the first.
- `CSS.highlights` is there in all three.

Not measured, for want of the devices: Windows, Android, an iPhone or iPad, and Edge, whose list is reported to add online Arabic voices.

## 4. A spoken form kept beside the written one

Source: W3C, "Pronunciation Lexicon Specification (PLS) Version 1.0", https://www.w3.org/TR/pronunciation-lexicon/, W3C Recommendation 14 October 2008, read 2026-10-17.

- A `lexeme` holds one or more `grapheme` (the written forms, spelling variants included), `phoneme` (a pronunciation in an alphabet such as IPA) and `alias`, which "contains acronym expansions and orthographic substitutions".
- The spec's example: `<grapheme>W3C</grapheme>` with `<alias>World Wide Web Consortium</alias>`.

A fully or partly vocalised Arabic word is an orthographic substitution of the bare word in exactly this sense, so a writer's vocalised spelling can be kept as an alias, read by a speech engine, and shown on a prompter without touching the stored text. Verdict: CONFIRMED, first-hand.

**Read and measured 2026-12-24 (VD-11, Opus 5.6 · subagent).**

- PLS: the processor must generate an alias's pronunciation itself, so an alias is read by the voice's own rules for its letters. The spec's examples are respellings: "lead" as "led", "Thailand" as "tie land". Capitals are listed as graphemes of their own. Two readings of one written word in one lexeme cannot be told apart by the voice (§5.5).
- Apple calls the pair Phrase and Substitution (https://support.apple.com/en-us/111800) and asks which languages it is for. NVDA calls it Pattern and Replacement, with "Whole word" (https://download.nvaccess.org/documentation/userGuide.html).
- Samantha, this Mac's English voice, gives the same sound to the byte for a respelling with its stress in capitals and without: "chur-NOH-bil", "khar-TOOM", "ee-za-TOO-tee", "KEEV", "TOR-ee", "BEN-guh". So capitals are not spelled out, and she does not stress them either.
- Majed, its Arabic voice, reads diacritics: كُتُب, عِدْن and كَتَّبَ each sound different from the bare word, and كَتَبَ is how he says كتب bare. الخُرْطُوم sounds the same as الخرطوم.

## 5. What YouTube measures as a video's opening

Source: YouTube Help, "Measure key moments for audience retention", https://support.google.com/youtube/answer/9314415, read first-hand 2026-12-23 for VD-12, in English and Arabic, by Opus 5.6 as a subagent (a search summary on 2026-10-17); with answer 12942217 for the typical-intro figure, from that summary only.

- The Intro key moment reports how many viewers are still watching after the first 30 seconds («بعد أول 30 ثانية»).
- The report needs a video of at least 60 seconds with at least 100 views. The page does not name Shorts.
- From 2026-11-25 the same page describes a second-by-second retention report beside it.
- YouTube's advice beside it is to keep the opening close to what the title and thumbnail promise.

A hook's spoken length can therefore be stated against a window YouTube itself publishes, as a fact and not a grade. Verdict: CONFIRMED, first-hand.
</content>
</invoke>
