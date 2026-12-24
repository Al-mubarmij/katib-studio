# A face and a size for each language

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-10 of ADR 0257 (roadmap row AR5): the prompter's type, once for Arabic and once for English, in the Teleprompter's settings on the desk (`apps/studio/src/pages/editor/TeleprompterLens.tsx`) and on a phone (`apps/studio/src/pages/phone/fullScreens.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** the reader sets a font and a size for each script once, and text in each script is drawn in its own from then on, with nothing to choose again line by line.
- **Sources:** all read first-hand 2026-12-23.
  - Mozilla, Firefox's own Fonts window, from its source: the words, https://raw.githubusercontent.com/mozilla-firefox/firefox/main/browser/locales/en-US/browser/preferences/fonts.ftl. "Fonts for" a language group, "Arabic" and "Latin" among them; for each, its fonts and a "Size". Mozilla Support's page on it (https://support.mozilla.org/en-US/kb/change-fonts-and-colors-websites-use) answers an automated reader with an error, today as on 2026-10-17.
  - Microsoft Support, "The Font dialog box", https://support.microsoft.com/en-us/office/fonts/the-font-dialog-box. "Font", "Specifies a Latin text font"; "Size", "Specifies a font size in points". It says nothing of the rows a complex script adds.
  - Microsoft Learn, "ComplexScriptSize Cell", https://learn.microsoft.com/en-us/office/client-developer/visio/complexscriptsize-cell-character-section, and "Font.NameComplexScript property", https://learn.microsoft.com/en-us/office/vba/api/powerpoint.font.namecomplexscript. Those rows: "Complex script font sizes are listed on the Font tab", and "the Complex scripts font list in the Font dialog box".
  - SoftMaker's word processor (sold by Ashampoo as Write), "Changing the font of Arabic text", https://office.ashampoo.com/Write2024/en/changing_the_font_of_arabic_text.html. One set of font, size and style for Latin scripts and one for complex scripts, and what a mixed line does: "all Latin characters that you type will automatically appear in Arial, and all Arabic characters will appear in "Simplified Arabic"".
  - LibreOffice Help, "Font", https://help.libreoffice.org/latest/en-US/text/shared/01/05020100.html: "Western text font" and "Complex text layout font", each with "Font Name" and "Font Size".
  - The studio's own: the prompter's − and + around its size ([the-prompter-on-a-phone-and-a-tablet.md](the-prompter-on-a-phone-and-a-tablet.md), element 8, ADR 0084); Read Aloud's voice for each language ([hearing-the-writing-read-aloud.md](hearing-the-writing-read-aloud.md)); a phone's rows, choice page and stepper ([rows-and-lists-on-a-phone.md](rows-and-lists-on-a-phone.md)).
  - **Where they differ:** Firefox shows one language at a time under a pop-up of thirty; Word, SoftMaker and LibreOffice show every script's row together. With two languages the record follows Word's rows, named as Firefox names them, by the language and not by "complex script". Word's sizes are each run's own, so an English word in an Arabic line may take another size; the studio keeps the line's size (ADR 0257 VD-10), and the face follows the letters, as SoftMaker says.
  - **Not confirmed:** the exact words of Word's rows in today's version. No page of Microsoft's that was read shows them.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Arabic | The group for Arabic (Firefox). |
| 2 | heading | Latin | The group for Latin letters (Firefox). |
| 3 | other control | Font | Picks the font from a list (Word). |
| 4 | other control | Size | The size in points (Word, Firefox). |

## Steps

1. The reader opens the settings. Each language stands with the font and the size it has.
2. They pick a font for Arabic. Every Arabic line, and an Arabic word in an English line, changes at once.
3. They press + for Arabic. Every Arabic line is larger; the English lines stay.
4. They leave and come back another day. Both are as they left them.

## Sizes, states and gestures

- The fonts offered are the studio's own: IBM Plex Sans Arabic and Noto Naskh Arabic; IBM Plex Sans and Newsreader. The first of each pair is the one the prompter had, and stays until the reader changes it.
- A line's language is read from its letters, by the studio's one rule. A line with no letters goes with the line before it. A section's heading and a held beat are lines too, at their smaller share of the size.
- 24 to 120 points, 4 at a press, as before. The − is off at 24 and the + at 120.
- The place being read stays at the reading line when the type changes, and the time left does not change with it.
- Kept on this device. "Put everything back to the studio's defaults" in Preferences puts these back too.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | English | The studio's two languages are named by the language everywhere. | ADR 0257 VD-10 |
| 3 | IBM Plex Sans Arabic · Noto Naskh Arabic · IBM Plex Sans · Newsreader | The fonts' own names, as a font list shows them. | ADR 0257 VD-10 |
| 3 | Arabic font | The desk's row has no room for "Font" over the list; a screen reader hears it with its language. | WCAG 4.1.2 |
| 3 | English font | The same. | WCAG 4.1.2 |
| 4 | Decrease Arabic type size | The prompter's own words for − and +, with the language, because there are two of each. | WCAG 2.4.6 |
| 4 | Increase Arabic type size | The same. | WCAG 2.4.6 |
| 4 | Decrease English type size | The same. | WCAG 2.4.6 |
| 4 | Increase English type size | The same. | WCAG 2.4.6 |
| 4 | [n] pt | The size, between − and +. | ADR 0084 |
