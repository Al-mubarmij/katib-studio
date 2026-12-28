# A recording played from its transcript

_A pattern record (ADR 0237), written from `TEMPLATE.md` for a call or a voice note somebody sent (unit C9-3, ADR 0259 point 4). Provenance: Opus 5.6 · subagent · 2026-12-28._

- **Pattern:** a recording stands with the words typed from it. It plays, goes back ten seconds and changes speed; a time in the words is a place to press, and the line being said is marked as it is said.
- **Sources:** all read through a fetch tool on 2026-12-28.
  - Apple Support, "View transcripts in Apple Podcasts", https://support.apple.com/en-ca/127831. **The primary**: the words of an episode beside its player, lit as they are said, and a press on some plays from there.
  - VERBI, MAXQDA, "Synchronizing Transcribed Text with Audio/Video Files", https://www.maxqda.com/help/transcription-audio-video/synchronizing-transcribed-text-with-audiovideo-files: the same for an interviewer's own transcript, with the times in it; it "automatically scrolls the transcript as the recording plays".
  - Google, YouTube Help, "Keyboard shortcuts for YouTube", https://support.google.com/youtube/answer/7631406: K or the space bar plays and pauses, J and L go ten seconds back and on, and the arrows go five on the bar.
  - WebKit, "WebKit Features in Safari 18.4", https://webkit.org/blog/16574/webkit-features-in-safari-18-4/: the sound of a WhatsApp voice note, Opus in an Ogg file, plays from macOS Sequoia 15.4 and iOS 18.4. Measured on 2026-12-28 in the WebKit the walks run in: its length and its places are guesses, so the studio hands the same sound over with an index (`packages/core/src/oggOpus.ts`; IETF RFC 3533, 6716 and 7845, and https://opus-codec.org/docs/opus_in_isobmff.html, from what the writer of this record knew and not read again; checked with ffprobe and ffmpeg, which decode the two to the same sound).
  - The player at a phone's foot is `hearing-the-writing-read-aloud.md`'s.
  - **Where they differ:** a podcast's words come with their times from a machine. Here they are typed by a person, so only a time that stands in the words is a place to press, as in MAXQDA, and a line without one belongs to the time before it.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Play | Plays from where it is. |
| 2 | button | Pause | Stops there. |
| 3 | button | Back 10 seconds | Goes ten seconds back. |
| 4 | button | Forward 10 seconds | Goes ten seconds on. |
| 5 | text | [minutes]:[seconds] | Where it is, and at the other end how long it is. |
| 6 | other control | — | The line between the two: drag it, press it, or go with the arrows. |
| 7 | other control | [speed]× | How fast it is said. |
| 8 | link | [a time in the words] | Plays from that time. |
| 9 | text | [the line being said] | Marked as it is said. |

## Steps

1. The person opens the material. The player is there, with the length, and says nothing until Play is pressed.
2. They press Play, or a time in the words. It plays, and the line being said is marked. If that line was in view when it began, the page goes with it; if they have scrolled away to read, it stays where they are.
3. They select the words worth keeping and insert or link them.
4. From the page they are writing, one press on the link's Play goes to the source and plays from the time those words were said at.
5. They leave the material. It stops a moment after the last of it has gone from the screen.

## Sizes, states and gestures

- At the desk the player is one line that stays under the material's name. On a phone it stands at the foot, above the home bar, with each control 48 high, and goes on while the words are scrolled.
- One recording plays at a time. The speed is kept until the studio is closed.
- Nothing is fetched until Play. A copy on this device is played from here; one on the server comes as it plays.
- A press before the recording has come is kept, and plays when it comes. Safari allows only what the press itself asked for and says so once, so the player is asked at the press (measured in WebKit, 2026-12-28).
- The keys answer while the keyboard is in the material and nothing is being typed.
- A recording's length stands beside its name in the tree and in a phone's list.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Recording | The accessible name of the controls together. | ADR 0259 point 4 |
| 6 | Position | The accessible name of the line. | ADR 0259 point 4 |
| 6 | [minutes]:[seconds] of [minutes]:[seconds] | What a screen reader hears of it. | ADR 0259 point 4 |
| 7 | Speed | The accessible name of the pop-up. | ADR 0259 point 4 |
| 8 | Play from [minutes]:[seconds] | From the page being written: beside the link's source in the Inspector, and its row in a phone's Properties. | ADR 0259 point 4 |
| 9 | Transcript | A recording that came with no words has this one line; a press on it begins typing them. | ADR 0259 point 4 |
| — | This browser cannot play this kind of recording. | A browser that has not the means. The file still downloads from its ⋮. | ADR 0259 point 4 |
| — | That file could not be opened. Try again. | It is not on this device, and the server did not give it. The words the studio has for that already. | ADR 0249 |
