# ADR 0251 — The Arabic sentence abbreviations: six forms from two editing guides, handed to the splitter

- **Status:** Accepted (2026-10-09). Narrows ADR 0163 §1, which refused an Arabic abbreviation list because no published source gave one; its text says so.
- **Date:** 2026-10-09
- **Numbering:** 0251, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Authority:** roadmap row AR3, and the main session's brief for it: nothing invented, every form from a published source, the list as data handed over at the pack seam, no added bytes in the JavaScript a writer loads.
- **Evidence:** [`research/arabic-sentence-abbreviations.md`](../research/arabic-sentence-abbreviations.md), written in this commit.

## Context

- The studio ends a sentence where a full stop is followed by a space. So «قال د. أحمد إن النتائج واضحة.» became two sentences, «قال د.» and «أحمد إن النتائج واضحة.», and the caption draft made two captions of it.
- `sentences.ts` said the fix was a list of abbreviations per language, and ADR 0163 §1 refused to write Arabic's because no published source gave it.
- Sources do give some. Two Arabic editing guides prescribe abbreviated forms with a full stop, and name what each stands for.

## Decision

1. **The list is six forms, each as its guide writes it.**

   | Form | Stands for | Source |
   |---|---|---|
   | «د.» | دكتور | Aramco's Arabic style guide, 2019, «ألقاب المخاطبة» |
   | «أ. د.» | أستاذ دكتور | the same passage |
   | «ر. س.» | ريال سعودي | Aramco, «ضوابط عامة: العُملة» |
   | «د. م.» | من دون مكان | the Arab Center's editing guide, «بيانات النشر» |
   | «د. ن.» | من دون اسم الناشر | the same passage |
   | «د. ت.» | من دون تاريخ نشر | the same passage |

2. **The mechanism is CLDR's.** Unicode's segmentation data holds, per language, a list of abbreviations with their full stops, and ICU refuses a sentence break after one and inside one. The studio does the same two things. A form is recognised only standing alone, so «عاد. ثم جلس.» stays two sentences. The spaced and the unspaced spelling of a form are both read, because the Arab Center's guide writes both.

3. **The list is data in core and is handed in.** `ARABIC_SENTENCE_ABBREVIATIONS` lives in `packages/core/src/sentenceAbbreviations.ts`. `splitSentencesKeeping(text, list)` takes a list and names none. The packs declare the studio's list (`SENTENCE_ABBREVIATIONS`) and hand it over inside the caption rules (`captionRulesOf`), which every surface that shows or exports the caption draft now reads its rules from.

4. **The caption draft is the surface that uses it**: the Deliverables view, the hand-off, the preview, the phone's deliverables and the exported caption file.

5. **Left out, each on purpose.**
   - «م.» for مهندس and «أ.» for أستاذ alone. No guide read prescribes either; Aramco's names both titles and abbreviates neither.
   - «إلخ.». Both guides end sentences with it.
   - Microsoft's «م.», «خ.», «ت. د.», «إ. م.». Its guide gives them for button and option names where space is short.
   - Forms the guides write without a full stop (ص, ط, مج, هـ, the units). There is no break to refuse.
   - pragmatic_segmenter's Arabic list. It names no source.

## Limits

- **Four surfaces still split at «د.»**: the teleprompter and its file, the Rhythm strip, the sentence constraints in Findings, and an outline's opening line. Each sits in, or must agree with, code in the JavaScript every writer loads, which stood 20 bytes under its 345 kB limit when this was built. Handing them the list was measured at 43 bytes over the limit. They wait on room in that budget.
- An abbreviation that really ends a sentence joins it to the next: «السعر 500 ر. س. ثم ارتفع.» is one sentence. CLDR's lists make the same trade.
- An attached prefix hides a form: «ود. أحمد» is not recognised.
- The bare-alef spelling «ا. د.» is not the guide's and is not recognised.
- English has no list. CLDR publishes one (`en.xml`); no row adopts it yet.
- ICU's two rules are stated from knowledge of the library. CLDR's directory was read; ICU's source was not.

## Measured

All JavaScript a writer loads: 344.98 kB before, 344.98 kB after, of 345 kB. The list and its splitter ride in the on-demand chunk that already holds the caption code.
