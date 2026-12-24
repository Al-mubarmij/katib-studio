# How numbers and dates go out

_A pattern record (ADR 0237), written for VD-19 of ADR 0257: which digits the script's numbers have in
what is made from it, and which calendar the studio's own dates are in. Every word below is quoted
from the source named; an element no source gives is left out._

- **Pattern:** the writer says once which digits numbers are shown in, and which calendar dates are in;
  what was typed does not change
- **Sources:** Microsoft Learn, `Options.ArabicNumeral` and `WdArabicNumeral`
  (https://learn.microsoft.com/en-us/office/vba/api/word.wdarabicnumeral), and Microsoft Q&A for where the
  setting stands in Word: File ▸ Options ▸ Advanced ▸ Show document content ▸ Numeral. The record follows
  Word for the form, one choice for the whole document. Microsoft Support, "Field codes: Date field"
  (https://support.microsoft.com/en-au/word/field-codes-date-field), and SoftMaker TextMaker, "Inserting
  dates in Arabic" (https://help.softmaker.com/textmaker2024/en/inserting_dates_in_arabic.html), for the
  calendar. What "Context" does is Windows' own rule: Microsoft Learn,
  `DWRITE_NUMBER_SUBSTITUTION_METHOD` and `SCRIPT_DIGITSUBSTITUTE`
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | Numeral | the digits every number is shown in: one of 2 to 5 (Word) |
| 2 | text | Arabic | 0123456789 |
| 3 | text | Hindi | ٠١٢٣٤٥٦٧٨٩ |
| 4 | text | Context | the digits of the text around the number |
| 5 | text | System | the digits the computer is set to |
| 6 | other control | Calendar | which calendar a date is written in: 7 or 8 (TextMaker) |
| 7 | text | Gregorian | the calendar dates are in |
| 8 | text | Hijri | "use of the Hijri/Lunar calendar" (Word's `\h`; TextMaker names it Islamic, with Hijri after it) |

## Steps

1. The writer opens the settings and chooses one of 2 to 5. Every number in the document is shown that
   way, and what is saved of it is as it was.
2. With 4, a number has the digits of the letters before it. Where none stand before it, those of the
   way its paragraph is read ("the nearest preceding strong character or (if there is none) the reading
   direction of the paragraph", DirectWrite).
3. They choose 7 or 8, and the date is written in that calendar.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Numerals | the word a translation's own choice has | ADR 0068; ADR 0257, VD-19 |
| 2, 3 | Western, Arabic-Indic, Extended (Eastern) | the names the same choice already has for a translation. "Arabic" and "Hindi" name two families of digits by words a reader takes the other way | ADR 0068 |
| 4 | By the words around | says what it does | ADR 0257, VD-19 |
| 5 | As typed | the default, which changes nothing. What goes out must not differ from one computer to the next | ADR 0257, VD-19 |
| 6 | Dates | the studio's own dates, beside Numerals; the answers name the calendars | ADR 0257, VD-19 |
| 7, 8 | Gregorian, Hijri, Gregorian and Hijri | both together is how a date is written where both are in use | ADR 0257, VD-19 |

The two stand in Hand off, beside Delivery language: selects on a desk, and on a phone rows that open their
answers, as that screen's others do (`controls-on-a-phone.md`). They are the project's, so the prompter,
Preview, the captions and File ▸ Export show the same. Someone who may not change the project sees them
greyed, with the reason (ADR 0236 §1.8).
