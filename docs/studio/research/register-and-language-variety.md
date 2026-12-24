# Register and language variety (Arabic), and the add-a-language control

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded LANG-011. **CONFIRMED** a subtitle tool adds a translation language through a PICKER over a curated language list, not a free-text field (YouTube Studio's "ADD LANGUAGE" dropdown with a search fallback; Amara/CAT tools the same), each language carried as a BCP 47 code (IANA subtag registry) — so the studio's "Add a language" becomes a native `<select>` over pack language DATA and a translation stores the code + display name, settling ADR 0053's open question and giving the only reliable Arabic test. **CONFIRMED** Arabic's varieties are BCP 47 subtags — `ar` (Modern Standard / Fusha), `arz` (Egyptian), `apc` (Levantine; `ajp` is deprecated → `apc`), `afb` (Gulf), `ary` (Moroccan/Maghrebi) — MSA for pan-Arab reach, dialect for conversational content, modelled as one small vocab (variety carries the register signal). The register tag is a declared, authored choice (ADR 0004), Arabic-gated on the code (owner decision). Companion numeral families (LEX-015) recorded in `rtl-and-localization.md`. Checked 2026-08-21. **Extended 2026-08-22, "Managing the languages already added — a LIST, not a switcher":** on the owner's post-build report ("can only add one language", "weirdest UX I've ever seen") against the shipped `dl-tr-lang-row` single-slot switcher — **CONFIRMED** YouTube Studio's Subtitles page is a LIST of already-added languages (one row each, its own status and per-row actions) plus a separate, standing "ADD LANGUAGE" control, never a switcher (a direct transcript quote, not just the help page); **CONFIRMED at moderate confidence** Amara's video page is the same two-list shape; Crowdin's project Languages settings page is a different bulk-config control, checked then set aside as the wrong job. Feeds the reshape spec in [`../reference/translations-manage-languages-grounding-2026-08-22.md`](../reference/translations-manage-languages-grounding-2026-08-22.md).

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

## Managing the languages already added — a LIST, not a switcher — checked 2026-08-22

_The owner tested the shipped "Add a language" row (`DeliverablesView.tsx:903-1004`, built
2026-08-21 per LANG-011 above) after adding several languages and reported "can only add
one language" and "weirdest UX I've ever seen." Reading the code: the report is not literally
true (the picker itself refuses no language), but the SHAPE explains it — once two or more
languages exist, only ONE shows at a time, chosen from a `<select>` switcher, with the
register/numerals/Remove controls silently changing meaning depending on which one the
switcher currently points at. This section grounds the fix: the earlier pass above checked
how a subtitle tool lets you ADD a language; it never checked how one shows you the
languages you already have. That is the gap this section closes._

**CONFIRMED — YouTube Studio's Subtitles page is a LIST of already-added languages, one row
per language, each carrying its own status, with "ADD LANGUAGE" a separate, standing
control, never folded into a per-row switcher.** A direct transcript of the YouTube Studio
Subtitles flow: "Go back to your video in YouTube Studio and you'll see in the Subtitles
section that you have two languages displayed there showing Publish Subtitles" — two
languages shown TOGETHER, not one at a time behind a picker — each with its own publish
state ("your viewers on YouTube will be able to click the CC button... and turn the
subtitles on and off for any published language") and its own per-row action menu ("click
on the three dots next to Automatic Video and delete the automatic subtitles"). Adding a
language is a separate, standing step: "Click on your video, click on Subtitles in the left
menu, click on Add Language" ([GoTranscript — How to Add Multilingual Subtitles to Your
YouTube Videos Using YouTube Studio](https://gotranscript.com/public/how-to-add-multilingual-subtitles-to-your-youtube-videos-using-youtube-studio),
fetched 2026-08-22, a direct transcript of the flow — corroborating and extending the
already-cited [YouTube Help — Add subtitles &
captions](https://support.google.com/youtube/answer/2734796?hl=en), which documents the
same ADD LANGUAGE step but not the list layout).

**CONFIRMED, at moderate confidence (a converging search digest, not a single verbatim
quote) — Amara's video page is the same shape: two named lists, not a switcher.** Amara's
video page shows "Completed Subtitles" and "Incomplete Subtitles" as two separate lists,
each listing the languages worked on for that video, with an "Add/Edit subtitles" control
placed apart from the lists ("an Add/Edit subtitles button on the right side of the video
page," [Amara Support — Create captions and
translations](https://support.amara.org/support/solutions/articles/195345-create-captions-and-translations),
fetched 2026-08-22 — this specific line IS a direct quote; the "Completed/Incomplete two-list"
claim itself is corroborated by two independent web searches over Amara's own support
content, both converging on the same wording, but a direct-fetch quote of that exact
passage was not obtained, so it is held at the same "mixed confidence" flag this corpus
already uses for the OmegaT stacking-order detail in `transcripts-captions-and-translation.md`).

**Checked and set aside — Crowdin's project-level Languages SETTINGS page is a different
control for a different job (bulk project configuration), not the per-video/per-document
management list this question is about.** Crowdin's `Settings → Languages` page is a
two-panel bulk add/remove selector ("select the languages you want to add... in the left
panel, and click on the languages you want to remove... in the right panel," [Crowdin Docs
— Language Settings](https://support.crowdin.com/project-settings/languages/), fetched
2026-08-22) — closer to a dual-listbox picker than to a per-language status list. Crowdin's
own per-language PROGRESS view (named in the corpus's translation-editing-UI pass already)
lives on a separate project-overview screen with progress bars, not this settings page. Not
used as the transcription source for this reason — named and set aside, not silently
dropped.

**Verdict: CONFIRMED — the standard shape is a LIST of already-added languages (one row
each, carrying its own state/actions) plus a SEPARATE, always-visible "add a language"
control — never a single-slot switcher that shows one language's controls at a time.** Two
of three tools checked directly confirm this (YouTube Studio at high confidence, Amara at
moderate confidence); the third (Crowdin) uses the shape for a different job and was set
aside rather than misapplied.

**For this studio:** the fix is presentation-only over data the studio already has (N
translations already sit in one array — nothing here needed a new field). The crammed
single row (`DeliverablesView.tsx:903-1004`, `dl-tr-lang-row` in `deliverables.css:759-802`)
becomes a vertical list — one `<li>` per language, each carrying its own register/numerals
selects (Arabic only) and Remove button, transcribed from the SAME list-of-editable-rows
shape this exact file already ships for Pronunciation (`.dl-terms`/`.dl-term`,
`deliverables.css:289-309`, `DeliverablesView.tsx`'s `Pronunciation` component) — an
in-house precedent, not just an external one. "Add a language" (LANG-011's own picker,
unchanged) moves to sit ABOVE the list, mirroring Pronunciation's own "Add a term" button
sitting above its list in the identical file. Full detail — the exact control-by-control
mapping and the owner-decision options on the two duplicate-language footguns the audit
also found — is in
[`../reference/translations-manage-languages-grounding-2026-08-22.md`](../reference/translations-manage-languages-grounding-2026-08-22.md).

One thing this reshape must NOT undo: the 2026-08-21 ADR 0053 addendum's own recorded
reason for showing only ONE language's SECTION-PAIRING GRID at a time, full width
(`deliverables.css:759-771`: "not the studio's usual list-then-editor split... the grid runs
the FULL width of the view... because it is read as two aligned columns, not as prose").
That decision is about the bilingual source/target grid, not the language-management row —
the fix here keeps exactly one language's grid on screen at a time, picked by clicking a row
in the new list, so the grid stays full width and the owner's stated reason for that still
holds. The list sits ABOVE the grid, never beside it, so it never spends the grid's width.

## Where each Arabic is spoken, for programs that name Arabic by country — checked 2026-12-24

A Word file and a device's voices say `ar-EG`, not `arz`, so VD-18 needs each dialect's countries (`packages/packs/src/arabicRegions.ts`).

- IANA's language subtag registry: `arz` Egyptian, `apc` Levantine, `afb` Gulf, `ary` Moroccan, each with `ar` as its macrolanguage.
- Unicode CLDR, likely subtags: `arz` goes to EG, `apc` to SY, `afb` to KW, `ary` to MA. Its territory data counts `arz` speakers in EG, `apc` in SY, LB, JO and PS, `ary` in MA, and has none for `afb`.
- Glottolog lists the dialects of `afb` by Kuwait, Bahrain, Qatar and the Emirates. Neither source places it in Saudi Arabia or Oman under that name, so the studio does not either.
