# ADR 0186 — The words this project spells its own way

- **Status:** Accepted
- **Date:** 2026-09-04
- **Numbering:** 0186, claimed on the `adr-numbers` ledger (ADR 0185) before this line was
  written, so no other branch can hold it. This unit is the case for that ledger rather
  than an early adopter of it: it wore 0181 first, taken from a scan of every remote ref,
  and the 360-documents branch claimed 0181 in the hours while it was building; the rescan
  before committing caught that and moved it to 0185, which the ADR-ledger branch itself
  was holding. Two collisions in one unit, both from scanning — which is the thing a scan
  cannot do and a claim can.
- **Follows:** ADR 0012 (the project is the container, and names a "later show lexicon" as
  belonging to it), ADR 0037 §1 (the read-time project-level record this one copies),
  ADR 0173 (the Arabic spelling check this silences), ADR 0176 (the finding row this adds
  a second control to), ADR 0073 (the Pronunciation list this deliberately does not merge
  with).
- **Closes:** the roadmap row **"Names/terms for your own work"** in part, and the Arabic
  depth row's **per-show lexicon** (`FR-U192`). `FR-U184`/`FR-U185`'s mention index is NOT
  closed — see Limits.
- **Grounding:** [`research/writers-own-words-dictionaries-and-glossaries.md`](../research/writers-own-words-dictionaries-and-glossaries.md)
  — a discovery pass over what the world ships for this, in five domains and in both
  languages.
- **Browser pass:** [`reference/names-and-terms-walkthrough-2026-09-04.md`](../reference/names-and-terms-walkthrough-2026-09-04.md)
  — the real bundle in a fresh Chromium: the spelling rows leave and the echo row stays.

## Context

A writer's own work carries words no dictionary and no word list knows: the people in it,
the places, a coined term, a product, a character, and — for a piece written in Arabic —
the spelling this particular work has settled on for a foreign name. The studio had
nowhere to be told so, and it cost twice. The Arabic spelling check (ADR 0173) spoke about
words that were never wrong, because a name is exactly the shape it is built to notice: a
word no stem list holds. And the person who receives the finished script received no list
of them at all, which is the half of this that has nothing to do with checking.

## The three questions

**Does it augment the writer?** Yes, and in two measurable places. A spelling check that
speaks about the writer's own names is a list they have to read past on every run, and it
gets worse the more the work is about particular people. And the hand-off packet — the one
artifact the studio exists to produce — was going out without the one page the trade has
always sent with a manuscript.

**Does it follow the studio's soul and purpose?** Yes. Nothing is inferred and nothing is
graded: the studio does not guess which words are names, and it never corrects one. The
writer says a word is theirs and the studio believes them. It is per project because a
job's names are a job's; it is equal in both languages because the record is the same
record and the entry has no language field to get wrong; and it ends at the hand-off,
which is where every project type's writing job ends.

**Is it verified and grounded?** The form is transcribed rather than composed. A discovery
pass over five domains found the same two-layer shape independently four times — a general
authority plus one work's own accumulated exceptions — and it decided three things this
unit would otherwise have guessed: the page's shape, the row's contents, and, in Word's
own documentation, the line about what a word list does NOT silence.

## Decision

**One list per PROJECT, in the project's `metadata` bag under `lexicon`.** The seam is
`brief.ts`'s, applied again: a read-time rule, so a project with no stored list simply has
none. There is no migration pass and nothing on disk is rewritten — unlike the brief, this
record never lived anywhere else, so "no key" is the true answer for every project that
exists. Deleting one key undoes the whole feature.

The scope is the trade's own. A copyeditor's style sheet is built for one book, or one
series; a termbase attaches per project or per client; a show's glossary belongs to that
show. What every general-purpose checker ships instead — Word, Google Docs, Grammarly,
ProWritingAid, and macOS at a broader scope still — is a dictionary scoped to an account
or to the operating system, and the research names its cost in the vendors' own terms: a
word taught while writing one thing stops being flagged while writing everything else, for
ever, with nowhere to look at what was taught. The studio has no cross-project home for a
record anyway (ADR 0012, ADR 0013), so a global list would have had to invent one.

**An entry is a word and one plain line.** The word is what the check needs; the line is
what the person receiving the script needs. A termbase (TBX/ISO 30042) would add a status,
a definition and per-language equivalents, and World Anvil would add twenty-five templates
— both real, both richer, both built for someone whose whole job is the list. A row a
writer will not fill in ships empty. And the two things that already have a home do not get
a second one: how to SAY a name is the Pronunciation list (ADR 0073), and what must not be
translated is the translator's own mark (ADR 0100).

**No language field.** The script the word is written in already says which checks will
ever see it, and asking a bilingual writer to declare in a select what the letters state is
a field with one correct answer — which is a field the studio should fill in itself.

**Three ways in, because the trade has three and the studio needs all of them.**

1. **The page**, a standing list of every word with a Remove beside it and one control that
   adds a row — Word's Custom Dictionaries ▸ Edit Word List, Google Docs' personal
   dictionary page, ProWritingAid's own.
2. **A finding row.** Every checker surveyed offers the add from the flag itself, and Word
   carries it on the same right-click menu as the corrections and Ignore. The row here has
   two action cells and the control goes in the second: the fix cell holds the one answer
   that rewrites the manuscript, and the answers cell beside it holds every answer that
   changes no words — Ignore, Ignore all (ADR 0177), then this one. Within that cell the
   order is scope, from this one finding to the project's standing list; the corpus does
   not record Word's own menu order, so it is not claimed.
3. **Edit ▸ Add to Names and terms**, over a selection. This one is the studio's own
   necessity rather than a borrowed route: the studio ships no English spell check at all,
   so for a writer working in English NOTHING is ever flagged and route 2 is one they will
   never see. It follows the style sheet's own practice — the line is added the moment the
   decision is made, while reading, not on a later visit to a settings page.

