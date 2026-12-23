# Hearing the writing read aloud

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-7 of ADR 0257 (roadmap row P34-read): View ▸ Read Aloud, its controls at the page's head on the desk (`apps/studio/src/pages/editor/readAloud/ReadAloudBar.tsx`) and at the page's foot on a phone (`apps/studio/src/pages/phone/phoneReadAloud.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** a voice reads the writing from where the writer is, and the word being said is marked on the page. A small set of controls stays over the page meanwhile: back, play or pause, forward, settings, close.
- **Sources:**
  - Microsoft Support, "Listen to your Word documents", https://support.microsoft.com/en-us/office/listen-to-your-word-documents-5a2de7f3-1ef4-4795-b24e-64fc2731b001 (read first-hand 2026-12-23). Desktop: Review ▸ Read Aloud; Play, Pause, Previous and Next (a paragraph), Stop (×), at the page's top right; a gear with "Reading speed", a slider, and "Voice Selection". Android and iPad: the menu at the top ▸ Read Aloud, then Play. iPhone: Review ▸ Read Aloud. The phone's gear holds "Speech Rate", a slider.
  - Microsoft Support, "Use Immersive Reader in Word", https://support.microsoft.com/en-us/accessibility/word/use-immersive-reader-in-word (read first-hand 2026-12-23). Of Read Aloud in Word: Windows "highlights each word as it reads", and the Mac the same; the iPad marks a passage. The × closes it.
  - SumatraPDF, "Read Aloud", https://www.sumatrapdfreader.org/docs/Read-Aloud (read first-hand 2026-12-23), where Word is silent. Pause keeps the place. The page follows the words, and stops following when the reader scrolls them out of view. With no selection it starts at the first text on screen.
  - The studio's own: the Find bar's place between the toolbar and the page, and its Escape (`FindReplaceBar.tsx`); Docs for Android's bar at the page's foot ([a-finding-at-the-pages-foot.md](a-finding-at-the-pages-foot.md)); the Teleprompter's glyphs and "Previous section" / "Next section" ([the-prompter-on-a-phone-and-a-tablet.md](the-prompter-on-a-phone-and-a-tablet.md)).
  - **Where they differ:** Word moves by paragraph, the studio by section, the step its Teleprompter and its Outline already move by. Word floats its controls over the page's corner; the studio's Find bar already has a docked place there, and nothing floats over the writing. Word opens the phone's controls over the document, not a page of their own, and the studio does the same.
  - **Not confirmed:** what Word does with text changed while it is being read. Neither page says and no published help was found. The studio's rule is its own and stands in Sizes, states and gestures.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Read Aloud | Shows the controls and starts reading from the selection or the caret. |
| 2 | icon | Previous | Goes back a paragraph. |
| 3 | icon | Play | Starts, and goes on from where it stopped. |
| 4 | icon | Pause | In Play's place while the voice reads. Stops where it is. |
| 5 | icon | Next | Goes on a paragraph. |
| 6 | icon | — (a gear) | Opens the settings. |
| 7 | slider | Reading speed | How fast the voice reads. |
| 8 | list | Voice Selection | Which voice reads. |
| 9 | icon | Stop (×) | Stops and takes the controls away. |

## Steps

1. The writer puts the caret in the writing, or selects words, and chooses Read Aloud. The controls show and the voice starts from there.
2. Each word is marked on the page as it is said. The page follows.
3. They hear something wrong and press Pause, or start changing the sentence, which pauses it.
4. They fix it and press Play. The sentence is read again as it now stands.
5. They close the controls. The mark goes, and the caret is where they left it.

## Sizes, states and gestures

- The mark is the current match's tint in Find, with a line under the word. It is drawn, not written: nothing in the document changes.
- A voice that does not say which word it is on has its whole sentence marked. No word is guessed.
- Previous goes to the start of the section being read, then to the one before; Next to the next section with words. Each is off where there is nowhere to go. Paused, they move the place and stay paused.
- A change elsewhere in the writing goes on being read past. A change inside the words being said, or their section removed, pauses at once. Play then starts at the beginning of that sentence, or at the next section where the section is gone.
- Paused, with the caret moved to another sentence, Play starts from that sentence. At the end, Play starts from the caret again.
- The page follows only while the last word said is on screen. A writer who has scrolled away is left there.
- Settings hold the speed, from half to twice, and one voice for each language the writing has, since one voice cannot read both. They are kept on the device.
- Escape closes the controls, as in Find. Word's own keys are not taken: Ctrl+Space changes the keyboard's language on a Mac, Alt+Left is the browser's Back, and Ctrl+Option+Space is VoiceOver's press.
- A phone's controls stand at the page's foot in place of the keyboard's bar, 48 tall in the hand, and the page scrolls clear of them.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Previous section | The step is a section, in the Teleprompter's words. | ADR 0257 VD-7 |
| 5 | Next section | The same. | ADR 0257 VD-7 |
| 6 | Read Aloud settings | The gear's name to a screen reader and on hover, in the form of "Teleprompter settings". | WCAG 2.4.6 |
| 8 | Arabic voice | One list for each language. | ADR 0257 VD-7 |
| 8 | English voice | The same. | ADR 0257 VD-7 |
| 9 | Close | The studio's word for its ×; the Find bar's and a sheet's. | ADR 0039 |
| 1 | No Arabic voice on this device. | Said in the controls where the device has no voice for the writing's language. No source words it. | ADR 0257 VD-7 |
| 1 | No English voice on this device. | The same. | ADR 0257 VD-7 |
| 1 | No Arabic voice on this device, so the Arabic is not read. | The same, where the rest of the writing can be read. | ADR 0257 VD-7 |
| 1 | No English voice on this device, so the English is not read. | The same. | ADR 0257 VD-7 |
| 1 | No words to read. | Where the writing is empty. | ADR 0257 VD-7 |
| 1 | This voice did not play. | Where the device's voice fails, in place of silence. | ADR 0257 VD-7 |
| 1 | This format is not read aloud. | The menu item's reason where it is off, in the form of the Teleprompter's. | ADR 0047 |
