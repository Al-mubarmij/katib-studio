# The Standard page — checklist content, grounded

**Status:** Compiled draft, for owner review before placement into
`apps/web/src/pages/en/standard.astro`. This document is the deliverable; the page itself
is not edited here.

**What this is.** The Standard page's own copy (`05-COPY-DECK.md` §5) promises "a working
checklist, assembled from real production practice and named sources." The page currently
carries a labelled placeholder because an earlier pass could not find the rules written
down anywhere and correctly refused to invent them. This document assembles the checklist
from two real sources, in the order the brief set: (1) Katib Studio's own hand-off packet —
the product's working answer to "what does a complete bilingual video package contain,"
already built, already shipped, recorded in its ADRs — and (2) the studio's own research
corpus, which independently verified real outside production and localization practice
before any of that packet was built. Every rule below names its source. A rule this pass
could not source is not on the list; it is named instead in "Considered and dropped."

**How to read the source brackets.** `[ADR NNNN]` means the rule states a decision Katib
Studio's own team made and recorded, itself grounded (the ADR's own text names the outside
source it checked). `[ADR NNNN, citing X]` names that outside source directly so a reader
who wants to verify it does not have to open the ADR first. A few rules are the studio's own
practice with **no** outside precedent found — that is stated plainly, not dressed up as a
transcribed standard.

