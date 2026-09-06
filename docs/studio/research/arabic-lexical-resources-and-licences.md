# Arabic lexical resources, audited by licence, size and runtime

**Provenance:** claude-opus-5 · main session · 2026-09-04
**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Refutes ADR 0163's "no published Arabic lexicon exists", and says why the 100 % precision figure is not the number that decides whether it ships. Checked 2026-09-04

**Index summary (moved from INDEX.md on 2026-09-06, ADR 0154's one-line-per-entry rule; text unchanged):** an AUDIT pass over seven named Arabic lexicons and morphology projects, each cloned and read on disk: AyaSpell's GPL 2 / LGPL 2.1 / MPL 1.1 tri-licence and its 465,929 entries, Ghalatawi's 1.45 million gold error pairs, Arramooz, Qalsadi, Tashaphyne, Mishkal and CAMeL Tools, judged against a closed-source, statically bundled, publicly deployed browser app.

_The seven resources were cloned and read on disk by a claude-sonnet-5 subagent; the
judgements, the licence readings and the correction to the headline precision figure are
the main session's._

**Kind:** an AUDIT pass — a fixed list of named resources, each read on disk and judged against
one question. Not a discovery pass; the candidates were named in advance.

**The question.** ADR 0163 drew a line: character-level facts about Arabic are deterministic and
buildable, word-level judgements are lexical and are not built, "because no published Arabic
lexicon exists". Hamza seats, final ى against ي, ة against ه and caption line-breaking by part of
speech all sat behind that sentence, and so did `captions.ts:33-40` and `sentences.ts:26-32`
before it. The sentence was never checked. This pass checks it.

**Method.** Every resource was cloned with `git clone --depth 1` and read on disk on 2026-09-04 —
licence quoted from the project's own `LICENSE`/`COPYING`, cross-checked against `setup.py`,
`pyproject.toml`, PyPI and npm; sizes measured with `wc -c` and `gzip -9`. No page was fetched:
this environment's proxy reaches GitHub hosts and refuses everything else, which for once suited
the task, since all seven resources live on GitHub.

**The standard being judged against.** This app is **closed-source, statically bundled and
publicly deployed**: root `LICENSE` is "All Rights Reserved" and all five package manifests are
`"license": "UNLICENSED"`. That is what decides everything below. A GPL data file bundled into
the app's own JavaScript relicenses the bundle; that is not a preference, it is the licence's
plain terms.

---

## The verdict

| Resource | Licence | Ships in this app? | Answers hamza / ة-ه / ى-ي? | Size |
|---|---|---|---|---|
| **AyaSpell 3.7** | **GPL 2 / LGPL 2.1 / MPL 1.1 tri-licence**, quoted whole from its own `COPYING` | **Yes**, on the MPL 1.1 arm — file-scoped copyleft a proprietary bundle can satisfy | **Yes** — 465,929 entries; holds إدارة and not ادارة, مدرسة and not مدرسه; the `.aff` carries an 80-row `REP` table of exactly these confusions | `dict/builddict/arb.dic` 14,967,564 B raw, 1,733,928 B gzipped; `arb.aff` 77,809 B |
| **Ghalatawi 0.3** | GPL 3, verbatim | No — but usable **privately as a test set** | **Yes, most directly** — 1,446,088 pairs: 700,200 ى/ي, 152,208 ة/ه, 101,856 hamza seat, 490,897 ض/ظ | 48.6 MB / 7.42 MB gz |
| **Arramooz 0.3** | GPL 2 verbatim, no linking exception | No | Partly — its `normalized` field folds hamza to ء; ة/ه and ى/ي unfolded | 26.4 MB / 4.00 MB gz; 40,850 lemmas |
| **Qalsadi 0.5.1** | GPL declared in `pyproject`/PyPI, **no `LICENSE` file at HEAD** | No | Indirectly, as an engine over Arramooz | 19.3 MB SQL |
| **Tashaphyne 0.3.7** | GPL 3 verbatim | No | **No** — `normalize_hamza` destroys the distinctions by design | no word list |
| **Mishkal 1.10** | GPL 3 verbatim | No | No — a diacritizer; its lexicon is Arramooz, and its API is a server call | 37.4 MB vendored sqlite |
| **CAMeL Tools** (code) | **MIT** verbatim (NYU Abu Dhabi) | Yes — but it ships **no data** | n/a | 1.4 MB |
| CAMeL `morphology-db-msa-r13` / `-s31` | **GPL 2** / **LDC** | No | Would, blocked | 40.5 MB / 44.8 MB |
| CAMeL `glf` / `lev` DBs | CC BY 4.0 | Yes | **Not MSA** — dialect databases | 8.0 / 10.6 MB |
| CAMeL BERT / NER / sentiment | MIT · AraBERT · Apache 2.0 | No — neural models, and work stays local | n/a | 128–712 MB each |

## What this refutes, and what survives

**ADR 0163's premise does not survive.** Two independent projects publish exactly the data the
word-level questions need: AyaSpell's 465,929-entry Hunspell dictionary, which every free-software
Arabic spellchecker has run on for fifteen years, and Ghalatawi's 1.45-million-pair table whose
classes are literally the three questions the ADR named. The honest, narrower statement is
**licence-shaped**: six of the seven resources are GPL or LDC and cannot ship in a closed bundle
— but AyaSpell is tri-licensed, and that single fact was never checked.

**What survives unchanged:** automatic diacritization still needs a model, and the local-first law
still refuses one; and a lexicon does not settle caption line-breaking by part of speech, which
needs a parser, not a word list.

## The number that actually decides it, and why it is not the headline one

The audit scored a fold-key index over AyaSpell's stems against Ghalatawi's independently authored
gold pairs and reported **87.3 % corrected at 100.000 % precision** (0 wrong in 13,318), with the
remaining 12.7 % declared ambiguous rather than guessed.

**That is precision on known-wrong words, not on ordinary prose, and the two are not the same
measurement.** A stem index does not contain legitimately affixed forms, so كتابه ("his book") is
absent from it while كتابة is present — and a naive check would "correct" a perfectly good word.
The go/no-go for shipping this is the **false-positive rate over real, correct, edited Arabic
text**, which is being measured separately. Nothing is built on the 100 % figure.

## MPL 1.1 is a real obligation, not a formality

Electing the MPL arm is what makes AyaSpell shippable, and it comes with terms: the Covered Code
and any Modification of it stay under the MPL, their source has to be available to anyone who
receives the executable, and the election has to be stated. The studio already has the surface for
this — it ships third-party notices for fonts (`apps/studio/public/fonts/LICENSES`, guarded by
`apps/studio/src/app/licensing.test.ts`, grounded in `research/font-license-compliance.md`) — so
this is an existing mechanism extended, not a new posture. It still touches the licence question
the owner already has open (OPEN-QUESTIONS §A15) and should be read alongside it.

## Honest limits

- The published-release `arb.dic` and the `dict/builddict/arb.dic` measured here differ in size;
  the figures above name the file they were taken from.
- `nspell` against the un-aliased `arb.dic` ran past twenty minutes and was stopped, so the
  **affix-aware** route — which would beat a bare stem index outright — is neither proved nor
  ruled out.
- The specific LDC agreement governing `morphology-db-msa-s31` was not obtained; "LDC" here means
  "not a licence this app can assume", not a licence that was read.
- Browser-specific load timing was not measured; the figures are Node.
- Sources named, read on disk, 2026-09-04.

---

## Addendum, measured 2026-09-04 — the number that decided it

The audit above ends by saying the go/no-go is the false-positive rate over ordinary correct
prose, and that nothing should be built on the 100 % precision figure. It was measured. Two
things came back, and the second one changed the design.

### A correction to the audit's own headline

The **100.000 % precision, 0 wrong in 13,318** was measured on a **filtered** slice of
Ghalatawi: only the 15,255 pairs whose gold answer was already a stem in the lexicon — 1.60 %
of the corpus. That filter selects for the cases the index can get right. Measured over all
**954,264** single-class pairs, the same check scores **recall 1.40 %, precision 92.69 %,
1,052 wrong**. The claim should have carried its denominator.

### The check as proposed flags about one word in a hundred

Token-weighted over five corpora already on disk (184 M tokens of Arabic Wikipedia frequency
data, 66 M of Tashkeela, and three Al Jazeera samples):

| corpus | tokens | flagged |
|---|---:|---:|
| Arabic Wikipedia | 184,267,139 | **1.03 %** |
| Tashkeela | 65,965,271 | **2.82 %** |
| Al Jazeera news, 10k lines | 119,106 | **1.09 %** |
| Al Jazeera vocalized | 34,309 | **0.72 %** |
| mixed corpus | 5,825,764 | **1.13 %** |

Of the top twenty fires on Wikipedia, **sixteen are plainly wrong and none is right** — and
several are backwards, proposing the wrong spelling for a correct word: `العامة→ألعامة`,
`البعض→ألبعض`, `قدره→قدرة`, `كتابه→كتابة`. Tashkeela's single biggest is `قوله→قولة` at
585,013 tokens.

### Three named mechanisms, all of them the hamza class

1. **The definite ال collides with the rare stem أل.** `العامة` is `ال` + `عامة` and is
   therefore not itself a stem, so the index only knows the obscure `ألعامة` and proposes it
   confidently. This hits the commonest construction in the language.
2. **The enclitic ه collides with ة.** `قوله`, `كتابه`, `عمله`, `بلاده`, `قدره` — stem plus
   pronoun, none of them stems, all folding onto a real ة-final stem.
3. **Accusative tanwin written as bare alef collides with hamza-on-alef.** `يوما`, `تماما`,
   `مرات` fold onto `يومأ`, `تمأمأ`, `مرأت`. The ـًا ending is grammatical, not orthographic.

These are structural: the list holds stems and writers write words.

### Seven variants measured; what works is dropping hamza

Clitic stripping alone (the obvious mitigation) cuts the rate about 3× to 0.37 % — still one
flag per 270 words, still 922 wrong on the gold set. Correcting the clitic-stripped base and
re-attaching (the greedier variant) is **worse**: nine times the recall at 89.0 % precision,
13,574 wrong corrections. Recall bought with wrong answers is not a trade this studio makes.

Restricting to **ة/ه and ى/ي, word-final, single-position**, with clitic-stripped silence, a
minimum of three letters and a guard that stays quiet whenever reseating a bare alef makes
the word known:

| | Arabic Wikipedia | Tashkeela | AJ news | mixed |
|---|---:|---:|---:|---:|
| as proposed | 1.0300 % | 2.8167 % | 1.0931 % | 1.1285 % |
| **shipped** | **0.0321 %** | **0.0356 %** | **0.0118 %** | **0.0122 %** |

Against the full 954,264-pair gold set the shipped shape is **12,046 right, 0 wrong, 373
refused as ambiguous, recall 1.26 %** — 11,131 of the catches are ى/ي and 915 are ة/ه.

### The artefact

50,563 of AyaSpell's 294,164 Arabic-letter stems — those a word-final ة/ه or ى/ي decision can
reach under any clitic — front-coded and gzipped to **48,420 bytes**, 61 ms to load and 5.2 MB
of heap in Node. Proven equivalent to the full 147,695-byte index by comparing both over
**3,629,246 distinct words**: zero differences. Two wrong turns are recorded rather than
tidied away: splitting the artefact into a fold map plus a membership remainder is *larger*
(153,547 bytes) because it breaks shared prefixes at the seam; and a first prune seeded only
from stems ending in ة or ى silently dropped 11,457 cases by forgetting that `هذه` ends in ه.

**A Bloom filter is the wrong tool here, and not for the obvious reason.** Membership is only
ever used to stay silent, so a Bloom false positive costs recall and can never produce a wrong
suggestion — the usual objection does not apply. It loses on size anyway: exact front-coded
gzip is 48,420 bytes at a 0 % false-positive rate, where Bloom needs 50,563 bytes for 2.16 %,
63,204 for 0.82 % and 101,126 for 0.05 %. Bloom bits do not compress; Arabic stems do.

### Hunspell, finished rather than left open

The audit could not finish this. It is finished: AF aliasing can be stripped offline once (and
AyaSpell already ships both forms), but `nspell` and `typo-js` both **eagerly materialise
every affixed form** — **65,958,294** of them, counted from the 243 affix flags, 141.6 per
stem. Measured: 20,000 stems → 5.3 s and 180 MB; 30,000 → 20.9 s and 638 MB; 40,000 crashed at
8 GB in 600 s. WASM fails on payload instead: `hunspell-asm`'s browser glue alone is 303,414
bytes gzipped, 79 % of the whole app budget, before the `.wasm` or the 1.73 MB dictionary.

### MPL 1.1, section by section

The derived list **is a Modification** under §1.9's second bullet ("any new file that contains
any part of the Original Code"). §3.1 ship the licence with the source; **§3.2 the Source Code
form must stay available for at least twelve months, and hosting it on someone else's platform
does not transfer that responsibility**; §3.3 a changes file with dates plus a statement
naming the original author; §3.5 Exhibit A per file, or in the directory where a word list
cannot carry one; **§3.6 the executable may ship under the studio's own proprietary terms**
given a conspicuous notice saying where §3.2 is met; §3.7 leaves the rest untouched. §13
imposes no duty to announce which arm was elected — but AyaSpell's README says "GPL" where its
`COPYING` says tri-licence, so saying "MPL 1.1 arm" out loud is the difference between a
defensible position and an argument. Licence text read from SPDX's mirror; `mozilla.org` is
403 through this proxy, which is named rather than passed off.

### Honest limits of this measurement

None of the corpora is certified clean: Wikipedia contains real misspellings, Tashkeela is
classical and uses Egyptian typography (bare ى for final ي) that a modern checker would
correctly flag, and the Al Jazeera samples are wire copy. The counts are exact; the verdicts
beside them are one reader's judgement. All timings are Node, not a browser.
