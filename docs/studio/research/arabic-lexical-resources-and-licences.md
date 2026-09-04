# Arabic lexical resources, audited by licence, size and runtime

**Provenance:** claude-opus-5 · main session · 2026-09-04
**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Refutes ADR 0163's "no published Arabic lexicon exists", and says why the 100 % precision figure is not the number that decides whether it ships. Checked 2026-09-04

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
