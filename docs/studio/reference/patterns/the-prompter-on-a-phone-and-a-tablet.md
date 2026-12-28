# The prompter on a phone and a tablet

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent) for the Teleprompter lens on a compact or medium size class or a coarse pointer (`apps/studio/src/pages/editor/TeleprompterLens.tsx`, `teleprompterView.ts`, `teleprompter.css`). The desk's lens is unchanged (ADR 0110, AC-0.1). Journey: `../journeys/prompting-on-a-phone-and-a-tablet.md`. Draft for the main session; nothing here is in the repository._

- **Pattern:** Reading a script off a phone or a tablet that scrolls it: opening it over the whole screen, starting and pausing the scroll with a tap, moving back or ahead with a finger, setting the speed and the type, flipping the text for a mirror rig, keeping the screen on, and leaving at the place reached. Optionally, driving it from a keyboard, a Bluetooth remote or a second device.
- **Sources:** all read on 2026-09-25. **Apple Pages' Presenter Mode is the primary product**: Apple's own writing app on iPhone and iPad with a prompter inside the document, and the same steps on both devices. Teleprompter Pro's published settings give the scroll rules and the two mirrors; PromptSmart the keys; Keynote Remote and Speakflow the second device; Apple's HIG and MDN the platform. **Where they differ:** Pages starts the scroll with a tap and reads on with a swipe, Teleprompter Pro names "Dragging Stops Scrolling"; the record follows both (a drag pauses). Pages puts the type size in its settings, Teleprompter.com an "aA" at the bottom right, Teleprompter Pro "Size" as −/+; the record keeps the studio's −/+ in the head row (ADR 0084) and says so in Differences. Keynote pairs two devices on one network with a code, Speakflow by signing in on both; a web page cannot find a device on the network, so the record follows Speakflow's form for the second device and marks it not in the studio.
  - Apple, Pages User Guide for iPhone, "Use presenter mode": https://support.apple.com/guide/pages-iphone/use-presenter-mode-tan9564fba6b/ios, and for iPad: https://support.apple.com/guide/pages-ipad/use-presenter-mode-tan9564fba6b/ipados ("tap the More button at the top of the screen, then tap Presenter Mode"; "Swipe up"; "To adjust the scrolling speed, drag the slider. Tap the document to start scrolling, and tap again to pause."; "background color, font size, and line spacing"; "To return to your document, tap Done."; "appears in a large font against a dark background"; "Presenter mode displays body text only").
  - Teleprompter Pro, user guide, settings: https://guide.teleprompterpro.com/teleprompter/settings/ ("Size", "Line Spacing", "Margins", "Background", "Cue Indicator", "Show Clocks", "Mirroring" vertical and horizontal, "Tap to Scroll", "Hide Controls While Scrolling", "Dragging Stops Scrolling", "Countdown timer" up to 30 seconds, "Remote Control", "External Display Mode"), as `../mobile-instruments-evidence-2026-09-25/prompter.md` transcribed it.
  - Teleprompter.com, FAQ: the font size is "aA" at the bottom right; "2.4GHz remotes will not work on iOS devices"; the Satechi R1 and Logitech R500s named (`../mobile-instruments-evidence-2026-09-25/prompter.md`).
  - PromptSmart, help: https://promptsmart.com/help.html (mirror "vertically (display underneath reflective surface) and … horizontally (display next to reflective surface)"; keys "up/down = move one line, page-up/page-down = move entire screen, home = back to top"; its manual mode "Scroll text"). Its VoiceTrack listens to the reader and is out of scope (no listening).
  - Apple, Keynote User Guide for iPhone, "Use a remote": https://support.apple.com/guide/keynote-iphone/use-a-remote-tan9e9970a4/ios ("tap the More button, then tap Keynote Remote"; "turn on Enable Remote Control"; "Link"; "A four-digit code appears"; "tap Confirm"; "Tap the slide, or swipe left").
  - Speakflow, "Syncing devices with Remote Mode": https://www.speakflow.com/docs/syncing-devices-with-remote-mode?tag=using-speakflow ("Sign into Speakflow.com on a device such as a phone or tablet"; "select a script that you want to present"; one device "Primary", "a blue dot in the upper right corner"; "horizontally flip the script, adjust the alignment, change the font size"; "Sync Device Width"; "using both devices in the same orientation").
  - Apple HIG, "Going full screen": https://developer.apple.com/design/human-interface-guidelines/going-full-screen ("Prioritize content by temporarily hiding toolbars and navigation controls"; "let people restore the hidden elements with a familiar gesture or action like tapping"; "Let people choose when to exit full-screen mode"); "Sheets": https://developer.apple.com/design/human-interface-guidelines/sheets (the medium and large detents; "Include a grabber in a resizable sheet"); "Popovers": https://developer.apple.com/design/human-interface-guidelines/popovers ("Avoid displaying popovers in compact views"); "Toolbars", in Pass A's Pass A's capture `hig-toolbars.txt` (not filed) ("It also includes a primary action like Done when one exists").
  - MDN browser-compat-data, read from its GitHub source: `Element.requestFullscreen()` on iOS Safari "Only available on iPad, not on iPhone", and on iPad "Shows an overlay button which can not be disabled. Swiping down exits fullscreen mode"; Screen Wake Lock on iOS from 16.4, "Does not work in standalone Home Screen Web Apps" from 16.4 to 18.3, full from 18.4, Chrome for Android from 84; `ScreenOrientation.lock()` Safari iOS `false`, Android Chrome supported; the manifest's `orientation` Safari iOS `false` (`../mobile-instruments-evidence-2026-09-25/prompter.md` Q4).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Presenter Mode | In the document's More menu: opens the prompter over the document (Pages). |
