# Studio Borrowing Research — 2026-08-13

_Supporting research for [`../STUDIO-IDEA-ATLAS.md`](../STUDIO-IDEA-ATLAS.md). Exploratory reference, not build authority._

## Purpose

This report asks what Katib can generalize from mature studios, IDEs, production systems, archives, and operational disciplines. It does not ask which isolated features look fashionable. It looks for durable working philosophies:

- what each discipline treats as a first-class object;
- how it separates source, working state, output, and observed result;
- how it navigates identity and consequence;
- how it rehearses alternatives and failure;
- how it handles multiple people, languages, media, and destinations;
- how it remembers what happened without flattening judgment into a score.

The candidate inventory, stable IDs, merge map, architecture implications, and rejections live in the atlas. This file holds the evidence trail and the detailed findings from the newest domain passes.

## Relationship to current Katib records

The research was cross-checked against:

- [`../product/CHARTER.md`](../product/CHARTER.md) — non-modal, writer-led, honest, local-first product law;
- [`../decisions/0013-studio-workspace-architecture.md`](../decisions/0013-studio-workspace-architecture.md) — current Compose container architecture;
- [`salvage.md`](salvage.md) — recovered historical ideas, including the previously thin comics page-grid item;
- [`../FEATURE-REGISTER.md`](../FEATURE-REGISTER.md) — durable current capability registry and accepted sequencing;
- [`../NOW.md`](../NOW.md) — current checkpoint and explicit stop boundary.

The main architectural finding is that ADR 0013 remains coherent for Compose but should not be stretched by accumulating tabs. **If the owner adopts the proposed room architecture**, a later ADR would need to add Studio Map -> Rooms -> Instruments while keeping Compose intact as one room.

No existing implementation, roadmap, Feature Register entry, ADR, or another session's dirty worktree was changed by this research.

## Evidence posture

- Primary and official sources are preferred for mechanics and terminology.
- A source proves that the source discipline uses a mechanism; it does not prove Katib should copy it.
- Katib translations are product judgments and are labelled as such in the atlas.
- Older standards can remain useful when they define a still-relevant mechanism; current status is linked where available.
- Visual metaphors are never the recommendation. The recommendation is the underlying object model or operating behavior.

---

# 1. IDEs and programming environments

## Transferable philosophy

An IDE understands stable objects and relationships beneath the visible text. That permits navigation, structural search, refactoring, provisional evaluation, history traversal, and safe consequence previews. Katib's equivalent objects are passages, sources, identities, claims, terms, promises, cues, assemblies, outputs, and public instances.

## Strong source mechanics

