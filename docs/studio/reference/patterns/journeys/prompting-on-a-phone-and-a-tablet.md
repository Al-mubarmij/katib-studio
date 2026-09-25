# Prompting from a phone or a tablet

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). Section 1 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence. Draft for the main session._

- **Journey:** A writer or presenter reads the script off a phone in the hand or on a rig, or off a tablet in a mirror rig: opens the prompter, starts and pauses the scroll, moves back, sets the speed and the type, and leaves at the place reached.
- **Who walks it:** the writer or the person on camera, once per take or read-through.
- **Primary product:** Apple Pages' Presenter Mode, the prompter inside Apple's writing app, the same on iPhone and iPad.
- **Cross-checks:** Teleprompter Pro (tap to scroll, drag stops scrolling, the two mirrors), PromptSmart (the keys; its listening mode excluded), Keynote Remote and Speakflow Remote Mode (a second device).
- **Sources:** Pages for iPhone, "Use presenter mode", https://support.apple.com/guide/pages-iphone/use-presenter-mode-tan9564fba6b/ios, and for iPad, https://support.apple.com/guide/pages-ipad/use-presenter-mode-tan9564fba6b/ipados · Teleprompter Pro guide, https://guide.teleprompterpro.com/teleprompter/settings/ · PromptSmart help, https://promptsmart.com/help.html · Keynote for iPhone, "Use a remote", https://support.apple.com/guide/keynote-iphone/use-a-remote-tan9e9970a4/ios · Speakflow, https://www.speakflow.com/docs/syncing-devices-with-remote-mode?tag=using-speakflow · MDN browser-compat-data (Fullscreen, Screen Wake Lock, Screen Orientation). All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/prompter.md`).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | taps the More button, then Presenter Mode | the script over the whole screen, large type on a dark background | `../patterns/the-prompter-on-a-phone-and-a-tablet.md` | "tap the More button at the top of the screen, then tap Presenter Mode"; "a large font against a dark background" |
| 2 | app | opens Presenter Settings, turns on Auto Scroll, drags the speed | the settings | same record | "turn on Auto Scroll"; "To adjust the scrolling speed, drag the slider." |
| 3 | app | taps the text | the text scrolls | same record | "Tap the document to start scrolling" |
| 4 | app | taps again | the scroll pauses | same record | "and tap again to pause" |
| 5 | app | swipes up | the text moves on by hand | same record | "Swipe up" |
| 6 | app | taps Done | the document | same record | "To return to your document, tap Done." |

**Counts:** open 2 taps · scroll on 2 taps and a drag · play 1 · pause 1 · leave 1 · 0 typed fields. The iPad's count is the same.

## Variants

- **The studio, on a phone (proposed):** More ▸ Teleprompter, or the lens switch (1 to 2 taps); the lens over the whole screen (drawn over the chrome on iPhone, the Fullscreen API on iPad and Android); tap to play and pause; a drag moves the text and pauses; the controls hide while playing and a tap restores them; Settings as a sheet at the medium detent with the desk's rows; the screen kept awake; Done top trailing, returning at the section reached. Open 2 · play 1 · pause 1 · speed 2 and a choice · leave 1.
- **The studio today, on the phone shell:** the desk's lens in the stage; a finger drag does not pause (only a wheel does); the controls come back only on a mouse move; Settings is the desk's popover; nothing keeps the screen awake, so it sleeps mid-read; no full screen on any phone.
- **A tablet in a mirror rig:** the same; Mirroring on the vertical or horizontal axis (Teleprompter Pro; PromptSmart: vertically "display underneath reflective surface"). The studio has the horizontal "Mirror" today; the vertical is an open point for both desk and phone.
- **A Bluetooth remote or keyboard:** paired in the phone's Settings, it sends keys; the desk's keys work (Space, Up/Down for speed, Page Up/Page Down for a section, Home). Teleprompter.com: "2.4GHz remotes will not work on iOS devices". One named remote to be tried on a real iPhone and Android phone.
- **A second device as the remote:** Keynote pairs on one Wi-Fi with "A four-digit code"; Speakflow signs in on both with the same script open, one "Primary". Not in the studio; it needs the project on both devices (ADR 0011, ADR 0236) and an ADR.
- **A home-screen web app on iOS 16.4 to 18.3:** the wake lock "Does not work in standalone Home Screen Web Apps"; the status bar stays.
- **Rotated:** iOS lets no page lock the orientation; the phone's own rotation lock is the writer's.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | Teleprompter, from the document's More menu or the lens switch | The studio's lens and word | ADR 0036; ADR 0039 |
| 2 | Settings, a sheet at the medium detent, with the desk's rows in the desk's order (Speed as the studio's stepped choices) | HIG: "Avoid displaying popovers in compact views"; the studio's speed is a multiple of its speaking clock | ADR 0083; ADR 0084 |
| 3, 4 | the Play/Pause button stays beside the tap | The desk's button and Space; the tap is added on a coarse pointer | ADR 0083 |
| 5 | a drag pauses the scroll | Teleprompter Pro's "Dragging Stops Scrolling"; today only a wheel pauses | open point (desk too) |
| 6 | Done top trailing, back at the reached section | HIG Toolbars; the desk's `onPick` | AC-2.4 |
| all | the screen kept awake while the lens is open | A phone sleeps mid-read; the platform gives the lock | open point: real-device check |
