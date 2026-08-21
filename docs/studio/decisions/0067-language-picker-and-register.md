# ADR 0067 — A translation's language is chosen from a list, and Arabic carries a register (LANG-011)

- Status: accepted
- Date: 2026-08-21
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LANG-011**)
- Supersedes / relates: **settles ADR 0053's named-open question** (language picked from a
  list needs language data); extends ADR 0053 (translations by section); follows ADR 0002
  (formats/packs are data), ADR 0004 (declared values, no detection or scores), ADR 0008
  (nothing on disk is rewritten under the writer). Register and numerals are **Arabic-gated
  by owner decision (2026-08-21)**; the numeral half is **ADR 0068 (LEX-015)**, shipped in
  the same commit.

## Context

ADR 0053 shipped a translation's language as a free-text `language: string` and named the
open question out loud: choosing it from a list needs language data. The owner's mid-phase
decision (grounding spec `reference/phase3-grounding-2026-08-21.md`, "Owner decisions") made
the call — **the language is CHOSEN from a list**, the way every subtitle tool does it, for
two reasons: it matches the trade, and it is the ONLY reliable way to know a translation is
Arabic, which is what gates the register (this ADR) and the numeral profile (ADR 0068). A
decision must never turn on typed text.

The form is not invented. YouTube Studio's subtitles flow is an explicit **"ADD LANGUAGE"
dropdown** over a language list (with a search box for long lists); Amara and the CAT tools
do the same, each language carried as a **BCP 47 code**, not a display name
(`research/register-and-language-variety.md`, checked 2026-08-21). Arabic's varieties are
themselves BCP 47 subtags — `ar` (Modern Standard / Fusha), `arz` (Egyptian), `apc`
(Levantine — `ajp` is deprecated → `apc`), `afb` (Gulf), `ary` (Moroccan/Maghrebi) — with
MSA the pan-Arab default and a named dialect for conversational content.

## Decision

1. **Language is chosen from pack data.** The Translations "Add a language" step is a native
   `<select>` picker over `DeliverablesProfile.languages` — a curated set of real subtitle
   languages, each a `{ code, label, dir }` (BCP 47 code + display name + base direction),
   DATA per project type (ADR 0002), the exact control the Captions switcher already uses.
   Choosing a language adds a translation carrying its **code + display name** and resets the
   picker to its placeholder; a language already added drops out of the list. The searchable
   `datalist` combobox is the sanctioned fallback only if a list ever grows long enough to
   need a search box; the curated set does not.

2. **The model gains `code`, read tolerantly.** `Translation.code?: string` (BCP 47). A
   translation written before the picker carries only its free-text `language` and no `code`,
   and still opens and edits (ADR 0008) — the surface maps a recognised name to a pack
   language for gating only, display-only, and nothing on disk is rewritten until the writer
   re-picks. `translationsOf` reads `code` only when present, so a pre-picker translation
   round-trips byte-identical.

3. **Register tag, Arabic-only.** `Translation.register?: string` stores the BCP 47 variety
   subtag. It is a native `<select>` on the Translations language row, its options
   `DeliverablesProfile.arabicRegisters` (data, same shape as `footageTypes`/`deliveryMarks`;
   `registerLabel` mirrors `deliveryMarkLabel`), the stored id the subtag, the label
   writer-friendly. It is a **declared, authored choice** — never machine-detected, never
   scored (ADR 0004) — and core stores it without interpreting it, the same posture as a
   shot row's `footageType`. Residue-free: "Unspecified" writes no key.

4. **The register (and the numeral profile, ADR 0068) show ONLY for an Arabic language.**
   Gated on the picked language's code via `isArabicCode` (the Arabic macrolanguage and its
   variety subtags), the real condition — never on typed text, never for a non-Arabic
   language. A non-Arabic translation shows neither control.

5. **Every existing consumer of `Translation.language` keeps working.** The display name is
   still `language`, so `translationCoverage` (LANG-009), `captionsFromSections` /
   `derivedCaptions` and the Captions language switcher, the Translations view, `.ktb`
   load/save, and duplicate/import are untouched — the code is additive.

## Consequences

- The free-text language name field is gone from the Translations row: the language is a
  chosen label now, not typed. `setTranslationLanguage` stays in core/provider (harmless,
  no longer wired to a control) so no signature elsewhere had to move for its removal.
- Two new provider ops, `setTranslationRegister` and `setTranslationNumerals` (ADR 0068),
  each residue-free through `withTranslations`.
- No new writer-facing noun collides in `vocabulary.test.ts` — "register" and the variety
  names carry one meaning nothing else claims (checked; no reserved row needed, the way
  "Description" reused a meaning in ADR 0059). The precedent line for the picker + register
  is added to `DeliverablesView.tsx`'s head, citing the corpus entry that exists on disk.

## Alternatives considered

- **Keep free text.** Rejected: it can never reliably say "this is Arabic", so the whole
  Arabic-gated set (register, numerals) would have to guess from typed text — the exact
  thing the "gate on the real condition" rule forbids.
- **A hand-rolled language-card list.** Rejected outright — the owner's earlier test pass
  found exactly that invented ("a language-card list no tool ships"). The native `<select>`
  is what YouTube/Amara actually ship.
- **A second "formal/conversational" control beside variety.** Rejected: register is an axis
  orthogonal to variety, but subtitle practice already reads MSA-vs-dialect as the
  formal-vs-conversational signal, so it is modelled as the one small vocabulary.

## Status of the guards

`vocabulary.test.ts`, `patterns.test.ts` (a native `<select>` is allowed — only hand-rolled
radios are forbidden), `precedents.test.ts` (the new precedent line cites
`research/register-and-language-variety.md`, on disk), and `standingProse.test.ts` (its
DeliverablesView rows re-pinned to the shifted `.w-note` lines) all pass. Full gate green:
903 core + 1,395 Studio tests, typecheck, ESLint + Stylelint, build, Feature Register,
`studio:a11y`, `git diff --check`. No `FR-U###` row moved (Atlas ids).
