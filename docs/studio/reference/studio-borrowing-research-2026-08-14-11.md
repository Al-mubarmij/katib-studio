# Studio borrowing research — 2026-08-14, pass 11

## Status

This is research support for [`../STUDIO-IDEA-ATLAS.md`](../STUDIO-IDEA-ATLAS.md), not an approved feature plan, ADR, or implementation instruction. It records five bounded candidates without turning any of them into a mandatory workflow, new Room, scoring system, specialist execution engine, or public monitoring layer.

## Sources and bounded findings

### Embodied surrogates and transfer limits

- The V&A’s [architectural-model conservation perspective](https://www.vam.ac.uk/blog/projects/architectural-models-a-conservation-perspective) treats models as material objects with their own conservation conditions, not transparent stand-ins for a building.
- The V&A’s [exhibition-model account](https://www.vam.ac.uk/blog/sketch-product/designing-postmodernism-part-2-model) and the Art Institute of Chicago’s [Barbara Kruger exhibition account](https://www.artic.edu/articles/940/building-an-exhibition-with-barbara-kruger-five-perspectives-from-five-collaborators) describe models, mockups, and tests as situated design and exhibition work.
- The Smithsonian American Art Museum’s [conservation and exhibition-planning programme](https://americanart.si.edu/art/conservation/programs/2015-conservation-and-exhibition-planning) links material investigation to exhibition planning.

**Source fact:** models, mockups, and samples can be meaningful material records and planning instruments, with conditions and limits of their own. **Katib inference:** `CRAFT-038` should carry what a surrogate represents, omits, distorts, and can or cannot transfer into a full work, site, access route, or public output. It is never a specialist modelling, simulation, fabrication, safety, or audience-prediction engine.

### Inquiry commitments and later deviations

- OSF’s [registration guidance](https://help.osf.io/article/330-welcome-to-registrations) describes a registration as a record of research plans, updates, and results, with public and embargoed forms.
- OSF’s [update and withdrawal guidance](https://help.osf.io/article/113-advanced-actions-registrations) documents later registration updates and withdrawal while retaining a visible record of the prior registration state.

**Source fact:** a study plan can be fixed at a chosen moment and later changes can be recorded without rewriting that prior record. **Katib inference:** `KNOW-025` is an optional, possibly private, inquiry commitment plus an attributed deviation route. It must make divergence visible without treating it as failure, dishonesty, or weaker work.

### Description, redescription, and public access

- The National Archives’ [archival-description framework](https://www.archives.gov/research/catalog/lcdrg/archival-materials) links description to creators, hierarchy, context, and access points.
- NARA’s [reparative-description principles](https://aotus.blogs.archives.gov/2022/01/18/guiding-principles-for-reparative-description/) address review and updating of harmful legacy description.

**Source fact:** archival description is a contextual access layer that can be reviewed and revised. **Katib inference:** `LIB-041` must retain a received or historic description as a situated witness while allowing a distinct, attributed current-access description, warning, or revised heading. Neither wording is automatically neutral, complete, or community-authorized.

### Public-interest publishing relationships

- The Society of Professional Journalists’ [Code of Ethics](https://www.spj.org/spj-code-of-ethics/) calls for disclosure of unavoidable conflicts and independence from improper interests.

**Source fact:** material conflicts and interests may need disclosure in public-interest journalism. **Katib inference:** `PUB-025` records only the appropriate public statement of commissioning, funding, hosting, distribution, material access, restrictions, and decision rights. Disclosure gives a reader conditions, not a verdict of independence, neutrality, legality, truth, or absence of influence.

### Translator responsibility and consultation

- The International Federation of Translators’ [Translator’s Charter](https://library.fit-ift.org/public/Resources/Documents/FIT_Translators_Charter_1994.pdf) frames translation as the responsibility of the translator.

**Source fact:** translation is a responsible professional act rather than a simple substitution of strings. **Katib inference:** `LEX-048` makes translation-specific questions, consultations, and decisions traceable across exact source and target anchors. A source author, editor, termbase, tool, or consultant may clarify or advise; none silently becomes the target expression or proves equivalence.

### Digital scan: deliberately no new candidate

- [OpenUSD’s glossary](https://openusd.org/release/glossary.html) describes a scene-description ecosystem; Katib already confines specialist scene execution to external-studio handoff and return.
- [Houdini TOPs](https://www.sidefx.com/docs/houdini/tops/index.html) documents task-graph processing; Katib already has declared operations, bounded agent runs, execution manifests, and returned evidence rather than a production scheduler.
- [OpenTimelineIO](https://opentimelineio.readthedocs.io/en/latest/) provides an interchange model for editorial timelines; Katib already has `ENG-034–036`, `FILM-008/009`, and semantic loss/reconciliation boundaries.
- [Jupyter Notebook documentation](https://jupyter-notebook.readthedocs.io/en/stable/notebook.html) documents notebook work; Katib already has reproducible method cards, inquiry records, controlled reactive material, and preservation/replay routes without becoming a notebook runtime.

These are useful external precedents, but none justifies a duplicate scene graph, task manager, NLE timeline, notebook runtime, or generic code-cell surface in the atlas.

## Candidate and compound decisions

| Candidate or chain | Decision | Room decision |
|---|---|---|
| CRAFT-038 Embodied Surrogate and Transfer-Limit Card | New bounded relation across models, samples, mockups, stand-ins, and proxies. | Model Shop, Fit, Grand Pin-Up, Rehearsal, and Output Theatre; no room. |
| KNOW-025 Inquiry Commitment and Deviation Witness | Optional plan/deviation relation across research, investigation, and declared creative inquiry. | Evidence, Archive, and Public Life; no room. |
| LIB-041 Description Witness and Reparative Relation Ledger | Extends finding aids and discovery without replacing archive witnesses or community protocol. | Collection and Discovery, Context and Testimony, and Archive; no room. |
| PUB-025 Editorial Relationship and Material-Access Disclosure | Extends the Public Truth Network’s public context layer. | Public Life and Threshold Assembly; no room. |
| LEX-048 Translator Query, Consultation, and Decision Ledger | Extends the Translation Memory and Terminology Workshop. | Translation Room; no room. |
| CMP-088 Inquiry Commitment and Living-Deviation Chain | Commitment -> materials/method -> result -> deviation/update -> disclosed or restricted edition/archive record. | Cross-room chain, not a room. |
| CMP-089 Description Stewardship and Access Chain | Received/historic description -> description witness -> current access layer -> any permitted consultation -> discovery/public access projection -> retained archive witness. | Cross-room chain, not a room. |

## Guardrails

The supporting sources do not justify a surrogate-as-proof claim, research-rigor score, neutral-description claim, editorial-independence badge, translation-equivalence claim, automatic cultural consultation, public monitoring, or new specialist execution engine. Those are explicit rejections in the atlas, not postponed product work.
