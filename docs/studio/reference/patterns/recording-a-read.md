# Recording a read

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-9 of ADR 0257 (roadmap row P34-read): Record the read in the Teleprompter on the desk and on a phone (`apps/studio/src/pages/editor/rehearsal/Recording.tsx`, over the rehearsal of [timing-a-rehearsal.md](timing-a-rehearsal.md)), and hearing it back from a section's facts (`rehearsal/KeptRecording.tsx`, `apps/studio/src/pages/phone/phoneKeptRecording.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** the presenter reads the piece aloud with the microphone on. It is the timed rehearsal with a recorder on it: the sound is kept part by part, a part done again keeps only the new one, and each part is heard back from the part itself.
- **Sources:** all read first-hand 2026-12-23.
  - Microsoft Support, "Record a slide show with narration and slide timings", https://support.microsoft.com/en-us/office/record-a-slide-show-with-narration-and-slide-timings-0b9502c6-5f6c-40ae-b1e7-e47d8741161c. The primary source: Record on the Slide Show tab beside Rehearse Timings; "A three-second countdown ensues, then the recording begins"; pause, stop, and re-record the current slide; "If you re-record your narration (including audio and ink), PowerPoint erases your previously recorded narration"; "a sound icon appears in the lower-right corner of each slide that has narration", and a click on it, then Play, plays it; the four Clear commands, two of them for the narration; on a Mac, "record, pause, and resume".
  - Microsoft Support, "Record your presentation", https://support.microsoft.com/en-us/powerpoint/record-your-presentation. "Recording indicator shows a red circle when recording is in progress and a grey circle otherwise"; "Recordings are added to the presentation on a per-slide basis, so if you want to change a recording, you can re-record one or more slides".
  - Apple, Keynote User Guide for Mac, "Record presentations", https://support.apple.com/guide/keynote/record-presentations-tan81813d552/mac, the second product: "The timer counts down from 3 before recording begins"; Clear Recording in the Play menu.
  - Apple, Keynote User Guide for iPhone, "Record video and audio", https://support.apple.com/guide/keynote-iphone/record-video-and-audio-tan8a5df9cc5/ios: on a phone the recording is played from the slide it belongs to.
  - web.dev, "Less friction, more control: How Google Meet improved audio and video permissions", https://web.dev/case-studies/google-meet-permissions-best-practices. The browser's question comes only after the person has chosen the microphone, and a person can go on without it and add it later. Meet's words for that, "Continue without microphone and camera", are quoted in a report at https://community.brave.com/t/camera-and-microphone-wont-load-in-google-meet-or-zoom/623252.
  - Google Docs Editors Help, "Type & edit with your voice", https://support.google.com/docs/answer/4492226: "Check that your microphone is plugged in and is not being used by another application."
  - The studio's own: the countdown over the Teleprompter's stage ([the-prompter-on-a-phone-and-a-tablet.md](the-prompter-on-a-phone-and-a-tablet.md)); the phone's alert ([an-alert-on-a-phone.md](an-alert-on-a-phone.md)); a passing notice with Undo ([notices-that-pass.md](notices-that-pass.md)); the pause that one voice asks of another ([hearing-the-writing-read-aloud.md](hearing-the-writing-read-aloud.md)).
  - **Where they differ:** PowerPoint keeps each slide's recording as it ends, and asks nothing; its Rehearse Timings asks at the end. The studio asks once, for the sound and the times together, because the two are one read. Keynote records one long sound and PowerPoint one for each slide: this follows PowerPoint.
  - **On a phone:** no page of Microsoft's shows PowerPoint for a phone recording a slide show, and an answer on Microsoft's own forum says the iPhone's app does not (https://learn.microsoft.com/en-us/answers/questions/5087552/record-slide-show-on-powerpoint-app, May 2021, not Microsoft's staff). So the phone's controls are the studio's own rehearsal's, and the sound is played from the part's own facts, as Keynote's is.
  - **Not confirmed:** the page has no question before an older recording is replaced, only the sentence above; the studio says it in the question that is there. Meet's own words for a blocked microphone were seen in no page read.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Record Slide Show | Opens the show at its first slide with the recording's controls. The browser asks for the microphone now, and not before. |
| 2 | text | [countdown] | 3, 2, 1 over the slide; then the recording and the clock begin together. |
| 3 | other control | — | The recording indicator: a red circle while it records, grey while it does not. |
| 4 | button | Pause | Stops the sound and the clock. Nothing of the pause is kept. |
| 5 | button | Resume | Both go on. |
| 6 | button | Next | Ends the slide's part and goes to the next one. |
| 7 | button | Repeat | Records the current slide again: what it had is erased. |
| 8 | button | Stop | Ends the recording. |
| 9 | button | Continue without microphone and camera | Where there is no microphone to use: goes on without it. |
| 10 | other control | — | The sound icon on each slide that has a recording. |
| 11 | button | Play | Under the icon: plays that slide's recording. |
| 12 | button | Pause | In Play's place while it plays. |
| 13 | text | [time] | How long it is. |
| 14 | menu item | Clear Narration on All Slides | Removes the recording and leaves the timings. |