| Source | Mechanic carried into the atlas |
|---|---|
| [IntelliJ structural search and replace](https://www.jetbrains.com/help/idea/structural-search-and-replace.html) | Search and transform by structure rather than literal text. |
| [IntelliJ Find tool window](https://www.jetbrains.com/help/idea/find-tool-window.html) | Grouped usages with navigation and context. |
| [IntelliJ Rename refactoring](https://www.jetbrains.com/help/idea/rename-refactorings.html) | One identity-aware change across declared usages. |
| [IntelliJ Change Signature](https://www.jetbrains.com/help/idea/change-signature.html) | Change a contract and adapt dependent usages. |
| [IntelliJ Safe Delete](https://www.jetbrains.com/help/idea/safe-delete.html) | Preview dependencies before retirement. |
| [IntelliJ Extract Method](https://www.jetbrains.com/help/idea/extract-method.html) | Extract and reuse a coherent substructure. |
| [VS Code editing and Peek](https://code.visualstudio.com/docs/editing/editingevolved) | In-context definition/reference inspection without losing the current desk. |
| [VS Code refactoring](https://code.visualstudio.com/docs/editing/refactoring) | Contextual semantic actions separated from raw editing. |
| [Git bisect](https://git-scm.com/docs/git-bisect) | Locate the first version where a chosen condition changed. |
| [Git cherry-pick](https://git-scm.com/docs/git-cherry-pick) | Transplant one coherent change without copying an entire branch. |
| [Git worktree](https://git-scm.com/docs/git-worktree.html) | Parallel working contexts against shared history. |
| [Git revert](https://git-scm.com/docs/git-revert) | Counter-change that preserves history. |
| [IntelliJ Local History](https://www.jetbrains.com/help/idea/local-history.html) | Recover local working states distinct from named project versions. |
| [GNU Emacs registers](https://www.gnu.org/software/emacs/manual/html_node/emacs/Registers.html) | Named temporary compartments for text, positions, layouts, and interruptions. |
| [GNU Emacs keyboard macros](https://www.gnu.org/software/emacs/manual/html_node/emacs/Keyboard-Macros.html) | Demonstrate a deterministic action sequence and repeat it deliberately. |
| [Clojure REPL introduction](https://clojure.org/guides/repl/introduction) | Evaluate and inspect a live system interactively rather than relying on detached chat. |

## Katib conclusion

The strongest IDE import is a Semantic Transformation Bench: Living-object Inspector, definition/usage/projection navigation, structural queries, semantic refactoring, demonstrate-once recipes, change transplant, Creative Bisect, scratch compartments, and a Live Workbench. The strict boundary is that Katib may preserve declared structure and identity; it must not claim to preserve literary meaning automatically.

---

# 2. Architecture and studio critique

## Transferable philosophy

Architecture never assumes one drawing contains the building. Plans, sections, elevations, details, models, overlays, issue sets, and field records are coordinated projections. It also treats alternatives, circulation, thresholds, critical joints, critique, and post-occupancy evidence as design work.

## Strong source mechanics

| Source | Mechanic carried into the atlas |
|---|---|
| [Princeton School of Architecture studio culture](https://soa.princeton.edu/content/studio-culture) | Iterative studio work, dialogue, critique, and multiple forms of representation. |
| [RIBA Plan of Work](https://www.architecture.com/-/media/524df30343e846b5995e03bfa1fc067f.pdf) | Staged information, responsibilities, design development, handover, and use. |
| [UNC Charlotte studio teaching](https://teaching.charlotte.edu/services-programs/teaching-guides/lecture-studio-and-large-classes/studio-teaching) | Desk critique and studio pedagogy as distinct from one final review. |
| [AIA architectural programming primer](https://content.aia.org/sites/default/files/2017-03/EPC_Programming_1A.pdf) | Brief/program, goals, facts, concepts, needs, and relationships before design resolution. |
| [NPS cultural landscape planning](https://www.nps.gov/subjects/culturallandscapes/planning.htm) | Context, significance, treatment, change, use, and long-term stewardship. |

## Katib conclusion

The core translation is a Studio of Projections: Work Plan, Meaning Section, Public Face, Context Plan, Encounter Perspective, Critical-joint Detail, Trace Light Table, semantic Scale Ladder, Model Shop, Scheme District, Grand Pin-Up, Desk Crit, and Afterlife Studio. These are views and rooms over the same work, not copies of the manuscript.

---

# 3. Film, post-production, broadcast, and performance

## Transferable philosophy

Film and broadcast separate source from sequence, proxy from original, preview from program, temp from final, score from performance, plan from as-run, and captured take from canonical work. They make handoffs and turnovers explicit because specialists need different parts of one coordinated production.

## Strong source mechanics

| Source | Mechanic carried into the atlas |
|---|---|
| [Avid ScriptSync / lined script guide](https://resources.avid.com/SupportFiles/attach/GettingStartedScriptSync_v6.pdf) | Exact script passages linked to captured performances and takes. |
| [Adobe Premiere proxy workflow](https://helpx.adobe.com/ie/premiere/desktop/organize-media/ingest-proxy-workflow/create-proxies.html) | Lightweight working representations linked to originals. |
| [Frame.io Camera to Cloud](https://help.frame.io/en/articles/8896457-c2c-getting-started-with-camera-to-cloud) | Captured material and production review entering a shared workflow quickly. |
| [Netflix M&E creation and delivery](https://partnerhelp.netflixstudios.com/hc/en-us/articles/115006122187-M-E-Creation-Delivery-Guidelines) | Language-neutral elements deliberately prepared for localization. |
| [ACES Metadata File guide](https://docs.acescentral.com/amf/guides/implementation/) | Carry exact transform and color-pipeline metadata with media. |

## Katib conclusion

Lined Work, Dailies Theatre, Source/Sequence monitors, Content Stems, Temp/Final states, Conform Loop, actual-wording comparison, role-specific turnover, Program/Preview buses, multiviewer, cue ledger, as-run record, Score/Parts, Embodied Score, and Live Shadow form a production grammar far beyond a text export.

---

# 4. Comics and visual narrative — detailed pass

## Main finding

Comics expose the **reader encounter** as an authored object. A story has chronology, but a reader encounters co-visible regions, concealed information, page turns, gutters, balloon paths, and format-specific revelation. Print, scroll, guided-panel, carousel, and accessible editions are authored adaptations, not resized copies.

## Source mechanics and Katib translations

| Source mechanism | Katib translation | Atlas IDs |
|---|---|---|
| Publisher-authored panel order, magnification regions, masks, and spread behavior in [Kindle fixed-layout and Guided View](https://kdp.amazon.com/en_US/help/topic/G9GSTY4LTRT39D4Z); mobile and desktop episode inspection in [WEBTOON Preview](https://webtooncanvas.zendesk.com/hc/en-us/articles/42850360989076-Preview-Episodes-Before-Publishing); reading order and fixed layout in [EPUB 3.3](https://www.w3.org/TR/epub-33/) | **Encounter Graph** with regions, paths, co-visibility, reveal gates, page/viewport events, and edition direction | COMIC-001, 003, 004, 017, 018 |
| Ordered regions and nested subregions such as panels and balloons in [EPUB Region-Based Navigation](https://idpf.org/epub/renditions/region-nav/) | A semantic narrative path can move panel -> subregion -> balloon while retaining alternate authorial paths | COMIC-001, 005, 021 |
| Gutter as inferred omitted action/time/space in [The Amazing Mysteries of the Gutter](https://arxiv.org/abs/1611.05118) and WEBTOON's use of spacing for pacing | **Panel-Gutter Grammar** addresses what changes, persists, or remains deliberately unknown between regions; physical distance may vary by edition | COMIC-002, 024 |
| Speaker, tail, joined balloon, off-panel speech, radio voice, caption, connector, and SFX conventions in [Blambot Comic Book Grammar & Tradition](https://blambot.com/en-gb/pages/comic-book-grammar-tradition) | **Lettering Graph** links text, speaker, panel, origin, voice treatment, order, language, and accessible transcript | COMIC-005, 006 |
| Cleaning, SFX treatment, redraw, and relettering in [Amimaru's localization process](https://amimaru.com/en/process/) and [Pepper&Carrot translation guidance](https://www.peppercarrot.com/nm/documentation/060_Translation_Tips.html) | **Visual-Text and Redraw Ledgers** preserve original art, clean plate, translation choice, typography, placement, and final composite | COMIC-007, 008 |
| Fixed versus reflowable layouts in [EPUB fixed layouts](https://www.w3.org/TR/epub-33/#sec-fixed-layouts), Kindle graphic-novel forms in [KDP format guidance](https://kdp.amazon.com/en_US/help/topic/G42HENP2VHSN8VW8), and vertical-canvas/export tools in [Clip Studio webtoon features](https://tips.clip-studio.com/en-us/articles/4001) | **Format Topology** records one-to-one, split, merge, crop, omission, and reordered-reveal mappings between authored editions | COMIC-009, 015, 023 |
| Arabic page structure is generally RTL when Arabic is the principal script, while numerals and embedded LTR runs retain their direction; see [W3C Arabic Layout Requirements](https://www.w3.org/TR/alreq/). [EPUB 3.3 spine](https://www.w3.org/TR/epub-33/#sec-spine-elem) and [Toon Boom Storyboard Pro](https://docs.toonboom.com/help/storyboard-pro-25/storyboard/drawing/thumbnailing-page-properties.html) also keep progression/order explicit. | **Direction Profile and Direction Atlas** keep page progression, panel order, balloon order, paragraph direction, bidi isolation, regional digit family, punctuation/separator policy, guided order, and art orientation as independent axes. “Source visual order retained” is distinct from a deliberate mirrored treatment; mirroring is never an Arabic default. | COMIC-010, 011 |
| Layered visual production in [Toon Boom layers](https://docs.toonboom.com/help/storyboard-pro-25/storyboard/layer/about-layer.html) and [Clip Studio panel organisation](https://tips.clip-studio.com/en-us/articles/9310) | **Production Plate Stack**: thumbnail, rough, pencils, inks, flats, color, lettering, clean plate, proof, final; related to but not confused with authorial History | COMIC-014, 015 |
| Reader pages versus imposed printer spreads in [Adobe booklet imposition](https://helpx.adobe.com/indesign/desktop/print/print-booklets/impose-documents-for-booklet-printing.html) and [booklet preview](https://helpx.adobe.com/indesign/desktop/print/print-booklets/preview-booklet-printing.html) | Output Theatre gains page/spread, recto/verso, signatures, creep, bleed, binding, and imposition views | COMIC-019 |
| Whole-film value/color progression in [Pixar/Khan Academy color scripts](https://www.khanacademy.org/computing/pixar/art-of-lighting/introduction-to-virtual-lighting/v/colorscripts) | Visual cadence and color script across the whole work, merged with Curves and Storyboards without a score | COMIC-016, 020 |
| Image alternatives in [W3C Images Tutorial](https://www.w3.org/WAI/tutorials/images/) and comics access research in [Toward accessible comics](https://arxiv.org/abs/2407.08248) | Reuse Encounter and Lettering graphs to author panel description, speaker association, environmental text, and meaningful nonvisual order | COMIC-021 |

## Concrete interaction contracts

These interactions are part of the candidate definition. Without them, the concepts would collapse into metadata fields or the old thin page-grid idea.

- **Encounter Graph:** draw a primary path across regions; add an alternate path; group co-visible regions; place reveal gates; scrub the exact book, spread, scroll, carousel, or guided-panel encounter.
- **Gutter:** select the space between regions and state what persists, changes, is omitted, or remains unresolved; keep semantic relation separate from edition-specific physical gap.
- **Lettering:** drag a dialogue object onto a panel; assign speaker, tail/spatial origin, voice treatment, and before/after order; switch language and inspect fit, collision, occlusion, and orphaned-speaker states.
- **Visual Text:** mark the exact image region; transcribe its source; assign its function; choose retain, transliterate, subtitle, replace, clean, redraw, or recomposite per edition; compare original, clean plate, overlay, and final.
- **Format Topology:** drag stable semantic panels into another composition and explicitly map one-to-one, split, merge, crop, omission, and reordered reveal; propagate a text repair selectively without overwriting layout choices.
- **Reader Knowledge:** scrub to a chosen issue/episode, page/region, language, and edition; inspect encountered facts, concealed facts, publication/story order, and last established visual states.
- **Production Plate Stack:** overlay rough/final or source/clean/translated plates, select the approved plate for each edition, and retain external specialist-file lineage.
- **Encounter Diff:** choose two versions or editions and inspect changed order, co-visibility, reveals, gutters, balloon ownership, crop, and visual text without a better-version claim.

## Katib synthesis, not source-proven mechanics

The cited sources establish component mechanics. These combined product proposals are Katib design deductions:

- **Reader-Knowledge Horizon (COMIC-012):** combine story chronology, publication order, edition-specific reveal, and continuity to answer what one audience has encountered by a chosen point.
- **Story / Publication / Encounter clocks (COMIC-013):** a Timeline synthesis, not an established comics-software standard.
- **Encounter Diff (COMIC-022):** extend Katib's shipped read-only History comparison into visual/encounter structure.
- **Narrative Encounter Engine (COMIC-025):** generalize panels, regions, gutters, reveals, direction, and accessible order across comics, carousels, illustrated essays, presentations, learning material, and guided archives.

## Boundaries

- No universal correct gaze path; alternative and ambiguous routes remain possible.
- No conversion of gutter length into exact time.
- No automatic final balloon placement.
- OCR is a transcription proposal, not source truth.
- No one-click print-to-webtoon or LTR-to-RTL conversion claim.
- Never auto-mirror art: it can reverse writing, handedness, wounds, maps, symbols, and deliberate composition.
- Katib coordinates visual production; it does not replace dedicated drawing and image tools.
- Imposition preview is specific to a printer/output profile; it is never universal press-compliance proof.
- Machine-inferred panel order, speaker association, OCR, or accessible description enters as a reviewable proposal, never authoritative structure.

---

# 5. Museum and exhibition practice — detailed pass

## Main finding

Museums distinguish a work from its framing, interpretive layers, visitor routes, access forms, installation, condition, custody, travel, public programs, and deinstallation. Katib can use that discipline to compose public encounters across digital, live, social, educational, and archival venues.

## Source mechanics and Katib translations

| Source mechanism | Katib translation | Atlas IDs |
|---|---|---|
| NPS use of themes, audiences, and desired experiences in [interpretive planning](https://www.nps.gov/stsp/learn/management/ip.htm) | **Interpretive Thesis** and project-level encounter plan, distinct from factual claims | MUSE-001, 030 |
| Visitor-centered, collaborative label practice in the [Smithsonian label convening](https://www.si.edu/object/writing-wall-visitor-centered-labels-art-museums%3Ayt_PUuxpEvQ6dU) | **Interpretation Stack** from orientation through evidence and contested readings | MUSE-002, 004, 007 |
| Visual description that separates description from interpretation in [Smithsonian American Art Museum guidance](https://americanart.si.edu/blog/visual-descriptions) | **Description / Interpretation Split**, authored and attributable | MUSE-003 |
| Multiple perspectives and contested interpretation in [NPS critical-issues guidance](https://www.nps.gov/idp/interp/340/critiss-contr.htm) | **Interpretation Constellation** with evidence and authority, not false equivalence | MUSE-004, 022, 028 |
| Place-specific interpretive encounters in [NPS wayside planning](https://www.nps.gov/subjects/hfc/wayside-exhibit-planning.htm) and [wayside writing](https://www.nps.gov/subjects/hfc/wayside-exhibit-writing.htm) | **Here-ness**, route, threshold, landmark, and density instruments | MUSE-005–008 |
| Universal design across circulation, content hierarchy, physical/digital components, audio, QR, and visual description in the [National Museum of the American Latino gallery](https://latino.si.edu/visit/universal-design) | **Equivalent Encounter Contract** across access forms, treated as authorship | MUSE-009 |
| Testing with user experts in [Smithsonian Exhibits Trailblazing](https://exhibits.si.edu/trailblazing/) | **Access Rehearsal Log** with observed barrier, design response, and retest | MUSE-010 |
| Installation support and specialist work in [NMAH exhibition installation](https://americanhistory.si.edu/explore/stories/10-things-know-about-exhibition-installation) | **Support Rig** exposes sources, rights, translation, and render dependencies at appropriate depth | MUSE-011 |
| Loan purpose, audience, venue, handling, schedule, and approval in [National Air and Space Museum loan requirements](https://airandspace.si.edu/explore/collections/about-collection/artifact-loan-procedures-and-requirements) | **Travel Passport**, Venue Overlay, and handling conditions for works moving between contexts | MUSE-012, 013, 020, 032 |
| Condition checks and alteration controls in [Smithsonian Libraries exhibition loans](https://library.si.edu/departments/preservation/exhibition-loans) | **Arrival / Departure Condition Check** and Work Registrar | MUSE-014, CORE-018 |
| Before/after conservation documentation in [Smithsonian MCI](https://mci.si.edu/documentation-matters) | **Before / During / After Viewer**, Conservation posture, and Repair Conservatory | MUSE-016, 017; CRAFT-025 |
| Rotation of light-sensitive materials in [Smithsonian light-duration guidance](https://asia-archive.si.edu/research/conservation-scientific-research/exhibitions/light-duration-guidelines/) | **Visibility Rotation / Rest Policy** with a safe continuing representation | MUSE-018 |
| Clear accessible routes and multiple information forms in [Smithsonian accessible exhibition guidelines](https://affiliations.si.edu/wp-content/uploads/PDFs/Accessible-Exhibition-Design.pdf) | Route, access, density, circulation, alternatives, and interference become authored encounter properties | MUSE-005–010, 025 |
| Accessible label text beyond the gallery in the [National Museum of Asian Art](https://asia.si.edu/accessibility/a-museum-in-the-making-accessible-exhibition-text/) | Interpretation can travel as a full accessible representation rather than a hidden accommodation | MUSE-002, 009, 012 |
| Custody, provenance, responsible interpretation, and contested origins in the [ICOM Code of Ethics](https://icom.museum/wp-content/uploads/2026/06/Code-of-Ethics_2026_EN-1.pdf) | Custody and Claim Ledger plus Contested Context Card; provenance is not treated as proof of legitimacy, truth, or consent | MUSE-021, 022 |

`MUSE-019 Truthful Rendering Policy` is a Katib policy synthesis, not a claim that museums use that exact status model. It generalizes the need to distinguish documentary, interpretive, promotional, reconstructed, translated, simulated, and AI-derived treatments while leaving artistic interpretation fully possible.

## Boundaries

- Do not force every work to have one curatorial message.
- Description is not automatically objective; material choices and responsibility remain visible.
- Do not turn contested histories into spectacle or give unsupported claims false parity.
- Accessibility equivalence does not mean identical sensory experience.
- Do not impose museum-grade ceremony on ordinary drafts and minor corrections.
- Deinstallation is an afterlife operation, not a euphemism for deletion.

---

# 6. Mission operations — detailed pass

## Main finding

Mission operations contributes a serious **public operation layer**: declared intent, precise baseline, rules, rehearsal, command, telemetry/observation, anomaly, fallback, handoff, debrief, and reconstruction of what actually happened.

## Source mechanics and Katib translations

| Source mechanism | Katib translation | Atlas IDs |
|---|---|---|
| Flight director prepares timeline, procedures, and flight rules; teams rehearse nominal and off-nominal conditions and re-plan from telemetry in [NASA Artemis I mission teams](https://www.nasa.gov/missions/artemis/orion/artemis-i-mission-teams-the-crew-behind-the-uncrewed-mission/) | **Public Operation Plan** (research alias: Narrative Flight Plan), Operational Rules, Active Baseline, Rehearsal Range, and live re-routing | MISSION-001, 002, 005–007, 019 |
| Spaceflight operations, controller roles, planning, training, execution, and console work in [NASA JSC Spaceflight Operations](https://www.nasa.gov/reference/jsc-spaceflight-operations/) | Public Operation Planning Room, front/support rooms, Console Handoff, Public Event Console | MISSION-011, 012, 023 |
| Modelling and simulation in [NASA JSC Simulation and Modeling](https://www.nasa.gov/reference/jsc-simulation-modeling/) | Rehearse real combinations of people, rules, systems, output, and disturbances before public operation | MISSION-006, 007 |
| Preplanned alternate actions for conditions and malfunctions in [NASA mission-operations documentation](https://ntrs.nasa.gov/api/citations/19680017340/downloads/19680017340.pdf) | Operational Rules Cabinet and Fallback Manifest | MISSION-002, 010 |
| Flight readiness review, technical brief, crew brief, post-flight debrief, manuals, limits, and records in the [NASA IAOP checklist](https://www.nasa.gov/wp-content/uploads/2019/05/nasa_iaop_review_checklist_version_5.0_final.pdf) | Separate creative, production, and public-operability readiness plus factual debrief | MISSION-003, 004, 018 |
| Monitoring and challenge/response discipline in [FAA SOP and pilot-monitoring guidance](https://www.faa.gov/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentid/1030486), plus inquiry, advocacy, assertion, open questioning, and acknowledged decisions in [FAA CRM guidance](https://www.faa.gov/documentlibrary/media/advisory_circular/ac_120-51e.pdf) | Critical Pair Confirmation and the Katib-specific Speak-Up/Concern workflow for selected consequential actions | MISSION-013, 014 |
| Protecting attention in critical phases in [FAA sterile-cockpit guidance](https://www.faa.gov/airports/runway_safety/pilots/best_practices) | Opt-in, reversible **Protected Operation Window** | MISSION-015 |
| Operating data and contemporaneous coordination used for reconstruction in the [NTSB recorder explainer](https://www.ntsb.gov/news/Pages/cvr_fdr.aspx) | Separate factual Event Recorder and intentional Decision Record; never covert creative surveillance | MISSION-016, 017 |
| Capture configuration, create workaround, revise constraints, and test the workaround in [NASA Adaptive Automation for Anomaly Resolution](https://techport.nasa.gov/projects/9787) | **Anomaly Workbench**, Repairable Playbook, correction reach, and closure | MISSION-008, 009, 024 |

`MISSION-020 External Voice Seat` is a Katib design judgment: a live event or public correction benefits from one accountable outward voice while authorized internal disagreement remains visible. It is not presented as a NASA or FAA rule.

## Boundaries

- Do not turn ordinary drafts into missions or ordinary saves into launch gates.
- Do not use aviation visual cosplay.
- Readiness is evidence for one public operation, not a judgment that a work is good.
- Agents can execute within a declared envelope; they cannot declare a work safe, true, or better.
- The flight recorder never captures private drafting, ambient conversation, or every keystroke.
- Operational observation concerns integrity and public state, not engagement surveillance.

---

# 7. Arabic, typography, interpretation, and multilingual production

## Strong source mechanics

| Source | Mechanic carried into the atlas |
|---|---|
| [W3C Arabic and Persian Layout Requirements](https://www.w3.org/TR/alreq/) | Arabic-script direction, line breaking, justification, baselines, counters, and mixed-direction behavior. |
| [Microsoft Arabic OpenType development](https://learn.microsoft.com/en-gb/typography/script-development/arabic) | Contextual shaping stages and positional glyph behavior. |
| [OpenType GSUB specification](https://learn.microsoft.com/en-us/typography/opentype/spec/gsub) | Character-to-glyph substitutions are distinct from stored text. |
| [European Commission interpretation terminology](https://commission.europa.eu/about/departments-and-executive-agencies/interpretation/conference-interpreting-types-and-terminology_en) | Active/passive languages, symmetric/asymmetric regimes, retour, and relay. |
| [European Commission interpretation disclaimer](https://commission.europa.eu/about/departments-and-executive-agencies/interpretation/interpretation-disclaimer_en) | Source speech versus interpretation channel, and the need to stop when source quality is inadequate. |
| [IATE terminology database](https://iate.europa.eu/FindTermsByOtherLanguage.do) | Managed multilingual terminology as a shared production resource. |
| [Glyphs multiple masters](https://glyphsapp.com/learn/multiple-masters-part-1-setting-up-masters) and [interpolation handbook](https://handbook.glyphsapp.com/interpolation/) | Designed masters, compatible structures, generated instances, and explicit variation axes. |
| [Google Fonts production requirements](https://googlefonts.github.io/gf-guide/production.html) and [local testing](https://googlefonts.github.io/gf-guide/testing.html) | Repeatable builds and real-environment font testing. |

## Katib conclusion

Arabic-correct concordance is only the first layer. A mature Arabic Production Lab needs Direction Atlas, Language Matrix, visual-text localization, live interpretation routes, term board, Font Rendering Passport, shaping trace, actual-text specimens, fallback reveal, line-break books, and cross-renderer comparison.

---

# 8. Preservation and textual scholarship

## Strong source mechanics

| Source | Mechanic carried into the atlas |
|---|---|
| [OAIS Reference Model](https://ccsds.org/searchpubs/entry/3054/) | Submission, Archival, and Dissemination packages with different roles. |
| [PREMIS](https://www.loc.gov/standards/premis/index.html) and [Understanding PREMIS](https://www.loc.gov/standards/premis/understandingPREMIS_english_2021.pdf) | Preserved objects, events, agents, rights, environments, dependencies, and fixity. |
| [Library of Congress on bit preservation and usability](https://www.loc.gov/programs/digital-collections-management/digital-formats/bit-level-preservation-and-long-term-usability/) | Intact bytes do not guarantee renderability or future access. |
| [NARA digital-preservation risk framework](https://www.archives.gov/preservation/digital-preservation/risk) | Significant Properties guide what must survive migration. |
| [Digital Preservation Coalition preservation actions](https://www.dpconline.org/handbook/organisational-activities/preservation-action) | Migration and emulation solve different preservation problems. |
| [BagIt RFC 8493](https://www.rfc-editor.org/info/rfc8493/) | Payload plus manifest and checksums as a portable package pattern. |
| [TEI Critical Apparatus](https://tei-c.org/release/doc/tei-p5-doc/en/html/TC.html) | Parallel witnesses, readings, optional chosen base, and critical apparatus. |
| [TEI normalization](https://www.tei-c.org/release/doc/tei-p5-doc/en/html/ref-normalization.html), [regularization](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-reg.html), [gaps](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-gap.html), and [correction](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-correction.html) | Reproduced text, editorial intervention, supplied material, uncertainty, and missing content remain distinguishable. |

## Katib conclusion

The archive should preserve a usable, interpretable work: Significant Properties, Representation Kit, dependencies, reference renderings, preservation events, witnesses, editorial declarations, migration branches, repair, exact public instances, and unknown provenance. It should not pretend hashes prove truth or that files alone preserve an experience.

---

# 9. Material craft and production

The material-craft pass drew from printmaking, fashion, bookbinding, culinary service, ceramics, conservation, woodworking, textiles, jewelry, perfumery, and digital fabrication. The strongest recurring mechanics were:

- master -> pattern -> impression;
- proofs, states, editions, and impressions remain distinct; a proof may precede an edition but is not a universal workflow;
- registration and alignment;
- grading, fit, tolerance, seam, allowance, and substitution;
- bill of materials and tech pack;
- gatherings, collation, binding, gutters, and opening behavior;
- mise en place, pass, batch, holding window, and as-served result;
- test tile, firing conditions, witness, warp, and honest repair;
- dry fit, jig, story stick, offcut, patch, and visible join.

Representative sources:

- [Library of Congress Islamic manuscript rebinding](https://www.loc.gov/preservation/conservators/rumi/treatment.html)
- [Library of Congress bookbinding visualisation](https://www.loc.gov/preservation/outreach/tops/campagnolo/index.html)
- [Library of Congress on the purpose of binding](https://blogs.loc.gov/preservation/2023/06/binding/)
- [Library of Congress fine-print collection strengths](https://guides.loc.gov/fine-prints-overview/collection-strengths)
- [Library of Congress artists' proof vocabulary](https://www.loc.gov/pictures/item/tgm000552/)
- [CFDA production directory](https://cfda.com/resources/supply-chain-manufacturing/production-directory/)
- [FDA Food Code](https://www.fda.gov/food/retail-food-protection/fda-food-code)
- [Smithsonian preservation policy](https://www.si.edu/sites/default/files/about/sd600_2024.pdf)
- [Smithsonian Museum Conservation Institute: documentation matters](https://mci.si.edu/documentation-matters)

The Katib compounds are the Master/Pattern/Impression Graph, Proof Pull Wall, Content Tech Pack, Registration Table, Fit Room, Material Loss Ledger, Service Pass, Kiln Log, Witness Cabinet, Repair Conservatory, and Edition Cabinet.

---

# 10. Synthesis tests applied

An idea was retained when it passed most of these tests:

1. It creates a meaningful object, operation, or relationship Katib does not already possess.
2. It connects writing to production, encounter, public life, or preservation rather than decorating the editor.
3. It supports Arabic, multilingual, visual, audio, live, or destination-specific work without assuming prose-only output.
4. It preserves identity, provenance, authority, and reversibility.
5. It can coexist with subjective creative judgment instead of replacing it with a score.
6. It generalizes across several formats while allowing each edition to remain authored.
7. It has a clear merge destination or justifies a genuinely new room.
8. It makes the studio capable of work that a text editor plus plug-ins cannot carry coherently.

An idea was rejected or constrained when it encouraged:

- scores posing as taste or truth;
- autonomous editorial judgment;
- silent transformation of originals or public history;
- bureaucracy without public consequence;
- surveillance;
- visual cosplay of another profession;
- a second owner for the same fact;
- a one-click conversion claim across media or languages;
- a tab, dashboard, or chat surface with no distinct object model.

# 11. Research synthesis

The cross-domain pattern is consistent:

```text
identity before file
relationship before folder
projection before duplicate
rehearsal before public operation
observed result beside intended result
repair beside history
preservation of meaning-bearing relationships beside preservation of bytes
```

That pattern is the credible reason to build Katib. Existing tools are usually excellent inside one craft boundary: writing, drawing, editing, typesetting, broadcasting, archiving, or project tracking. Katib's opportunity is the semantic continuity between those boundaries—especially for Arabic and multilingual work—without pretending to replace every specialist craft tool.