**A scope boundary, stated once rather than repeated on every rule.** Katib Studio ends at
hand-off, before a shoot happens (ADR 0053's own pre-production ruling; CLAUDE.md). This
checklist is the *pre-production* hand-off package (what a writer owes the people who will
shoot, edit, translate and caption a video), not the finished, delivered film. A few real,
well-known post-production requirements (timed subtitles synced to picture, a final legal
clearance) are named in "Considered and dropped" for exactly this reason: real, but out of
this package's own scope, not missing by oversight.

---

## THE CHECKLIST

### The script

1. **The script is the one thing everything else is built from.** No other file in the
   package retypes words the writer already wrote; every other file is derived from the
   script, never a second, independently-kept copy.
   [Katib Studio ADR 0025 ("derived, not duplicated"); ADR 0038 ("one script, many
   outputs")]

2. **The script leaves in a format the recipient can open without installing anything made
   for video production.** Plain text, and either a PDF or a word-processor file — nothing
   that requires the recipient to own or learn the sender's own tool.
   [ADR 0143 — the print-driver PDF route and the real `.docx` route, both chosen
   specifically because they need no proprietary reader]

3. **A Word or PDF script defines its own body-text style (typeface, size, line spacing)
   rather than leaving formatting to whichever program happens to open it.** An
   unconfigured export looks different in every reader; a defined style looks the same in
   all of them.
   [ADR 0143 addendum, 2026-08-28, citing Microsoft's own documented default-style
   hierarchy (`Normal.dotm`) and the `docx` package's own `DocumentDefaults` API]

4. **A bilingual script states each block's own reading direction.** A right-to-left
   paragraph is marked and aligned right-to-left; it does not silently inherit the
   direction of whatever surrounds it.
   [ADR 0143 §4, citing W3C Internationalization's "Structural markup and right-to-left
   text in HTML"]

### What the edit needs

5. **Paperwork for a shoot is included only for a piece actually meant to be read aloud on
   camera.** A shot list, a reading script, or spoken chapter timestamps do not belong in
   the package for a written article or newsletter — a piece nobody is going to read aloud
   gets no paperwork for a shoot that was never going to happen.
   [ADR 0081 — "format-true deliverable sets"]

6. **A shot list names what is heard and what is seen, side by side — the two-column form
   the trade calls an AV script or a paper edit.** It does not use camera-crew terms (shot
   size, lens, angle) that a writer, who has not been to the shoot, has no way to know.
   [ADR 0025, citing Celtx, Boords and StudioBinder's own published AV-script/paper-edit
   templates]

7. **Any time or duration printed on a shot list is marked as an estimate, never presented
   as a locked schedule.** It is a position on an estimated reading pace, not a measurement
   of footage that does not exist yet.
   [ADR 0089; ADR 0004 (no fabricated precision)]

8. **On-screen text (a name-and-role card) and a quote card are kept as two distinct,
   correctly labelled things**, matching how broadcast graphics tools store them, not
   merged into one generic "graphic."
   [ADR 0025, citing broadcast practice: a lower-third/chyron identifies a person; a quote
   graphic is a quotation with its speaker and source. Katib Studio's own
   `on-screen-text-and-quote-graphics` research entry]

9. **A pronunciation guide gives a plain respelling right next to a name's first mention**,
   not only inside a separate glossary a reader has to go find.
   [ADR 0073, citing the BBC Pronunciation Unit's and the AP's own published respelling
   conventions, and broadcast-writing guidance (Texas A&M–Commerce) for the inline,
   first-mention placement]

10. **Delivery cues (what to stress, where to pause) are marked as delivery cues, not
    left for the reader to guess from the prose alone.**
    [ADR 0091, citing the broadcast-rundown convention: an underline for stress, a slash
    for a pause]

### Captions and translation

11. **A caption or subtitle draft that has not been timed against real recorded audio says
    so, plainly, and is never presented as a finished, timed file.** Manufacturing a
    timecode for audio that does not exist yet is a fabrication dressed as a measurement.
    [ADR 0025, citing the BBC's Online Subtitling Editorial Guidelines and Netflix's Timed
    Text Style Guide for the splitting rules, and YouTube's own untimed-transcript upload
    path as the documented hand-off for finishing the timing later]

12. **Each language gets its own aligned file, keyed to the same structure as the source.**
    Languages are never blended into one file or overwritten in place.
    [ADR 0053, citing YouTube's own unbounded per-language caption tracks and Netflix's
    parallel per-language subtitle files; ADR 0106 — per-language files travel in the
    hand-off packet itself, not only as a separate download]

13. **Translation is done by a person.** Nothing in the package presents machine-translated
    text as the writer's own words.
    [ADR 0053; ADR 0004 (no AI-generated content presented as authored)]

14. **A translated passage carries a plain flag when its source text changes afterward**,
    so nobody works from a translation that has quietly gone stale.
    [ADR 0069, citing gettext PO's `fuzzy` flag, Weblate's "Needs editing" and Poedit's
    "Needs Work" — the same mechanism under three names]

15. **A phrase marked "keep as is" (a brand, a proper name, an exact quotation) stays
    untranslated in every language, and the package states which phrases those are.**
    [ADR 0072, citing HTML's `translate="no"`, XLIFF's inline `translate="no"`, and
    Weblate's read-only segment]

16. **A note written for the translator travels with the exact source passage it explains,
    and is shown beside every language — never retyped once per language.**
    [ADR 0071, citing XLIFF 2.0's `<note>` element, gettext PO's extracted comments, and
    Crowdin's context field]

17. **Numerals in translated text follow the digit family that language actually reads**,
    decided once and stated, not left inconsistent from file to file.
    [ADR 0068, citing Unicode CLDR (UTS #35)'s named numbering-system families —
    Western, Arabic-Indic, Extended Arabic-Indic]

### Sourcing and rights

18. **Every source used is named with how it was obtained, what restriction (if any)
    applies to it, and when the rights to use it expire.**
    [ADR 0080, citing DACS (Describing Archives: A Content Standard)'s Acquisition and
    Conditions Governing Access elements, and digital-asset-management licence practice]

19. **Any sponsorship or paid arrangement behind the video is disclosed in plain language,
    naming who funded or restricted it.**
    [ADR 0080, citing FTC 16 CFR 255.5 (material-connection disclosure) and YouTube's own
    paid-promotion disclosure control]

### The package itself

20. **The package is one folder, or one archive — not a scatter of files sent
    separately.**
    [ADR 0027, citing Scrivener's Compile, DaVinci Resolve's Deliver page and Adobe
    InDesign's Package command as the trade's own "assemble the pieces into one thing for
    a reader" convention]

21. **One index page states what is in the package, in plain language, and doubles as a
    checksum manifest**, so a recipient can confirm a file was not corrupted or altered on
    the way to them.
    [ADR 0027, citing RO-Crate's `ro-crate-preview.html` and BagIt (IETF RFC 8493)'s
    `bag-info.txt` + checksum-manifest split — the same "one human-readable page beside a
    verifiable list" shape under two names]

22. **Whatever was deliberately left out of the package is stated on the index, not just
    silently absent.** A recipient who cannot see the writer's own notes should be told
    they exist and were held back, not left to wonder whether there were ever any.
    [ADR 0027 — Katib Studio's own honesty extension. Stated plainly: this pass found no
    outside archival standard (BagIt, RO-Crate) that requires stating what was withheld;
    this rule is the product's own practice, not a transcribed convention]

23. **Every file gets its own plain description.** One caption is not reused across a
    group of unrelated files, so a reader can tell files apart by the description alone.
    [ADR 0099, citing RO-Crate's per-file `description` property and BagIt's per-file
    manifest line — both describe at the file level, never the group level]

24. **The package's own folder or archive name carries a date**, so a second hand-off of
    the same project does not look identical to the first.
    [ADR 0086, citing Netflix's own IMF folder-naming guidance (`[Version]_[Date]` in the
    folder name a human browses) and Frame.io's published file-naming guide]

25. **Once a package holds more than a handful of files, they are grouped by kind**, not
    left in one flat folder.
    [ADR 0086, citing The Post Flow's post-production folder templates ("finals get their
    own clearly separated place")]

26. **Any spreadsheet file in the package opens with non-Latin text intact and cannot
    execute as a formula when opened in a spreadsheet program.**
    [ADR 0025, citing RFC 4180 (CSV field quoting) and OWASP's CSV/formula-injection
    guidance]

27. **Before it goes out, the package states plainly which of its own parts are actually
    written and which are still empty — a plain state per part, never a score or a
    percentage.**
    [ADR 0088, citing Adobe InDesign's Preflight panel]

28. **A recipient who only needs part of the package (an editor, a translator, a
    captioner) can get a named, smaller slice of the same material**, instead of
    everything or nothing.
    [ADR 0103, citing real film and television post-production turnover practice:
    Evercast's own post-production checklist and Forte AI's audio post-production
    workflow, both naming a different, narrower subset of the same finished material per
    downstream department]

29. **Filenames and folder names, where practical, read in the recipient's own delivery
    language, with a plain fallback alongside them so the name still means something if it
    is forwarded on its own.**
    [ADR 0107 — stated honestly: this is a reasoned construction from adjacent real
    conventions (language-code file suffixes such as `file.ar.srt`), not a transcribed
    industry standard. No source was found for exactly this pattern; the adjacent
    conventions and the reasoning are named in `research/arabic-video-production-naming-
    conventions.md`]

---

## THE SOURCING STATEMENT

*(For the page's own "Sourcing" section.)*

This checklist comes from two places: Katib Studio's own hand-off packet, the
pre-production package the studio already builds today, and the outside sources named
beside each rule above. Those outside sources include the BBC's Online Subtitling
Editorial Guidelines and Pronunciation Unit conventions, Netflix's Timed Text Style Guide
and IMF delivery documentation, the AP Stylebook, RO-Crate and the BagIt file-packaging
standard (IETF RFC 8493), XLIFF 2.0 and gettext PO's translation conventions, Weblate and
Poedit, Unicode CLDR's numbering-system standard, Adobe InDesign's Preflight panel,
Frame.io's published file-naming guide, DACS (Describing Archives: A Content Standard),
FTC 16 CFR 255.5, and real film and television post-production turnover practice
(Evercast, Forte AI). Every rule above names its own source. A rule with no real source
did not make this list — see "Considered and dropped" for what was set aside, and why.

---

## CONSIDERED AND DROPPED

Rules this pass could not source to a real standard, or that this pass found are genuinely
out of the pre-production package's own scope. Named here so they are not lost by omission,
not because the idea is wrong.

1. **Music and sound-effect cues, and an assets/B-roll checklist (a bill of materials).**
   Real, common production practice — but Katib Studio deliberately deferred building it
   (ADR 0025, "Not included, deliberately"), and this pass did not independently verify it
   against a named outside source. A citable professional production-checklist or
   post-house asset-manifest standard would close this.

2. **A full, long-term, human-readable project archive — everything, for the long term.**
   Named as the "fourth promise" Katib Studio has never built (ADR 0027, the promise table
   distinguishing Save-a-Copy, Export, Hand off and a full archive). Not sourced against
   outside long-term archival-delivery practice in this pass.

3. **Real, non-blank shot timing inside the hand-off packet's own exported shot-list
   files.** The studio computes and shows this on screen (ADR 0089), but has not yet
   threaded it into the exported CSV/HTML — named there as a deliberate, scoped gap, not
   built. It cannot honestly appear in a checklist of what actually leaves in the package
   today.

4. **Legal or standards clearance, and a fact-check sign-off, attached to the package.**
   Real in professional broadcast practice, but this pass found no independently-checked,
   named source for it, and the product carries no equivalent to point to.

5. **Finished, timed subtitles synced to picture.** Real, and needed for a fully delivered
   video — but timing against picture needs the shoot to have happened, which places it in
   post-production. This package ends at hand-off, before a shoot (ADR 0053). Named here so
   its absence reads as a stated boundary, not an oversight.

---

## VERSION AND CHANGELOG

**Version 0.1 — 2026-08-30.** First compiled draft. Assembled from Katib Studio's own
hand-off-packet ADRs (0021, 0025, 0027, 0053, 0064, 0068, 0069, 0071, 0072, 0073, 0080,
0081, 0086, 0088, 0089, 0091, 0099, 0103, 0106, 0107, 0143) and the research corpus
(`archival-package-manifests-and-multilingual-html.md`, `handoff-packet-naming-
conventions.md`, `film-post-production-turnover-packages.md`, `arabic-video-production-
naming-conventions.md`, `docx-export-typography-standards.md`), against the claim ledger
in `reference/website-build-plan-2026-08-30.md` Part 1 and the 60-sign AI-writing catalog
in `reference/ai-writing-signs.md`. For owner review before placement into
`apps/web/src/pages/en/standard.astro`.
