# Timing a rehearsal

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-8 of ADR 0257 (roadmap row P34-read): Rehearse timings in the Teleprompter on the desk (`apps/studio/src/pages/editor/rehearsal/RehearsalBar.tsx`) and on a phone (`apps/studio/src/pages/phone/phoneRehearsal.tsx`), and what a kept read shows afterwards (`rehearsal/YourRead.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** the presenter reads the piece aloud once, part by part, at their own pace. A clock runs for the part and for the whole, they move it on themselves, and at the end they choose whether the times are kept. Kept, each part shows its time.
- **Sources:** all read first-hand 2026-12-23.
  - Microsoft Support, "Create a self-running presentation", https://support.microsoft.com/en-us/PowerPoint/training/create-a-self-running-presentation. The primary source: "Rehearse Timings", the timer that starts at once, Next, Pause, Repeat, the Slide Time box, the message with the total and its Yes and No, and "Slide Sorter view appears and displays the time of each slide".
  - Microsoft Support, "Rehearse and time the delivery of a presentation", https://support.microsoft.com/en-us/powerpoint/training/rehearse-and-time-the-delivery-of-a-presentation. The order of the two times, Right Arrow and a click for Next, "Resume Recording", Esc "to stop the recording and exit".
  - Microsoft Support, "Record a slide show with narration and slide timings", https://support.microsoft.com/en-us/office/record-a-slide-show-with-narration-and-slide-timings-0b9502c6-5f6c-40ae-b1e7-e47d8741161c. The Clear commands, "grayed out unless you have previously recorded some slides".
  - Indezine, "Rehearse Slide Timings in PowerPoint 2010", https://www.indezine.com/products/powerpoint/learn/share/powerpoint2010/rehearse-slides-timings.html, where Microsoft is silent. Pause shows "Recording Paused" with "Resume Recording"; Repeat starts the slide's time again from 0; Esc and the toolbar's Close ask "Do you want to save the new slide timings?"; each new rehearsal overwrites the older times.
  - LibreOffice Help, "Rehearse Timings of Slide Changes", https://help.libreoffice.org/latest/en-US/text/simpress/guide/rehearse_timings.html, the second product. A slide gets a time only when the presenter ends it with the timer.
  - Apple, Keynote User Guide for Mac, "Rehearse on your Mac", https://support.apple.com/guide/keynote/tan1cb6ca7a3/mac. Left Arrow goes back, Right Arrow goes on. It keeps no time for a slide.
  - The studio's own: the prompter's glyphs, "Section n of m", its row at a phone's foot and Done ([the-prompter-on-a-phone-and-a-tablet.md](the-prompter-on-a-phone-and-a-tablet.md)); the phone's alert ([an-alert-on-a-phone.md](an-alert-on-a-phone.md)); the Outline's columns (ADR 0250); a passing notice with Undo ([notices-that-pass.md](notices-that-pass.md)).
  - **Where they differ:** PowerPoint and LibreOffice keep a time for each part and Keynote does not, so the record follows the first two. What PowerPoint keeps of a slide left half way is in no page read; LibreOffice's rule is followed.
  - **Not confirmed:** no page says what a time does when its slide is changed or cut afterwards. The studio's rule stands in Sizes, states and gestures.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Rehearse Timings | Opens the show at its first slide with the toolbar, the clock already running. |
| 2 | button | Next | Ends the slide's time and goes to the next slide. |
| 3 | button | Pause | Stops the clock. A message says "Recording Paused". |
| 4 | button | Resume Recording | In that message: the clock goes on. |
| 5 | text | [Slide Time] | How long this slide has taken. |
| 6 | button | Repeat | Starts this slide's time again from 0. |
| 7 | text | [total] | How long the whole has taken. |
| 8 | button | Close (×) | Stops, and asks whether to keep the timings. Esc does the same. |
| 9 | text | The total time for your slide show was [time]. Do you want to save the new slide timings? | After the last slide, or on Close. |
| 10 | button | Yes | Keeps the timings in place of the older ones. Slide Sorter shows each slide's time. |
| 11 | button | No | Discards them. |
| 12 | text | [time] | Under each slide in Slide Sorter: its kept time. |
| 13 | menu item | Clear Timings on All Slides | Removes them. Greyed where there are none. |

## Steps

1. The presenter chooses Rehearse Timings. The first slide shows with the toolbar, and the clock runs.
2. They read the slide aloud and press Next, or Right Arrow. The next slide shows and its time starts from 0; the total goes on.
3. They are interrupted and press Pause. The clock stops and says so. They resume.
4. They stumble and press Repeat. The slide's time starts again.
5. After the last slide the total shows, with the question. They press Yes.
6. The slides show together, each with its time.

## Sizes, states and gestures

- The script stands still, as a slide does, with the section being timed in full ink and the others quiet. The writer moves it with the wheel, a finger, or Up and Down, a line at a time (PromptSmart's keys), and that never touches the clock. Next brings the next section to the top of the text.
- Right Arrow, Page Down and `]` are Next; Left Arrow, Page Up and `[` are Previous; Space pauses and resumes, as it plays and pauses the prompter; Home is the first section; Escape is Close. On a phone a tap on the text pauses and resumes, as in the prompter, and does not go on: a finger moves the text here.
- One rule for arriving at a section, by Next, Previous, its heading or Repeat: its time starts from 0 and runs. Only Next gives a section a time. Leaving it by Previous or by a heading gives none, and a time it already had stands until Next gives another. Repeat drops the section's own time and no other.
- Closed half way, the sections ended with Next keep their times, and the one being read has none, unless it is the last: closing on the last section ends it. With no section ended there is nothing to ask.
- The question's own Close, Escape and a phone's Back go back to the rehearsal, paused where it was.
- It opens from View and from a stopwatch beside the prompter's own clock; on a phone, from the first row of the prompter's settings. The rows of those settings that set the prompter's own scrolling (the cue line, the current line, the countdown, the speed) are not shown while the writer rehearses: nothing scrolls by itself.
- The clock is the time of day, so it is right after the tab was in the background or the screen locked. The screen is kept awake while the browser allows it.
- A section with nothing to read is passed over. A section passed in under a second gets no time.
- Yes replaces the last kept read whole, and the times shown together are the Outline's, with its column on (a phone's Outline shows them in each row). Undo takes it back.
- A kept time stays with its section: cut, it goes with it, and Undo or a restore brings it back. Changed words are said beside the time, which stays what it was: a measurement of the words then. Two sections joined add their times. A section split keeps its time on the first part, which is said to have changed.
- Another person's read in a shared project carries their name. The last one kept is the one shown, as the last rehearsal is.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Rehearse timings | Sentence case, the studio's. | ADR 0257 VD-8 |
| 1 | This format is not read off a prompter. | The menu item's reason where it is off: the Teleprompter's own. | ADR 0047 |
| 2 | Previous | Beside Next: Keynote's Left Arrow and PowerPoint's, given a button so that a pointer can go back. | WCAG 2.1.1 |
| 3 | Paused | Said in the toolbar, not in a message over the script. | ADR 0003 |
| 4 | Resume | Pause's own button while paused. Nothing is recorded, so not "Recording". | ADR 0257 VD-8 |
| 5 | Section [n] of [m] | The prompter's words for the part being read, with its time after it. | ADR 0083 |
| 5 | This section | What the time is, to a screen reader. | WCAG 4.1.2 |
| 7 | Total [time] | Names the second time, which stands bare in PowerPoint. | WCAG 1.3.1 |
| 7 | Total | The same, to a screen reader. | WCAG 4.1.2 |
| 1 | Teleprompter settings | The prompter's own gear, beside the rehearsal's controls: the text can be made larger while it is read. | ADR 0083 |
| 8 | Done | A phone's full screen ends with Done. | ADR 0247 |
| 9 | Keep these timings? | The design's words for the question, as the title. | ADR 0257 VD-8 |
| 9 | The total time was [time]. | The same sentence, without the slide show. | ADR 0257 VD-8 |
| 9 | The total time for [n] of [m] sections was [time]. | Closed half way. | ADR 0257 VD-8 |
| 9 | Rehearsal stopped. | A passing notice where the writer went to another view with times not yet kept, so that they are not lost unasked. | ADR 0257 VD-8 |
| 10 | Keep timings | That notice's button. | ADR 0257 VD-8 |
| 11 | Close | In place of Yes and No for someone who may only view or comment: the total, the role's shipped sentence, and one button. | ADR 0236 §1.8 |
| 12 | Your read | The kept time's name in the Inspector, on a phone's Properties and over the Outline's column. | ADR 0257 VD-8 |
| 12 | [name]’s read | The same, for another person's. | ADR 0236 |
| 12 | changed since | Beside a time whose section's words are no longer the ones read. | ADR 0257 VD-8 |
| 12 | read [time] | In the small line above a section's title in a phone's Outline. | ADR 0250 |
| 12 | At [n] words a minute. | The read's words over its seconds, under its total, in Preferences' unit. | ADR 0015 |
| 12 | [n] of [m] sections, at [n] words a minute. | The same for a read closed half way. | ADR 0015 |
| 12 | Use as my pace | Sets the speaking pace to the figure beside it. | ADR 0257 VD-8 |
| 12 | Your speaking pace is [n] words a minute. | The notice after it, with Undo. | ADR 0237 |
| 12 | Undo | Back to the pace before. | ADR 0237 |
| 12 | This is your pace now. | Why Use as my pace is off. | ADR 0047 |
| 12 | A pace is from 60 to 400 words a minute. | The same, where the read falls outside the pace's limits. | ADR 0047 |
| 13 | Clear timings | The studio has one Clear, for the whole document. | ADR 0257 VD-8 |
