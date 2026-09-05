# ADR 0171 — The list-driven checks read Arabic: the matcher first, then the lists

- **Status:** Accepted
- **Date:** 2026-09-04
- **Authority:** owner directive, relayed 2026-09-04: naming the five English-word-list checks
  in the Findings panel is the *instance* fix; the *cause* fix is Arabic word lists for those
  five, authored from the cited authorities, with a source line per list. Follows ADR 0163,
  which built the deterministic half and wrote the honest note.
- **Grounding:** [`reference/arabic-writing-tools-plan-2026-09-03.md`](../reference/arabic-writing-tools-plan-2026-09-03.md)
  (the seam map) and the four corpus entries ADR 0163 landed, chiefly
  [`research/arabic-editorial-style-and-language-technology.md`](../research/arabic-editorial-style-and-language-technology.md).

## Context

ADR 0163 shipped a standing line in the Findings panel: *"Filler, Echoes, Clichés, Filter words,
Weak openings read English word lists, so they find nothing in Arabic."* The line was true and it
was the right thing to say, but it named a symptom.

Reading the code again for the cause found something worse than five missing lists.
`normalize()` in `packages/core/src/checks.ts` lowercased ASCII and mapped **every other
character to a space**. So on an Arabic manuscript every Arabic letter became a space:
`findEchoes` tokenised `/[a-z0-9]+/g` over a string of spaces and produced literally zero
tokens, and `phraseSpans` matched with `(?<![a-z0-9])` lookarounds that no Arabic text can
satisfy. **Perfect Arabic lists would have changed nothing**, because nothing downstream of
`normalize` could see an Arabic word. The lists were not the missing half; they were the second
half.

## Decision

**1. Fix the matcher first, and keep it length-preserving.** `normalize()` now emits `[a-z0-9]`,
Arabic word characters (`\p{L}\p{M}\p{N}` that are also `Script_Extensions=Arabic`) and spaces.
Every other character still becomes a space, one character for one character — so a span index
from the normalised string still points at the same offset in the writer's own text, and
`contextSnippet` keeps working unchanged. The alternative, `normalizeSearchText`'s offset
mapping, folds and therefore shortens; it is right for Find and wrong here. ASCII output is
byte-identical, which is why the 1,251 existing core tests did not move.

**2. Arabic word boundaries are lookarounds, never `\b`.** JavaScript defines `\b` against
`[A-Za-z0-9_]`, so it creates a boundary beside *every* Arabic letter and none between two of
them — the opposite of what it means. `phraseRegex` grew an Arabic branch using
`(?<!\p{Script_Extensions=Arabic})` / `(?!…)` with the `u` flag.

**3. A matcher for Arabic reads through marks and one proclitic.** Arabic writes vowel marks and
tatweel *inside* the word, so a phrase list entry has to match across them: each letter of an
entry is joined by `ARABIC_SKIPPABLE_SOURCE` (tatweel, harakat, superscript alef, Quranic
annotation marks). And a fixed multi-word phrase can only take a proclitic on **word one** —
`ARABIC_PROCLITIC_SOURCE`, one optional conjunction (و ف) then one optional particle (ب ك ل س).
Both are transcribed from Ghalatawi's own shipped shape, `(و|ف|)(ك|ب|ل|)(ال|)stem`
(`ghalatawi/ghalat_const.py`, GPL-3.0, read 2026-09-04) — the shape is transcribed, no code and
no data are taken. Definite ال is written into each entry, not stripped. Stated limit: the
contracted لـ + الـ → لل is not matched.

**4. Filler carries Arabic pleonasms, and says so in Arabic's own word.** Thirteen fixed phrases
from Baianat's «كلمات الحشو المطلوب تجنبها» and Jamal Hijawi's editorial column (AJMI, 31 January
2023), sitting under the classical definition «الحشو ما يتعين أنه الزائد». They get their **own
sentence** — *"repeats itself … Arabic style guides list it as حشو"* — because a pleonasm is not a
crutch word and calling it a "filler word" would misname it.

**5. Weak opening carries the authority that names each fault.** Three openers — the intensifying إنّ, existential هناك, copular
هي — each with the reason its own source gives (Saudi Aramco's Arabic style guide, 2nd ed. May
2019; Baianat's rewrite of «هناك خطأ في الجملة» as «في الجملة خطأ»; Hijawi on «مكافحة الفساد هي
إحدى الخطوات»). "Throat-clearing" is an English judgement about an English habit and is not
reused.

