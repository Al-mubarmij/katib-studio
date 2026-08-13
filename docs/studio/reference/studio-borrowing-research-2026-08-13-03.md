# Studio Borrowing Research — 2026-08-13, Pass 3

_Supporting research for [`../STUDIO-IDEA-ATLAS.md`](../STUDIO-IDEA-ATLAS.md). Exploratory reference, not build authority._

## Scope

This pass continues beyond the first 530 atlas candidates into four under-mined traditions:

- lexicography, corpus linguistics, terminology, and computer-assisted translation;
- dramaturgy, stage management, radio/audio documentary, and animation production;
- type design, editorial/prepress systems, photography, and color-managed imaging;
- structured analysis, emergency coordination, logistics traceability, and reconciliation.

The purpose is not to imitate specialist software or professional visual language. It is to extract durable object models, interactions, room grammars, and operating philosophies that let Katib carry a complex multilingual work through research, creation, production, public consequence, and long-term reuse.

No item in this file is approved or scheduled. Every corresponding atlas candidate remains `UNDECIDED` until an explicit owner disposition is recorded.

---

# 1. Lexicography, corpus linguistics, terminology, and translation tooling

## Main finding

Arabic-correct concordance should be the entrance to a **living lexical and translation studio**, not the end of the feature.

The foundational distinction is:

```text
received characters and exact source offsets
  != grapheme clusters and display order
  != token/word boundaries
  != search-equivalent form
  != surface word form
  != lemma or root
  != morphological analysis
  != lexical sense or concept
  != term decision
  != translation choice
```