## Steps

1. The presenter chooses Record Slide Show. The browser asks for the microphone the first time, and they allow it.
2. Three, two, one. The indicator turns red, and the clock runs.
3. They read a slide and press Next. The slide's sound is its own, and the next one's begins.
4. They are interrupted and press Pause; the indicator turns grey. They resume.
5. They stumble and press Repeat. The slide is recorded again from its start.
6. After the last slide, or on Stop, the recording ends and the microphone is let go.
7. Each slide that was read shows the sound icon. They choose one, press Play, and hear themselves.

## Sizes, states and gestures

- Everything of the timed rehearsal stands as [timing-a-rehearsal.md](timing-a-rehearsal.md) has it: the script, the keys, the taps, what Next, Previous, a heading and Repeat do to a section's time. A section's sound is kept and dropped with its time, by the same rule.
- The countdown is always there, as in both products, and stands where the Teleprompter's does. Any of the controls ends it: Pause leaves the recording not begun, and the others begin at once.
- The microphone is let go when the question comes up, when the recording closes, and when the writer goes to another view or closes the tab. Back from the question it is paused, and Resume asks for the microphone again.
- A microphone unplugged or taken while it records pauses the recording and the clock. What was read is kept, and Resume goes on with whatever microphone there is.
- A section is one sound however often it was paused. Where the microphone was let go and taken again it is played as one.
- Yes replaces the last recording whole, as it does the last times. The browser keeps it: it goes into no file, no version, no shared project and no hand-off.
- The sound stays with its section: moved, renamed or changed, the section keeps it, and the words that changed since are told of as they are for a time. Cut, it is there again when the section comes back.
- One recording plays at a time. It stops when its section's facts are no longer shown, and it and Read Aloud each pause the other.
- Someone who may only view or comment keeps the sound of their own read and not its times. A person who came by a link with no account keeps it for that visit.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Record the read | A script has no slides, and "read" is the studio's word for it (Your read). | ADR 0257 VD-9 |
| 1 | This format is not read off a prompter. | The menu item's reason where it is off: the Teleprompter's own. | ADR 0047 |
| 3 | Recording | The indicator's name, so that it is not known by colour alone. | WCAG 1.4.1 |
| 3 | Paused | The same, while it is grey: the rehearsal's own word. | WCAG 1.4.1 |
| 3 | The microphone stopped. | Why it is paused, where the microphone went away. | WCAG 4.1.3 |
| 9 | Continue without microphone | There is no camera. It goes on as Rehearse timings. | ADR 0257 VD-9 |
| 9 | The microphone is blocked | The title, where the browser or the person said no. | ADR 0257 VD-9 |
| 9 | Allow it for this page in the browser’s settings, then try again. | The way out: a browser that was told no does not ask again. | ADR 0257 VD-9 |
| 9 | No microphone was found | The title, where there is none. | ADR 0257 VD-9 |
| 9 | Check that one is plugged in. | Google Docs' own check. | ADR 0257 VD-9 |
| 9 | The microphone is not working | The title, where the device gives no sound. | ADR 0257 VD-9 |
| 9 | Check that it is not being used by another application. | Google Docs' own check. | ADR 0257 VD-9 |
| 9 | This browser does not record sound | The title, where the browser cannot. | ADR 0257 VD-9 |
| 9 | Try again | Asks for the microphone again, once the person has put it right. | ADR 0237 |
| 8 | Keep this recording? | The rehearsal's question, for the sound and the times together. | ADR 0257 VD-9 |
| 8 | It takes the place of the last one. | Only where one is kept: PowerPoint says that recording again erases. | ADR 0257 VD-9 |
| 8 | Only the recording can be kept. | For someone who may only view or comment, after their role's shipped sentence. | ADR 0236 §1.8 |
| 8 | Recording stopped. | A passing notice where the writer went to another view with a recording not yet kept. | ADR 0257 VD-9 |
| 8 | Keep it | That notice's button. | ADR 0257 VD-9 |
| 8 | There is no room on this device for the recording. | A notice: the browser refused it for want of room. | ADR 0257 VD-9 |
| 8 | Sorry, the recording could not be kept. | A notice: the browser refused it for another reason. | ADR 0257 VD-9 |
| 8 | [reason] Your timings are kept. | After either, where the times were kept. | ADR 0257 VD-9 |
| 10 | Recording | The row's name in the Inspector and in a phone's Properties, for the section and for the whole. | ADR 0257 VD-9 |
| 13 | [time] · changed since | Beside a recording whose section's words are no longer the ones read, where Your read does not say it already. | ADR 0257 VD-9 |
| 11 | Sorry, the recording could not be played. | A notice where the browser cannot play or no longer has the sound. | ADR 0257 VD-9 |
| 14 | Clear recording | The studio has one Clear, for the whole document. | ADR 0257 VD-9 |
| 14 | Recording cleared. | The notice after it, with Undo. | ADR 0237 |
| 14 | Undo | Brings the recording back. | ADR 0237 |
