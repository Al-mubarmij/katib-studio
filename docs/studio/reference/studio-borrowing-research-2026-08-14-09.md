# Studio borrowing research — Pass 9

_Created 2026-08-14. Planning reference only; it does not approve or schedule a feature._

## Question

After the first eight borrowing passes, which mature practices still expose important missing work rather than more panels or specialist-tool imitation?

## Result

This pass finds five connected frontiers:

1. authored indexes, notes, glossaries, bibliographies, and other reader apparatus;
2. signed-language expression, accountable access adaptations, and evidence-bearing figures;
3. semantic round trips with external studios, exact moving-media annotations, portable provenance, and changing public routes;
4. performance documentation as a secondary encounter;
5. directing and scenography as attributed, negotiable interpretation.

Only the first frontier justifies a new room. The others should become cross-room modes, contracts, and witnesses inside the rooms that already own language, evidence, rehearsal, delivery, rights, output, and public life.

## 1. Authored indexes and reader apparatus

### Source facts

| Source | Source fact | Katib transfer |
|---|---|---|
| [American Society for Indexing evaluation checklist](https://asindexing.org/index-evaluation-checklist/) | An index is neither an outline nor a concordance. It selects useful reader-facing topics and uses headings, subheadings, locators, double postings, and `see` / `see also` references. | Indexing is an authored interpretation and navigation practice over exact passages, not automatic token extraction. |
| [TEI index entry](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-index.html) and [TEI Lite index generation](https://tei-c.org/release/doc/tei-p5-exemplars/html/tei_lite.doc.html) | Entries can mark exact spans, nest terms, and feed more than one named index. | Keep entry concepts, nested access paths, index families, source anchors, and generated destination locators distinct. |
| [W3C Digital Publishing ARIA](https://www.w3.org/TR/dpub-aria-1.1/) | Indexes, glossaries, bibliographies, notes, note references, backlinks, and page lists have distinct publication semantics. | Apparatus components retain their type, attachment, authorship, accessible navigation, and return path instead of becoming generic annotations. |
| [EPUB 3.3](https://www.w3.org/TR/epub-33/) | Digital publications may expose index entries, subentries, locators, ranges, cross-references, notes, and legends as structured navigation. | One semantic entry can project to page, location, time, scene, or another destination-specific locator without treating pagination as identity. |
| [Unicode Collation Algorithm](https://www.unicode.org/reports/tr10/) and [CLDR collation charts](https://www.unicode.org/cldr/charts/48/collation/index.html) | Collation is versioned and tailorable for language/locale; sort keys are not reversible source text. | Arabic and multilingual indexes declare display heading, access headings, language, collation profile/version, and exceptions while preserving exact original forms. |
| [TEI note](https://www.tei-c.org/release/doc/tei-p5-doc/en/html/ref-note.html) and [TEI gloss](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-gloss.html) | Notes may differ by place, hand, responsibility, and attachment; glosses can link to exact terms. | Authorial, editorial, translator, source, and public notes remain attributed layers related to—but outside—the manuscript stream. |

### Candidates

- `LIB-033` Index Purpose and Audience Charter.
- `LIB-034` Authored Concept Entry and Cross-Reference Network.
- `LIB-035` Edition-Aware Locator Projection.
- `LIB-036` Multilingual Access-Heading and Collation Profile.
- `LIB-037` Reader Apparatus Layer Contract.
- `LIB-038` Apparatus Navigation and Locator Witness.
- `ROOM-039` Index and Reader Apparatus Studio.
- `CMP-071` Authored Index and Reader Apparatus Chain.

The room clears the test because its end-to-end job—interpret a work for a named readership, author navigational concepts, resolve access headings and cross-references, project locators into an edition, and proof the resulting apparatus—is not owned by Corpus Search, Collection Discovery, Layout, or Output Theatre.

## 2. Signed language, access adaptations, and evidence figures

### Source facts

| Source | Source fact | Katib transfer |
|---|---|---|
| [W3C sign-language guidance](https://www.w3.org/WAI/media/av/sign-languages/) | Signed languages are distinct visual languages, vary by place and community, require skilled people, and depend on usable framing and visibility. Current avatars are not an adequate default substitute. | A signed expression can be source, authored rendition, interpretation, or public route. Keep signer/interpreter roles, language/variety, framing, channels, rights, and encounter evidence explicit. |
| [W3C Making Content Usable](https://www.w3.org/TR/coga-usable/) | Clear language, structure, explanations, and user involvement provide cognitive and learning support beyond baseline conformance. | Create accountable support expressions with stated purpose, changes, omissions, return routes, and drift—never one universally easy canonical version. |
| [W3C alternative content for complex information](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o7p02-alternative-content/) | Complex visual information may need structured or extended alternatives rather than one short text alternative. | A figure carries a visual reading route, structured data/table companion, summary or long description, and exact relationship among them. |
| [Local Contexts Labels](https://localcontexts.org/labels/about-the-labels/) | Communities create and govern their own protocol and provenance labels; an institution cannot speak in their voice. | Katib may carry a permitted partner-authored protocol and route consultation or change, but never issue cultural authority or convert it to a generic license badge. |

### Candidates

- `LANG-023–026`: Signed Expression Witness; Signed Encounter and Framing Contract; Signed Rendition / Interpretation Package; Independent Signed/Spoken/Text Channel Relation.
- `TRUST-020–022`: Accessible Adaptation Contract; Support Layer and Return Route; Adaptation Drift Witness.
- `KNOW-021–023`: Figure Evidence and Encoding Contract; Figure Reading and Equivalent Data Companion; Figure Revision and Interpretation Witness.
- `FIELD-025–026`: Community Protocol Applicability Card; Protocol Change, Consultation, and Return Packet.
- `CMP-076–079`: Signed-Language Production Mode; Accountable Adaptation Route; Evidence-Bearing Explanatory Figure; Partner-Governed Knowledge Route.

No new rooms: signed language must travel through Translation, Stage, Rehearsal, Fit, and Output Theatre rather than being isolated; access adaptation already spans Translation, Fit, and Output; figures span Evidence, Map, Production Proofing, and Output; community authority must stay outside Katib and route through Context/Testimony and Rights/Custody.

## 3. External round trips, moving-media anchors, credentials, and routes

### Source facts

| Source | Source fact | Katib transfer |
|---|---|---|
| [OpenTimelineIO](https://github.com/AcademySoftwareFoundation/OpenTimelineIO) | Media interchange uses versioned adapters; some formats are lossless within their model while others lose or carry opaque information. | Every external interchange names profile, version, field mapping, unsupported/dropped/opaque states, outbound basis, returned artifact, and reconciliation. |
| [W3C Web Annotation Data Model](https://www.w3.org/TR/annotation-model/) and [Media Fragments](https://www.w3.org/TR/media-frags/) | An annotation relates a body to a target through selectors and state; media fragments can address time, space, and track. | Bind a note, claim, translation, or correction to a source revision plus temporal, spatial, and track selectors, then expose stale, ambiguous, detached, or proposed re-anchors after transformation. |
| [C2PA 2.4 specification](https://spec.c2pa.org/specifications/specifications/2.4/specs/C2PA_Specification.html) and [harms guidance](https://spec.c2pa.org/specifications/specifications/2.4/security/Harms_Modelling.html) | Content credentials bind manifests and assertions to exact assets and support validation; a valid credential does not make content true, and absence is not evidence of deception. | Treat a credential as an external portable provenance envelope with validation receipt, coverage, signer assertions, stripping history, and explicit non-claims. A transformed asset needs a new externally issued credential; the prior asset may be named as an ingredient, but its credential never becomes valid for changed bytes. |
| [RFC 8288 Web Linking](https://www.rfc-editor.org/info/rfc8288/) and [RFC 7089 Memento](https://datatracker.ietf.org/doc/html/rfc7089) | A link has context, relation, target, and optional attributes; a resource may have time-specific prior representations. | Public links, embeds, downloads, and actions become typed time-bounded routes with observed resolution, interaction/disclosure effect, historical reference where permitted, fallback, and recheck policy. |

### Candidates

- `ENG-034–036`: External Interchange Profile; Semantic Mapping, Opaque, and Loss Ledger; Return Reconciliation and Round-Trip Witness.
- `FILM-025–026`: Compound Media Selector Address; Selector Condition and Re-anchor Ledger.
- `CHAIN-005–006`: External Credential Boundary Receipt; Authorized Credential Action and Validation Receipt.
- `PUB-022–023`: Typed External Route Contract; Target Observation and Historical Fallback Witness.
- `CMP-072–075`: Interchange Boundary Packet; Moving-Region Witness; Portable Provenance Boundary; Route Stewardship Packet.

No new rooms: these operate across Deliverables, Live Workbench, Source, Dailies, Inspector, Rights/Custody, Archive, Publishing, and Output Theatre.

## 4. Performance documentation as a secondary encounter

### Source facts

| Source | Source fact | Katib transfer |
|---|---|---|
| [MoMA on documenting and recreating performance](https://www.moma.org/explore/inside_out/2010/02/01/documentation-diaries-re-creating-the-performance/) | Re-performance can draw on artist memory and documentation, and care is cross-disciplinary. | Documentation is a purpose-bound treatment and future question, not an archival master or authority to recreate. |
| [Smithsonian Time-Based Media](https://tbma.si.edu/) | Acquisition, documentation, installation, display, and preservation of performance and time-based work are linked challenges. | Preserve capture conditions, witness position, blind spots, deliberate absence, later encounter routes, restrictions, and uncertainty together. |

### Candidates

- `PERF-029` Documentation Treatment Charter.
- `PERF-030` Witness Position and Deliberate Absence Card.
- `PERF-031` Documentary Encounter Route.
- `CMP-080` Secondary Encounter and Witnessing Loop.

No room: this is a mode across Rehearsal, Witness Cabinet, Archive, Output Theatre, and Rights/Custody.

## 5. Attributed direction and scenography

### Source facts

| Source | Source fact | Katib transfer |
|---|---|---|
| [UC Irvine Scenic and Projection Design](https://www.arts.uci.edu/drama/programs/mfa/design/scene) | Scenic design is a collaborative process of discovery with directors and performers; choices create and recontextualize the world of a work through spatial composition, material exploration, image, light, and surface. No single choice is inherently correct. | Treat direction and scenography as versioned cross-disciplinary proposals linked to beats, materials, space, sound, light, image, and transformations, with separate adoption by accountable owners. |

### Candidates

- `DRAM-002` Directorial Proposition.
- `DRAM-003` Playable Beat and Rehearsal Reading.
- `SPATIAL-029` Scenographic Proposition Layer.
- `SPATIAL-030` Scenic Element Transformation Ledger.
- `CMP-081` Attributed Direction and Scenographic Realization Chain.

No room: directing already traverses Compose, Shape, Rehearsal, and Stage; scenography traverses Projection, Grand Pin-Up, Stage, and Live/Site Realization. A coordination packet is only a view over existing Production Packet, turnover, and spatial owners.

## Development consequences

If adopted, development should follow dependency rather than novelty:

1. finish exact semantic anchors, Arabic-correct normalization/offset mapping, identities, editions, time/space selectors, authority, and recoverable history;
2. add authored cross-room contracts and witnesses that use those foundations;
3. add the Index and Reader Apparatus room as a saved environment over exact entries, locators, language profiles, layout, proof, and output;
4. connect external interchange, signed expression, access adaptations, figures, documentation treatments, direction, and scenography to History, comparison, handoff, and target proof;
5. preserve external/public observations, corrections, withdrawal, staleness, and future reuse without converting them into hidden truth or authority.

This sequence protects the full destination. It does not redefine the first implementable dependency as the product.