**6. Echo drops the four-letter floor for Arabic, and ships the BSD stopword list, not the better
one.** Arabic content words are routinely three letters (بيت، علم، كتب) while function words
carrying clitics run to five or six (بأنكما), so length is not a proxy for distinctiveness and
the floor is not ported; the stopword set does the whole job. The set is Jacques Savoy's
119-form Arabic stopword list as it ships in Apache Lucene, **BSD**, notice retained in the
source. Taha Zerrouki's `linuxscout/arabicstopwords` is plainly better data — 24,850 inflected
forms with the proclitic and enclitic split per row — and is **rejected on licence**: it is GPL,
and this app is closed-source and statically bundled (root `LICENSE`, "All Rights Reserved"), so
bundling it would relicense the bundle. Licence, not quality, decided this, and that sentence is
in the code so nobody re-buys the question. Three permissive alternatives were audited and
rejected on their own grounds: spaCy's 386-form MIT list is an information-retrieval stoplist and
drops content words (قال، قالت، يوم، مساء، أبو، ابن، أقل، أكثر) that an echo check exists to
show; `stopwords-iso` merges some 35 untraceable upstreams including a WordPress plugin; NLTK's
Arabic data states no licence at all. The audit is in the corpus addendum.

**7. Cliché and Filter word stay empty, and the emptiness is the finding.** Three independent
Arabic authorities name the cliché category — Hijawi's «الرواسم والكليشيهات», Aramco's النزعة
الخطابية, the classical الحشو/الإطناب/الركاكة — and not one publishes an enumeration. A named
disease with no published list of symptoms is not a check. Filter words are worse: no Arabic
authority names the concept at all, and the words that would fill the list are أفعال القلوب, a
named grammatical class (علم، وجد، رأى، ظنَّ، حسب، خال، زعم، عدَّ) that governs two objects, so
flagging them would flag Arabic syntax. Both lists exist, are empty, and carry their reason in a
head comment. Neither is ever to be filled by translating the English list.

**8. Repetition stays an observation.** التكرار is a named device of الإطناب in Arabic rhetoric,
not an error. The English wording — *"The word X repeats close together"* — already fits ADR 0004
exactly, so it is reused unchanged rather than softened or hardened.

**9. The standing line now names two checks, not five.** `ENGLISH_ONLY_CHECKS` in
`FindingsPanel.tsx` is `['cliche', 'filter-word']`, and the sentence is still built from the
chip labels rather than retyped, so a rename cannot leave it behind.

## Consequences

- Filler, Echo and Weak opening return real findings on Arabic prose. Numbers, Coverage, Bidi and
  Arabic already did (ADR 0163). Two checks are honestly silent and say so.
- The Arabic matcher is now the seam any later Arabic list plugs into; a new list is data, not
  code.
- The Findings note shrank rather than grew, which is the shape a cause fix should have.

## Honest limits

- 119 stopwords is a fraction of Arabic's function-word surface, so an unusual clitic stack
  repeating inside the echo window will surface as a finding. That is the safe direction: the
  finding says the word repeats, never that it is wrong.
- No morphology, no stemming, no lexicon. الكتاب and كتاب are different words to the echo check,
  and a filler phrase written with an unusual clitic stack is missed. ADR 0163's dividing line
  holds: what the script decides, the studio builds; what a word decides, it does not.
- The Arabic lists are short because the published sources are short. They are authored from
  named authorities, not generated, and a longer list needs a longer source, not more taste.

## The OPEN-QUESTIONS §B row this unit owes, held here

`docs/studio/OPEN-QUESTIONS.md` is within bytes of its 56,000-byte guard and PR #15 (ADR 0168)
is splitting it into `open-questions/A-waiting-on-the-owner.md` and `B-left-open-on-purpose.md`.
CLAUDE.md's rule is that the answer to the guard is archiving answered rows, never thinning the
writing, and archiving someone else's answered row is a judgement this unit has no standing to
make. So the row is written here verbatim and goes into the §B file, in row order, once #15
lands:

> **B23. Two of the eight writing checks are empty for Arabic on purpose, and will stay empty
> until someone publishes a list.** `ARABIC_CLICHES` and `ARABIC_FILTER_WORDS` in
> `packages/core/src/checks.ts` exist, are empty, and carry their reason in a head comment.
> Cliché: three independent Arabic authorities name the category — Hijawi's «الرواسم
> والكليشيهات», Aramco's النزعة الخطابية, the classical الحشو/الإطناب/الركاكة — and none
> publishes an enumeration; the best unreached lead is Arabic Wikipedia's تجنب التباهي, on a
> domain no session can reach. Filter word: no Arabic authority names the concept, and the
> words that would fill it are أفعال القلوب, a named grammatical class, so the list would flag
> Arabic syntax. Neither is ever to be filled by translating the English list. The Findings
> panel names both checks to the writer, so the silence is stated rather than passed off as a
> clean read. Left open by ADR 0171, 2026-09-04.
