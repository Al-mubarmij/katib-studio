# Names and terms — the browser pass, 2026-09-04

The human look-pass for ADR 0186, run against the real bundle (`vite preview` over
`vite build`, never the dev server) in a fresh Chromium, 1440×900. It is here because the
guards prove the claims are wired and only a real browser proves they are true: the
findings list is assembled at run time from a 50,563-stem chunk that no test loads.

## What was done, in order

1. **New project** from the launcher, then this into the Context section:
   `قابلت خديجه في الخرطوم، ثم عادت خديجه إلى البيت.` — a person's name written with a
   final ه, where the dictionary holds خديجة. Chosen after probing the real stem list:
   most final-ه words a writer would reach for (مدرسه, قديمه, فكره, الشركه) are **silent**,
   because they are legitimate words carrying the third-person ه. That is ADR 0173's
   refusal working, and it is why this feature is about NAMES.
2. **View ▸ shelf ▸ Findings ▸ Run.** Six findings, and the three that matter:

   | check | says |
   |---|---|
   | ARABIC | `"خديجه" is not in the Arabic dictionary and "خديجة" is — the difference is the last letter.` (twice, once per mention) |
   | ECHOES | `The word "خديجه" repeats close together in "Context".` |

   Exactly **two** `Add to Names and terms` controls appeared — one on each spelling row,
   none on the echo row and none on the four Coverage rows. The control read
   `Add to Names and terms`, with the accessible name `Add to Names and terms: خديجه`.
3. **Pressed it.** Both ARABIC rows left. **The ECHOES row stayed**, which is the claim
   ADR 0186 makes about what a word list does not answer, observed rather than asserted.
4. **Names and terms** in the project tree — last node, after Materials. The list held
   `خديجه`. Added `Khartoum` with a line beside it, and an Arabic line beside خديجه. The
   four fields resolved `rtl, rtl, ltr, ltr` in that order: every field found its own
   direction from its own letters, with no language control anywhere on the page.
5. **Editor handoff.** The `Names and terms` heading stands between the script and
   Captions — first of the lists under the writing — and the block read:
   `خديجه — المدرسة كما تكتبها هذه القصة` · `Khartoum — spelled this way throughout`.

No page errors, in either language, at any step.

## What this pass did not cover

- **The `.docx` and PDF exports** of the hand-off packet. The block is written by
  `editorHandoffHtml`, which the core tests cover directly, and the other two serializers
  do not carry it — the list is a hand-off page fact, not a manuscript fact.
- **`Edit ▸ Add to Names and terms` over a selection.** It is held by
  `namesAndTerms.test.ts` (the row exists, greys with its reason, and is offered in either
  script) but was not pressed in a browser. It is the route the English-only writer has,
  and English has no spell check to flag anything, so a browser pass over it proves the
  menu and nothing about the checks.
- **A second project type.** Only the video type exists to open, so the "declared per
  type" claim rests on its guard table rather than on a second tree.

## Addendum, 2026-09-05 — the second pass, after merging main

`main` landed ADR 0177 (a finding you have judged stays judged) while this was on a branch,
and both units wanted the same place on a finding row. The row now has two action cells —
the fix cell, and one **answers cell** holding every answer that changes no words — so the
control moved, and the pass was run again against a fresh build in the same Chromium, at
the same size, on the same sentence.

| row | fix cell | answers cell |
|---|---|---|
| ARABIC (×2) | `خديجة` | `Ignore` · `Ignore all` · `Add to Names and terms` |
| ECHOES | — | `Ignore` · `Ignore all` |
| COVERAGE (×3) | — | `Ignore` |

Read down the list, the two cells hold their columns: `Ignore`/`Ignore all` sit side by
side on one line and `Add to Names and terms` takes the cell's full width beneath them, so
a spelling row is taller than its neighbours but nothing shifts sideways. Pressing it still
takes **both** ARABIC rows out and still **leaves the ECHOES row**, which is the claim ADR
0186 makes about what a word list does not answer. No page errors.

Unchanged from the first pass, and not re-run: the Names and terms page itself, the
hand-off block, and the two things named above as not covered.
