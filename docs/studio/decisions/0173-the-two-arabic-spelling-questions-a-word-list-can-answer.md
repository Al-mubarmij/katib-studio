# ADR 0173 — The two Arabic spelling questions a word list can answer, and the two it cannot

- **Status:** Accepted; the word-list questions are not asked of a passage in a dialect the writer said, by ADR 0257 VD-18 (2026-12-24)
- **Date:** 2026-09-04
- **Authority:** owner directive, relayed 2026-09-04: verify the claim that no Arabic
  lexicon has been published before it stands as the reason the build stops at the character
  level — "it is probably false" — and then either build the word-level layer (hamza seat,
  ة/ه, ى/ي as findings naming the word and its position, never silent rewrites) or write
  into ADR 0163 exactly which resource fails on which ground. The claim was false. This is
  the build, narrowed by measurement to the part that is honest.
- **Follows:** ADR 0163 (the character-level half and the dividing line), ADR 0171 (the
  matcher and the word lists).
- **Grounding:** [`research/arabic-lexical-resources-and-licences.md`](../research/arabic-lexical-resources-and-licences.md)
  — the licence audit of seven resources, and the measurement addendum this unit added to it.

## Context

ADR 0163 drew its line on one sentence nobody had checked: no published Arabic lexicon
exists, so hamza seats, final ى against ي and ة against ه cannot be built. Seven resources
were cloned and read. The sentence is false in the way that matters — **AyaSpell is
GPL 2 / LGPL 2.1 / MPL 1.1 tri-licensed**, 465,929 entries, and the MPL arm is file-scoped
copyleft a closed-source bundle can satisfy. Six other resources (Arramooz, Qalsadi,
Tashaphyne, Mishkal, Ghalatawi, CAMeL's MSA databases) are GPL or LDC and cannot ship. So
the honest statement was never *"no lexicon exists"*; it was *"one lexicon can be licensed,
and nobody checked which"*.

That reopened the build. What settled its shape was not the licence but a measurement.

## Decision

**1. Hunspell is out, and the reason is measured.** Affix expansion over AyaSpell
materialises **65,958,294 forms** — counted from the 243 affix flags, not estimated — and
every JavaScript Hunspell port builds them eagerly: 20,000 stems cost 5.3 s and 180 MB,
30,000 cost 20.9 s and 638 MB, 40,000 crashed at 8 GB. The WASM route fails on payload
instead: `hunspell-asm`'s browser glue alone is **303,414 bytes gzipped**, 79 % of the whole
385 kB budget, before the `.wasm` or the 1.73 MB dictionary. A stem list and a narrow check
is not the lesser option chosen for convenience; it is the only option that runs.

**2. The check as first proposed does not ship.** A fold over all three confusion classes
(hamza seat, ة/ه, ى/ي) against a stem index flags **1.03 %** of tokens on 184 million tokens
of Arabic Wikipedia and **2.82 %** on 66 million of Tashkeela — about one word in a hundred —
and of the top twenty fires on Wikipedia, sixteen are plainly wrong and none is right.
Several are *backwards*: they propose the wrong spelling for a correct word.

**3. All three failures are the hamza class, and they are structural.** The definite ال
collides with the rare stem أل (`العامة` → `ألعامة`); the third-person enclitic ه collides
with ة (`قوله` → `قولة`, 585,013 tokens of Tashkeela on that one word); accusative tanwin
written as a bare alef collides with hamza-on-alef (`يوما` → `يومأ`). These arise because
the list holds **stems** and writers write **words**. No tuning of the fold key fixes them:
the hamza seat is a mid-word, four-way, morphologically conditioned decision, and a stem
list cannot make it.

**4. So the check answers two questions and refuses the other two.** A word-final **ة
against ه** and a word-final **ى against ي** are single-position, binary decisions. Hamza
seats are refused for the reason above; ض against ظ is refused because it is not an
orthographic slip at all but a phonetic one, with no positional rule to hang a check on.

**5. Every remaining rule is a refusal, and each one earns its place.** Shorter than three
letters — silent. The word, or the word with any proclitic or enclitic removed, is in the
list — silent (this is what keeps `كتابه`, "his book", quiet). Reseating any bare alef makes
it known — silent, because that is a hamza question. Two list words fold onto the same key —
silent rather than choosing. Anything differs but the last letter — silent. What survives is
one observation.

**6. The result, measured on the artefact that ships.** 0.0321 % of tokens on Arabic
Wikipedia, 0.0356 % on Tashkeela, 0.0118 % on Al Jazeera wire copy — **about one word in
three thousand** — with **0 wrong** against all 954,264 single-class pairs in Ghalatawi's
error corpus (12,046 right, 373 refused as ambiguous, silent on the rest). That is a 28–32×
improvement over the version in §2, and the largest single step is dropping hamza.

**7. It observes, it never rewrites.** The finding names the word, points at where it sits
in the writer's own text, and names the dictionary word beside it. There is no accept
button, no silent correction, no count and no grade (ADR 0004, ADR 0008). It joins the
existing `arabic` check rather than taking a chip of its own, because it is the same kind of
thing as the six hygiene classes already there.

**8. The list is 50,563 stems, loaded on demand.** AyaSpell's 294,164 Arabic-letter stems
pruned to those a word-final ة/ه or ى/ي decision can reach under any clitic — proven
equivalent to the full list over 3,629,246 distinct words — front-coded and served as its
own chunk: **48.54 kB gzipped, with its own budget in `.size-limit.json`**. A writer whose
manuscript has no Arabic in it never downloads it, and the gate is `documentHasArabic`, not
`documentIsPredominantlyArabic` — a mostly-English script with one Arabic passage is helped
exactly as much as an Arabic one (CLAUDE.md's rule that a capability is gated on the real
condition).

**9. The studio elects the MPL 1.1 arm, and the obligations are met in this commit.** The
derived list is a Modification under MPL 1.1 §1.9. §3.1 the licence text ships
(`public/licenses/ayaspell/MPL-1.1.txt`); §3.2 the Source Code form is served by the app at
`/licenses/ayaspell/arabic-stems.txt`, for the life of the distribution and twelve months
after; §3.3 a dated statement of what was changed, naming Taha Zerrouki, is in `NOTICE.md`;
§3.5's Exhibit A lives in that directory, since a word list cannot carry a comment; §3.6
lets the application itself stay under the studio's own terms; §3.7 leaves the rest of the
studio untouched. `licensing.test.ts` grew a second table so the data cannot ship without
all of it — the same seam the fonts pass through. **This is a real, ongoing obligation on a
publicly deployed product, and it should be read beside the licence question the owner
already has open (OPEN-QUESTIONS §A15).** It is stated here rather than assumed.

## Consequences

- The Findings panel gains a class of finding no Arabic writing tool the corpus surveyed
  offers inside a writing app: a named, sourced, non-rewriting orthography observation.
- `runChecks` takes a second argument, `CheckInputs`. Core still owns no data and imports no
  pack; the studio hands the list in, the same contract `CaptionRules` states.
- ADR 0163's roadmap row 6 ("lexical orthography help — blocked on a lexicon") is closed for
  two of its three classes and re-specified for the third.
- The bundle a writer loads grew 2.3 kB; the list itself is outside it.

## Honest limits

- **`مدرسه` is not caught**, and it is the commonest ة/ه slip there is — because `مدرس` + `ه`
  is "his teacher" and correct. Every refusal costs recall and this is the most visible one.
  `مستشفي` is likewise left alone: it is a real word, not a misspelling of `مستشفى`.
- **`فى` for `في` is not caught**, for the same reason at two letters: below three, the
  silence tests have nothing to work with.
- **Recall is 1.26 % of Ghalatawi's corpus.** Most of that corpus is affixed forms a stem
  list cannot reach; the check speaks about one word in three thousand of real prose and
  stays silent on 98.7 % of the errors that corpus enumerates. It is a narrow help, and it is
  described that way rather than as a spellchecker.
- **"Not observed wrong" is not "cannot be wrong".** The gold set is 954,264 pairs, which is
  large and is not everything. On 119,000 tokens of wire copy the check fired eight times and
  a reading of those eight called six right and two wrong.
- **All figures are Node, not a browser.** Load was 61 ms and 5.2 MB heap in Node; the
  browser number is unmeasured.
- **Packaging fields are not checked**, only section bodies. The seam
  (`findPackagingArabicHygiene`) exists and this did not use it.
- The `ض`/`ظ` class is left to no one: Ghalatawi enumerates 490,897 such pairs and none of
  them is decidable by position.
