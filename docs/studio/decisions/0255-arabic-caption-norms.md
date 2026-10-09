# ADR 0255 — Arabic caption norms: Netflix's Arabic guide as data, and the longer line at the bottom

- **Status:** Accepted (2026-10-09). Builds on ADR 0025 (the untimed caption draft) and keeps ADR 0163 §1's refusal of line breaking by part of speech.
- **Date:** 2026-10-09
- **Numbering:** 0255, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Authority:** roadmap row AR1, and the main session's brief for it: every caption number from a published timed-text specification, the norms as data handed over at the pack seam, structure derived mechanically, no added bytes in the JavaScript a writer loads.
- **Evidence:** [`research/arabic-read-aloud-and-handoff.md`](../research/arabic-read-aloud-and-handoff.md), the 2026-09-03 transcription of Netflix's Arabic Timed Text Style Guide and the 2026-10-09 addendum that re-read it with its section numbers.

## Context

- The caption draft split every script by one set of numbers, sourced from Netflix's general guide and the BBC's. An Arabic script got the same split as an English one.
- Netflix publishes a guide for Arabic. Its line length and line count match the general ones. One rule differs in kind: "Bottom-heavy pyramid subtitles are recommended."
- The studio filled the top line first. «ذهب الأطفال إلى المدرسة في الصباح الباكر / مع أصدقائهم.» is 40 characters over 12: the shape the Arabic guide advises against.

## Decision

1. **The norms are data in core, each with its section.** `ARABIC_CAPTION_NORMS` in `packages/core/src/captionNormsArabic.ts`:

   | Norm | Value | Netflix, Arabic Timed Text Style Guide |
   |---|---|---|
   | Characters a line | 42 | §4 Character Limitation |
   | Lines a caption | 2 | §13 Line Treatment and Line Breaks |
   | Reading speed, adult | 20 characters a second | §15 Reading Speed Limits |
   | Reading speed, children's | 17 | §15 |
   | Reading speed, SDH adult | 23 | §24 SDH Guidelines |
   | Reading speed, SDH children's | 20 | §24 |
   | Line treatment | the longer line at the bottom | §13 |

2. **The packs hand them to the splitter.** `captionRulesOf` puts Arabic's line length, line count and line treatment beside a production's own, for a production that declares caption norms. `captions.ts` holds no number.

3. **A caption is read by Arabic's rules when most of its letters are Arabic**, the test the Arabic check already gates on. A caption is one sentence, so an English script with an Arabic passage, or the reverse, gets each sentence by its own rules.

4. **The longer line goes at the bottom.** For a two-line Arabic caption, the words are divided where both lines fit, the bottom is at least as long as the top, and the two are closest in length. The same sentence becomes «ذهب الأطفال إلى المدرسة في / الصباح الباكر مع أصدقائهم.», 26 over 26. This also meets the guide's "Avoid having one word in the second line."

5. **A break at the writer's punctuation is kept**, even when it leaves the top line longer. The guide does not say which wins, so the rule the draft already had, the BBC's break at punctuation, stands.

6. **The preview reads the same rules as the file.** It built its own; it now calls `captionRulesOf`.

7. **The reading speeds are stated and never used.** The studio writes no timings (ADR 0004).

8. **An Arabic caption line starts at the right in Safari too.** Each caption line carries `dir="auto"` and `text-align: start`, on the phone and on the desk. Before, a line read right to left and sat at the left edge in WebKit: a list item gives its lines a fixed left edge there, and `unicode-bidi: plaintext` does not move it. The phone's check passed only because the first line was long; the shorter first line of point 4 showed it. Measured in WebKit at 375 wide: the first letter of «كل صباح، يقول معظم سكان» stood at 200 px in a line box from 48 to 359.

## Not built, on purpose

- **The eight pairs §13 says a break may not separate** (verb and subject, a preposition and its noun, iḍāfa, adjective, exception, vocative, number, and the letters bound to verbs). The guide names them as grammar and lists no words. Knowing them needs a word's part of speech, which ADR 0163 §1 does not guess. The draft's caution, the BBC's "implementers should avoid automatic line breaking", stands over the Arabic draft too.
- **The guide's rules for the words themselves**: no `?!`, no space before a comma, the single ellipsis character, no Latin letters, no italics, numbers one to ten in letters. They are checks on what a caption says, not norms for splitting it, and no row asks for them.
- **A duration.** The guide states none.

## Limits

- Dividing for a longer bottom line can put a break inside one of the eight pairs. In the example above it falls after «في». The top-first split broke pairs too, at other places.
- A sentence too long for one caption can still end in a caption of one word. That was so before, in both languages.
- The guide does not say how a character is counted. The studio counts what a reader sees, so a letter and its tashkīl are one.
- The Deliverables view states the production's numbers. They equal Arabic's today, and a test holds the reading speed to that.
- No Arabic writer has read these drafts.
- Point 8 fixes the caption lines only. The studio's stylesheets use `unicode-bidi: plaintext` in 28 places, and any of them inside a list item may sit at the left in Safari the same way. They were not swept here.

## Proved in a browser

`e2e/phone-deliverables.spec.ts`, the captions check: Chromium and WebKit as phones, 375×812 and 430×932, the studio in English and in Arabic, eight runs, all passing against the built bundle.

## Measured

All JavaScript a writer loads: 344.98 kB before, 344.98 kB after (344,984 bytes of 345,000). The two files a writer loads are byte for byte the size they were before compression, 647,443 and 260,515 bytes. An earlier build of the same code compressed to 344,997: the names of the on-demand files written inside those two change with every build, and the total moves a few bytes with them. The norms and the code ride in the on-demand chunk that holds the caption code.
