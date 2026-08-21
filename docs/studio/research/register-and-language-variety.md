# Register and language variety (Arabic), and the add-a-language control

_Date checked: 2026-08-21 (Phase 3, LANG-011 — the language picker + register tag)._

This entry grounds two things LANG-011 needed: how a subtitle tool lets a writer ADD a
translation language, and how Arabic's register/variety is named in a standard, stored way.

## How does a real subtitle tool let you add a translation language?
**Verdict: CONFIRMED — a picker over a curated language list, not a free-text field.**

YouTube Studio's subtitles flow is an explicit **"ADD LANGUAGE" control that opens a
dropdown of languages to choose from**, with a search box for languages that do not show
in the initial list (confirmed 2026-08-21 against current YouTube help/how-to coverage of
the Subtitles screen). Amara and the other subtitle/CAT editors work the same way — you
pick the language from a list; you never type its name as free prose. The list a tool
offers is the common **subtitle languages**, each carried internally as a language CODE
(BCP 47 / the IANA language-subtag registry, [iana.org/assignments/language-subtag-registry](https://www.iana.org/assignments/language-subtag-registry);
W3C's plain-language guide, [w3.org/International/questions/qa-choosing-language-tags](https://www.w3.org/International/questions/qa-choosing-language-tags)),
not the display name — because the code is what everything downstream keys off, and two
tools' display names for the same language differ.

**For this studio:** the "Add a language" step becomes a picker over pack language DATA
(a curated set of real subtitle languages, each with its BCP 47 code + display name +
direction), and a translation stores the CODE plus the display name — not the free-text
`language` string ADR 0053 first shipped. This settles ADR 0053's named-open question
("language picked from a list needs language data"). The control is the studio's own
already-shipped native `<select>` — the exact one the Captions language switcher and the
shot-list selects use — because the list is curated and short; the searchable combobox is
the sanctioned fallback only if a list ever grows long enough to need a search box (as
YouTube's full list does). Storing the code is also the ONLY reliable way to know a
translation is Arabic, which is what gates the register and numeral choices — a decision
must never turn on typed text.

## How is Arabic's register / variety named in a standard, stored way?
**Verdict: CONFIRMED — each variety is a BCP 47 subtag; Modern Standard is `ar`.**

The IANA language-subtag registry gives Arabic a macrolanguage subtag and each spoken
variety its own subtag. The set a subtitle writer actually reaches for:

- `ar` — Arabic (used for **Modern Standard Arabic / Fusha**, the pan-Arab written form)
- `arz` — Egyptian Arabic
- `apc` — Levantine Arabic (**`ajp`, South Levantine, is DEPRECATED in the registry in
  favour of `apc`** — so Levantine stores `apc`)
- `afb` — Gulf Arabic
- `ary` — Moroccan / Maghrebi Arabic

Subtitle practice: **Modern Standard Arabic for pan-Arab reach** (news, formal, wide
distribution), a **named dialect for conversational content** that would sound stilted in
Fusha. Register (formal vs conversational) is an AXIS that is orthogonal to variety, but in
subtitle practice the variety subtag already carries the formal/informal signal that
matters here (MSA = formal, a dialect = conversational), so it is modelled as the ONE small
vocabulary, not a second control.

**For this studio:** the register tag is a native `<select>` on the Translations language
row, its options pack DATA in the exact shape as `footageTypes`/`deliveryMarks`
(`packages/packs/src/deliverableSpecs.ts`), the stored id = the BCP 47 subtag, the label
writer-friendly. It is a DECLARED, authored choice — never machine-detected, never scored
(ADR 0004) — and core stores it (`register?: string` on `Translation`) without interpreting
it, the same posture as a shot row's `footageType`. It shows ONLY when the picked language
is Arabic (owner decision, 2026-08-21) — gated on the language code, the real condition,
never on typed text and never for a non-Arabic language.

## Found along the way
The numeral-display families (Western / Arabic-Indic / Extended) are the companion
Arabic-only choice shipped with the register tag (LEX-015); their grounding — CLDR
numbering systems and the contiguous-codepoint digit map — is recorded in
[`rtl-and-localization.md`](rtl-and-localization.md) under "Numeral display / CLDR numbering
systems", not duplicated here.
