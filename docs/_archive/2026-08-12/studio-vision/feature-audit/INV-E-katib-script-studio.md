# INV-E — Katib "Script Studio Project" feature mining

Primary source (read-only): `/Users/monzirbashir/Library/CloudStorage/GoogleDrive-monzirbashir@gmail.com/My Drive/Projects/script-studio-project/`
Investigator pass: 2026-08-11. ~77 docs; framing docs, all 9 work items, architecture rec, research pilot, source register, 3 validation packets, candidate-angle alternatives, E-014, and the WI-009 Fable-5 audit (gap analysis, second-order opportunity map, and five full lens reports) read directly.

Provenance convention in the table's Source column: plain doc names = the project's own envisioned plan; "AUDIT" = a capability named/sharpened by the WI-009 Fable-5 pre-implementation audit (candidate ideas that are part of Katib's record but not yet accepted project truth). Both are in scope per the brief.

---

## 1. What Katib Studio is

Katib (working label "Script Studio Project"; product name deliberately unresolved) is a **greenfield, local-first professional desktop studio for writing and "executing" long-form, research-led, presenter-performed factual scripts** — the concrete first proof being a weekly 20–30-minute Arabic YouTube history/politics explainer (السان والكون, "did John Garang invent a new Sudan?"), delivered by one presenter to camera in conversational Sudanese Arabic. Its defining thesis is **one semantic, "executable" script** whose meaningful blocks and relationships (spoken text, structure, sources, timing, production cues, revisions) stay addressable as the same objects across synchronized *projections* (Page, Structure/Outline, Sources, Storyline, Production, Rehearsal) and *derived outputs* (autocue, captions, chapters, rundown, DOCX/PDF). It differs from **Deewan** (which the current TABLEREAD plan descends from) by being built bottom-up from a research→angle→structure→spoken-script→production→post-air *transformation* workflow with first-class source lineage, and from a **generic writing app + AI chat panel** (an explicit anti-goal) by three commitments: (a) craft is expressed as *optional named lenses with provenance and limits*, never a universal score or mandatory formula; (b) AI *augments and the writer decides* — every suggestion inspectable, attributable, editable, rejectable, retryable, reversible, and never chat-first; (c) exact source relationships, formal-Arabic-quotation fidelity, dialect/register configurability and mixed-direction (bidi) text are load-bearing, not afterthoughts. A second, coequal ambition is the **agentic development method itself** (a cold-resumable, evidence-gated, single-write project operating system) and a **research-backed writing-craft evidence system** — "three durable assets, one program."

---

## 2. Katib feature / idea master table

### Core product thesis

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 1 | One semantic "executable" script | Single canonical script whose blocks/relationships stay addressable as the same objects across all views and outputs | Core | CHARTER, D-008, PRODUCT-SHAPE |
| 2 | Views as projections, not copies | Page/Structure/Sources/Storyline/Production/Rehearsal are synchronized projections over one object, never separate documents | Core | PRODUCT-SHAPE, D-008 |
| 3 | "Executable" = derivable handoffs | The script can reliably derive autocue, rundown, caption, production handoffs and show what a change affects | Core | CHARTER |
| 4 | Begin in any view | No forced workflow stages; writer may start source-first, outline-first, draft-first, revision-first or exploratory | Core | PRODUCT-SHAPE |
| 5 | Projection vs transformation split (AUDIT) | Separate "one script → derived projections/outputs" (keep) from "research → spoken script is a lossy one-way transformation with recorded lineage" (new) | Core | AUDIT craft F-01, gap G-01 |
| 6 | Factual "unit" redefinition (AUDIT) | Structural unit = {purpose, audience question answered, claims, evidence links, register/delivery note, duration status} rather than dramatic beats | Core | AUDIT craft F-02/F-14 |
| 7 | Stable neutral document representation | Portable versioned product model with stable block identities, not coupled to editor/DB/UI internals | Core/Arch | WI-007, WI-008 |
| 8 | Product-owned versioned schema + open JSON export | Canonical Script Studio model with open JSON workspace bundle to avoid editor/DB/AI lock-in | Core/Arch | WI-007 |

### Page / document-editor surface

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 9 | Serious document Page view | A real writing document (measure, margins, hierarchy, continuous flow), not a card stack | Page | PRODUCT-SHAPE, WI-004, AUDIT ux P1-2 |
| 10 | Dependable editor basics | Navigation, styles, readable layout, comments, revision compare, find/replace, undo/recovery, multilingual text, export | Page | PRODUCT-SHAPE |
| 11 | Contextual inspector | Right-hand inspector that changes with selection and invoked tool | Page | PRODUCT-SHAPE |
| 12 | Collapsible outline / document browser | Left-hand navigation and collapsible outline | Page | PRODUCT-SHAPE |
| 13 | Restrained top toolbar + command/shortcut system | Quiet chrome with a command palette (⌘K "Find Command" in sketch 02) | Page | PRODUCT-SHAPE, AUDIT ux G-2 |
| 14 | Quiet optional tools | Tools stay silent until invoked unless they detect a serious flow-stopping issue | Page | PRODUCT-SHAPE |
| 15 | Selected passage is the context | The current script selection is the operating context; chat is optional, never primary | Page | PRODUCT-SHAPE |
| 16 | Find/replace with Arabic normalization (AUDIT) | Search across defined scope with alef/hamza/ta-marbuta/alef-maqsura/tatweel/diacritic normalization as a stored-model decision | Page/Arabic | AUDIT ux G-1, arabic AR-19 |
| 17 | Command palette accepting Arabic + English (AUDIT) | Palette matching English command names, Arabic aliases, and Latin letters from the Arabic physical layout | Page/Arabic | AUDIT ux G-2, arabic AR-6 |
| 18 | Focus / deep-work states (AUDIT) | Focus mode, typewriter scrolling, hide-panels, sentence/paragraph highlighting | Page | AUDIT ux G-4 |
| 19 | Typography & reading-measure controls (AUDIT) | Font/leading/measure/dark-mode, with Arabic-specific metrics and licensed Arabic text face | Page/Arabic | AUDIT ux G-3, arabic AR-7 |
| 20 | Session-restore UX (AUDIT) | Reopen to same view/scroll/caret/selection/open panels; explicit "recovered unsaved changes" affordance | Page | AUDIT ux G-5 |
| 21 | Autosave + version affordance (AUDIT) | Truthful save indicator, dirty state, "last saved", manual snapshot gesture, version browser | Page | AUDIT ux G-6 |
| 22 | Empty-state & first-run design (AUDIT) | Designed empty states that carry the mental model; corrected sketch-01 anatomy as the product's own explainer | Page/Onboarding | AUDIT ux G-9, O-2 |
| 23 | Navigation history + go-to (AUDIT) | Back/forward across views/documents and "go to section" | Page | AUDIT ux G-10 |
| 24 | Spelling / grammar / Arabic proofing position (AUDIT) | Explicit stance on Arabic proofing (system/none/third-party) | Page/Arabic | AUDIT ux G-12 |
| 25 | Comments / review items attached to wording | Collaborator-style comments and unresolved review attached to relevant script spans | Page/Review | WI-007, PRODUCT-SHAPE |
| 26 | Distinct semantics: final text vs notes vs review | Product distinguishes performance text, writer notes, and unresolved review state (Word conflated them) | Page | E-014 |

### Structure / outline / beat surface

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 27 | Compact Structure map | Movable sections and beats as a compact abstraction distinct from the Page | Structure | PRODUCT-SHAPE, WI-004 |
| 28 | Drag reorder updates the script | Direct manipulation reorder that updates Page immediately (keyboard-accessible equivalent required) | Structure | PRODUCT-SHAPE, WI-008 |
| 29 | Section purpose + duration + word/time estimates | Each section carries stated purpose and declared duration/word estimate | Structure | PRODUCT-SHAPE |
| 30 | Audience-question sequencing | "What question does this section answer / create?" as a first-class structural field | Structure/Craft | P0-PILOT PR-004, AUDIT craft F-14 |
| 31 | Setup/payoff/callback/open-question relationships | Continuity relationships between beats, non-blocking, with stale flags when an end moves | Structure | PRODUCT-SHAPE |
| 32 | Storyline lanes for concurrent threads | Optional lanes for concurrent threads (marked doubtful/reject for this monologue format by audit) | Structure | PRODUCT-SHAPE, AUDIT craft F-14 |
| 33 | Pacing / information-density views | Timeline, inline density marks, or both (audit flags pacing curve as a false score) | Structure | PRODUCT-SHAPE, AUDIT ux P2-3 |
| 34 | Immediate script preview from structure | Structure never detaches from actual wording — live preview | Structure | PRODUCT-SHAPE |
| 35 | Timing propagation on reorder | Reorder updates section totals, cumulative start/end positions, and cumulative script position | Structure/Timing | SCENARIO-02, WI-003 |
| 36 | Estimate-vs-measured discipline | Declared estimates stay visibly estimates; never relabeled as measured or derived from a hidden words-per-minute formula | Structure/Timing | SCENARIO-02, PRODUCT-SHAPE |
| 37 | Non-blocking dependency-break surfacing | Continuity break (e.g. R2 used before defined) is inspectable, never auto-fixed, blocked, or given a verdict | Structure | SCENARIO-02, WI-003 |
| 38 | Persistent view switcher (AUDIT) | One main pane with a persistent Page/Structure switcher + shortcut, rather than co-equal columns | Structure/UX | AUDIT ux P1-1, P2-5 |
| 39 | Cut-but-keep holding area (AUDIT) | A home for good material dropped in the ~30% compression — craft need and next-episode seed | Structure | AUDIT craft gap 6 |

### Research / Sources / provenance (the crown jewel)

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 40 | Research stays readable prose | Supplied research kept as continuous synthesis, never forced into a database/pile of source cards | Research | E-014, WI-006, PRODUCT-SHAPE |
| 41 | Research/evidence distinct from spoken script | Two first-class documents kept distinct but linked, never collapsed or two disconnected copies | Research | E-014, WI-006 |
| 42 | Source-span → script-span lineage link | Explicit inspectable connection from a research passage/source to a sentence, paragraph, beat or section | Research | PRODUCT-SHAPE, sketch 04, E-014 |
| 43 | Drawn connector visualization | Visible line from a highlighted research span to the exact script line ("best idea in the project") | Research | sketch 04, AUDIT ux P2-4, O-1 |
| 44 | Distinct material provenance classes | Supplied research vs writer-added context vs archive material remain visibly distinct | Research | PRODUCT-SHAPE, WI-006 packet |
| 45 | Evidence class per source | Academic history / human-rights report / reference chronology / signed opinion kept as separate visible classes | Research | WI-006 packet, WI-007 model |
| 46 | Safe-use limit per note | Per-source editorial caution ("attribute to X; don't convert to a claim about person Y") | Research/Integrity | WI-006 packet, AUDIT prov RPI-03 |
| 47 | Support / counterpressure / unknowns tagging | Every candidate/selection keeps supporting, complicating and open items traceable to source IDs | Research | WI-006 packet, D-025 |
| 48 | Formal-quotation exact-string protection | A protected quotation preserved byte/codepoint/hash-exact through edits, moves, undo, clipboard, export/re-import | Research/Arabic | SCENARIO-03, E-009 |
| 49 | Link creation as a byproduct of use | A source link is created by *using* a passage, never as a separate administrative act | Research | WI-006 return, AUDIT prov "survived" |
| 50 | Missing-context / contradiction / weak-linkage / drift flags | System may flag missing audience context, contradiction, weak linkage or script drift (without fact-checking) | Research | PRODUCT-SHAPE |
| 51 | Narrow, writer-invoked external research | External research is scoped and only on request, not autonomous | Research | PRODUCT-SHAPE, CHARTER |
| 52 | Provenance inspectable but quiet | Provenance available on demand without covering the page during ordinary writing | Research | PRODUCT-SHAPE |
| 53 | Coverage strip / presence map | Derived, zero-maintenance map of which script sections rest on nothing (presence, not a score) | Research/Integrity | sketch 04, AUDIT prov RPI-06, ux O-3 |
| 54 | Sourcing-status (not fact-check) tracking (AUDIT) | Track "this line rests on an opinion source", "no source yet" — distinct from adjudicating truth | Research/Integrity | AUDIT craft D-006, prov RPI-03 |
| 55 | Paste-with-provenance capture (AUDIT) | Any paste carrying a URL/PDF page/DOCX origin silently records source, locator, retrieved_at, content hash | Research | AUDIT prov RPI-01 |
| 56 | Durable anchor model (AUDIT) | Range addressing (verbatim-prefix + offset + window hash) that survives edits; loud re-anchor on failure, never silent | Research | AUDIT prov RPI-07, gap G-21 |
| 57 | Quotation-form taxonomy (AUDIT) | Exact / partial-excerpt / elided / translated / broadcast-paraphrase as an enum with per-form verification oracles | Research/Arabic | AUDIT prov RPI-05 |
| 58 | Translated-quotation object (AUDIT) | Protect source-language original exactly; attach writer-attested translation with translator identity/date as a distinct object | Research/Arabic | AUDIT prov RPI-05 |
| 59 | Source schema fields: retrieved_at, content_hash, rights_class, verification_state (AUDIT) | Cheap-now, uncorrectable-later fields on Source so provenance/rot/rights are queryable | Research/Integrity | AUDIT prov RPI-02, opp-map |
| 60 | Rights storage class enforced by importer (AUDIT) | link-only / excerpt-only / full-copy-licensed on Source, propagated to exports | Research/Integrity | AUDIT opp-map §3, prov RPI-12 |
| 61 | Cautions travel with the link into script and export (AUDIT) | Safe-use/verification cautions surface (non-blocking) at export and into derived outputs | Research/Integrity | AUDIT prov RPI-11, opp-map |
| 62 | Person/recording/embargo-shaped sources (AUDIT) | Source model able to represent an interview (consent, on/off-record), a clip, an embargoed doc | Research/Integrity | AUDIT prov RPI-14 |

### Candidate-angle review

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 63 | Candidate angles, unranked | Multiple candidate angles shown with support/counterpressure/unknowns, never scored or auto-selected | Angle | SCENARIO-01, D-025, E-007 |
| 64 | Attached evidence trace (Alternative A) | Collapsed one-line evidence trace attached to each angle, expandable in place; inspector holds full passages | Angle | CANDIDATE-ANGLE-ALTERNATIVES, D-025 |
| 65 | One-angle-expands-in-place default | Only one review expands at a time to avoid an analysis-heavy page | Angle | D-025 |
| 66 | Trace works for a single writer-authored promise (AUDIT) | Evidence trace must serve one emergent promise, not only a generated set | Angle | AUDIT craft D-025 |
| 67 | Machine-verified span state on AI links (AUDIT) | Every AI-asserted source link marked verified-span / claimed-unverified / writer-created; only verified may export | Angle/AI | AUDIT ai F-4 |

### Production / derived outputs

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 68 | Structured directions live with the script | Presenter/delivery notes, visual cues, on-screen text, clips, assets, timing without polluting spoken prose | Production | PRODUCT-SHAPE |
| 69 | Derived autocue / teleprompter copy | Autocue text derived from the script, the primary presenter output | Production | PRODUCT-SHAPE, CHARTER |
| 70 | Derived captions / subtitles | Caption output (Arabic timed-text: cps/cpl constrained) | Production | PRODUCT-SHAPE, AUDIT craft F-07 |
| 71 | Derived chapters | Chapter output meeting platform rules (first 00:00, ≥3, ≥10s each) | Production | AUDIT craft F-07 |
| 72 | Derived rundown / cue sheet | Rundown, cue sheet and asset list (audit: cut rundown/camera/gesture for solo format) | Production | PRODUCT-SHAPE, sketch 05, AUDIT craft F-07 |
| 73 | Quote sheet / evidence appendix export | A source/quote sheet derived from the script's own links — publishable credibility artifact | Production/Integrity | sketch 05, AUDIT opp-map, prov O-1 |
| 74 | Description source block | The ~20 published sources derived from script links into a video-description block | Production | AUDIT craft F-07 gap 4 |
| 75 | Visual / on-screen-text prompt list keyed to spans | On-screen-text and visual prompts keyed to spoken spans — the real editor handoff | Production | AUDIT craft F-07 |
| 76 | Stale-output tracking | Derived outputs (RUN/AUTO/CUES) expose their last-current revision and go visibly stale after a script change; no silent "current" | Production | SCENARIO-02, WI-003 |
| 77 | Stale-export guard | Export may update or deliberately use an older labelled revision, but never silently present old as current | Production | SCENARIO-02 |
| 78 | Placeholder status for unsupplied assets | Distinguish "declared but not supplied" from "supplied" (visual placeholders) | Production | sketch 05, AUDIT ux P2-1 |
| 79 | Emphasis / pause performance layer | Keep a light performance layer (emphasis, pause) reflecting the observed colour bands/highlights | Production | AUDIT craft F-07 |
| 80 | Arabic autocue requirements (AUDIT) | RTL scroll, glyph-width line limits, tashkeel-strip-except-quotation, numeral-speed handling for teleprompter | Production/Arabic | AUDIT arabic AR-16 |
| 81 | Autocue as a tested artifact (AUDIT) | Thought-length line-breaking, preserved emphasis/pause, bidi isolates around Latin runs, real-prompter-app acceptance test | Production/Arabic | AUDIT craft F-08 |
| 82 | As-recorded text object (AUDIT) | Capture what was actually said (drifts from script) as the base for captions, archive, continuity | Production | AUDIT craft F-05 gap 5 |
| 83 | Publish pack (AUDIT) | One derived bundle: prompter copy + Arabic-constrained captions + platform chapters + description source block | Production | AUDIT opp-map G-27, craft opportunities |

### Rehearsal

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 84 | Rehearsal preview mode | Later timed performance / low-fidelity performed-episode preview reading the script | Rehearsal | PRODUCT-SHAPE |
| 85 | Alternate-version rehearsal & compare | Rehearse and compare alternate versions without damaging the active draft | Rehearsal | PRODUCT-SHAPE |
| 86 | Counterfactual rehearsal (P2) | Later counterfactual rehearsal and low-fidelity performed-episode preview | Rehearsal | WRITING-CRAFT-PROGRAM P2 |
| 87 | Recorded read as timing spine (AUDIT) | Record the writer reading a block → measured duration, stumble markers, pronunciation capture, prompter validation, caption base | Rehearsal/Timing | AUDIT craft F-06, ux G-8, O-4 |

### Workspace customization

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 88 | Dockable/floating/multi-display panels | Panels can dock, resize, collapse, float or move to another display | Workspace | PRODUCT-SHAPE, sketch 06 |
| 89 | Configurable toolbar & shortcuts | Toolbar and keyboard shortcuts are user-configurable | Workspace | PRODUCT-SHAPE |
| 90 | Saved layouts per task | Layouts saved for Writing, Structure, Research, Production or personal tasks | Workspace | PRODUCT-SHAPE |
| 91 | Custom lenses, rubrics, tool recipes | Writer can create custom lenses/rubrics/tool recipes later | Workspace/Craft | PRODUCT-SHAPE |
| 92 | Strong recoverable default layout | A dependable default always available and recoverable ("defaults strong, not mandatory") | Workspace | PRODUCT-SHAPE, sketch 06 |
| 93 | Supports many writer styles | Same product serves source-first, outline-first, draft-first, revision-first, exploratory writers | Workspace | PRODUCT-SHAPE |
| 94 | Progressive disclosure controls noise | Menus/inspectors reveal capability on demand; disclosure never hides capability or forces linearity | Workspace/UX | PRODUCT-SHAPE |

### Multilingual / Arabic / bidi

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 95 | Configurable language profiles | Register, dialect, code-switching, numeral style, mixed-direction as labelled writer-chosen profiles with a recoverable default | Arabic | D-026, SCENARIO-03 |
| 96 | Preserve-as-entered / logical order | Preserve entered characters and logical storage order; never silently store visual order or convert | Arabic | PRODUCT-SHAPE, SCENARIO-03 |
| 97 | Scoped, previewed text transformation | Any text transformation previews affected paragraphs/spans and is accepted explicitly | Arabic | PRODUCT-SHAPE |
| 98 | Per-paragraph + embedded-run direction | Direction as inspectable, persistent, per-block/per-run relationships surviving reorder/undo/copy/export | Arabic | PRODUCT-SHAPE, AUDIT ux P1-4 |
| 99 | Role/status separate from language/direction | Content role, validation status, authenticity claims kept separate from language/locale/direction settings | Arabic | PRODUCT-SHAPE |
| 100 | Native-validation gate for dialect profiles | Representative conversational profiles disabled until source/native-specialist evidence establishes scope; PROFILE-C stays disabled | Arabic | D-026, SCENARIO-03 |
| 101 | Model output cannot claim authenticity | Model-generated placeholders can never establish dialect authenticity | Arabic/AI | D-026 |
| 102 | Numeral-family configurability | Preserve/European/Arabic-Indic/Eastern/custom numeral mapping (audit: make per-role not per-doc) | Arabic | SCENARIO-03, AUDIT arabic AR-12 |
| 103 | Split D-005 into language vs layout (AUDIT) | English UI strings (cheap) separated from LTR layout; logical CSS properties + direction-aware content surfaces from day one | Arabic/UX | AUDIT arabic AR-5, ux P1-4 |
| 104 | Canonical-equivalence quotation identity (AUDIT) | Compare protected quotations under NFC canonical equivalence, report the specific changed cluster, not a hash boolean | Arabic/Integrity | AUDIT arabic AR-2, prov RPI-05 |
| 105 | Per-span language identity (BCP-47) (AUDIT) | Language tag per span (alongside direction) for screen-reader voice switching, DOCX w:lang, proofing routing | Arabic/A11y | AUDIT gap G-22, arabic AR-18 |
| 106 | Two comparison relations (AUDIT) | Lenient normalized relation for search; strict canonical relation for quotation identity; byte identity for storage — never confused | Arabic | AUDIT gap G-23, arabic AR-19 |
| 107 | Per-show lexicon / transliteration ledger (AUDIT) | Grows from the writer's own accepted spellings; consistency (not correctness) checks; foreign-name transliteration consistency across a series | Arabic/Continuity | AUDIT arabic AR-10, opp-map |
| 108 | Suppress MSA-normative correction (AUDIT) | First-class behaviour: do not flag legitimate dialect spellings as errors | Arabic | AUDIT arabic AR-10 |
| 109 | Keyboard-layout-switch minimization (AUDIT) | "Insert Latin token" affordance / per-field input-source memory to reduce Arabic↔Latin toggling | Arabic/UX | AUDIT arabic AR-6 |
| 110 | Hidden-control-character inspector (AUDIT) | Detect/show RLM/LRM/isolate chars injected on paste; never silently retained inside a protected span | Arabic/Integrity | AUDIT arabic AR-6/AR-11 |
| 111 | Date/calendar convention profile (AUDIT) | Month-name region, Hijri/Gregorian/dual dating, ordering — same status as numerals | Arabic | AUDIT arabic AR-13 |
| 112 | Arabic-correct duration estimation (AUDIT) | Estimate from characters/syllables (not whitespace tokens), calibrated on the owner's own aired episode durations | Arabic/Timing | AUDIT arabic AR-17 |
| 113 | Reading-aid (tashkeel) overlay (AUDIT) | Vowel-mark overlay stored separately from the protected string; rendered into autocue, original retained in archive | Arabic/Production | AUDIT prov RPI-05 |
| 114 | Span-styling that respects cursive joining (AUDIT) | Test that inline source/quote/review highlighting doesn't break Arabic cursive joins | Arabic/Page | AUDIT arabic AR-7 |

### AI role & control

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 115 | AI augments; writer decides | Suggestions inspectable, attributable, editable, rejectable, retryable, reversible | AI | D-007, CHARTER |
| 116 | AI proposes operations/alternatives, not verdicts | AI offers candidate operations and alternatives, never authoritative judgments | AI | PRODUCT-SHAPE |
| 117 | Writer sees what will change before accepting | Preview of consequences before acceptance for consequential/AI/meaning-changing operations | AI | PRODUCT-SHAPE, D-031 |
| 118 | No chat-first / no decorative AI | AI is not the primary interface; no card maze, forced stages, fake metrics or decorative AI | AI | D-016, CHARTER |
| 119 | AI proposal object | Candidate op with input scope, output, model/provider metadata, source links, uncertainty, disposition | AI | WI-007 model |
| 120 | Provider-neutral adapter, disabled until invoked | AI behind one replaceable provider boundary; off until the writer invokes a named op and can see what is sent | AI/Arch | WI-007 |
| 121 | Selection + invoked verb → inline diff (AUDIT) | AI result renders as a tracked change in place with ordinary undo; no standing chat/proposal panel | AI/UX | AUDIT ai F-3 |
| 122 | Consequence-not-authorship review ladder (AUDIT) | Three-tier apply/confirm/review keyed to reversibility & fidelity, not to "AI did it" | AI/UX | AUDIT ai F-3 |
| 123 | AI as editor & checker, not dialect ghostwriter (AUDIT) | Point AI at verifiable non-voice ops (reference/terminology resolution, contradiction/dropped-thread detection, counterpressure, alternatives); keep it out of writing Sudanese prose | AI | AUDIT ai F-2 |
| 124 | Review-item resolution as beachhead AI op (AUDIT) | First bounded AI op: resolve the 14 collaborator comment-type questions against supplied sources | AI/Review | AUDIT ai F-15 |
| 125 | AI-introduced-fact gate (AUDIT) | AI text asserting a fact not traceable to a supplied span is marked unsupported, can't be silently accepted or exported without recorded acknowledgment | AI/Integrity | AUDIT ai F-5 |
| 126 | Register-drift / MSA-ification indicator (AUDIT) | Deterministic proportion-of-AI-retained-tokens + MSA-marker ratio per section, score-free | AI/Arabic | AUDIT ai gap 2 |
| 127 | Span-level origin stripe (AUDIT) | Durable human / ai-accepted / ai-edited / imported-from-research authorship per span, queryable, off by default | AI/Integrity | AUDIT prov RPI-09, ai gap |
| 128 | Assistance ledger + fade instrument (AUDIT) | Declining invocation rate per operation type across episodes as the measurable "fade"/craft-transfer signal | AI/Craft | AUDIT ai F-7 |
| 129 | Withheld-answer (coach vs ghostwriter) variant (AUDIT) | Alternate returning finished text vs a question/constraint to test independence | AI/Craft | AUDIT ai F-7 |
| 130 | Model-version pinning + AI regression golden set (AUDIT) | Pin model per workspace/op; golden-input regression suite; tie accepted suggestion to exact model | AI | AUDIT ai F-11 |
| 131 | Per-episode AI-use disclosure statement (AUDIT) | Derived disclosure of how much of an episode was model-generated, from stored provenance | AI/Integrity | AUDIT ai F-12, opp-map |
| 132 | Split Q-004 privacy boundaries (AUDIT) | Separate: published material to API (now), unpublished spans under no-train terms (later), owner-archive few-shot (gated) | AI/Privacy | AUDIT ai F-6 |
| 133 | Owner-corpus few-shot for dialect (AUDIT) | Retrieval/few-shot from aired scripts (in-register) as the dialect-fidelity lever, gated on backup/privacy | AI/Arabic | AUDIT ai F-2/F-14 |
| 134 | Local/offline model path (AUDIT) | Open-weight Arabic model behind the adapter for privacy/offline (capability-priced, not cost-driven) | AI/Arch | AUDIT ai F-10 |
| 135 | Research treated as untrusted AI input (AUDIT) | Delimit imported research as data not instruction; show exactly what is sent; keep V1 AI tool-less (prompt-injection defense) | AI/Security | AUDIT ai F-13 |
| 136 | Deterministic spoken-form checks (AUDIT) | Consonant-cluster/tongue-twister flags, breath length per unit, numeral-reading ambiguity, repeated-word proximity — no AI needed | AI/Craft | AUDIT ai O-5 |

### Craft-learning model & research method

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 137 | Craft as optional lenses, not lessons | Learning delivered via affordances/optional explanations; no wizard, course, gamification or "beginner mode" | Craft | D-013, WRITING-CRAFT-PROGRAM |
| 138 | No universal script score / mandatory framework | Prohibit a composite quality score or forced formula; keep craft context-sensitive | Craft | D-014, CHARTER |
| 139 | Model/Coach/Scaffold/Fade/Reflect assistance modes | Same tools, adjustable assistance: show examples / diagnose / offer constraints / reduce help / preserve decisions | Craft | WRITING-CRAFT-PROGRAM |
| 140 | Named lenses carry provenance & limitations | Every framework named as an optional lens with source and limits (Save-the-Cat, three-act, etc. allowed only here) | Craft | PRODUCT-SHAPE, D-013 |
| 141 | Deterministic/AI/hybrid boundary | Explicit classification of which operations are deterministic vs AI vs hybrid; hybrid demands most transparency | Craft/AI | WRITING-CRAFT-PROGRAM |
| 142 | Practice-record schema | Structured record capturing purpose, trigger, inputs/op/output, context, criteria, examples/counterexamples, source, evidence class, confidence, tool potential, control, risks | Research-method | WRITING-CRAFT-PROGRAM, WI-005 |
| 143 | Twelve craft research lanes | Writing process, film/drama, episodic TV, documentary, narrative journalism, radio/podcast, explainer video, comedy, rhetoric, learning science, production, oral performance | Research-method | WRITING-CRAFT-PROGRAM |
| 144 | Triangulated evidence standard | Each lane triangulates declared practice + observed artifact + outcome evidence, with explicit limits | Research-method | WRITING-CRAFT-PROGRAM |
| 145 | Warning register (claims to not encode) | Explicit list of popular-but-weak claims (mandatory 3-act, "hook in 5s", 1 page=1 min, readability=quality, retention=causation, dopamine myths) | Research-method | SOURCE-REGISTER |
| 146 | Source register with status vocabulary | Candidate/Access-needed/Acquired/Read/Synthesized states; "candidate status is not evidence"; rights per source | Research-method | SOURCE-REGISTER |
| 147 | Rights-clean research discipline | Buy/borrow/license; paraphrased notes with edition+page; link don't redistribute; separate private library from product knowledge | Research-method | WRITING-CRAFT-PROGRAM |
| 148 | Personal humor / callback library | Writer's own jokes in their own register with usage/"burned" state, structurally distinct from Source (a joke can never be cited as evidence) | Craft/Continuity | WRITING-CRAFT-PROGRAM, AUDIT opp-map |
| 149 | Jokes marked distinct from claims (AUDIT) | Model can mark "this line is a joke, not an assertion" — the boundary where a factual show gets in trouble | Craft/Integrity | AUDIT craft gap 7 |
| 150 | Practice records as addressable data (AUDIT) | Any suggestion can cite a practice record (basis_ref) with confidence/limits — attributable advice generic AI can't give | Craft/AI | AUDIT opp-map §1 |
| 151 | Blind-review validation battery | Blind reviewers assess angle/structure/clarity/engagement/voice/fidelity/spoken-quality/producibility; disagreement stays visible | Research-method | WRITING-CRAFT-PROGRAM, CHARTER |
| 152 | Transfer test | After repeated use, can a writer solve a similar problem with reduced assistance | Research-method | WRITING-CRAFT-PROGRAM |
| 153 | Anti-overfitting stress tests | Test invented evidence, bad advice, formulaic suggestions, voice flattening, archive overfitting | Research-method | WRITING-CRAFT-PROGRAM, A-005 |

### Continuity / archive / second-order

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 154 | Archive as retrieval/annotation, not workspace | Past episodes are archive evidence for retrieval, annotation, pattern hypotheses, post-air learning | Archive | D-009 |
| 155 | Longitudinal archive learning (P2) | Cross-episode pattern mining and post-air analysis | Archive | WRITING-CRAFT-PROGRAM P2 |
| 156 | Provenance-linked corpus & correction propagation (AUDIT) | Research→source→caution→span→revision→aired lineage enabling "this source was retracted — which of my 40 episodes rest on it?" | Archive/Integrity | AUDIT opp-map §1 |
| 157 | Minimal continuity surface in V1 (AUDIT) | Per-show terminology/pronunciation list, "said on air before" note on a claim, open-promises list — dumb, no AI | Continuity | AUDIT craft F-12 |
| 158 | Aired-revision anchor / published_as (AUDIT) | Record which revision aired (platform/URL/datetime/derived output) — basis for corrections & post-air comparison | Integrity/Archive | AUDIT prov RPI-04 |
| 159 | Correction/retraction-after-air workflow (AUDIT) | Post-air lifecycle: pinned comment / description edit / follow-up, knowing what was said and sourced to what | Integrity | AUDIT prov gap 1, gap G-13 |
| 160 | Source-link rot + mid-writing revision handling (AUDIT) | Periodic reachability checks + content-hash change detection (retraction while writing) | Integrity | AUDIT prov RPI-15 |
| 161 | Close-paraphrase & self-plagiarism checks (AUDIT) | N-gram similarity of a script span vs its research/source, and across the 40-episode archive — no verdict | Integrity | AUDIT prov RPI-08/RPI-17 |
| 162 | Annotated export for fact-check/legal (AUDIT) | Generate a fact-checker-style annotated draft (each statement tied to backup) from links already held | Integrity/Production | AUDIT prov O-1 |
| 163 | Cross-episode source register (AUDIT) | "Which episodes cited this source" as one query across the archive | Archive/Integrity | AUDIT prov O-2 |
| 164 | Contributor/actor attribution (AUDIT) | Actor field on Review item / Revision / Source (who found/accepted it) for credit & accountability | Integrity | AUDIT prov RPI-13 |
| 165 | Provenance-poor import marking (AUDIT) | Imported archive episodes visibly distinguishable from natively-authored (no links/anchors) | Integrity/Archive | AUDIT prov D-002/D-003 |
| 166 | Deadline / degrade-gracefully mode (AUDIT) | Every provenance/review affordance skippable in the moment and recoverable afterward, so a rushed episode keeps lineage | UX/Integrity | AUDIT craft F-13 |
| 167 | Watched-inbox + quick-entry capture (AUDIT) | Offline capture-away-from-desk substitute for a mobile companion (named non-goal with re-entry condition) | Capture | AUDIT ux G-7, opp-map |

### Help / documentation (V1 product surface)

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 168 | Searchable, contextual, version-aligned help | In-product help, quiet until requested, linking to the relevant guide/reference; no forced beginner tour | Help | PRODUCT-SHAPE |
| 169 | Task-oriented guides + reference + shortcuts | Getting-started path, per-job guides, feature/state/terminology reference, shortcuts/customization | Help | PRODUCT-SHAPE |
| 170 | AI-provenance & stale-output docs | Documentation of accept/edit/reject/retry/undo/recovery, current vs stale derived outputs, privacy boundaries | Help | PRODUCT-SHAPE |
| 171 | Arabic/bidi/quotation/accessibility docs | Help covers Arabic, mixed-direction, quotation fidelity and accessibility behavior | Help | PRODUCT-SHAPE |

### Recovery / integrity / NFR capabilities

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 172 | Offline-first core | Page/Structure/Sources/comments/recovery/search/export all work network-disabled; no content leaves without a scoped writer action | NFR | WI-007, WI-008 |
| 173 | Atomic accepted operations | Every accepted content op + its relationships commit atomically | NFR | WI-007 |
| 174 | Autosave + snapshots + crash recovery | ≤1s idle autosave, session undo/redo, named snapshots, crash-recovery restoring source links/review/output identity | NFR | WI-007 |
| 175 | Revision inspect & restore | Immutable revisions with operation/provenance; inspect earlier revisions and restore a chosen one | NFR/Recovery | WI-007 |
| 176 | Neutral versioned format outliving the stack | Exportable neutral form that outlives Electron/ProseMirror/DB; versioned migration-tested storage | NFR/Arch | WI-007, WI-008 |
| 177 | Secure desktop boundary | Sandboxed renderer, context isolation, no Node in renderer, typed allowlisted IPC, strict CSP, validated URLs, fail-closed | NFR/Security | WI-008, WI-007 |
| 178 | DOCX/PDF/autocue/JSON export | Clean DOCX, PDF, autocue/plain text and open JSON bundle; report unsupported features honestly rather than dropping silently | NFR/IO | WI-007 |
| 179 | DOCX comment round-trip with surviving anchors (AUDIT) | Import DOCX comments onto stable spans, export with anchors intact, re-import reviewer edits re-anchored by identity — the review wedge | Review/IO | AUDIT craft F-04, ux O-5, opp-map |
| 180 | Accessibility target (WCAG 2.2 AA) | Keyboard operation, visible focus, non-color-only status, screen-reader labels, keyboard-accessible drag equivalent | NFR/A11y | WI-007 |
| 181 | Typed status values / text-enumerable relationships (AUDIT) | Status as data with mandatory labels; no relationship existing only in a visual view (accessibility + non-color-only) | NFR/A11y | AUDIT gap G-25, ux P2-6 |
| 182 | Measured responsiveness targets | 50k-word open <2s, typing <50ms, structure move reflected <100ms — measured not assumed | NFR | WI-007 |
| 183 | Application-data-location decision (AUDIT) | Where the live SQLite workspace lives vs the streamed-Drive world, and how it's backed up | NFR/Arch | AUDIT gap G-06 |
| 184 | Arabic Editing Qualification (AEQ) gate (AUDIT) | Human-typed Arabic acceptance suite (caret traversal, grapheme boundaries, word selection, quotation identity, clipboard round-trip) before feature work | NFR/Arabic | AUDIT arabic AEQ |
| 185 | Usage-retention "usable" criterion (AUDIT) | Does the owner keep choosing the studio for episode N+1 (4-week real-usage gate), not just "completed one task" | NFR/Method | AUDIT gap G-08 |

### Agentic development method (the third asset)

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 186 | Cold-resume operating system | A fresh agent can resume from repository state alone and name objective/decisions/blocker/next action — no chat history | Method | CHARTER, WI-001, E-005 |
| 187 | Single-write canonicality | Each fact/decision written once in its owning artifact; others link, never restate | Method | OPERATING-MANUAL |
| 188 | Four artifact layers | Foundation / living state (NOW + one work item) / governed knowledge / evidence | Method | OPERATING-MANUAL |
| 189 | Decision/assumption/question register | D-/A-/Q- register; rejected/superseded entries retained with pointers so nothing silently returns | Method | DECISIONS |
| 190 | One active work item per driver | One accountable integration driver; bounded work items with scope/non-scope/acceptance/failure/evidence | Method | OPERATING-MANUAL, WORK-ITEM template |
| 191 | Risk-tiered validation | Low/Medium/High tiers dictating required checks; observable evidence over agent assertion | Method | OPERATING-MANUAL |
| 192 | Owner-only interface (TL;DR briefs) | Owner reads only OWNER-BRIEF + current prototype/decision; plain-language, never Git/branch mechanics | Method | OPERATING-MANUAL, README |
| 193 | Frozen handoff + return-record contract | Codex↔Claude bounded outcome contracts stored as versioned handoffs; concise return records; two-line launcher to owner | Method | OPERATING-MANUAL, D-029/D-030 |
| 194 | Independent red-team gate | Scarce independent reviewer (Fable 5) for milestone red-teams; read-only, findings stay candidates until owner review | Method | D-019, D-034, WI-009 |
| 195 | Multi-lens audit panel | Whole-project audit via independent expert lenses (12), each reading source directly, dissent preserved | Method | WI-009, coverage inventory |
| 196 | Invisible Git + Drive recovery bundle | Agents use Git invisibly; canonical Drive folder + restorable history bundle; new-machine restore drill | Method/Recovery | OPERATING-MANUAL, E-002 |
| 197 | Concurrent-writer / Drive-conflict rule | Active-driver marker claim/release; preserve conflicted copies, integrator merges, never pick-newest | Method | OPERATING-MANUAL |
| 198 | Independent encrypted backup gate | Private corpus intake blocked until an encrypted backup independent of the Mac and Google account is restore-tested | Method/Privacy | D-023, Q-010 |
| 199 | Preserve influential source visuals | Influential non-text artifacts (the six sketches) kept in-project with provenance and explicit evidence boundary | Method | D-033, E-015 |
| 200 | Baseline observation sheet | Observer-only pre-tool metrics (time, interruptions, revision rounds, read-aloud passes) not altering the real workflow | Method/Evidence | BASELINE-OBSERVATION-SHEET, WI-002 |
| 201 | Evidence-sufficiency / stop-loss rules (AUDIT) | Named evidence-sufficiency rule and a kill/stop-loss criterion + owner-capacity estimate | Method | AUDIT gap G-35/G-36 |
| 202 | Publishable-record hygiene (AUDIT) | Strip owner email/home-path from history so the record can be a portfolio asset | Method/Privacy | AUDIT gap G-40 |

### Prototypes / proofs (demonstrated capability)

| # | Feature / Idea | One-line description | Category | Source doc |
|---|---|---|---|---|
| 203 | Structure-loop reorder proof | Disposable proof of move→preview→consequence→accept/reject→recover over synchronized Page/Structure | Proof | WI-003, wi-003-structure-loop-spike.html |
| 204 | Page/Structure mental-model proof | Differentiated document-Page vs compact-Structure with linked selection | Proof | WI-004, wi-004-*-spike.html |
| 205 | Bidi risk spike + Unicode UBA fixtures | Disposable spike proving protected quotation/profile/clipboard/export mechanics against official Unicode 17.0.0 UBA suites | Proof/Arabic | SCENARIO-03, E-009, scenario-03-bidi-spike.html, unicode17-*.json |
| 206 | Extracted export/re-import fixture | Standalone export-and-reimport fidelity fixture | Proof/IO | scenario-03-extracted-export-fixture.html |
| 207 | Realistic research→Page→Structure proof | Research-synthesis→promise→source-linked structure→performed Arabic opening walkthrough on real public material | Proof | WI-006, wi-006-realistic-experience-proof.html |

---

## 3. Unique contributions (at risk of being lost)

These are Katib ideas that are **not obviously present** in the Deewan spec or the TABLEREAD/studio-vision "Cold Read, Tier-1 tools-only desktop UI" corpus. They are the strongest candidates for the owner's "lost most of them" concern:

1. **Source-span → script-span lineage as the product's spine** (#42/#43/#49/#53) — a drawn connector from a research passage to the exact spoken line, links created as a byproduct of *using* a passage, and a derived Coverage map of which script sections rest on nothing. Repeatedly named the single best, most differentiating idea; a studio built as a "familiar desktop editor" easily omits it.
2. **The full provenance/integrity schema** (#46/#54/#57–#62/#158–#165) — safe-use limits per note, sourcing-status (not fact-check), quotation-form taxonomy, translated-quotation objects, retrieved_at/content_hash/rights_class/verification_state, aired-revision anchor, correction-after-air, close-paraphrase/self-plagiarism, annotated fact-check export, cross-episode "which episodes cited this source". This whole editorial lifecycle is absent from a generic writing studio.
3. **Recorded read as the timing/pronunciation spine** (#87/#82/#112) — capture the writer reading → measured duration, stumble markers as a rewrite signal, pronunciation capture, prompter validation, caption base. The highest value-to-cost idea in the audit; nothing timing-related survives in a "tools-only" outline UI without it.
4. **Formal-quotation exact-string protection + canonical-equivalence identity** (#48/#104/#106) — byte/codepoint-exact protected quotations surviving edits/moves/clipboard/export, compared under Unicode canonical equivalence, with two distinct comparison relations (search vs identity). A genuinely rare capability.
5. **Configurable language/register/dialect/numeral/calendar profiles with a native-validation gate** (#95/#100/#101/#102/#111) — including the discipline that model output can never establish dialect authenticity and PROFILE-C stays disabled until a named specialist protocol opens it.
6. **Per-show lexicon / transliteration-consistency ledger** (#107/#108/#157) — consistency-not-correctness spelling and foreign-name transliteration across a 40-episode series; the highest-value Arabic feature, directly evidenced by the real comment load.
7. **AI as editor-and-checker with a consequence-not-authorship review ladder and provenance-washing defense** (#122/#123/#124/#125/#127) — including machine-verified span state on every AI-asserted link, an AI-introduced-fact gate, durable span-origin stripes, and register-drift indicators.
8. **The "publish pack" and description-source-block** (#83/#74/#70–#75) — Arabic-constrained captions + platform chapters + prompter copy + a sources block derived from the script's own links, the weekly-used output no competitor tool produces.
9. **Craft as optional named lenses with provenance + the practice-record/warning-register research method** (#137/#140/#142/#145/#146/#150) — attributable advice that cites a practice record with confidence/limits, and an explicit register of popular-but-weak claims to *not* encode.
10. **Minimal cross-episode continuity surface** (#157/#156/#163) — terminology/pronunciation list, "said on air before", open-promises list, and correction propagation across the series — treated as active writing need, not deferred archive intelligence.
11. **DOCX comment round-trip with surviving anchors as the adoption wedge** (#179) — lets the two Word-based collaborators keep reviewing without installing anything; distinct from real-time co-editing.
12. **Deadline / degrade-gracefully mode** (#166) — provenance/review affordances skippable in the moment and recoverable afterward, so a rushed weekly episode keeps its lineage.
13. **The agentic development method as a coequal, portfolio-grade asset** (#186–#202) — cold-resume operating system, single-write canonicality, frozen handoff/return contracts, multi-lens red-team, recovery drills. This is a whole "product" Deewan/TABLEREAD does not carry.

---

## 4. Overlap note (dedupe against Deewan / studio-vision)

Ideas here that clearly duplicate concepts the Deewan spec / studio-vision corpus already carry, so a later union can merge rather than double-count:

- **One-script / synchronized-views / projections thesis** (#1–#4) overlaps the TABLEREAD "one Cold Read object, multiple lenses" direction — same core, different vocabulary.
- **Page = serious document editor; Structure = compact map; direct drag reorder, no Accept/Reject ceremony** (#9/#27/#28/#38) overlaps the studio's Page/Outline-and-desktop-editor intent and the owner's drag-and-drop principle.
- **Studio feel: collapsible left nav, contextual right inspector, restrained toolbar, command palette, progressive disclosure, dockable/saveable layouts** (#11–#14/#88–#94) overlaps the owner's stated FCP/Premiere/Photoshop UI principles almost exactly.
- **English-first UI (LTR chrome) + multilingual content, Arabic/bidi as a solved approach** (#95–#98/#103) overlaps D-028 and the studio's Arabic-bidi findings; the Katib nuance (split language vs layout, logical CSS) is the incremental addition.
- **Studio scope excludes fact-checking / verification / contradiction adjudication** — Katib's D-006 "product does not adjudicate truth" (#54) matches Deewan D-029; note Katib *does* model sourcing/verification *state* (not verdicts), which is the reconcilable nuance.
- **AI as augmentation, inspectable/reversible, never chat-first, no fake metrics** (#115–#118) overlaps the studio's Tier-2 AI-deferred, human-control posture and anti-SaaS stance.
- **Stale-derived-output tracking, undo/redo, revision restore, crash recovery, autosave** (#76/#174/#175) overlaps standard editor expectations already implied by the studio build.
- **Export to DOCX/PDF/autocue/JSON** (#178) overlaps the studio's export intent.
- **Local-first desktop, Electron/React/ProseMirror/SQLite stack** (#7/#8/#172/#176/#177) overlaps the studio's implementation direction (Deewan is already a local web+API app; the desktop-shell specifics are the delta).
- **Help/documentation as a V1 surface** (#168–#171) is generic-but-shared product hygiene.

Net: the *thesis, editor shell, AI-control posture, Arabic-content stance, and export basics* overlap; the *research-lineage/provenance/integrity system, recorded-read timing, dialect-lexicon/register machinery, publish-pack, craft-lens research method, cross-episode continuity, and the agentic method asset* are where Katib is additive and most at risk of being lost.