| 2 | text | [the script] | The body text only, "in a large font against a dark background" (Pages), filling the screen; toolbars and navigation hidden (HIG, full screen). |
| 3 | other control | — | A tap on the text starts the scroll; another tap pauses it (Pages: "Tap the document to start scrolling, and tap again to pause."; Teleprompter Pro: "Tap to Scroll"). |
| 4 | other control | — | A drag on the text moves it back or ahead and pauses the scroll (Pages: "Swipe up"; Teleprompter Pro: "Dragging Stops Scrolling"). |
| 5 | toggle | Hide Controls While Scrolling | The controls go while the text scrolls and come back on a tap (Teleprompter Pro; HIG: "restore the hidden elements with a familiar gesture or action like tapping"). |
| 6 | toggle | Auto Scroll | Turns the timed scroll on (Pages, in Presenter Settings). |
| 7 | other control | — | The speed: "To adjust the scrolling speed, drag the slider." (Pages). |
| 8 | button | Size | The type size, − and + (Teleprompter Pro). Pages: "font size" in its settings; Teleprompter.com: "aA" at the bottom right. |
| 9 | button | Line Spacing | − and + (Teleprompter Pro); Pages: "line spacing". |
| 10 | other control | Margins | A slider for the column's margins (Teleprompter Pro). |
| 11 | menu item | Background | The background colour (Teleprompter Pro; Pages: "background color"). |
| 12 | toggle | Cue Indicator | A line or an arrow at the reading line (Teleprompter Pro). |
| 13 | other control | Countdown timer | A countdown before the scroll starts, up to 30 seconds (Teleprompter Pro). |
| 14 | toggle | Mirroring | The text flipped for a beam-splitter glass, vertically and horizontally, each on its own (Teleprompter Pro; PromptSmart: vertically "display underneath reflective surface", horizontally "display next to reflective surface"). |
| 15 | button | Done | Leaves the prompter for the document (Pages: "To return to your document, tap Done."); on the trailing edge of the top bar (HIG Toolbars). |
| 16 | other control | — | A keyboard or a Bluetooth remote paired in the phone's Settings: "up/down = move one line, page-up/page-down = move entire screen, home = back to top" (PromptSmart). |
| 17 | menu item | Keynote Remote | Pairs a second device on the same Wi-Fi: "Enable Remote Control", "Link", "A four-digit code appears", "Confirm" (Keynote). |
| 18 | text | Primary | Speakflow's second device: both signed in with the same script open; the device in control shows "a blue dot in the upper right corner", and a click on a device makes it primary (Speakflow). |

States: playing (controls hidden), paused (controls shown), counting down; mirrored on either axis or both. Platform limits a web page meets: no Fullscreen API on iPhone (the page covers its own chrome instead); on iPad Apple's overlay button stays and a swipe down leaves full screen; a home-screen web app on iOS keeps its status bar ("Only a status bar appears at the top of the screen"); the screen may sleep unless a wake lock is held, and a lock is released when the page is hidden; no orientation lock on iOS.

Not in the record, because no source has it or the owner rules it out: a scroll that follows the reader's voice (PromptSmart's VoiceTrack, Teleprompter.com's voice mode: listening); a locked orientation on iOS.

## Steps

1. The person taps More, then Presenter Mode. The script fills the screen on a dark background, controls showing.
2. They tap the text. The countdown runs if it is on, then the text scrolls; the controls hide.
3. They drag the text. It moves with the finger and the scroll pauses; the controls show.
4. They tap the settings button. The settings open (on a phone, as a sheet at the medium detent, the text still visible above it). They drag the speed, step the size, turn on Mirroring.
5. They tap the text again. It scrolls on.
6. They tap Done. The document shows, at the place they reached.