**What it silences: the Arabic spelling check, and nothing else.** The check's whole
posture is refusal — it speaks only about a word no list knows — so the one thing a
writer's own name needs is for the list to know it. Composition rather than a special case:
`lexiconWithOwnWords` puts the project's Arabic words behind the same two questions the
shipped stem list answers. Two consequences fall out rather than being written: a writer's
own spelling is offered back when they mistype it, and where an own word and a list word
fold onto the same key the check goes silent, which is the ambiguity refusal ADR 0173
already applies to two dictionary words.

**What it deliberately does not silence: every other check.** A name that repeats close
together is still reported as an echo. This is the trade's own line, not caution: Word's
documentation states that a custom dictionary "plays no role in grammar/style checking",
and no product surveyed extends one further. The reason holds on its own terms too — a word
list answers a SPELLING question, and whether a repetition was meant is a decision, which is
exactly the kind of thing ADR 0004 forbids the studio to rule on. Held by a test in both
languages.

**It goes out with the script.** A Names and terms block, first of the lists under the
script, on both the in-app Hand off page and the exported `editor-handoff.html`. First
rather than last because the trade's own version of this page exists so the next person
spells the work's names the way the work does, and a list met after the pronunciation guide
and the captions has already been needed and missed. The heading is in the packet's own
delivery language (الأسماء والمصطلحات), and each word finds its own direction, so an
English name inside an Arabic packet is marked exactly as an English passage is (ADR 0164).

**The node is DATA per project type.** `'terms'` is a `ProjectRootNodeId`, declared in
`rootNodes`. Every type shipped today declares it — including the plain project, which is
what every untyped project on disk resolves to — and that is a judgement rather than an
oversight: the trade keeps this list for a book, a magazine piece, a translation, a
television series and a subtitled film alike. A guard table makes a NEW type decide instead
of inherit: a type that declines writes its reason, and a type that does neither fails the
build.

## Limits, stated

- **The mention index is not built, and `FR-U184`/`FR-U185` are not closed.** The register's
  own words for those rows are "one page per person/place/thing, agreed spelling, and
  mentions", and this unit ships the first two. A mention index over a whole project needs
  every document in it loaded — the machinery `resolveProjectBrief` already has, and a
  second change to this tree. It is its own unit, left open on the Feature Register's own
  `FR-U184`/`FR-U185` rows rather than quietly folded into a row that would then read as done.
  - **2026-09-11:** the unit this line named has landed, as ADR 0225. The job-wide read
    and write now ship, and the list's first act over them is renaming a word in every
    document of the job. The mention index itself is still not built, so `FR-U184` and
    `FR-U185` stay open.
  - **2026-12-23:** the index is built, as ADR 0257's VD-2: each name has a page with its
    other spellings (`aliases`, a third field on the entry) and every place the job writes it.
    Merging two names and splitting one out are VD-3.
- **A term-consistency check is not built.** Three independent domains ship the opposite
  direction — flag a place where the writing spells a listed name differently (Trados and
  memoQ's QA, subtitling QA tools' "glossary check", Grammarly Business's preferred/rejected
  rule). It needs near-match detection this studio has not measured, and an unmeasured
  fuzzy matcher is exactly what ADR 0173 refused. Not started. **To close it:** a measurement
  first, on real prose in both languages, of what a near-match rule flags and how often it is
  right; then a unit, or a written refusal carrying the numbers.
  - **2026-12-23:** built as ADR 0257's VD-4, with no near-match: a listed name's exact forms
    are counted, equal under the search's fold or listed as spellings, and the writer picks one.
    The measurement on real writing is in ADR 0257. A form that only looks close is still never
    flagged.
- **Neither of those two got its OPEN-QUESTIONS §B row, and that is recorded rather than
  silent.** §B stood at 31,849 of its 32,000-byte budget when this unit merged main
  (2026-09-05), the room ADR 0181's archiving made having gone to §B28. The rule is to make
  room by archiving a row whose own ► line says it is closed, never by thinning the writing
  and never by raising the budget without an ADR — and a pass over every live row found none
  that is closed. So both refusals stay here, in full, where a reader of this decision meets
  them; the mention half is also open on the Feature Register. They take a §B row in the first
  commit that frees one.
- **Hamza seats.** A word added with one hamza seat quiets that word and no other spelling
  of it. The research looked for how any product's personal dictionary normalises hamza
  variants before matching and found no documentation anywhere — a named gap, not a guess.
  The studio's answer is consistent rather than clever: the spelling check itself refuses
  the hamza question on measured grounds (ADR 0173), so the list that feeds it refuses it
  too. Matching folds diacritics and tatweel only, which is the exact folding the check's
  own tokens have already been through.
- **The vocabulary table was checked and no row was added.** "Term" is a writer-facing
  field label in exactly one place — the Pronunciation list's own column (ADR 0073) — and
  appears here only inside the class name "Names and terms", on a project root view that
  never shares a screen with that column. Reserving the word would have had to license both
  and would have reserved nothing. The check is recorded here because CLAUDE.md asks for it,
  and a future surface that wants a bare "Term" label should read this paragraph first.
- **The page's sheet was cut to fit, not the budget raised.** When this was built the CSS
  budget stood at 29.99 kB of 30 kB with this sheet in it, so the container query the page
  started with went rather than the ceiling (ADR 0129); the row wraps unconditionally
  instead, which does the same job. ADR 0188 has since split the budgets and moved four
  surfaces out, so the writer's CSS now reads 27.21 kB of 30 — the cut is no longer load
  bearing and is kept because the simpler rule is the better one, not because it has to be.
