# Studio Borrowing Research — 2026-08-13, Pass 2

_Supporting research for [`../STUDIO-IDEA-ATLAS.md`](../STUDIO-IDEA-ATLAS.md). Exploratory reference, not build authority._

## Scope

This pass examines four disciplines not yet represented deeply in the atlas:

- cartography, atlases, wayfinding, and navigation;
- archaeology, ethnographic recording, and oral history;
- library cataloguing, archival description, and reader discovery;
- clinical reasoning, handoff, surgical operations, and continuity of care.

The research retains only mechanisms that add a useful object, relationship, operation, or room to Katib. It merges overlaps into existing atlas owners and rejects professional metaphors that would medicalize, militarize, bureaucratize, or falsely certify creative work.

No item in this file is approved or scheduled. Every corresponding atlas candidate remains `UNDECIDED` until an explicit owner disposition is recorded.

---

# 1. Cartography, atlases, wayfinding, and navigation

## Main finding

The strongest cartographic idea is a hard truth about every output: **a useful representation preserves some properties and distorts others**.

A short post, carousel, translation, map of a long work, summary, visual adaptation, or accessible rendition is not a smaller neutral copy. It selects, omits, simplifies, classifies, aggregates, displaces, or exaggerates. Katib should make those operations authorable and inspectable.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| USGS explains that every flat projection misrepresents the Earth and that a projection may preserve direction, distance, area, or shape—but never all simultaneously. [USGS projection overview](https://www.usgs.gov/faqs/how-are-different-map-projections-used), [USGS Map Projections](https://pubs.usgs.gov/gip/70047422/report.pdf) | **Projection Disclosure** names which properties a representation preserves, privileges, generalizes, or distorts. This extends the Transformation Contract rather than creating a second output model. | MAP-001, MAP-024 |
| OGC map APIs require explicit scale, extent, display size, orientation, layers, style, and coordinate-reference-system parameters. [OGC API Maps](https://docs.ogc.org/is/20-058/20-058.html), [OGC API Features CRS](https://docs.ogc.org/is/17-069r3/17-069r3.html) | **Reference Frame Card**, Frame Transformation, and reproducible Render Catalog. Story time, source order, publication time, reader encounter, public time, and literal place are different coordinate frames. | MAP-002, MAP-003, MAP-018 |
| Generalization reduces detail for a particular scale by selecting/omitting, simplifying, classifying, aggregating, displacing, or exaggerating while preserving important characteristics. [USGS Generalization](https://www.usgs.gov/centers/cegis/science/science-topics/generalization), [USGS generalisation operators](https://www.usgs.gov/publications/generalisation-operators), [Ordnance Survey VectorMap guide](https://www.ordnancesurvey.co.uk/documents/product-support/user-guide/os-vectormap-district-product-guide.pdf) | **Semantic Generalization Ladder** and Scale/Visibility Profile. A work has deliberately authored representations at corpus, project, work, sequence, passage, token, and glyph scales. | MAP-004, MAP-005 |
| USGS multi-scale work records when features are visible at each target scale; OGC recommends scale-dependent symbology. [USGS VisibilityFilter](https://pubs.usgs.gov/publication/70173994), [OGC scaling and symbology](https://docs.ogc.org/is/20-058/20-058.html) | An object may disappear, aggregate, change depiction, or receive an enlarged symbolic form at a scale without losing semantic identity. | MAP-005, MAP-026 |
| OGC distinguishes geometry from topology and explicitly models connectivity, adjacency, containment, accessibility, nodes, edges, and layered spaces. [OGC IndoorGML](https://docs.ogc.org/is/22-045r5/22-045r5.html), [OGC topology reference](https://docs.ogc.org/orm/03-040/03-040.pdf) | **Topology / Geometry separation** lets a relationship survive re-layout. A visual arrangement can change without changing what connects, contains, precedes, or permits passage. | MAP-006 |
| OGC map/tile systems separate feature data, thematic layers, scale, graphical style, coordinate frame, and geographic fragment. [OGC WMTS overview](https://docs.ogc.org/wp/18-004r1/18-004r1.html), [OGC Maps API](https://docs.ogc.org/is/20-058/20-058.html) | **Thematic Layer Stack** and Feature/Representation separation: sources, relationships, interpretations, rights, language, public condition, and styles remain independently owned. | MAP-007, MAP-026 |
| Library of Congress map-reading guidance emphasizes title, creator, purpose, date, orientation, legend, scale, source, and projection when understanding a map. [Library of Congress map analysis](https://www.loc.gov/classroom-materials/maps-from-the-world-digital-library/) | **Legend Contract** and **Map-reading Critique Card** for any internal projection or public output. | MAP-008, MAP-025 |
| Cartographic records can describe bounding coverage and interior areas not covered. [LoC MARC cartographic data](https://www.loc.gov/marc/bibliographic/bd034.html) | **Coverage Footprint and Interior Gaps** distinguishes surveyed scope, known gaps, and outside-scope territory. | MAP-009, MAP-012 |
| Multi-sheet map sets use stable sheet systems and standardized symbols across extremely large collections. [LoC Multi-Sheet Map Sets](https://guides.loc.gov/maps-illustrated-guide/multi-sheet-maps) | **Sheet Index and Edge Match** divides a huge work/corpus into addressable sheets with overlap and continuation without losing whole-atlas navigation. | MAP-010 |
| IMO voyage planning separates appraisal, whole-route planning, execution, and continuous monitoring. [IMO Resolution A.893(21)](https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/AssemblyDocuments/A.893%2821%29.pdf) | Keep intended route, actual track, and current fix distinct; route criteria and changing conditions extend Public Operation rather than duplicating it. | MAP-013, MAP-014, MAP-029 |
| NOAA electronic charts use base cells plus sequential update cells; sufficiently extensive accumulated change produces a new base edition. Critical and routine corrections remain distinguishable. [NOAA Chart Updates](https://nauticalcharts.noaa.gov/charts/chart-updates.html), [NOAA ENC dates](https://charts.noaa.gov/ENCs/ENCDates.html) | **Notice to Editions**, Base/Update Cell model, Currency Stamp, and Charted-through Record. A correction applies to a named base and exact objects; later notices can remain visibly unapplied. | MAP-015–017, MAP-028 |
| NOAA custom-chart catalogs preserve output parameters and can report whether underlying data has changed since export. [NOAA Custom Charts](https://www.nauticalcharts.noaa.gov/charts/noaa-custom-charts.html) | **Render Catalog** saves scope, scale, layers, frame, style, language, device/page, and destination, then reveals staleness. | MAP-018 |
| Maritime pilots contribute local knowledge and language while the master and bridge team retain responsibility; structured information exchange continues during pilotage. [IMO Pilotage](https://www.imo.org/en/ourwork/safety/pages/pilotage.aspx), [UK port marine guidance](https://www.gov.uk/government/publications/a-guide-to-good-practice-on-port-marine-operations/a-guide-to-good-practice-on-port-and-marine-facilities) | **Local Context Pilot** and **Owner / Pilot Exchange** for adaptation into a community, language, territory, venue, or platform. This is only an operational analogy: community protocol, consent, and custody can limit the owner's mandate and are not subordinate “advice.” | MAP-019, MAP-020, FIELD-013 |

## Concrete interactions

- **Projection Disclosure:** choose a representation and declare preserved properties, deliberate distortions, omitted properties, applicable scale, and unacceptable distortions. Output Theatre shows the disclosure beside the preview.
- **Generalization Ladder:** place the same semantic object on several scale rows; select the operation used at each transition; cross-probe every depiction to the same identity; inspect cumulative loss.
- **Reference frames:** switch between story, source, publication, encounter, public, and geographic coordinates; transformations show method and uncertainty instead of silently realigning objects.
- **Topology:** move visual objects without changing relationships, or edit adjacency/connectivity/containment directly and let layouts respond.
- **Coverage:** draw or derive the exact scope of a search, corpus, source, translation, or test; name known holes and outside-scope continuations.
- **Sheet index:** open one part of a huge archive, see neighboring sheets, follow edge continuations, and reconcile a relationship that crosses a sheet boundary.
- **Edition notices:** issue an exact correction delta, state applicability and urgency, inspect which bases/instances have applied it, and deliberately declare a new base when deltas no longer describe the work honestly.
- **Local Context Pilot:** invite a named expert into one bounded route/venue/language overlay; exchange local conditions and work limitations; keep advice, decision, and accountable authority distinct.

## Katib synthesis, not source-proven mechanics

- **Semantic Generalization Ladder** applies cartographic operators to creative representations; cartographic sources do not prescribe this product.
- **Projection Disclosure** generalizes projection trade-offs into output ethics and authorship.
- **Narrative Atlas** (MAP-027) combines multi-scale representations, frames, routes, coverage, public instances, corrections, and unknown territory.
- **Local Context Pilot** is a collaboration model inspired by pilotage, not a claim that local cultural expertise behaves like maritime navigation.
- **Katib-native supporting instruments:** Context Inset (MAP-011), Base/Update Cell (MAP-016), Currency Stamp (MAP-017), Landmark Network (MAP-021), Viewshed/Knowledge Horizon (MAP-022), Uncertainty Envelope (MAP-023), and multilingual Place Gazetteer (MAP-030) synthesize or merge the sourced mechanics above; their exact product shape is not prescribed by the sources.

## Boundaries

- No representation is neutral, but not every output needs an academic disclosure screen; use progressive disclosure.
- “Scale” is context/detail level, not a value ranking.
- Selection and exaggeration remain authorial operations, not automatic summarization.
- A reference-frame transform cannot eliminate interpretation or uncertainty.
- Route optimization never determines the best story or audience experience.
- Critical/routine correction is a declared public-consequence distinction, not a system-generated severity score.
- Local expertise never becomes decorative endorsement, extracted cultural authority, or automatic consent. Local/community protocol can constrain use outside the work owner's mandate.
- Katib must not imitate nautical-chart or cockpit visuals.

---

# 2. Archaeology, field context, ethnography, and oral history

## Main finding

The most transferable principle is: **extraction creates obligations**. Once a passage, sample, testimony, image, or artifact is removed from its setting, the studio should preserve what surrounded it, which selection shaped it, what was excluded or destroyed, who can govern later use, and which conclusions remain interpretation.

This strengthens existing Source, Materials, History, Rights, Archive, and Interpretation systems. Katib should not decorate ordinary editing with archaeological language.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| Archaeological context includes spatial, chronological, social, cultural, and associative relationships; removal without recording destroys meaning-bearing information. [US National Park Service: archaeological context](https://www.nps.gov/articles/000/what-is-archeological-context.htm) | **Context Envelope** carries the source witness, address/timecode, adjacent material, question, participants, acquisition conditions, and selection reason; “return to source setting” restores the surviving context. | FIELD-001 |
| Archaeological practice distinguishes provenience—the precise place an item was found—from provenance or custody history. [NPS archaeology glossary](https://www.nps.gov/subjects/archeology/glossary.htm) | **Source Position Triad** separates observed occurrence, proposed origin, and custody route, then delegates each axis to its canonical owner. An exact location is not permission; legitimate custody is not evidence of origin. | FIELD-002, FIELD-008 |
| A Harris matrix represents direct stratigraphic relations and keeps relative sequence distinct from absolute dating. [Historic England recording manual](https://historicengland.org.uk/content/docs/research/historic-england-archaeological-recording-manual-2018), [Historic England: The Matrix](https://historicengland.org.uk/whats-new/research/back-issues/the-matrix-using-archaeological-stratigraphic-data/) | **Relative Sequence Graph** supports only direct earlier/later/unknown sequence in its transitive family. Replacement, reuse, overlay, equivalence, identity, and derivation stay as separately typed relations with their own inference rules. | FIELD-003 |
| Field recording uses stable context/sample identifiers and keeps notes, maps, photographs, finds, and samples connected to the context in which they were recorded. Primary records can also carry dated, attributed updates. [NPS project steps](https://home.nps.gov/articles/000/what-are-the-steps-of-an-archeological-project.htm), [Historic England recording manual](https://historicengland.org.uk/content/docs/research/historic-england-archaeological-recording-manual-2018), [CIfA primary record](https://archaeologists.net/work/toolkits/finds-recording/primary-record) | **Field Context Unit** gives a research visit, interview, observation, consultation, rehearsal investigation, or gathering session a stable object with conditions, observations, media, uncertainty, later interpretation, and correctable observation history. It links to canonical permission state rather than owning it. | FIELD-004 |
| Finds recording groups material by context and can record material not collected or later deselected. [Chartered Institute for Archaeologists: primary record](https://archaeologists.net/work/toolkits/finds-recording/primary-record) | **Assemblage** records why a deliberately created set belongs together, how membership changed, and typed absences such as not collected, deselected, inaccessible, refused, off-record, lost, failed extraction, or not processed. | FIELD-005, FIELD-009, FIELD-015 |
| Sampling strategies have different limits and preserve context IDs, selection method, uncollected material, deselection, and residue. [Historic England: Environmental Archaeology](https://historicengland.org.uk/images-books/publications/environmental-archaeology-3rd/heag327a-environmental-archaeology/), [CIfA primary record](https://archaeologists.net/work/toolkits/finds-recording/primary-record) | **Sample and Residue Ledger** connects a subset to its population, question, method, quantities selected/consumed/retained, exclusions, destination, transformations, result, downstream uses, and residue. A receipt never certifies representativeness. | FIELD-006 |
| Excavation is destructive; records and curated collections make later reinterpretation possible after original context is disturbed. [NPS project steps](https://home.nps.gov/articles/000/what-are-the-steps-of-an-archeological-project.htm), [Historic England: The Matrix](https://historicengland.org.uk/whats-new/research/back-issues/the-matrix-using-archaeological-stratigraphic-data/) | **Irreversible Transformation Record** preserves pre-state, method, purpose, operator, loss, evidence, and possible recovery only for genuinely destructive operations. | FIELD-007 |
| Material can be reused, displaced, or redeposited; current location is not automatically its original source. [NPS: how archaeological sites are made](https://home.nps.gov/articles/000/how-are-archeological-sites-made.htm) | Distinguish an observed **occurrence** from one or more evidence-backed **proposed origins**. The earliest known file or most visible publication does not silently become “the source.” | FIELD-008 |
| Recovery is conditioned by survival, visibility, access, disturbance, and sampling; not recovered is not equivalent to absent. [Historic England: Environmental Archaeology](https://historicengland.org.uk/images-books/publications/environmental-archaeology-3rd/heag327a-environmental-archaeology/) | **Negative-Evidence Receipt** qualifies a zero-result with searched scope, access gaps, failed OCR/transcription, method, versions, and known disturbance. | FIELD-009 |
| Oral-history consent covers recording, review, preservation, access, and future use as an ongoing relationship that may be renegotiated. OHA also warns that legal process or open-record obligations may limit enforceability. [Oral History Association core principles](https://oralhistory.org/oha-core-principles/), [OHA best practices](https://oralhistory.org/best-practices/), [American Anthropological Association ethics code](https://americananthro.org/wp-content/uploads/ethicscode-2.pdf) | **Consent and Use Agreement Timeline** makes permissions granular, dated, and applicable to ranges/uses while recording promised restrictions, known enforceability limits, and the responsible determination. Embargo expiry triggers review, never automatic access or publication. | FIELD-010 |
| Oral-history guidance recommends narrator review and treats both human and automatic transcripts as fallible representations. [OHA ethics statement](https://oralhistory.org/oha-statement-on-ethics/), [OHA archiving manual](https://oralhistory.org/archives-principles-and-best-practices-complete-manual/) | **Interview Witness Set** preserves recording, transcript states, translation, excerpt, and summary separately; a **Narrator Review Round** records the actual reviewed packet and disposition of requests. | FIELD-011 |
| The interview is a shaped encounter; prompts, position, language, power, and agreements influence what is said, and narrators may refuse or stop recording. [OHA ethics statement](https://oralhistory.org/oha-statement-on-ethics/), [OHA best practices](https://oralhistory.org/best-practices/) | **Encounter Context** travels with testimony. **Off-record Boundary** stops capture; it records even the boundary's existence or timing only if the agreement permits, otherwise nothing. | FIELD-012 |
| Community-specific protocols can govern attribution, circulation, audience, seasonal or sacred use, and future research beyond ordinary copyright. Local Contexts makes communities the authority that customize/apply Labels; institutions use Notices for unresolved interests. [Local Contexts TK Labels](https://localcontexts.org/labels/traditional-knowledge-labels/), [Local Contexts FAQ](https://localcontexts.org/support/frequently-asked-questions/) | **Community Stewardship Mandate** can carry a community-issued or community-attested protocol; a repository cannot author one in the community's voice. | FIELD-013 |
| Library of Congress community-collection programs can support local stewardship and allow awardees to choose community copies; they do not establish a universal return requirement. [Library of Congress community collections notice](https://www.loc.gov/static/programs/of-the-people/collect-and-preserve/documents/030ADV23R0051-NOFO-Grants-to-Orgs-06292023.pdf) | A **Return Covenant** is Katib's reciprocity synthesis. It distinguishes providing a community copy, returning borrowed material, transferring custody, repatriation, and reciprocal deliverables; none automatically changes ownership. | FIELD-014 |
| Oral-history and anthropological ethics emphasize diverse voices, narrator perspective, subjectivity, power, continuing negotiation, and reciprocal obligation. [OHA best practices](https://oralhistory.org/best-practices/), [AAA ethics code](https://americananthro.org/wp-content/uploads/ethicscode-2.pdf) | **Plural Testimony Map** aligns accounts without synthesizing a composite narrator; **Reflexive Method Layer** lets interpretations carry the researcher's evolving method and position. | FIELD-015, FIELD-016 |

## Concrete interactions

- **Copy with context:** copy an exact passage, crop, or transcript range; carry its Context Envelope; inspect the selection beside what was immediately outside it; return to the protected witness.
- **Create context unit:** record time/place if deliberately supplied, participants, language, conditions, applicable agreement, media, observations, and uncertainty. Closing preserves the original observation layer while allowing dated, attributed corrections or superseding observations and later interpretation.
- **Build an assemblage:** select a corpus or research packet, state its membership rule, preserve excluded/expected/unavailable material, and watch downstream samples remain connected to the changing whole.
- **Declare a typed relation:** earlier/later/unknown belongs to the relative-sequence family; replacement, reuse, overlay, identity, and derivation are separate relation families. Katib can detect contradictions inside a valid family but never infer influence or carry transitivity across families.
- **Review testimony:** synchronize recording and transcript witnesses, choose which witness supports a quotation, attach comments to exact ranges, and retain unresolved or declined requests without overwriting the source.
- **Go off record:** stop recording and transcription; preserve boundary evidence only when the applicable agreement allows it, otherwise capture no trace.
- **Return or reciprocate:** choose the typed obligation—community copy, borrowed-material return, custody transfer, repatriation, or reciprocal deliverable—and track it without silently altering ownership.

## Katib synthesis, not source-proven mechanics

- **CMP-014 Context Recovery and Negotiated Testimony** is the canonical compound; Context Recovery (FIELD-017), Negotiated Testimony (FIELD-018), and Responsible Extraction (FIELD-019) are modes inside it, not competing systems.
- It combines context units, envelopes, the source-position triad, typed direct sequence, assemblages, quantities consumed and residue, typed absence, negative evidence, irreversible loss, witness/contributor roles, consent rounds, narrator review, encounter context, stewardship, return, and plural testimony.
- The creator can reconstruct how extraction changed meaning, braid conflicting testimony without a false composite narrator, compare recording/transcript/translation/public excerpt, stage forms under real agreement conditions, revisit an interpretation, and see what became inaccessible or unrecoverable.

## Boundaries

- No excavation metaphor or confirmation ritual for ordinary copying, cutting, and drafting.
- Relative sequence never proves authorship, influence, intention, or causation.
- Field context is created deliberately; no covert location capture, surveillance, or hidden recording.
- A documented sample is not necessarily representative, and a documented consent form is not necessarily ethically adequate.
- Narrator review does not alter the received recording or require approval of someone else's interpretation.
- No consensus score, composite narrator, bias score, psychological diagnosis, compulsory personal disclosure, or automatic community-authority determination.
- Software controls do not guarantee legal enforceability; record known limits and who supplied the determination.
- Community copies, borrowed-material return, custody transfer, repatriation, and reciprocal deliverables are never interchangeable.

---

# 3. Libraries, cataloguing, finding aids, and reader discovery

## Main finding

Katib needs a catalogue that can say both **“this work exists”** and **“this is how to reach, understand, use, and relate it”** even when a large back catalogue is only partly processed.

The important sequence is:

```text
received material
  -> import receipt
  -> collection-level doorway
  -> series and arrangement
  -> item/passage detail where useful
  -> authorities, vocabularies, relationships, and citations
  -> reader route, access condition, and retrieval
```

This is recoverability before exhaustive cataloguing, followed by progressive enrichment without destroying received order. Discovery must explain itself instead of hiding behind ranking.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| Encoded Archival Description supports a finding aid with collection identity, scope, origin, organization, access conditions, and hierarchical inventory rather than requiring item-level description first. [Library of Congress: EAD](https://www.loc.gov/ead/eadabout.html), [EAD creation guidance](https://www.loc.gov/ead/ag/agcre1.html) | **Collection Portrait**, **Description Ladder**, and **Recoverability Finding Aid** make material usable while lower levels remain visibly unprocessed. | LIB-001, LIB-002, LIB-005, LIB-017 |
| Archival description preserves provenance and original/received order while enabling intellectual arrangement and access. [Library of Congress archival description](https://www.loc.gov/librarians/archival-description/) | Keep **Received Order**, **Studio Arrangement**, and temporary **Discovery View** distinct; add Series Builder without creating a second project hierarchy. | LIB-003, LIB-006, LIB-028 |
| Accessioning records custody transfer, what arrived, and the minimum descriptive/control information needed to accept material. [US National Archives: accessioning](https://www.archives.gov/records-mgmt/accessioning) | **Import Receipt** records route, source, permissions, condition, failures, and unknowns separately from the work's authored history. In Katib it extends ARCHIVE-001 and the shipped bounded-import contract rather than creating another intake record. | LIB-004, LIB-005 |
| IFLA's Library Reference Model distinguishes finding, identifying, selecting, obtaining, and exploring resources. [IFLA LRM](https://repository.ifla.org/rest/api/core/bitstreams/7d23aa55-1f85-490f-b500-6170285585a6/content) | Search becomes an inspectable **Find / Identify / Inspect / Retrieve / Use** route and can preserve a Research Trail. | LIB-007, LIB-020, LIB-026 |
| Authority records manage entities independently from their variant names, titles, subjects, roles, and contextual forms. [Library of Congress Authorities](https://authorities.loc.gov/) | **Authority Workbench**, Nomen Cards, and match explanations make Arabic/Latin names, pseudonyms, historic forms, roles, and explicit non-equivalence governable. | LIB-008, LIB-009, LIB-011 |
| Controlled vocabularies distinguish subject terms from genre/form and maintain preferred, variant, broader, narrower, and related terms. [Library of Congress controlled vocabularies](https://www.loc.gov/librarians/controlled-vocabularies/) | **Vocabulary Garden** separates about/is/used-for, supports scoped local terminology, and makes term authority and status visible. | LIB-010, LIB-022, LIB-027 |
| Linked-data services provide stable identifiers and resolvable human labels; BIBFRAME distinguishes works, instances, authorities, holdings, annotations, and typed relations. [LoC Linked Data Service](https://www.loc.gov/apis/additional-apis/linked-data-service/), [BIBFRAME vocabulary conventions](https://www.loc.gov/bibframe/docs/vocab-conventions.html), [BIBFRAME overview](https://www.loc.gov/bibframe/docs/index.html) | **Identity Crosswalk**, catalogue annotation, existence/availability states, and relationship discovery enrich Katib's shared object graph without giving external databases authority to auto-merge it. Permission remains owned by Rights/Source Shield, and relationship truth by CORE-002. | LIB-012, LIB-013, LIB-024, LIB-025 |
| Classification and call numbers support both known-item retrieval and browsing meaningful neighbours. [LoC catalogue guidance](https://guides.loc.gov/catalog), [LoC classification research](https://www.loc.gov/aba/pcc/sca/classtgrpt.html) | **Shelf Browse**, human Work Addresses, and Known/Nearby/Unexpected modes turn stable relational adjacency into rediscovery without an engagement feed. | LIB-014, LIB-015, LIB-018, LIB-032 |
| Faceted catalogue views refine discovery across work, instance, authority, format, and other declared dimensions. [LoC BIBFRAME training](https://www.loc.gov/catworkshop/bibframe/Training/Bf2.0/2019/bf-2019-3.html) | **Facet Contract** exposes each facet's source, coverage, freshness, meaning, and exclusions so partial indexing does not masquerade as the whole archive. | LIB-016 |
| Finding-aid and reference services help readers search, access, use, and understand collections. [Library of Congress finding aids](https://findingaids.loc.gov/) | **Reference Desk** gives human and agent research a question, corpus, privacy/language boundary, time limit, and cited route through material actually inspected. | LIB-019, LIB-030 |
| MARC relationship designators preserve specific contributor roles instead of a generic creator link. [LoC relator vocabulary](https://www.loc.gov/marc/annmarcrdarelators.html) | **Contribution Role Discovery Projection** exposes the role distinctions owned by KNOW-014 rather than duplicating its ledger. | LIB-021 |
| Reappraisal and deaccession preserve records of removal, transfer, or destruction. [US National Archives guidance](https://www.archives.gov/files/foia/directives/nara1540.pdf) | **Appraisal and Departure Ledger** records departure while preserving the fact and consequences of former existence; it never weakens recoverable Trash. | LIB-023 |

## Concrete interactions

- **Open a finding aid:** move from corpus scope and known gaps into series, files, items, exact passages, uses, and related public outputs, with description depth visible at every step.
- **Import once:** select a project and format, receive an Import Receipt, isolate bad files, and gain a Recoverability Finding Aid even before deep indexing or hand cataloguing.
- **Change arrangement without rewriting history:** compare received order, studio series, and a temporary query view; move objects in one arrangement without changing the others.
- **Inspect why a result exists:** reveal exact/normalized/alias/authority/term/container/date/form/relation cause, coverage, availability, permission, and source state.
- **Browse the creative shelf:** move from a found object to neighbours in its container, series, time, language, form, entity, role, derivative lineage, research trail, or known-but-undescribed territory.
- **Use the Reference Desk:** commission a bounded human or agent route through declared holdings; get citations, rejected leads, coverage limits, and a reusable Research Trail.

## Katib synthesis, not source-proven mechanics

- **Living Finding Aid** (LIB-029) is the anti-burial system: a stable, improving map from receipt and received order through creative arrangement, access, relationships, and reuse.
- **Discovery Engine with Reasons** combines Arabic-correct concordance, authority/vocabulary identity, facets, relational shelves, availability, and inspectable match cause.
- **Nomen and Authority Garden** (LIB-031) adapts cataloguing authority work to multilingual creative identity without imposing one universal preferred name.
- **Creative Shelf** is a studio-memory interface, not a library simulation.
- **Citation Binding** extends the cited discovery tasks with Katib's own exact locator, excerpt, access-date, and citation-projection contract; the library source does not prescribe that full record.
- **Collection Development Map** is a Katib governance synthesis, not a feature derived from the cited controlled-vocabulary mechanism.
- **Existence / Availability / Permission panel** borrows bibliographic/holdings separation; its permission dimensions are Katib's Rights and Source Shield extension.
- **Assertion-level provenance** on Discovery Cards—supplier, evidence, scope, date, uncertainty, and review—is a Katib Evidence/Registrar requirement so imported or agent-created metadata never looks owner-authored or timeless.

## Merge boundaries

- No second identity graph, archive hierarchy, citation system, or project taxonomy.
- A controlled term is not evidence, and a formatted citation does not prove a claim, quotation, permission, or source stability.
- Received order, authorial arrangement, editorial treatment, and discovery views remain different facts.
- “Discovered” does not mean locally available, usable, permitted, or public.
- “Unexpected” is an explicit browse mode, never an opaque recommender or engagement mechanism.
- A lack of description never becomes a lack-of-value judgment.

---

# 4. Clinical reasoning, consequential handoff, and continuity

## Main finding

The transferable discipline is not medical diagnosis. It is how people preserve uncertainty, shared context, consent, recovery, and accountability when a situation is contested, a consequential action crosses roles, or continuity cannot mean exact restoration.

Most imports are instruments inside Evidence, Mission Operations, Public Life, Rights, Repair, and Archive—not a medicalized room or a second lifecycle.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| Diagnostic transitions are safer when a provisional account and its uncertainty travel explicitly instead of being inherited as settled fact. [AHRQ: diagnostic safety across transitions](https://www.ahrq.gov/diagnostic-safety/resources/issue-briefs/dxsafety-care-transitions2.html) | **Working Representation** states the current frame, established facts, inferences, uncertainty, possible reframing evidence, and next responsible action. | CLIN-001 |
| Interdisciplinary care planning makes different role contributions and continuing review visible. [Centers for Medicare & Medicaid Services](https://www.cms.gov/newsroom/fact-sheets/cms-adopts-inpatient-rehabilitation-facility-coverage-requirements) | **Evidence Conference** is a bounded Evidence Room instrument: MUSE-004 owns interpretations, LAW-008 decision/consent state, and TRUST-011/016 roles/authority. It records agreement and live disagreement rather than owning a meeting system or manufacturing consensus. | CLIN-002 |
| Diagnostic timeouts and calibration practices support deliberate reframing when uncertainty or risk is consequential. [AHRQ diagnostic timeout](https://www.ahrq.gov/patient-safety/resources/learning-lab/improving-safety-diagnosis-long-desc.html), [AHRQ Calibrate Dx](https://www.ahrq.gov/diagnostic-safety/tools/calibrate-dx.html) | **Critical Reframing Pause** names the assumption steering the action, a credible alternative, evidence that would distinguish them, and what must remain unresolved. | CLIN-003 |
| TeamSTEPPS uses handoff, check-back, repeat-back, closed-loop communication, structured debrief, assertive concern, and escalation when a safety concern is not acknowledged. [AHRQ TeamSTEPPS modules](https://www.ahrq.gov/teamstepps-program/resources/modules/index.html) | **Receiver-authored Handoff** requires the recipient's restatement and **Non-blaming Consequence Review** examines conditions and recovery. Katib additionally synthesizes a **Scoped Protective Hold** over MISSION-002/003/013, LAW-013, and TRUST-008; TeamSTEPPS does not prescribe that exact action-hold model. | CLIN-004, CLIN-010, CLIN-012 |
| The WHO surgical checklist creates shared pauses around identity, intended action, consent, risks, materials, and transition. [WHO Safe Surgery checklist resources](https://www.who.int/teams/integrated-health-services/patient-safety/research/safe-surgery/tool-and-resources) | **Scope-and-Authority Timeout** verifies exact object/output, action, mandate, rights/source constraints, and consequence before a genuinely consequential act. | CLIN-005 |
| Surgical counts reconcile a deliberately introduced active set before closure, with discrepancies kept visible and recovered through a defined route. [WHO Guidelines for Safe Surgery](https://iris.who.int/bitstream/10665/44185/1/9789241598552_eng.pdf) | **Closure Reconciliation** accounts for each declared quotation, caption, asset, translation, disclosure, notice, or temporary replacement as carried, attached, removed, returned, held, or unresolved. | CLIN-006 |
| Triage routes issues by time sensitivity and available capability into different response paths rather than treating every arrival identically. [AHRQ PSNet triage case](https://psnet.ahrq.gov/web-mm/emergent-triage-miss) | **Response Routing** gives Anomaly Workbench contain-now, next-operation, investigate/watch, and no-present-intervention lanes, each with owner, reason, review time, and escalation condition. | CLIN-007 |
| CANDOR promotes timely, thorough, just communication and resolution after unexpected harm rather than deny-and-defend behavior. [AHRQ CANDOR](https://www.ahrq.gov/patient-safety/settings/hospital/candor/index.html) | **Open Consequence Record** links public facts/status from PUB-018, containment from MISSION-008, disclosure limits from TRUST-008, and repair from CRAFT-025 into one privacy-aware case. | CLIN-008 |
| Person-centered interdisciplinary plans record current function, aims, supports, reassessment, and adaptation as conditions change. [AHRQ person-centered planning](https://integrationacademy.ahrq.gov/products/playbooks/moud-playbook/engage-patients/person-centered-care) | **Continuity and Adaptation Plan** translates that logic into the work's Significant Properties, retained capabilities, current limitations, chosen adaptation, support, reassessment, and witness. | CLIN-009 |

## Concrete interactions

- **Open a Working Representation:** view the current frame beside the evidence and interpretations it depends on; update it without rewriting prior frames or converting uncertainty into a score.
- **Convene an Evidence Conference:** invite only roles needed for one difficult matter, classify contributions, preserve unresolved disagreement, and close with a bounded action or next observation—not a general meeting note.
- **Hand off by restatement:** the receiver reconstructs the baseline, uncertainty, mandate, next event, and fallback; the console highlights differences before responsibility moves.
- **Reconcile the active set:** when a consequential action has a deliberately declared ingredient set, Production Packet shows each closure state. A missing active item cannot disappear because a final package was generated.
- **Apply a scoped hold:** a person in a declared role holds one named external action because a specific source, rights, identity, or public-integrity constraint is unresolved; the record carries evidence, review/expiry, override authority, and actual operation.
- **Route a consequence:** distinguish immediate containment, scheduled repair, watch/investigate, and justified non-intervention, each with a return time and escalation condition.
- **Preserve continuity:** after migration, rights withdrawal, correction, lost capability, or inaccessible rendition, identify what still functions, what does not, which adaptation is chosen, and what evidence will support later reassessment.

## Katib synthesis, not source-proven mechanics

The strongest compound is an **Evidence-to-Continuity Cycle** (CLIN-011):

```text
contested / harmed / changing work
  -> Working Representation
  -> [Evidence Conference when genuinely cross-disciplinary]
  -> bounded decision, uncertainty, authority, and action/handoff
  -> [Closure Reconciliation only for a declared active set]
  -> [public operation / Response Routing / Open Consequence Record where applicable]
  -> [non-blaming consequence review and Continuity Plan where needed]
  -> preserved witness and future encounter
```

It lets a work be challenged, partly corrected, constrained by rights, reinterpreted, or made accessible in another form while remaining intelligible as the same work with an honest history.

## Merge boundaries

- No patient, treatment, diagnosis, prognosis, sterile-field, rounds, chart, or rehabilitation language in Katib's user interface.
- Consent stays with TRUST-007/009 and living agreements; this pass adds no clinical consent system.
- Source labels stay with Passage Passports, Lined Work, and Source Shield; no specimen theatre.
- Huddles, briefings, handoffs, and debriefs stay in Mission Operations; only the receiver-restatement and evidence-conference mechanics are additive.
- No clinical severity scoring, automatic urgency, automatic root-cause claim, forced confession/disclosure, medical advice, legal advice, or claim that Katib detects cognitive bias.
- These mechanisms apply only to consequentially bounded work. Ordinary creative revision keeps direct manipulation and undo.