A second device (Speakflow's form): the person signs in on the phone and the tablet and opens the same script on both; the device they last touched is Primary and drives both.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Teleprompter, in the document's More menu and in the Canvas's lens switch (View ▸ Lenses on the desk) | The studio's lens is named Teleprompter; one word, one thing; the lens switch is the desk's door and stays one of the doors | ADR 0036; ADR 0039; AC-2.6 |
| 2 | the desk's reading themes, dark by default on a phone | The studio already has a reading theme choice ("Reading theme"); Pages' dark background is its default | ADR 0083 |
| 3 | Play and Pause, a button in the head row, and a tap on the text | The desk's lens has a Play/Pause button and Space; the tap is added on a coarse pointer, the button stays | ADR 0083; Pages |
| 4 | a drag pauses the scroll | Today a finger drag is folded into the running scroll and only a wheel pauses (`teleprompterView.ts:263-273`, `TeleprompterLens.tsx:1113-1116`); the precedent pauses. Asked for on the desk's touch screens too | open point for the main session; Teleprompter Pro |
| 5 | the controls hide while playing and a tap restores them | Today the reveal listens to the mouse only (`TeleprompterLens.tsx:675-690`) | HIG, full screen |
| 6, 7 | Speed, the desk's stepped choices, and Up/Down on a keyboard | The studio's speed is a multiplier of its own speaking clock, stepped, not a free slider | ADR 0083; ADR 0084 |
| 8 | Decrease Arabic type size · Increase Arabic type size, and the same for English, in the settings | A size for each language, beside its font ([a-face-and-a-size-for-each-language.md](a-face-and-a-size-for-each-language.md)); Pages keeps size in settings too | ADR 0257 VD-10 |
| 9, 10, 11, 12, 13 | Line spacing · Column width · Reading theme · Cue line · Countdown before play · Focus current line · Text alignment · Diacritics, in the settings, in the desk's order | The desk's rows, same words and order: one fact, one home. Focus current line and Diacritics are the studio's own (Arabic diacritics, ADR 0083) | ADR 0083 |
| settings | Settings: a sheet at the medium detent on a phone; the desk's popover on a tablet at regular width | HIG: "Avoid displaying popovers in compact views" | HIG Popovers |
| 14 | Mirror, the desk's horizontal flip, and a vertical flip beside it | Every rig app offers both axes; a phone lying under glass needs the vertical. Adding it changes the desk too, so it is asked for on both or neither | open point for the main session |
| several | Teleprompter, on several notes chosen in their list | They run one after another in the order chosen, each with its name in brackets before it, as a section has its own | ADR 0262 point 8 |
| several, 15 | Close | On a desk the notes are read in the middle of the page, and this goes back to it | ADR 0262 point 8 |
| several | Previous note · Next note · Jump to note | A jump goes to the next note's name, as it goes to the next section of a script | ADR 0262 point 8 |
| 15 | Done, top trailing; Escape on a keyboard | The desk leaves by the lens switch or Escape; a phone needs a visible way out | HIG Toolbars; AC-2.4 |
| 16 | Space plays and pauses; Up/Down change the speed; [ and ] or Page Up/Page Down jump a section; Home goes to the top | The desk's keys (`TeleprompterLens.tsx:702-753, keys at 715-750`). PromptSmart's up/down move a line and page keys a screen; the studio's are its own and stay, stated so | ADR 0083; the corpus's `research/teleprompter-apps-and-view-controls.md` |
| 17, 18 | not in the studio | A web page cannot pair on a local network (Keynote's form); Speakflow's form needs the project on both devices, and a writer's own project lives on one (ADR 0011); a shared project (ADR 0236) or a relay session could carry it | needs an ADR and the owner's word |
| wake lock | the screen stays on while the lens is open (Screen Wake Lock, taken again on `visibilitychange`) | No source app names it, but a phone left alone sleeps mid-read; the platform gives the lock | open point: real-device check on iOS 16.4 to 18.3 in a home-screen app |
| full screen | the page covers the chrome on iPhone; the Fullscreen API on iPad and Android, as the Preview lens does (`PreviewLens.tsx:344-351`) | MDN: no Fullscreen API on iPhone | ADR 0110 |
| Arabic | the script's lines keep their direction (`TeleprompterLens.tsx:1141`); the chrome stays English and left to right; an Arabic interface would put Done on the left | CHARTER principle 7; D11 | the owner's D11 |
