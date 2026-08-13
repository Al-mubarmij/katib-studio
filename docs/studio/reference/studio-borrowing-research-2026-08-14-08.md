# Studio borrowing research — Pass 8

_Created 2026-08-14. Planning reference only; it does not approve or schedule a feature._

## Question

Which mature practices from poetry and recitation, nonlinear editing, and Arabic calligraphic work expose a real missing capability in Katib rather than a decorative panel or a specialist tool clone?

## Result

This pass finds three durable gaps:

1. Katib can hold prose, structure, performance, and language evidence, but it cannot yet preserve the authored relationship among poetic lineation, plural prosodic readings, sound returns, and recitation.
2. Timeline can place material, but it does not yet name how a sequence edit affects source intervals, placements, neighbours, gaps, linked channels, or synchronized witnesses.
3. Arabic Production and Lettering can test shaping and reading geometry, but they do not model exact logical text beside an authored calligraphic composition, its optional construction evidence, and a specialist return.

The first and third gaps justify specialist rooms. The second belongs in the shared Timeline, Inspector, Dailies, and History surfaces; it does not justify an Editing Room.

## Sources and transferable lessons

### Poetry, prosody, music, and recitation

| Source | Source fact | Katib transfer |
|---|---|---|
| [TEI metrical attributes](https://www.tei-c.org/release/doc/tei-p5-doc/en/html/ref-att.metrical.html) and [verse line](https://www.tei-c.org/release/doc/tei-p5-doc/en/html/ref-l.html) | Conventional meter, realized scansion, rhyme, verse line, completeness, and enjambment can be represented separately; user-defined notation requires documentation. | Keep authored lineation separate from display wrapping. Store more than one attributed prosodic reading and declare its notation and method. |
| [Academy of American Poets — How to Read a Poem](https://poets.org/text/how-read-poem-0) | Lineation works with grammar, sound, movement, breath, and typography and admits more than one reading. | A line is authored structure, not a responsive-layout accident or a single prescribed performance. |
| [Arabic diacritization ambiguity research, ACL Anthology](https://aclanthology.org/2021.findings-emnlp.317/) | Omitted Arabic diacritics can leave pronunciation and meaning ambiguous. | Arabic scansion must retain the vocalization or pronunciation witness, variety, method, alternatives, and uncertainty. |
| [BASRAH Arabic meter-recognition research](https://www.cambridge.org/core/journals/natural-language-engineering/article/abs/basrah-an-automatic-system-to-identify-the-meter-of-arabic-poetry/A6626118518BA9A265C41B80C7E5DCBE), [MetRec dataset](https://www.sciencedirect.com/science/article/pii/S2352340920313792), and [aruudy](https://github.com/kariminf/aruudy) | Computational meter recognition, normalization, prosodic writing, and feet analysis are possible. | Tool output is one attributed candidate reading mapped back to exact original text, never the source, the only reading, or a quality verdict. |
| [W3C Speech Synthesis Markup Language](https://www.w3.org/TR/speech-synthesis/) | A score can specify breaks, rate, pitch, and prosodic contour, while rendering remains processor-dependent. | A recitation score describes a proposed reading; synthetic rendering and a human performance remain separate witnesses. |
| [Music Encoding Initiative analytical markup](https://music-encoding.org/guidelines/v5/content/analysisharm.html) | Analytical relations depend on a declared analytical method. | Motif, form, and function remain attributed readings rather than hidden universal classifications. |
| [Open Music Theory — foundational concepts](https://viva.pressbooks.pub/openmusictheory/chapter/foundational-concepts/) and [species counterpoint](https://open-musictheory.github.io/docs/voice-leading-and-model-composition/species-intro/) | Motives may recur and transform; counterpoint concerns relationships among independent lines. | Track named motif families across media. Do not add a second parts or polyphony model where existing parts, tracks, and montage already suffice. |
| [LilyPond — writing parts](https://lilypond.org/doc/v2.25/Documentation/notation/writing-parts.html) and [music21 reduction](https://music21.org/music21docs/moduleReference/moduleAnalysisReduction.html) | Parts and reductions can be derived while a source score remains separately available. | Use existing treatment, part, and loss relationships; do not turn Katib into notation software or a reduction engine. |

### Relationship-preserving nonlinear editing

| Source | Source fact | Katib transfer |
|---|---|---|
| [Adobe slip edits](https://helpx.adobe.com/premiere/desktop/edit-projects/trim-clips/perform-slip-edits.html), [slide edits](https://helpx.adobe.com/ca/premiere/desktop/edit-projects/trim-clips/perform-slide-edits.html), [rolling edits](https://helpx.adobe.com/premiere/desktop/edit-projects/trim-clips/perform-rolling-edits.html), and [ripple edits](https://helpx.adobe.com/premiere/desktop/edit-projects/trim-clips/perform-ripple-edits.html) | These operations deliberately preserve different relationships: placement, duration, shared boundary, or downstream continuity. | A Timeline action must name its effect contract, affected placements, held relationships, gap policy, preview, and counter-operation. |
| [Adobe J- and L-cuts](https://helpx.adobe.com/au/premiere/desktop/edit-projects/trim-clips/perform-j-cuts-and-l-cuts.html) | Audio and visual transitions can occur at different boundaries. | Spoken, visual, caption, language, disclosure, and accessibility channels may transition separately under an explicit link policy. |
| [Adobe sync lock](https://helpx.adobe.com/premiere/desktop/edit-projects/change-clip-sequence/sync-lock-to-prevent-changes.html) | A sequence edit can preserve or disturb synchronized tracks depending on declared participation. | Preview which linked members move, remain, detach, collide, or become unknown before the operation is adopted. |
| [Apple Final Cut Pro trim reference](https://support.apple.com/en-mide/guide/final-cut-pro/ver1632d3c8/mac) and [multicam introduction](https://support.apple.com/guide/final-cut-pro/intro-to-multicam-editing-ver23c76439/mac) | Source media, timeline placement, angle choice, and synchronization are distinct concerns. | Preserve source witnesses while placements and chosen views change; sync is a stated basis with offsets and uncertainty, not proof of a common event. |
| [Adobe multi-camera source sequence](https://helpx.adobe.com/ca/premiere/desktop/edit-projects/set-up-multi-camera-sequences-for-editing/create-a-multi-camera-source-sequence.html) | Sources can be grouped by timecode, audio, markers, or explicit offsets, with gaps and imperfect matches. | A synchronized witness group retains each source, sync basis, offset, drift, correction witness, and unresolved mismatch. |

### Drawing, lettering, Arabic calligraphy, and accessible text

| Source | Source fact | Katib transfer |
|---|---|---|
| [Unicode Bidirectional Algorithm](https://www.unicode.org/reports/tr9/) and [Unicode character model](https://unicode.org/reports/tr17/) | Logical character order and displayed glyph order are related but not identical; characters and glyphs are not one-to-one. | When a mark asserts linguistic text, exact searchable text and the graphic treatment remain separately addressable and never overwrite one another; a non-lexical mark must not be assigned invented text. |
| [W3C Arabic and Persian Layout Requirements](https://www.w3.org/TR/alreq/) | Arabic joining, kashida, grouping, and calligraphic layout are contextual and preference-sensitive. The document is guidance, not a conformance standard. | A word or phrase may be an indivisible visual composition while its underlying text remains addressable; recomposition is explicit when conditions change. |
| [The Met — board for ruling paper](https://www.metmuseum.org/art/collection/search/452420) | Manuscript ruling can be preparatory work made through different techniques. | Guides and underdrawing are optional supplied stages, not facts inferred from the final mark. |
| [Library of Congress calligraphy collection](https://www.loc.gov/collections/selections-of-arabic-persian-and-ottoman-calligraphy/about-this-collection/) and [Persian-tradition calligraphers](https://www.loc.gov/collections/selections-of-arabic-persian-and-ottoman-calligraphy/articles-and-essays/calligraphers-of-the-persian-tradition/) | Arabic, Persian, and Ottoman practices are plural; practice sheets can also become works. | Style, guide, proportion, practice, privacy, and promotion remain chosen and attributed rather than an authenticity ladder. |
| [W3C Images Tutorial](https://www.w3.org/WAI/tutorials/images/) and [Images of Text guidance](https://www.w3.org/WAI/WCAG22/Understanding/images-of-text) | Where visual text is essential, an equivalent text alternative is still needed. | Every readable mark treatment can carry a searchable/access companion and visual description without pretending the companion is the artwork. |
| [IIIF Presentation API](https://iiif.io/api/presentation/3.0/) and [TEI primary-source representation](https://tei-c.org/release/doc/tei-p5-doc/en/html/PH.html) | A source surface or region can be related to annotation or transcription without becoming the same object. | Bind exact text anchors to regions and graphic assets through declared relationships rather than OCR replacement. |

## Adopt into the atlas as candidates

### Poetry and recitation

- `LEX-046` Lineation and Reflow Contract.
- `LEX-047` Plural Prosodic Reading Set, including declared Arabic `ʿarūḍ` and `qāfiya` profiles where applicable.
- `AUDIO-007` Sound-Return Network.
- `PERF-028` Recitation Score and Breath/Pause Layer.
- `CORE-021` Motif Family and Transformation Ledger.
- `ROOM-037` Poetry, Prosody, and Recitation Studio.
- `CMP-069` Poetry, Prosody, and Recitation Chain.

### Timeline editing

- `ANIM-016` Sequence Edit Effect Contract.
- `ANIM-017` Staggered Channel Transition Contract.
- `PERF-027` Synchronized Witness Group.
- `CMP-068` Relationship-Preserving Sequence Edit Loop.

### Calligraphic text and mark-making

- `MARK-001` Text–Mark Companion Contract.
- `MARK-002` Calligraphic Composition Unit.
- `MARK-003` Guide and Proportion Charter.
- `MARK-004` Construction / Commitment Witness.
- `MARK-005` Counterform and Field Study.
- `ROOM-038` Calligraphic Mark-Making Studio.
- `CMP-070` Calligraphic Text–Mark Chain.

## Extend instead of duplicating

- Match-frame navigation belongs to existing source/placement navigation and cross-probing.
- Nested or compound sequences belong to existing assemblies, reuse coupling, and scoped working sets.
- Conform belongs to the existing Score / Instance / Conform and output-reconciliation systems.
- Independent voices, score/parts, polyphony, reduction, and orchestration extend existing parts, tracks, montage, treatment, and loss systems.
- A calligraphic comparison mode belongs in Grand Pin-Up; guide/underdrawing distinctions extend the Production Plate Stack; specialist exchange extends the External Studio Treaty.
- Arabic Production continues to own shaping and renderer diagnosis. Lettering continues to own embedded visual text and reading geometry. The new mark layer owns neither.

## Explicitly do not build from these borrowings

- No poetry score, rhyme checker, universal meter taxonomy, or automatic “better poem” verdict.
- No notation editor or digital audio workstation.
- No separate Editing Room and no specialist nonlinear editor clone.
- No font editor, vector-path editor, calligraphy canvas, tracing score, or “authentic style” certificate.
- No inferred ductus, hand, tool, training lineage, intention, or process history from a final mark.
- No sync, rhyme, similarity, recurrence, proportion, or formal label used as proof of identity, meaning, merit, consent, authority, or public effect.

## Room decisions

### Poetry, Prosody, and Recitation Studio — yes

Its job is to study and compose the formal, sonic, and spoken life of an exact expression. It starts with text, lineation, language/pronunciation evidence, traditions, permissions, and performances. It stops at an addressable annotated reading, a rehearsal packet, or an explicit unresolved/protected state. Shape, Corpus, Rehearsal, and Stage do not own this whole loop.

### Calligraphic Mark-Making Studio — yes

Its job is to develop and compare text–mark treatments, prepare specialist packages, and reconcile returned artwork with logical text or an explicit non-lexical state, access companions, and target proofs. Receipt and contract validation do not adopt a return; that remains a separate named-authority decision. The room stops at a declared treatment package, a returned artifact with known limits, or a no-adoption outcome. It owns no paths, glyphs, fonts, shaping truth, inferred process, or public-release authority.

### Editing Room — no

Sequence-edit mechanics are shared operations on Timeline placements and linked channels. Their results already belong in Inspector, Dailies, History, and output/conform views. A separate room would duplicate the work rather than create a new end-to-end job.

## Development consequences

When adopted, these systems should be built in dependency order:

1. exact text/source identities, stable anchors, text–mark or declared non-lexical relationships, temporal coordinates, placement links, and offset mapping;
2. the shared instruments: lineation, plural reading, sound-return, motif, sequence-effect preview, staggered channels, sync groups, composition units, and optional guides;
3. the Poetry and Calligraphic rooms as saved arrangements of those shared instruments;
4. History, comparison, external handoff, target proof, accessibility companion, and archive relationships;
5. output previews and observed witnesses under real destination conditions.

This order is a dependency map, not permission to shrink the destination into a demo or to treat the first working layer as the product.