Katib can connect these layers without pretending they are interchangeable. That makes search trustworthy, Arabic morphology explorable, terminology governable, and translation reuse contextual rather than mechanical.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| Unicode normalization defines canonical and compatibility equivalence, while warning that normalization can change representation and that concatenating normalized strings may require re-normalization. [Unicode UAX #15](https://unicode.org/reports/tr15/) | **Text Layer Stack** preserves received text under immutable source-revision range anchors while exposing named canonical/search transformations through explicit `1:1`, `1:n`, `n:1`, or unmapped relations. Compatibility folding is never a silent source rewrite. | LEX-001–003, LEX-006 |
| Unicode text segmentation distinguishes grapheme, word, sentence, and line boundaries; ICU exposes locale-sensitive, customizable boundary iterators and notes that a user-perceived character can span multiple code points. [Unicode UAX #29](https://unicode.org/reports/tr29/), [ICU Boundary Analysis](https://unicode-org.github.io/icu/userguide/boundaryanalysis/) | **Boundary Profile** and the Arabic clitic lens let concordance declare the unit it is actually counting. Derived spans remain related to immutable source-revision ranges; they are never assumed stable through an edit. | LEX-004–006, LEX-009 |
| The Unicode Bidirectional Algorithm resolves visual order from logical text; Arabic mark rendering has requirements not satisfied merely by applying NFC/NFD. [Unicode UAX #9](https://www.unicode.org/reports/tr9/), [Unicode UAX #53](https://www.unicode.org/reports/tr53/) | **Bidi-safe KWIC** and Match Inspection preserve logical source order, isolate snippets, reveal marks and controls, and return every hit to exact original text. | LEX-007, LEX-008 |
| Unicode/ICU collation supports locale- and task-specific ordering, search strength, custom tailoring, and generated sort keys rather than one universal alphabetic order. [ICU Collation](https://unicode-org.github.io/icu/userguide/collation/), [ICU String Search](https://unicode-org.github.io/icu/userguide/collation/string-search.html) | **Textual Comparator Profile** and Collation Profile separate exact, canonical, normalized, and locale-tailored comparison from retrieval route and evidence status. A sort/search profile is named and inspectable. | LEX-003, LEX-007, LEX-017 |
| Arabic Universal Dependencies distinguishes whitespace tokens from punctuation and multi-word tokens, and separates attached clitic pronouns/conjunctions/prepositions while retaining the definite article as a bound morpheme. It also records grammatical features and acknowledges annotation choices. [Universal Dependencies for Arabic](https://universaldependencies.org/ar/index.html) | **Arabic Clitic Segmentation Lens**, Morphological Analysis Set, and grammatical-feature lens expose one or more named-scheme analyses without changing authored text or claiming universal linguistic truth. The root-aware explorer is additional Katib synthesis over supplied analyses; UD does not establish roots. | LEX-005, LEX-011–013 |
| TEI dictionaries distinguish entries, forms, pronunciation, grammatical information, senses, translations, usage, examples, etymology, and cross-references; they can retain both editorial and lexical views. [TEI P5 Dictionaries](https://www.tei-c.org/release/doc/tei-p5-doc/en/html/DI.html) | **Lexical Entry and Sense Graph**, attestation cards, example bank, variant graph, and pronunciation lexicon separate a spelling from a sense, concept, usage, and evidence. | LEX-018, LEX-019, LEX-021, LEX-025–027 |
| Corpus Query Processor supports structured token/annotation queries, regions, saved subcorpora, query history, and keyword-in-context result views. [IMS Open Corpus Workbench CQP manual](https://cwb.sourceforge.io/files/CQP_Manual.pdf) | **Query Recipe**, bilingual KWIC, concordance unit selector, corpus-slice receipt, frequency-with-denominator, collocation environment, and repeated-passage explorer turn a search into a reproducible studio object. | LEX-008–010, LEX-020, LEX-022–024 |
| ICU transliteration distinguishes transliteration from translation and documents trade-offs among completeness, predictability, pronounceability, ambiguity, and round-trip integrity. An inverse name does not guarantee exact reversal. [ICU Transforms](https://unicode-org.github.io/icu/userguide/transforms/general/) | **Transliteration Profile** declares scheme, purpose, direction, ambiguity, reversibility, loss, and audience; source script remains authoritative and public forms retain their route. | LEX-016 |
| W3C ITS defines local/global data categories for translatability, localization notes, terminology, directionality, language, domain, provenance, and related localization information; TBX supplies a concept-oriented metamodel and terminology-exchange structure. [W3C ITS 2.0](https://www.w3.org/TR/its20/), [ISO 30042:2019 TBX](https://www.iso.org/standard/62510.html) | **Concept-oriented Terminology Record** is Katib synthesis from TBX's termbase model plus ITS's in-content categories. Translation instructions, scoped term decisions, do-not-translate rules, applicability, and provenance remain attached to exact semantic objects rather than becoming emails around the work. | LEX-028–030, LEX-036, LEX-037, LEX-039 |
| XLIFF 2.1 represents files, groups, units, segments, source/target content, states, notes, inline codes, original data, metadata, and validation information for interchange between localization tools. [OASIS XLIFF 2.1](https://docs.oasis-open.org/xliff/xliff-core/v2.1/xliff-core-v2.1.html) | XLIFF is the interchange reference for source/target units and protected inline transport. Katib's many-to-many semantic alignment graph, contextual work packages, and source-change routing are product synthesis and remain outside the exchange ontology. | LEX-031–040 |

## Candidate mechanics and interactions

### Text, boundary, and concordance layers

- **LEX-001 Text Layer Stack:** inspect received, canonical-equivalent, search-normalized, display, tokenized, and linguistically annotated projections side by side. Every source address states `source-witness revision + coordinate system + [start,end) logical range`.
- **LEX-002 Reversible Normalization Map:** central implementation owner for LANG-001. It records which anchored characters were folded, removed for matching, reordered canonically, or treated as equivalent, while the source stays unchanged; each relation is `1:1`, `1:n`, `n:1`, or unmapped.
- **LEX-003 Textual Comparator Profile:** save only the textual comparison rules—exact/canonical/normalized/collation mode and explicit Alef, diacritic, tatweel, numeral, punctuation, spacing, and locale handling. Retrieval route and evidence status are different fields.
- **LEX-004 Boundary Profile:** declare grapheme, token, word, sentence, line, passage, or authored structural unit and the locale/rule version that found it.
- **LEX-005 Arabic Clitic Segmentation Lens:** under a named scheme/version, visually open a written token into that scheme's candidate segments without inserting spaces or rewriting the manuscript; explicitly show how it treats conjunctions, prepositions, pronouns, and the definite article.
- **LEX-006 Source-Revision Address and Transform Map:** historic anchors remain immutable. Each derivative declares its relation to them, while an edit creates a new anchor or an attributed continuation assertion; token identity never silently survives rewriting.
- **LEX-007 Retrieval and Evidence Facets:** keep retrieval/traversal route—transliteration field, candidate lemma/root, entity, term, structure, or semantic suggestion—separate from authored/sourced/tool-suggested/reviewed/disputed/unassigned evidence status. Neither is a comparator.
- **LEX-008 Bidi-safe KWIC:** keyword-in-context lines preserve source-revision logical anchors, isolate mixed-direction snippets, show direction controls when requested, and open the full passage rather than flattening Arabic into LTR fragments. Visual order never becomes a text-offset projection.
- **LEX-009 Concordance Grouping Selector:** count exact occurrences and group them by grapheme sequence, surface token, segmented morpheme, candidate form/lemma/root/sense/entity/term, or structural role. Show unassigned, disputed, and profile-dependent cases; do not count a sense or term as a span of text.
- **LEX-010 Query Recipe:** named corpus scope, query expression, profiles, structural boundaries, exclusions, result ordering, date/tool version, errors, and saved result set; rerunning creates a new observed result rather than rewriting the old one.

### Arabic lexical analysis and corpus reading

- **LEX-011 Morphological Analysis Set:** attach several tool- or human-supplied analyses to an occurrence with provenance, method, status, and disagreement; no forced “correct parse.”
- **LEX-012 Form / Lemma / Root Explorer:** a Katib synthesis over supplied root-aware analyses. Travel from exact occurrence to candidate lemma/root and back to all attested forms, with dialect, vocalization, source, scheme/model, and analysis route visible.
- **LEX-013 Grammatical Feature Lens:** browse person, number, gender, tense/aspect, mood, voice, definiteness, case, state, and clitic roles where supplied; the lens never declares literary intent.
- **LEX-014 Vocalization Witness:** fully vocalized, partially vocalized, unvocalized, editorially supplied, source-attested, and machine-suggested forms remain separate witnesses linked to exact text.
- **LEX-015 Numeral and Measure Profile:** European/ASCII (`U+0030–0039`), Arabic-Indic (`U+0660–0669`), and Extended/Eastern Arabic-Indic (`U+06F0–06F9`) digits; declared locale/profile; decimal/group separators; dates; currencies; units; spelling-out; and destination policy remain explicit transformations with original values preserved.
- **LEX-016 Transliteration Profile:** compare named scholarly, library, searchable, reversible, and audience-pronounceable routes; disclose ambiguities and round-trip loss instead of calling one Romanization “the” form.
- **LEX-017 Collation Profile:** sort names, titles, roots, terms, and concordance rows under a declared Arabic/locale/project order; changing order never changes identity.
- **LEX-018 Language Variety and Register Identity:** Standard Arabic, dialect, historical stage, mixed variety, institutional register, and source-declared usage attach to occurrences/terms with evidence and scope, not a purity hierarchy.
- **LEX-019 Variant Spelling Graph:** relate historical, dialectal, orthographic, typographic, erroneous-as-attested, corrected, and normalized forms without auto-merging them.
- **LEX-020 Corpus Slice Receipt:** every query/result set states included collections, versions, dates, languages, description coverage, exclusions, inaccessible regions, tokenization/normalization profiles, and failures.
- **LEX-021 Attestation Card:** a lexical claim points to an exact real occurrence, source witness, date if known, language variety, surrounding passage, and responsible annotation.
- **LEX-022 Frequency with Denominator:** show raw count, corpus/token denominator, slice, unit, profile, dispersion across works, and unavailable coverage. Frequency is never importance or author preference.
- **LEX-023 Collocation and Phrase Environment:** inspect recurring neighbours, frames, distances, structural positions, and source distribution; statistical association is labelled as a method result, not semantic meaning.
- **LEX-024 Repeated Passage and Intertext Explorer:** compare exact, normalized, reordered, translated, quoted, formulaic, and candidate-similar passages with source/chronology/authority visible; resemblance never proves borrowing.
- **LEX-025 Lexical Entry and Sense Graph:** separate headword/lexeme, written and spoken forms, grammatical behavior, senses, definitions, translations, examples, usage, etymology, related entries, and external authority links.
- **LEX-026 Attested Example Bank:** collect exact examples by sense, construction, register, source, date, and permission; generated examples are marked as simulations and never silently join attestations.
- **LEX-027 Pronunciation Lexicon:** names and terms can carry IPA or other notation, recordings, syllabification, stress, dialect, speaker/source, destination, review state, and time applicability.

### Terminology, alignment, and translation reuse

- **LEX-028 Concept-oriented Terminology Record:** canonical owner for term concepts/forms. The concept is distinct from Arabic/English/other term forms, definitions, forbidden/deprecated forms, usage notes, examples, source evidence, images, pronunciation, and domain. LIB-010 is its discovery/curatorial projection; LANG-007 is its time-bounded operational projection.
- **LEX-029 Term Decision Applicability:** canonical decision layer over LEX-028. Preferred/allowed/avoid/do-not-use decisions apply to named project, passage, speaker, register, language, territory, destination, audience, dates, and editions; no global vocabulary police.
- **LEX-030 Terminology Occurrence Overlay:** occurrence projection only. Reveal each LEX-028/029 decision beside real occurrences, translations, captions, graphics, outputs, and public instances; inspect exceptions without automatic rewriting.
- **LEX-031 Parallel Passage Alignment Graph:** Katib synthesis aligning immutable source-revision range anchors many-to-many across independently owned expressions and languages, including passages, phrases, visual text, timecodes, and cues. XLIFF can exchange some units but does not own this graph.
- **LEX-032 Alignment State:** authored, imported, tool-suggested, reviewed, rejected, disputed, detached, or stale; a numeric similarity may be evidence but never the state itself.
- **LEX-033 Translation Alignment Work Package:** an alignment/work-package object linking immutable ranges into independently owned source and target expression witnesses, plus context, speaker, sense, register, destination, visual/audio role, term decisions, inline objects, method, and state. CORE-001/LANG-010 own the prose and expression identity.
- **LEX-034 Translation-memory Match Explanation:** explain exact/context/term/structural/near match, show every changed token and contextual difference, and let the translator adopt, edit, reject, or save as a distinct expression.
- **LEX-035 Source-change Staleness Route:** when source text or context changes, mark dependent translation units and outputs stale with exact delta and scope; never overwrite or auto-retranslate them.
- **LEX-036 Translation Instruction Layer:** exact anchored ranges carry translate/do-not-translate, meaning/context notes, ambiguity, desired register, terminology, direction, length/topology constraints, and responsible author. Rights owns confidentiality and use restriction; the instruction links it.
- **LEX-037 Translatability and Protected-form Rule:** separate semantic content that needs an authored rendition from names, quotations, code-like placeholders, sacred/community-restricted forms, legal names, and intentionally retained source language.
- **LEX-038 Protected Inline Object:** links, variables, mentions, annotations, emphasis roles, cue references, citations, ruby/marks, and non-text anchors survive passage exchange as identities tied to immutable source-revision ranges rather than fragile character positions.
- **LEX-039 Locale / Destination Applicability:** a projection over LAW-006. A translation, term, note, restriction, or visual treatment states where and for whom it applies; locale never substitutes for language, community, audience, territory, or platform.
- **LEX-040 Translation Exchange Package:** a portable selection of source/target units, context, termbase slice, instructions, inline objects, witnesses, permissions, notes, states, and return manifest mapped to XLIFF where possible without making XLIFF Katib's internal ontology.

## Katib-native compound systems

### LEX-041 — Corpus and Concordance Studio

```text
declared corpus and coverage
  + received text and immutable source-revision anchors
  + declared transform maps and boundary / comparator / collation profiles
  + separate retrieval routes and evidence statuses
  + bidi-safe KWIC and full-passage return
  + attestations, frequency denominators, phrase environments
  + saved query recipes and result witnesses
```

This turns Arabic concordance into a research room where a writer can inspect language across one work or a lifetime archive without losing exact source addressability.

### LEX-042 — Arabic Lexical Lab

```text
surface occurrences
  <-> clitic segmentation
  <-> candidate morphology
  <-> form / lemma / root
  <-> vocalization witnesses
  <-> senses, variants, examples, pronunciation, and register
  <-> term and identity graph
```

The lab supports real Arabic inquiry while keeping linguistic analysis attributed and revisable. It never turns a morphological tool into an authority over the writer.

### LEX-043 — Translation Memory and Terminology Workshop

```text
concepts and scoped term decisions
  + parallel-passage anchor alignment
  + context-rich translation work packages
  + protected inline objects
  + exact match explanations
  + source-change staleness
  + destination preview and public-use lineage
  + exchange / return package
```

Reuse becomes a deliberate act under context and authority, not one-click replacement of similar strings.

### LEX-044 — Multilingual Passage Passport projection

CORE-003 Passage Passport already owns the memory. This cross-room projection shows how one passage, name, term, quotation, visual phrase, caption, cue, or public instance was expressed across languages, varieties, registers, destinations, and time—plus who decided, which evidence applied, what changed, and where a choice remains unresolved. It creates no fourth language-memory system.

## Merge boundaries and rejections

- LEX-002 is the implementation-grade extension of LANG-001's shared normalization service, not a second normalizer.
- Historic source anchors are immutable. Normalization, segmentation, rendering, alignment, and exchange use declared transform relations; edited text gets a new anchor or an attributed continuation assertion.
- Lemma, root, morphological analysis, lexical sense, entity identity, controlled term, and translation unit are different layers. No automatic merges across them.
- LIB-008/009 owns named entities and attested names; ARCHIVE-013 owns textual witness variants; LEX-025 owns lexical forms and senses; LEX-028/029 owns term concepts/forms/decisions; LIB-010 and LANG-007 are its curatorial and time-bounded operational projections; LEX-030 is its occurrence overlay.
- A translation work package aligns ranges into independently owned source and target expression witnesses. CORE-001/LANG-010 owns prose and expression identity; Rights owns use/confidentiality; LAW-006 owns applicability; LEX-039 projects that applicability for language and destination work.
- Analysis supplied by a model or morphological tool is a sourced proposal, not language truth.
- Diacritic-insensitive search never deletes diacritics from source, vocalization witnesses, quotations, or public output.
- Frequency, dispersion, collocation, similarity, and translation-memory distance are observations—not importance, quality, influence, intent, or “best wording.”
- Transliteration is not translation. A more pronounceable route may be less reversible; a reversible route may be less familiar. Both require named profiles.
- Translation memory never overwrites a translator, and a source change never silently propagates into target text.
- XLIFF is an exchange projection, not Katib's semantic work model.
- No universal preferred Arabic, no dialect purity scale, no prescriptive grammar verdict, and no hidden submission of protected text to external language services.

---

# 2. Dramaturgy, stage management, audio documentary, and animation production

## Main finding

These traditions add three connected philosophies:

- a performed work needs an **operational witness** that carries cues, interpretation, role routes, consent, and discoveries without becoming the authorial manuscript;
- sound has perspective, selection, sequence, masking, context, and documentary ethics—the listener often receives it once without a visual safety net;
- animation separates content identity, timing, exposure, interpolation, and reuse coupling instead of hiding all change behind “the latest edit.”

Katib already has rehearsal, takes, cues, dailies, continuity, spotting, storyboards, stems, and public operation. The retained mechanisms deepen those owners; they do not justify theatre, radio, or animation replicas.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| The Dramatists Guild states a US theatre-sector position: theatre is collaborative while the dramatist retains authorial control, and non-authorial contributions should not silently become authority over text. It is not universal authorship law. [Dramatists Guild Bill of Rights](https://www.dramatistsguild.com/rights), [Working Together](https://www.dramatistsguild.com/article-archive/working-together-compendium-non-authorial-collaboration) | **Contribution-to-Adoption Trail** adapts that distinction into a typed workflow over existing contribution, agent-provenance, rights, and manuscript-authority owners. | DRAM-001 |
| Stage management maintains a version-specific prompt copy containing blocking and cues and creates role/track paperwork for the people who run the performance. [Equity stage-management roles](https://www.equity.org.uk/advice-and-support/sector-specific-advice/stage-management-hub/job-descriptions-for-stage-management) | **Prompt-Copy Witness**, Performance Track/Cover Route, and routed rehearsal observations carry operational knowledge without creating another manuscript, HR system, or task board. | STAGE-001–003 |
| Intimacy practice treats boundaries as specific, reversible, participatory, and actively maintained between rehearsals or performances. [Equity intimacy guidance](https://www.equity.org.uk/advice-and-support/know-your-rights/higher-education-intimacy-coordination-direction-guidelines) | **Session-Level Consent Checkpoint** directly adapts that rehearsal principle. Applying it to capture, source use, or release is Katib synthesis: sensitive rationale may be omitted, but the minimum operational restriction required for enforcement remains. | STAGE-004 |
| BBC production guidance distinguishes atmosphere, close sound, punctuation, and bridges, treats microphone/recording perspective as part of the scene, and emphasizes writing for speech heard once. [BBC: Using Sound in a Radio Package](https://downloads.bbc.co.uk/academy/academyfiles/RadioPackages/Using%20sound%20in%20your%20radio%20package.pdf), [BBC: Working with Sound](https://downloads.bbc.co.uk/academy/academyfiles/Working%20with%20sound%20%28Transcript%29.pdf), [BBC: Making News for Radio or a Podcast](https://downloads.bbc.co.uk/academy/academyfiles/Making%20news%20for%20radio%20or%20a%20podcast.pdf) | **Acoustic Scene Graph** and **Single-Pass Listening Rehearsal** author what is heard, from where, in which relation, and whether a listener can follow the one-way temporal encounter. | AUDIO-001, AUDIO-002 |
| Ofcom fairness guidance addresses edited contributions, reuse, material changes, and the risk that editing can produce unfair representation. [Ofcom Broadcasting Code, Section Seven](https://www.ofcom.org.uk/tv-radio-and-on-demand/broadcast-standards/section-seven-fairness) | **Contribution Edit Audit** exposes original question/context, gaps, qualifications, joins, intended/current use, and applicable agreement without pretending Katib can decide legal fairness. | AUDIO-003 |
| W3C/ITU guidance supports distinguishable dialogue, alternative/clean audio, and audio description that does not obscure key program audio. [W3C audio/video content](https://www.w3.org/WAI/media/av/av-content/), [W3C G78](https://www.w3.org/WAI/WCAG22/Techniques/general/G78.html), [ITU-R BS.1548-7](https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.1548-7-201910-S%21%21PDF-E.pdf) | **Must-Hear Layer Contract** carries exact speech, attribution, warning, disclosure, and description obligations through device, environment, language, accessibility, and alternate-track mixes. | AUDIO-004 |
| Storyboard Pro can capture panel timing through live performance and keeps timing editable; audio can follow moved panels or stay fixed to absolute time. [Toon Boom Panel Timer](https://docs.toonboom.com/help/storyboard-pro-27/storyboard/timing/panel-timer.html), [Storyboard timing](https://docs.toonboom.com/help/storyboard-pro-25/storyboard/timing/about-timing.html), [audio synchronization](https://docs.toonboom.com/help/storyboard-pro-20/storyboard/sound/sync-audio-track.html) | **Performance-Derived Timing Treatment** and **Temporal Binding** separate embodied timing interpretation from whether an object is bound to a beat, scene offset, boundary, or absolute public clock. | ANIM-001, ANIM-002 |
| Exposure sheets allocate identified drawings to frame cells before all drawings exist; keyframes and breakdowns remain different from in-betweens/interpolation. [Toon Boom exposure](https://docs.toonboom.com/help/harmony-25/advanced/timing/about-exposure.html), [keyframes and interpolation](https://docs.toonboom.com/help/harmony-25/essentials/motion-path/about-keyframe.html) | **Exposure Plan** and **Key-State / In-between Contract** preserve planned realization, authored key states, holds/cuts, required breakdowns, and proposed/generated intermediates. | ANIM-003, ANIM-004 |
| Animation tools distinguish cloned/shared drawing content from independent duplicates and allow shared content to have independent timing. [Toon Boom clone layers](https://docs.toonboom.com/help/harmony-25/advanced/layers/about-clone-layer.html) | **Reuse Coupling Contract** chooses which creative dimensions remain linked—content, timing, treatment, translation, or none—then previews propagation and deliberate forks. Rights are never a freely linked dimension: an existing obligation may be referenced, but every new use needs its own applicability determination. | ANIM-005 |
| Model references align views and relative scale while allowing expressive variation; lip-sync tools derive approximate phoneme-to-mouth-shape alignments for a declared language/model. [Toon Boom model reference](https://docs.toonboom.com/help/harmony-24/advanced/rigging/about-model.html), [Toon Boom lip sync](https://docs.toonboom.com/help/harmony-25/essentials/sound/about-lip-sync.html) | **Model / Variation Envelope** preserves significant properties and deliberate departures; **Speech Articulation Witness** records audio -> detected phoneme -> chosen articulation -> manual correction without imposing English mappings on Arabic. | ANIM-006, ANIM-007 |

## Candidate mechanics and interactions

- **DRAM-001 Contribution-to-Adoption Trail:** FR-U039 owns the attached contribution and lifecycle; TRUST-015 owns agent proposal/adoption provenance; Rights/Law owns credit and terms. The project's declared manuscript authority adopts verbatim, reworks, declines, defers, or leaves unresolved; Katib does not decide authorship.
- **STAGE-001 Prompt-Copy Witness:** a version-pinned operational plate places stable text addresses beside blocking, cues, handovers, line observations, and effective-from state. Text enters only through authorial History.
- **STAGE-002 Performance Track and Cover Route:** derive one role/instance route from the shared score; a cover rehearses exact transitions, cues, fallbacks, and language/access routes while uncleared gaps stay explicit.
- **STAGE-003 Rehearsal Observation Routing:** FR-U039 anchors the note; KNOW-003 separates observation from interpretation; CLIN-007 owns disposition/routing; Rehearsal/Takes owns experiments; MISSION-008 receives it only after promotion to a live anomaly.
- **STAGE-004 Session-Level Consent Checkpoint:** before sensitive rehearsal—and, by explicit Katib synthesis, capture, source use, or release—privately continue, narrow, or decline. Omit sensitive rationale where required while preserving the minimum enforceable restriction; scope may be a beat, scene, role, capture, output, or whole session.
- **AUDIO-001 Acoustic Scene Graph:** consume rather than re-own stems, spotting, source/treatment status, context, and encounter perspective; project captured/archive/reconstructed/library/synthetic status, heard-from position, foreground/background relation, narrative function, and bridge.
- **AUDIO-002 Single-Pass Listening Rehearsal:** an attributed witness names exact artifact/version, playback route, language/access profile, listener, and the first-pass point where speaker/place/referent/chronology/purpose became unclear before replay.
- **AUDIO-003 Contribution Edit Audit:** assemble without re-owning source audio, exact placements, original prompt, surrounding speech, elapsed gaps, qualifications, intended/current use, applicable agreements, and every editorial join.
- **AUDIO-004 Must-Hear Layer Contract:** mark dialogue, identity, warning, disclosure, or description obligations for named outputs; distinguish machine-checkable channel presence from human/technical evidence of masking or intelligibility.
- **ANIM-001 Performance-Derived Timing Treatment:** tap cuts, holds, and transitions while performing; save as a take, compare against typed timing or another performance, and adopt selected intervals without changing panel identity.
- **ANIM-002 Temporal Binding:** bind cue/sound/caption/disclosure/visual/action to semantic object, scene offset, boundary, or absolute clock; retiming previews what moves, stays, overlaps, clips, or detaches.
- **ANIM-003 Exposure Plan:** a scene-specific Timeline projection uses rows for semantic parts/voices/sounds/captions/assets and cells for existing representation, reusable hold, or named not-yet-made placeholder.
- **ANIM-004 Key-State / In-between Contract:** only on declared timed-realization layers, declare key states, required breakdowns, and hold/cut/authored-transition/constrained-interpolation/proposed-in-between relations; generated intermediates remain replaceable derivatives. Manuscript structure and arbitrary properties do not become keyframes.
- **ANIM-005 Reuse Coupling Contract:** when reusing a passage, scene, asset, cue assembly, or layout, choose live-linked content, timing, treatment, translation, or nothing and inspect where change propagates or must fork. Reference existing rights obligations, but make a new applicability determination for every new use; propagate awareness, never authorization.
- **ANIM-006 Model / Variation Envelope:** recurring identity carries reference views, relative scale, significant properties, expressive range, edition exceptions, and deliberate departures without an “on-model” score.
- **ANIM-007 Speech Articulation Witness:** bind one exact audio witness/timebase to language, tool/model version, detected intervals, selected articulation/visemes, manual corrections, and derivative status. Each dub gets a separate witness; transcript, translation, and captions remain related evidence rather than interchangeable lip-sync inputs.

## Katib-native modes

- **Operational Witness mode:** Prompt-Copy Witness + role tracks + routed rehearsal observations + session consent operate under PERF-015 Score / Instance / Conform.
- **Timed Realization mode:** performance-derived timing + temporal bindings + exposure projection + key-state contract operate under Timeline, Storyboards, Treatments, and Rehearsal.
- **Acoustic narrative route:** canonical stems/spotting/sources/treatments/context -> Acoustic Scene Graph -> attributed single-pass listening rehearsal -> Output Theatre.

These are modes, not new compounds or rooms. Stage, Rehearsal, Public Event Console, Dailies, Spotting, Layout, Timeline, Output Theatre, and Source already provide the estate.

## Deliberate non-retentions

- No Dramaturgy Room, prompt-book archive, line-note history, theatre asset ledger, call sheet, calendar, attendance, payroll, prop inventory, or timesheet system.
- No fight-call or intimacy choreography tooling; only authorization/checkpoint boundaries belong in Katib.
- No DAW, waveform editor, mixer, loudness meter, room-tone library, or automated fairness verdict.
- No full universal X-sheet, rig builder, onion skin, shift-and-trace, compositing graph, render farm, or animation task tracker.
- No “everything is a keyframe” metaphor, English lip-sync mapping presented as multilingual truth, or automated model/performance quality score.

---

# 3. Type foundries, editorial production, color management, and photographic imaging

## Main finding

The useful import is not to turn Katib into a design suite. It is this:

> A visual/textual work retains the chain from source material, through intentional transformations and target conditions, to a purpose-specific proof, an accepted package, and an observed public result.

Typography, color, layout, and image treatment are not cosmetic when they change wording, emphasis, accessibility, credibility, legibility, or the factual reading of a work. “Preview” becomes much more convincing when it can expose the exact conditions and transformations that produced what the audience will encounter.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| OpenType layout selects script/language systems, substitutions, positioning, mark attachment, and other features from actual text; Arabic requires contextual shaping and mark behavior rather than a generic font-support badge. [Microsoft Arabic script development](https://learn.microsoft.com/en-gb/typography/script-development/arabic), [OpenType overview](https://learn.microsoft.com/en-us/typography/opentype/otspec190/chapter2) | **Actual-Text Feature Map**, typography delta inspection, local override history, and a project-grown proof corpus make font behavior inspectable at exact passages and outputs. | TYPE-001–005 |
| Prepress systems distinguish output intent, target profiles, PDF standards, bleeds/marks, preflight rules, packaging, separation preview, and scoped acceptance. [Adobe PDF export options](https://helpx.adobe.com/uk/indesign/using/pdf-options.html), [Adobe InDesign preflight/package](https://helpx.adobe.com/in/indesign/using/preflighting-files-handoff.html), [Acrobat Preflight](https://helpx.adobe.com/in/acrobat/using/analyzing-documents-preflight-tool-acrobat.html), [Acrobat print-production tools](https://helpx.adobe.com/acrobat/using/print-production-tools-overview-acrobat.html) | **Output Intent**, Preflight Profile, Package Closure, edge/safe-area mapping, channel separation, Proof Purpose, and Exception Ledger turn “final file” into a declared and reproducible delivery condition. | PRESS-001–007 |
| ICC color management relates source and destination profiles, rendering intents, output/reference viewing conditions, and proofing rather than promising identical device values. [ICC profile specifications/resources](https://www.color.org/profile.xalter), [ICC profile registry](https://registry.color.org/profile-library/exchange-space-profile), [Adobe color management](https://helpx.adobe.com/indesign/desktop/print/color-output-and-separations/use-color-management-when-printing.html) | **Color Appearance Contract**, gamut/transform difference map, Viewing-Condition Card, and Transform Receipt make a visual translation's target and compromises explicit. | COLOR-001–004 |
| Photographic collections distinguish negatives/captures, prints, contact context, preservation masters, service derivatives, published crops, and material condition. [Library of Congress photographic technique](https://www.loc.gov/pictures/collection/agc/technique.html), [LoC master/service derivatives](https://www.loc.gov/collections/bain/about-this-collection/technical-information/), [LoC contact sheets and published crops](https://www.loc.gov/collections/look-magazine/articles-and-essays/ordering-copies/), [LoC photograph care](https://www.loc.gov/preservation/care/photo.html) | **Capture-to-Public Image Chain**, crop/retouch ledger, contact selects, adjustment stack, surrogate receipt, and condition card preserve how visual evidence and expression changed. | IMAGE-001–006 |
| Digitization quality management records the source object, capture chain, targets/measurement where used, master and derivatives, processing, compression, resolution, and known limitations. [US National Archives digital-imaging quality guide](https://www.archives.gov/files/records-mgmt/policy/digitization-quality-mgmt-guide.pdf) | **Capture Quality and Surrogate Receipt** ties a digital image to the object/capture and to its preservation, working, and public roles without letting technical numbers certify authenticity or meaning. | IMAGE-004, IMAGE-005 |

## Candidate mechanics and interactions

### Type in actual use

- **TYPE-001 Actual-Text Feature Map:** select a live output and inspect the font build, language/script system, OpenType substitutions, ligatures, positioning, Arabic marks, punctuation, and fallbacks actually used by that text.
- **TYPE-002 Typography Delta Inspector:** LANG-013/019/020 + CRAFT-024 + CORE-019 own the conditions, difference evidence, and reproof route. Change font version, fallback, feature, variable axis, renderer, or language tag and reveal changed glyphs, lines, widths, collisions, crops, and affected outputs. It reports difference, never quality.
- **TYPE-003 Optical Condition Profile:** a Katib synthesis extending CRAFT-005 Fit Room + Output Theatre rather than a competing preview system. Declare intended reading size, physical/viewport size, distance, contrast, line length, motion/scrolling, substrate, language, and direction; compare the same semantic work under real conditions.
- **TYPE-004 Typographic Override Ledger:** attach a manual kern, alternate, no-break, custom fallback, feature choice, or language-specific form to exact text and target condition with reason and review/expiry trigger.
- **TYPE-005 Typographic Proof Corpus:** build a living set of real project names, diacritics, URLs, numerals, parentheticals, mixed scripts, headlines, captions, and stress cases; run it against a candidate font/render package without claiming complete language coverage.

### Editorial production and preflight

- **PRESS-001 Output Intent Card:** CORE-004 + CRAFT-003 + COMIC-019 + Output Theatre remain the owners of format, representation, panels, and rehearsal. Destination/device, substrate/media, color space/profile, PDF or package standard, trim/bleed/marks, imposition, recipient, and expected accessible representation define what the deliverable is intended to be.
- **PRESS-002 Preflight Profile Contract:** choose a target profile for source/package closure, font embedding, linked assets, language representation, accessibility components, color, resolution, output intent, safe areas, and prohibited hidden material. Passing proves only these declared checks.
- **PRESS-003 Package Closure Manifest:** enumerate source assets, links, font files and permissions, profiles/configuration, generated files, licenses, checks, recipient, and return route without leaking restricted materials.
- **PRESS-004 Edge, Trim, and Safe-Area Risk Map:** a Katib synthesis carrying the prepress risk-map interaction into destination rehearsal. Overlay print trim/bleed, platform crop, thumbnail, caption-safe, video-safe, and readable zones; pin exact elements at risk while admitting that platforms and devices can still vary.
- **PRESS-005 Channel Separation Inspector:** reveal text, image, color/separation, transparency, caption, audio, link, metadata, disclosure, and language channels; show which were flattened, hidden, omitted, or transformed downstream.
- **PRESS-006 Proof Purpose and Acceptance Record:** identify a copy, layout, language, accessibility, color, technical, press, or recipient-access proof and accept/decline only named criteria and known exceptions. It accepts against criteria; CHAIN-003 separately records the send/receipt/altered/inaccessible event and its witness. They link but neither proves the other.
- **PRESS-007 Preflight Exception Ledger:** let a nonconforming condition move for one package with reason, authority, recipient awareness, expiry, affected outputs, and reproof trigger; never let it silently become the default.

### Color as a conditioned transformation

- **COLOR-001 Color Appearance Contract:** source space/profile, target condition, rendering intent, viewing condition, media, permitted conversion, and owner of the color decision make the visual intention explicit.
- **COLOR-002 Gamut and Transform Difference Map:** show elements likely to shift, clip, flatten, or transform along source -> profile -> intent -> target and preserve what actually changed. Out-of-gamut is a condition, not automatically an error.
- **COLOR-003 Viewing-Condition Card:** CRAFT-022 + ARCHIVE-006 + Witness Cabinet own encounter, capture context, and witness. Record device/profile/calibration state where known, ambient condition, media, time, and whether evidence is a soft simulation, hard proof, or actual release observation.
- **COLOR-004 Color Transform Receipt:** capture input/output profiles, rendering intent, tool/version, source asset, destination, derivative, and affected instances without claiming artistic or perceptual equivalence.

### Images from capture to public witness

- **IMAGE-001 Capture-to-Public Image Chain:** FILM-003/004/005 + ARCHIVE-003/004 + COMIC-014 own takes, logs, captures, source derivatives, and visual variants. Navigate those through contact context, selected frame, crop, adjustments, master derivative, service surrogate, placed treatment, published instance, and observed witness.
- **IMAGE-002 Frame, Crop, and Retouch Ledger:** compare full frame and every use; reveal aspect/rotation, masked/removed areas, tonal/color adjustment, retouch/composite status, output uses, and rationale. Disclosure depends on material consequence, not moral panic about editing.
- **IMAGE-003 Contact Context / Selects Ledger:** review neighbours, alternates, held/rejected selections, rights, notes, and publication state in a light-table surface; move from a public image back to the context that shaped selection.
- **IMAGE-004 Visual Adjustment Stack:** preserve crop, exposure, contrast, white balance, local masks, retouch, composite, sharpening, and compression as ordered, scoped transforms. Katib carries provenance; it does not become a photo editor.
- **IMAGE-005 Capture Quality and Surrogate Receipt:** identify source object/capture, capture chain, targets or measurements, master/service/working role, compression/resolution, known clipping/color limits, and access purpose.
- **IMAGE-006 Image Condition and Material Card:** record known material, condition, handling/display restrictions, preferred surrogate, and unavailable detail; never infer chemistry or conservation condition from a casual thumbnail.

## Katib-native compound systems

### Conditioned Output Chain

```text
semantic work and source assets
  -> target condition and representation rules
  -> exact typography / image / color / layout transforms
  -> preflight profile and package closure
  -> purpose-specific proof
  -> scoped acceptance or declared exception
  -> delivered output
  -> observed public or physical witness
```

This is the serious version of destination preview. It spans social mockups, Arabic typography, web rendering, PDF, publication, presentation, screen, print, and live venue output without pretending one proof covers every condition.

### Image Witness Chain

```text
capture / negative / original
  -> contact context and selection
  -> crop + adjustment / retouch ledger
  -> master derivative / service proxy
  -> placed treatment
  -> published instance
  -> observed witness, correction, or withdrawal
```

This is especially valuable for documentary work, journalism, archival recovery, social media, and any work where framing changes what viewers believe.

### Typography in Reality

```text
actual project text
  + language/script declaration
  + font build and licensing state
  + feature and fallback behavior
  + optical reading conditions
  + target renderer
  -> shaping / layout proof
  -> typography delta inspection
  -> release witness
```

This extends the Arabic Production Lab into a general multilingual production system without diluting its Arabic-first depth.

### Production Proofing Lab

A distinct future room is justified because it has its own objects, operations, and stopping point: target conditions, preflight profiles, package/channel closure, proofs, exceptions, scoped acceptance, and reproof after meaningful change. It owns no manuscript, identity, archive, or output truth; it composes those projections for high-consequence delivery.

## Deliberate non-retentions

- No font editor, glyph drawing, kerning editor, foundry build system, photo editor, RAW processor, Lightroom catalogue, Photoshop clone, color grader, or print RIP.
- No automatic “best crop,” “best color,” “most readable font,” “safe PDF,” or “press-ready” verdict.
- No universal color-fidelity, typography-quality, or preflight-readiness score.
- No preflight auto-fix that mutates a release package without a visible transaction, output scope, and readback.
- Soft proof, screenshot, test print, recipient proof, and actual public instance remain different evidence.
- No promise to reproduce every viewer's device, paper, lighting, perception, or platform behavior.

---

# 4. Structured analysis, public coordination, traceability, and reconciliation

## Main finding

The useful import is a discipline of **state the question, expose the evidence and uncertainty, keep the live operation legible, trace the deliverable, reconcile observed reality against intent, and preserve unresolved differences**.

It must remain a creative/public-work system. Katib should reject surveillance, threat scoring, command-chain aesthetics, incident ranks, forced agreement, and enterprise accounting software.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| ODNI analytic standards distinguish observations/information, assumptions, judgments, uncertainty, alternative explanations, contrary information, indicators that would change a judgment, and changes from prior analysis. [ODNI ICD 203](https://www.dni.gov/files/documents/ICD/ICD-203.pdf) | **Key-Judgment Dossier**, Evidence-Condition Card, Independent Challenge Round, and Question-to-Evidence Coverage Map make one consequential judgment inspectable without importing intelligence authority or scores. Katib adapts that discipline to bounded source scope and privacy controls; those are product requirements, not borrowed intelligence authority. | INTEL-001–004 |
| FEMA coordination materials distinguish a common operating picture, essential information, current organization/authority, resources/capabilities, explicit transfer of responsibility, and coordinated outreach/communication with media and the public. [FEMA ICS reference guide](https://training.fema.gov/emiweb/is/icsresource/assets/ics_training_reference_guide.pdf), [FEMA transfer of command](https://emilms.fema.gov/is_0200c/content/297.html), [FEMA resource management](https://www.fema.gov/sites/default/files/documents/nims-guideline-resource-management-preparedness.pdf), [USFA/FEMA command and coordination](https://www.usfa.fema.gov/a-z/nims/command-and-coordination.html) | **Essential-Facts Strip**, Responsibility Transfer Receipt, and Capability Availability Card adapt the operational mechanics. **Public Statement Alignment Board** is Katib synthesis informed by the public-communication responsibility; it does not import an incident command structure. | COORD-001–004 |
| EPCIS represents event-level visibility around objects and transformations and distinguishes aggregation/association from transformation. [GS1 EPCIS](https://www.gs1.org/standards/epcis), [GS1 EPCIS implementation guideline](https://www.gs1.org/standards/epcis-and-cbv-implementation-guideline/current-standardd) | **Handling/Transfer/Receipt Event**, Assembly-versus-Transformation distinction, Recipient Delivery Witness, and Mixed-Rights Assembly Register trace objects and packages without treating custody as ownership, authenticity, permission, or human tracking. | CHAIN-001–004 |
| Treasury reconciliation guidance requires parties to inspect differences, communicate, identify causes, agree or preserve dispute, document resolution, and update records after a decision. GAO criticizes forced-balance adjustments that hide rather than research differences. [Treasury Appendix 9](https://tfx.treasury.gov/media/56/download?inline=), [GAO accounting adjustments](https://www.gao.gov/products/gao-20-96) | **Release Reality Reconciliation**, Open Difference Register, obligation receipt, and optional independent witness compare intended/approved/packaged/delivered/observed states without forcing them to match. | RECON-001–004 |

## Candidate mechanics and interactions

### Analysis without intelligence cosplay

- **INTEL-001 Key-Judgment Dossier:** select a public claim, interpretation, or release decision and inspect the judgment, observations, inference steps, uncertainty basis, alternatives, counterexamples, indicators that would change it, prior frame, and exact dependent outputs.
- **INTEL-002 Evidence-Condition Card:** expose origin, event/knowledge clocks, acquisition method, transformations, excerpt/crop boundaries, access limits, and unknowns. Evidence condition never becomes a permanent source/person credibility rating.
- **INTEL-003 Independent Challenge Round:** give an authorized second reader or agent the bounded question and permitted source scope without the first conclusion; later compare overlap, difference, and unresolved claims without adversarial theatre.
- **INTEL-004 Question-to-Evidence Coverage Map:** show the questions a decision depends on, evidence held, permissible evidence sought, unknowns, and where further collection is forbidden, invasive, or disproportionate.

### Coordination without emergency command

- **COORD-001 Essential-Facts Strip:** one role-filtered live strip holds active baseline, public state, authority, next timed event, open anomaly, affected destinations, fallback, and outward voice; every fact opens to provenance and absent facts remain absent.
- **COORD-002 Responsibility Transfer Receipt:** outgoing and incoming operators agree on baseline, current facts, pending authority, anomalies, fallback, next action, and public voice. Operational responsibility moves; authority does not silently move with it.
- **COORD-003 Public Statement Alignment Board:** compare one live claim/correction across official statement, language forms, destination copies, disclosures, source/reply links, and observed public instances without suppressing internal disagreement.
- **COORD-004 Capability Availability Card:** declare whether needed roles, interpretation, venue, platform access, renderer, rights clearance, accessibility route, and fallback assets are available/reserved/constrained/unavailable for one operation—never track a person beyond what they deliberately declare.

### Traceability as creative provenance

- **CHAIN-001 Handling, Transfer, and Receipt Event:** ROOM-019 / CORE-018 own deliverable identity and STATE-003 owns event history. For protected sources, artwork, physical editions, and packages, record received/held/transformed/sent/received-back/retired, exact objects, condition, roles, access conditions, and witness. Control may be partial, shared, or unknown; “held” implies neither exclusive possession, transfer of rights, nor continuity of access.
- **CHAIN-002 Assembly versus Transformation Distinction:** state whether components remain independently addressable in a collection/package/exhibition/campaign or are consumed into a transformed result; preserve suitable input/output identity and reversibility.
- **CHAIN-003 Recipient Delivery Witness:** sender identifies exact package, recipient, and access route; receiver or authorized observation records received, inaccessible, altered, incomplete, or accepted-with-exception. No tracking pixels or assumed failure when no witness exists.
- **CHAIN-004 Mixed-Rights Assembly Register:** show every incorporated passage/image/translation/performance, its permission/attribution/territory/time obligations, and every package/public instance that carries it.

### Reconciliation without accounting software

- **RECON-001 Release Reality Reconciliation:** line up intended, approved, packaged, scheduled, delivered, and observed states; each variance carries evidence, scope, legitimate-or-problematic interpretation, proposed response, authority, and disposition.
- **RECON-002 Open Difference Register:** unresolved mismatch becomes an object with expected/observed values, evidence, scope, accountable owner, permissible interim state, review/expiry, and closure/reopening history. It reaches MISSION-008 only when live containment, workaround, or repair is needed; legitimate unresolved variation does not become an anomaly. There is no “clear all.”
- **RECON-003 Rights/Use Obligation Completion Receipt:** PUB-015 owns fulfillment state and STATE-009 scopes applicability. Distinguish obligation created, reporting/attribution/delivery due, evidence supplied, accepted, disputed, waived, or impossible and link it to exact uses and applicability.
- **RECON-004 Independent Reconciliation Witness:** on an owner-selected consequential release, a separately scoped reviewer records confirm, difference, or unable-to-determine against the supplied evidence. MISSION-014 independently confirms a consequential external action's observed result; RECON-004 reviews the declared reconciliation record. They can occur together, but neither subsumes the other.

## Katib-native compound extensions

### Bounded Deliverable Chain

```text
source / right / access condition
  -> transformation or assembly
  -> package baseline
  -> send and recipient witness
  -> public / recipient observation
  -> reconciliation and open differences
  -> correction, return, or archive
```

This extends Production Packet and Deliverables; it does not create another delivery system.

### Accountable Public Operations Loop

```text
key judgment and bounded evidence
  -> essential facts, authority, and available capability
  -> public statement and release
  -> observed reality
  -> open difference
  -> correction, adaptation, or debrief
```

This is an extension across the Public Operation System, Public Truth Network, and Evidence-to-Continuity Cycle, not a competing command system.

No new room is warranted: Public Event Console, Off-Nominal Studio, Evidence Room, Deliverables, Rights, and Public Life already own the relevant objects.

## Deliberate non-retentions

- No threat score, source/person trust score, social-graph monitoring, behavioral/location tracking, collection quota, or ambient evidence gathering.
- No incident rank, command chain, mandatory check-in/out, war-room aesthetic, or treatment of creative disagreement as emergency.
- No automatic risk, confidence, readiness, or health score; no automatic publish, withdraw, escalate, or exception-clearing decision.
- No ERP, inventory, payroll, invoicing, payment-processing, or financial-close product.
- Custody does not prove authenticity, authorship, ownership, consent, or license.
- Delivery telemetry does not prove receipt, usability, understanding, agreement, or safety.
