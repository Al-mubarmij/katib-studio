# Studio Borrowing Research — 2026-08-13, Pass 4

_Supporting research for [`../STUDIO-IDEA-ATLAS.md`](../STUDIO-IDEA-ATLAS.md). Exploratory reference, not build authority._

## Scope

This pass continues beyond the first 636 stable atlas candidates into four under-mined traditions:

- advanced IDEs and live software-construction environments;
- lighting, scenography, show control, choreography, spatial audio, and remounting;
- collective narrative, argument, scenario, systems, and participatory-futures practice;
- human-factors engineering and built-in production quality.

The standard is not novelty by vocabulary. A retained idea must introduce a distinct operation, object, evidence boundary, or cross-room mode; name its canonical owner; and improve the studio's ability to carry ambitious work from intention through encounter and consequence.

No item in this file is approved or scheduled. Every corresponding atlas candidate remains `UNDECIDED` until an explicit owner disposition is recorded.

---

# 1. Advanced IDEs and live software-construction environments

## Main finding

Katib already contains the obvious IDE borrowings: semantic navigation, structured refactoring, search, local History, worktrees, dependency closure, debugging, deterministic agent runs, and rehearsal before adoption.

The deeper opportunity is what mature development environments do when structure is incomplete, generated results must be reproducible, assumptions need challenge, failure conditions should be generated, and independent local work must converge without lying about conflict. These imports create real studio objects—not code-themed chrome.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| The Language Server Protocol separates a tool's capabilities and bounded requests from any one editor; Tree-sitter grammars can represent incomplete syntax and expose error/missing nodes rather than refusing the whole document. [Language Server Protocol](https://microsoft.github.io/language-server-protocol/), [Tree-sitter grammar guide](https://tree-sitter.github.io/tree-sitter/creating-parsers/3-writing-the-grammar.html), [Tree-sitter query syntax](https://tree-sitter.github.io/tree-sitter/using-parsers/queries/1-syntax.html) | **Semantic Service Contract**, Authorial Grammar Profile, and Draft Fault/Ambiguity Cards let new creative structures become inspectable while unfinished writing remains writable. LSP capability is not trust or permission; TRUST-015/016 remains the action-authority owner. | IDE-021–023 |
| Lean exposes a proof state as explicit goals, hypotheses, sub-obligations, and transformations of those obligations. Katib borrows visible obligation state, not mathematical-proof authority over interpretation or truth. [Theorem Proving in Lean 4](https://docs.lean-lang.org/theorem_proving_in_lean4/), [Functional Programming in Lean: propositions and proofs](https://docs.lean-lang.org/functional_programming_in_lean/Interlude___-Propositions___-Proofs___-and-Indexing/) | **Obligation Proof State** and Assumption Switchboard expose what a declared invariant/claim still depends on and what reopens when an assumption is withdrawn. | IDE-024, IDE-025 |
| Bazel describes hermetic actions, declared/actual dependencies, and rebuilds driven by dependency graphs and action inputs. Katib adapts the causal discipline, not a build language. [Bazel hermeticity](https://bazel.build/concepts/hermeticity), [Bazel dependencies](https://bazel.build/versions/8.2.0/concepts/dependencies), [Bazel build files](https://bazel.build/concepts/build-files) | **Reproducible Output Recipe** and Projection Invalidation Ledger identify a declared triggering dependency or preserve an unknown-dependency state; Transformation Order Comparator is a Katib-native synthesis for examining non-commuting creative transforms. | IDE-026–028 |
| Jupyter kernel messages preserve request/reply and execution context; browser developer tools support conditional breakpoints and performance traces tied to an exact run. [Jupyter messaging](https://jupyter-client.readthedocs.io/en/stable/), [Chrome breakpoint types](https://developer.chrome.com/docs/devtools/javascript/breakpoints), [Chrome performance profiling](https://developer.chrome.com/docs/devtools/performance/overview) | **Inquiry Cell Receipt**, Semantic Breakpoint, and Projection Cost Trace make analysis/generated outputs inspectable without turning Katib into a notebook or profiling collaborators. | IDE-029, IDE-030, IDE-032 |
| Program slicing starts from a declared behavior criterion and derives the program elements relevant to it. [Weiser, “Program Slicing,” ICSE 1981](https://userweb.cs.txstate.edu/~rp31/papersSQ/WeiserSlicing.pdf) | **Minimal Support Slice** is Katib synthesis applying forward/backward criterion-based traversal to its declared semantic graph. “Minimal” is bounded by the graph, traversal criterion, and algorithm—not all meaning or context. | IDE-031 |
| Coverage-guided fuzzers generate and minimize inputs that violate a property, then retain them as regression cases. [LLVM libFuzzer](https://llvm.org/docs/LibFuzzer.html) | **Generative Invariant Lab**, Perturbation Family, and Counterexample Cabinet let the studio attack its own declared obligations with Arabic, crop, caption, rights, timing, and degraded-route variations. | IDE-033–035 |
| Lockfiles capture dependency resolution; local-first practice values immediate local ownership and later synchronization; Git exposes staged merge results and remembers conflict resolutions without claiming semantic agreement. [npm package-lock](https://docs.npmjs.com/cli/v7/configuring-npm/package-lock-json/), [Local-first software](https://www.inkandswitch.com/essay/local-first/), [Git merge-tree](https://git-scm.com/docs/git-merge-tree.html), [Git rerere](https://git-scm.com/docs/git-rerere.html) | **Compatibility Contract and Upgrade Diff**, Local Authority Envelope, and Semantic Conflict Staging support autonomous work and honest convergence without a hidden conflict-free-collaboration promise. | IDE-036–038 |
| Spreadsheet precedent/dependent tracing exposes calculation inputs; service diagnostics explain which capability produced a result. [Excel precedent/dependent tracing](https://support.microsoft.com/en-us/excel/display-the-relationships-between-formulas-and-cells), [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) | **Derived Rule Card** and Rule Run Explanation give non-programmers bounded, readable calculations and “why did this run/qualify?” answers without a hidden low-code system. | IDE-039, IDE-040 |

### Katib-native synthesis boundary

- LSP contributes capability/request separation; it does not grant a service trust, epistemic authority, or permission to act.
- Bazel contributes explicit action/dependency and hermetic-recipe mechanics; it does not establish Katib's Transformation Order Comparator.
- Jupyter and browser developer tools contribute run receipts, breakpoints, and traces; they do not establish a semantic support slice.
- npm lockfiles, local-first principles, and Git merge mechanics contribute dependency, local-persistence, and conflict patterns; they do not establish Katib's semantic compatibility contract, intent-aware conflict staging, or shared-authority model.
- These translations are product synthesis with the proof boundaries stated below, not capabilities demonstrated by the cited source systems.

## Candidate mechanics and interactions

- **IDE-021 Semantic Service Contract:** a parser, Arabic analyzer, renderer, citation checker, or craft module declares supported Katib object kinds, bounded operations, schemas, version, source scope, provider-stated epistemic status, and failure modes. TRUST-015/016—not the service—owns permission to act.
- **IDE-022 Authorial Grammar Profile:** progressively declare structural forms—scene, speaker turn, source block, social-card sequence, cue, citation, refrain, label, episode beat—without requiring formalization before writing. Parse results project over CORE-002 identities.
- **IDE-023 Draft Fault and Ambiguity Card:** preserve a parser's missing, malformed, or multiply recoverable range, expected constructs, recovered interpretation, grammar version, and local disposition. It is a structural witness, not a verdict that the writing is wrong.
- **IDE-024 Obligation Proof State:** open one invariant, promise, release condition, right, or editorial claim as explicit assumptions, sub-obligations, attached witnesses, unresolved branches, and exceptions. Satisfaction applies only to the declared predicate and evidence set.
- **IDE-025 Assumption Switchboard:** temporarily disable or replace a declared assumption and reveal which obligations, outputs, or decisions reopen. It shows modeled dependency; it cannot discover every hidden assumption or decide which premise is reasonable.
- **IDE-026 Reproducible Output Recipe:** save exact declared inputs, versions, profiles, transformation order, environment constraints, and result fingerprint for a consequential PDF, social manifestation, subtitle file, public page, label set, or package. It makes re-rendering deliberate without promising platform identity.
- **IDE-027 Projection Invalidation Ledger:** attach staleness to the triggering declared dependency edge changed by a source, font, term, image, rule, service, or renderer update, or preserve unknown/undeclared dependency; offer a bounded rerun route without silent rebuild or implied urgency.
- **IDE-028 Transformation Order Comparator:** compare `A -> B` with `B -> A` for transforms such as translate/redact, normalize/align, crop/caption, or substitute/reflow. Preserve divergent results and the selected route without declaring an aesthetically or ethically correct order.
- **IDE-029 Inquiry Cell Receipt:** a Live Workbench cell retains question, exact objects, inputs, method/service version, output, errors, and promotion to finding/proposal/query recipe/discarded scratch. Reruns create new receipts rather than rewriting prior inquiry.
- **IDE-030 Semantic Breakpoint:** pause a proposed projection when a declared event occurs—a quotation loses its source, an Arabic name falls back, private material crosses public scope, a prerequisite moves after its dependent reveal, or a caption exceeds duration. It catches only modeled paths and conditions.
- **IDE-031 Minimal Support Slice:** from a claim, passage, cue, translation, output, or correction, return the smallest declared graph needed to support/render/authorize/contextualize it and the reverse affected slice. Minimality applies only inside the named graph and traversal criterion.
- **IDE-032 Projection Cost Trace:** cross-probe a heavy render, analysis, package, or agent run into source objects, transforms, tools, durations, failures, and external dependencies. It diagnoses one run; it never scores people, effort, or creative worth.
- **IDE-033 Generative Invariant Lab:** generate varied declared contexts for a bounded property under a named generator/version, domain, seed, shrink/size rule, and run budget; retain the smallest failure found under that rule and budget. Passing cases never establish universal compliance or real audience experience.
- **IDE-034 Perturbation Family:** deliberately remove, delay, crop, reorder, revoke, substitute, compress, or degrade a declared property and preserve the mutation, result, and recovery choice. It is not penetration testing or a universal resilience claim.
- **IDE-035 Counterexample Cabinet:** the smallest failure found under a declared generator/version, seed, size/shrink rule, and budget remains addressable with source state, target condition, expected property, result, disposition, and rerun triggers. It demonstrates one reproduced case, not frequency or severity.
- **IDE-036 Compatibility Contract and Upgrade Diff:** reusable assemblies, services, grammars, font pairings, term sets, or room templates declare supported schemas/conditions, significant properties, compatibility range, and breaking changes; an upgrade runs in a reversible treatment against affected consumers.
- **IDE-037 Local Authority Envelope:** every consequential local operation carries object scope, attributed actor, source revision, and preconditions. It proves local persistence only. Later states distinguish locally recorded, submitted/peer-observed, accepted-as-effective in named shared/public scope, collision, refused-by-named-authority, and unknown.
- **IDE-038 Semantic Conflict Staging:** stage independently produced intent, assumptions, affected relations, source scopes, and render consequences side by side; adopt one, compose a new resolution, defer, or preserve separate treatments. Old resolutions remain references, never automatic answers.
- **IDE-039 Derived Rule Card:** a non-programmer defines a typed, read-only local calculation or query whose inputs, scope, formula, dependencies, result, and errors stay visible. It is not a general programming language or hidden automation route.
- **IDE-040 Rule Run Explanation:** for a rule, scheduled check, or bounded automation, answer why it ran, why an object qualified, inputs, changes, non-qualifiers, and forbidden actions. A Derived Rule emits only result/finding/proposal; mutation or public action must cross IDE-008's receipt and TRUST authority.

## Katib-native compound extensions

### Semantic Composition Kernel

```text
declared creative structure
  -> authorial grammar profile
  -> tolerant parse and ambiguity witnesses
  -> bounded semantic services
  -> Inspector / refactor / Workbench operations
  -> source-scope and action receipts
```

This lets Katib grow structurally legible forms—poem sequence, oral-history transcript, exhibition labels, treatment, social campaign, live score—without hard-coding every form or becoming an editor-extension marketplace.

### Causal Output Engine

```text
reproducible output recipe
  -> declared dependency graph
  -> known declared invalidation chain or unknown dependency
  -> transform-order comparison
  -> semantic breakpoint
  -> rerun and projection trace
```

The creator can answer which declared upstream condition explains a change, preserve unknown environmental/platform causes, identify the pipeline and order used, bound what should rerun, and show where the route should pause next time.

### Adversarial Integrity Lab mode

`Generative Invariant Lab -> Perturbation Family -> Counterexample Cabinet -> Proof Pull Wall / Output Theatre / Arabic Production System`

The lab attacks the work's own declared properties—cropped cards, missing captions, numeral variants, source revocation, font fallback, delayed cues, lost channels—without calling generated cases production proof.

### Autonomous Local Studio

`Local Authority Envelope -> explicit sync/effectiveness states -> Semantic Conflict Staging -> Compatibility Contract / Upgrade Diff`

Independent work remains attributed and recoverable locally; shared/public effectiveness is separate; convergence exposes real editorial collision; reusable systems evolve under compatibility terms.

## Deliberate non-retentions

- No source-code editor, parser-generator UI, theorem prover, notebook clone, build console, package registry, Git client, spreadsheet, or low-code application builder.
- No structural grammar required before writing, and no parse fault treated as an authorial error.
- No formal-proof rhetoric for interpretation, factual truth, legal clearance, accessibility, audience response, or release worthiness.
- No autocomplete-for-creativity philosophy, hidden semantic service authority, automatic refactor, auto-merge, or reused conflict resolution without staged consequence.
- No “all tests passed” release verdict. Generated cases and perturbations remain bounded evidence beside human acceptance, recipient witness, target proof, and observed public reality.
- No performance trace used to score a writer, collaborator, reader, or agent.
- No synchronization treated as consent, agreement, receipt, delivery, or harmonious collaboration.
- No user-authored rule that is unreadable, unscoped, irrevocable, or silently allowed to change authorial/public state.

---

# 2. Live, spatial, and site-realization traditions

## Main finding

A live/site-specific realization should be legible as a connected, revisable, witnessed expression:

```text
authored work and score
  -> intended spatial / perceptual effect
  -> declared site configuration
  -> cue and technical realization
  -> rehearsal / commissioning evidence
  -> as-encountered public instance
  -> remount, adaptation, and archive witness
```

Katib should not become a lighting desk, media server, QLab clone, CAD package, spatial-audio console, or venue-management system. Its role is to keep the lighting look, projection map, acoustic field, movement phrase, and audience route connected to exact work moments, sites, audience positions, and observed results—without treating technical signals as proof of human experience.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| AVIXA frames audiovisual verification as named performance criteria, test procedures, timing, reporting, and evidence; theatre technical-information practice makes site conditions explicit for visiting productions. [AVIXA systems-performance verification](https://www.avixa.org/resources/standards/av-systems-performance-verification), [ABTT theatre information](https://www.abtt.org.uk/resources-guidance/theatre-information/) | **Site Configuration**, Surface Passport, Technical Rehearsal Test Protocol, Commissioning Matrix, As-installed Receipt, Remount Fit Dossier, and Portable Site Envelope separate planned, tested, installed, and transferable conditions. | SPATIAL-001, SPATIAL-003, SPATIAL-021–025 |
| Spatial-audio systems model named spaces, nodes/zones, trajectories, inputs, and room/listening conditions. [Meyer Sound Spacemap Go](https://docs.meyersound.com/products/en/user-guide---spacemap-go.html) | **Spatial Address Board**, Perceptual Effect Contract, Audience Position Set/Matrix, Acoustic Field Contract, Spatial Trajectory Witness, and Hearing-Zone Card connect authored effect to position/time evidence without importing a vendor routing model. | SPATIAL-002, SPATIAL-005–007, SPATIAL-015–017 |
| QLab and Disguise distinguish cue lists, groups, relative/absolute time, preview, timeline jumping, mapping, projection surfaces, and external control; show-control systems distinguish commands from feedback/confirmation. [QLab cue sequences](https://qlab.app/docs/v3/general/cue-sequences/), [QLab cue lists](https://qlab.app/docs/v4/general/cue-lists/), [QLab preview semantics](https://qlab.app/docs/v5/scripting/osc-dictionary-v5/), [Disguise cue lists](https://help.disguise.one/designer/timeline-tracks-transports/cue-list), [Disguise theatre sample](https://help.disguise.one/cloud/disguise-drive/designer-sample-projects), [Alcorn McBride show-control guide](https://alcorn.com/library/manuals/man_scguide.pdf) | **Stage Transformation State**, Cue Basis Contract, Cue Dependency Graph, State-isolated Cue Preview, Command/Acknowledgement/Effect Triplet, Projection Placement, calibration receipt, and cross-surface witness make the technical route explainable while specialist control stays external. | SPATIAL-004, SPATIAL-008–014 |
| Labanotation practice uses scores, rehearsal/performance observation, and collaboration among notator, choreographer, and performers to preserve and restage movement. [Dance Notation Bureau services](https://www.dancenotation.org/labanotation-services/) | **Movement Phrase Passport**, Multi-angle Movement Witness Set, and Staging Variation Ledger preserve relationships and legitimate variation without claiming video or machine inference is definitive choreography. | SPATIAL-018–020 |
| US accessibility guidance distinguishes accessible routes and dispersed/varied assembly positions. These are US requirements, not a universal compliance regime. [US Access Board accessible routes](https://www.access-board.gov/ada/guides/chapter-4-accessible-routes/), [assembly areas](https://www.access-board.gov/ada/chapter/ch08/) | **Arrival, Threshold, and Exit Contract** plus Site Route Rehearsal give encounter/access waypoints durable identity while rejecting visitor tracking and compliance claims. | SPATIAL-026, SPATIAL-027 |

## Candidate mechanics and interactions

### Site, surface, effect, and audience position

- **SPATIAL-001 Site Configuration:** MUSE-012 owns venue/context facts; SPATIAL-001 owns the event-specific arrangement of declared spatial addresses/surfaces; MISSION-005 pins it into an active operation; STATE-008 compares versions. It owns no venue, work, inventory, availability, or safety fact.
- **SPATIAL-002 Spatial Address Board:** name “rear gauze,” “east threshold,” “gallery listening zone,” “stage-left rail,” or “caption monitor B”; cross-probe uses in score, cue, output, access route, and witness. Semantic address is distinct from survey coordinates.
- **SPATIAL-003 Surface Passport:** a screen, gauze, wall, LED area, floor, speaker cluster, lectern, or entrance keeps usable region, orientation, opacity, access, obstruction, and known limitations separate from content rendered onto it.
- **SPATIAL-004 Stage Transformation State:** at a score point, compare intended and witnessed scenery, bodies, light, projection surfaces, and usable routes with prior/next states. It does not replace drawings or certify operation.
- **SPATIAL-005 Perceptual Effect Contract:** attach an authored spatial/perceptual aim to an exact work moment, position set, Significant Properties, and permitted loss—never a universal audience-emotion claim.
- **SPATIAL-006 Audience Position Set:** declare representative seats, standing/listening zones, wheelchair/companion positions, entrances, late-arrival states, and remote feeds; choose one as an Output Theatre condition. No people tracking.
- **SPATIAL-007 Multi-position Encounter Matrix:** project one effect across position and time as witnessed, untested, obstructed, alternate, or unknown. Evidence at one cell proves nothing about another.

### Cue dependencies, projection, and acoustic fields

- **SPATIAL-008 Cue Basis Contract:** each consequential cue declares human call, prior-event follow, score-relative time, external timecode, condition wait, or deliberate manual trigger rather than inheriting semantics from list position.
- **SPATIAL-009 Cue Dependency Graph:** project prerequisites, parallel cues, inhibitions, substitutions, recoveries, and downstream relations over canonical cue objects. Declared dependency is not automatic or safe causality.
- **SPATIAL-010 State-isolated Cue Preview:** rehearse one cue/group against an exact baseline without advancing the program; compare intended effect, preview result, and live-safe substitute. Preview is not a public/site witness.
- **SPATIAL-011 Command / Acknowledgement / Effect Triplet:** keep command sent, technical receipt/acknowledgement where available, and separately observed effect or unknown as three typed events. A console acknowledgement never proves visible, audible, accessible, or public effect.
- **SPATIAL-012 Projection Placement Contract:** bind a semantic visual treatment to a surface, usable region, masking/crop policy, orientation, duration, position assumptions, and a reference to the authorized MISSION-010 fallback representation/scope. File, render, screen, placement, fallback authority, and public witness remain distinct.
- **SPATIAL-013 Mapping and Calibration Receipt:** record source settings, tool/version, operator role, target surface, time, result, and known deviation after physical alignment/remapping. A receipt does not promise enduring alignment or appearance.
- **SPATIAL-014 Cross-surface Continuity Witness:** test one visual, caption, or disclosure across named surfaces/positions and record crop, split, concealment, timing, and limitations without certifying every display or viewpoint.
- **SPATIAL-015 Acoustic Field Contract:** declare narrative source, intended apparent position, movement envelope, listening zone, foreground/background relation, and access route independently of speaker brand/routing.
- **SPATIAL-016 Spatial Trajectory Witness:** compare planned/performed audio paths against semantic landmarks, timebase, field configuration, exceptions, and fallback. A panner path never proves perceived movement.
- **SPATIAL-017 Spatial Hearing-Zone Card:** extend AUDIO-004 with named location, system state, language/access route, listener position, masking condition, and evidence type; neither meters nor one listener establishes all-zone intelligibility.

### Movement, commissioning, remount, and access route

- **SPATIAL-018 Movement Phrase Passport:** a phrase keeps roles, count/tempo basis, spatial anchors, formation/relationship, quality notes, source witnesses, and Significant Properties while pointing to—not replacing—notation and embodied knowledge.
- **SPATIAL-019 Multi-angle Movement Witness Set:** align score/time with named captures whose angle, distance, tempo, and condition remain explicit. No camera becomes the true movement score.
- **SPATIAL-020 Staging Variation Ledger:** compare source staging, performer interpretation, venue adaptation, access adjustment, and remount; preserve legitimate differences without a correctness score or implied rights grant.
- **SPATIAL-021 Technical Rehearsal Test Protocol:** exact baseline, position, cue/action, expected result, observer role, permitted instrumentation, evidence form, and retest trigger for one named condition. Passing proves only that criterion under those conditions.
- **SPATIAL-022 Commissioning Matrix:** compose conditions, protocols, evidence, exception references, and recommission triggers. PRESS-006/007, MISSION-003, and RECON-002 retain acceptance, exception authority, and unresolved-difference disposition. Not a safety certificate or readiness score.
- **SPATIAL-023 As-installed Spatial Receipt:** capture actual configuration, mapping/calibration references, links to the authority records for accepted deviations, active baseline, acceptance scope, and unknowns at opening/handover. It owns no approval state and stays distinct from intent and later as-run evidence.
- **SPATIAL-024 Remount Fit Dossier:** compare earlier realization with a new site across configuration, addresses, surfaces, positions, access, technology, permitted loss, substitutions, and unresolved incompatibilities before changing the score.
- **SPATIAL-025 Portable Site Envelope:** classify what travels unchanged, can be substituted, needs reauthoring, remains local-only, or cannot travel; bind rules to Significant Properties, Rights, and Effectivity without authorizing substitution.
- **SPATIAL-026 Arrival, Threshold, and Exit Contract:** author site-specific entry, orientation, choice, rest, language/access switch, leave/re-entry, and emergency-information route as encounter conditions—never code-compliance certification or predicted human movement.
- **SPATIAL-027 Site Route Rehearsal:** move declared encounter positions through arrival, thresholds, zones, breaks, exits, and recovery; attach attributed barriers and alternatives to waypoints. No crowd simulation, heat map, biometric inference, or visitor surveillance.

## Katib-native compound systems

### Spatial Realization Chain

```text
work / score
  -> effect contract
  -> site configuration + addresses + surfaces
  -> cue / visual / acoustic / movement realization
  -> technical rehearsal and commissioning
  -> as-installed / as-run / as-encountered witnesses
  -> remount, adaptation, or archive
```

This is the live counterpart to the Conditioned Output Chain.

### Cue Dependency System

`semantic moment -> cue basis/dependencies -> isolated preview -> command -> acknowledgement if any -> separately witnessed effect -> deviation/recovery`

It makes technical behavior accountable without confusing console events with public reality.

### Audience Field Theatre

`effect contract + declared positions/routes + visual surfaces/acoustic fields/co-visible information -> multi-position matrix -> route rehearsal -> actual-position witnesses`

This generalizes stage, exhibition, projection, installation, pop-up, and hybrid live work without simulating psychology.

### Living Choreographic Score

`movement phrase + spatial anchors + role interpretation -> notation and multi-angle witnesses -> rehearsal takes -> staging variation -> performed instance -> remount/archive`

The value is preservation of relationship, history, integrity, and legitimate variation—not a dance-notation editor.

### Re-siting and Remount System

`original realization -> portable site envelope -> new site configuration -> fit dossier and declared loss/substitution -> targeted recommissioning -> new expression and witness`

## Room consequence

**Live and Site Realization Studio** is justified because it has a distinct job and stopping point: effect contracts, spatial state, position sets, cue bases, technical tests, commissioning, and remount comparison become one witnessed site-realization package or one explicit unresolved condition.

It owns no manuscript truth, lighting/programming data, media-server project, CAD drawing, equipment inventory, safety certification, or public-operation control.

## Deliberate non-retentions

- No GrandMA, ETC, QLab, Disguise, Vectorworks, d&b, Meyer, show-control, venue-management, choreography-notation, or CAD clone inside Katib.
- No raw DMX/OSC/timecode/device telemetry presented as audience proof; command, acknowledgement, and effect remain separate.
- No photoreal digital twin treated as site proof and no “sightline,” “immersive,” “intelligible,” or “accessible” scorecard.
- No movement capture or AI inference silently promoted to definitive choreography.
- No audience-flow monitoring, counting, heat maps, biometrics, behavioral optimization, or hidden location tracking.
- No copied rider/previous configuration treated as fit; no technical rehearsal reduced to a generic task board; no physical difference promoted to anomaly before it needs containment or repair.

---

# 3. Collective narrative, scenarios, systems, and participatory futures

## Main finding

Most apparent borrowings from writers' rooms, story departments, tabletop/world-building, argument mapping, mediation, red teams, and participatory design are already owned by Threads/Promises/Curves, Treatments, the Identity Graph, Evidence, Law, Model Shop, Interpretation, and Mission Operations.

Only four additions survive consolidation. They add scenario-world logic, option-by-scenario exposure, explicit feedback mechanisms, and a witness for what imagined futures reveal about the present.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| Government and OECD foresight practice uses bounded focal questions, drivers/uncertainties, multiple coherent scenarios, narrative elaboration, and stress-testing of options. Scenarios are not forecasts or assigned probabilities. [UK Futures Toolkit](https://www.gov.uk/government/publications/futures-toolkit-for-policy-makers-and-analysts/the-futures-toolkit-html), [OECD Strategic Foresight](https://www.oecd.org/en/about/programmes/strategic-foresight.html), [UK exercising guidance](https://www.gov.uk/government/publications/exercising-best-practice-guidance/exercising-best-practice-guidance-html) | **Scenario Logic Card** and Decision Exposure Card let Model Shop compare a narrative, output, or operation against several internally coherent condition-worlds without modifying the base work or recommending a winner. | SCEN-001, SCEN-002 |
| Systems-thinking practice distinguishes reinforcing/balancing feedback, delays, and the need to make hypothesized relationships explicit. [CDC: Looking for feedback](https://www.cdc.gov/polaris/php/thinking-in-systems/looking-for-feedback.html) | **Causal Mechanism and Feedback Lens** adds attributed mechanism, delay, evidence, confounders, and counterexamples to a qualitative loop while keeping causal claims inside Knowledge/Evidence. | SYS-001 |
| Futures-literacy practice uses imagined futures to reveal assumptions and frames in the present; participatory examples involve authored future-facing artifacts and plural perspectives. [UNESCO Futures Literacy](https://www.unesco.org/en/futures-literacy?hub=355), [UNESCO participatory-futures example](https://www.unesco.org/en/articles/egyptian-youth-rethink-future-wellbeing-2050) | **Anticipatory Frame Witness** preserves a future artifact separately from the present assumptions, hopes, and fears participants say it exposes, under explicit participation/reuse/withdrawal terms. | FUT-001 |

## Candidate mechanics and interactions

- **SCEN-001 Scenario Logic Card:** select a bounded question and consequential uncertainties; compose several coherent worlds with timeframe, drivers, assumptions, scope, inclusions/exclusions, and a short lived-experience narrative. KNOW-013 owns the scenario set and KNOW-002 owns assumptions; a scenario is neither a treatment nor evidence about what will happen.
- **SCEN-002 Decision Exposure Card:** attach one proposed narrative choice, output, policy, or operation to each scenario; record what survives, fails, changes purpose, requires a condition, or stays unknown; run a chosen consequence in temporary state. ENG-013 owns the simulation; exposure is not anomaly, score, approval, or recommendation.
- **SYS-001 Causal Mechanism and Feedback Lens:** draw an attributed relation between named conditions and declare direction, mechanism, scope, delay, evidence, counterexample/confounder, and status; compose reinforcing/balancing loops and open each edge to sources or alternative narratives/interventions. It is qualitative interpretation, not causal proof, root-cause finding, simulation, or leverage-point recommendation.
- **FUT-001 Anticipatory Frame Witness:** in a consented session, participants author a future-facing scene, letter, image, or day-in-the-life and then separately annotate the present assumptions, fears, hopes, and frames they believe it reveals. Preserve plurality and make any product response explicit; no preference aggregate, consensus, forecast, or community mandate.

## Katib-native compound mode

### System Story Lens

```text
bounded question + drivers + uncertainties
  -> coherent scenario worlds and narratives
  -> decision exposure across scenarios
  + optional attributed causal/feedback lens
      -> mechanism, evidence, confounders, counterexamples, and delays
  + optional consented participatory-futures branch
      -> future artifact -> participant-declared present frames
      -> plurality + participation/reuse/withdrawal terms
  -> attributed, revisable interpretation
```

Scenario exposure does not require a causal model. FUT-001 remains a separate, consented witness rather than being absorbed into scenario logic. This mode spans Evidence Room, Shape Room, Model Shop, and relevant Field work; it creates no new truth store or room.

## Deliberate non-retentions

- No standalone writers-room board, world bible, lore database, tabletop manager, branching-story graph, or character simulator: existing structure, Identity, Treatment, and Interactive Narrative systems already own those objects.
- No generic argument-map or debate-scoring layer: claims, assumptions, sources, alternatives, reservations, decisions, and authority already belong to Evidence, Knowledge, and Law.
- No military command aesthetic, competitive war-game scoring, red-team theatre, probability assignment, forecast ranking, or automated “robust option” recommendation.
- No causal arrow presented as causal proof, root cause, quantitative simulation, or authoritative leverage point.
- No participatory-futures session treated as representative public opinion, consensus, permission, policy mandate, or prediction; contribution, reuse, withdrawal, and plurality remain explicit.

---

# 4. Human factors, mistake-proofing, and built-in production quality

## Main finding

The useful import is not generic “usability” or factory efficiency. It is a pair of disciplined operating loops:

1. **Encounter verification:** declare the real people, environment, interface, and consequential route; rehearse under those conditions; distinguish exploratory evidence from evidence about a frozen release condition.
2. **Built-in quality:** prevent or expose a known mismatch at the earliest responsible step, inspect the first real instance before multiplying it, and preserve the difference between process evidence and output evidence.

These loops belong inside Fit Room, Output Theatre, Production Packet, Proofing, Rehearsal, and Public Operations. They do not justify a generic QA department, a risk score, or a factory metaphor for creative work.

## Source mechanics and Katib translations

| Source mechanic | Katib translation | Atlas IDs |
|---|---|---|
| FDA human-factors guidance separates intended users, use environments, and user interfaces; identifies critical tasks; and distinguishes formative evaluation from validation of a final design. This is medical-device guidance, so Katib borrows the analytical distinctions—not its regulatory authority or harm classification. [FDA human-factors guidance](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/applying-human-factors-and-usability-engineering-medical-devices), [FDA human-factors considerations](https://www.fda.gov/medical-devices/human-factors-and-medical-devices/human-factors-considerations) | **Encounter Condition Triad**, Critical Encounter Route, Representative Condition Matrix, and Evidence-Phase Label make “preview” answer who used what, where, through which exact sequence, and what the observation can support. | HUMAN-001–005 |
| FDA's operational model follows perception, interpretation/decision, manipulation, system reception, response, and feedback; NASA's human-integration material treats human-system design as a lifecycle concern with lessons, rationale, and explicit integration processes. [FDA device-user operational context](https://www.fda.gov/medical-devices/device-advice-comprehensive-regulatory-assistance/human-factors-and-medical-devices), [NASA Human Integration Design Handbook](https://www.nasa.gov/organizations/ochmo/human-integration-design-handbook/) | **Perception-to-Feedback Trace**, Use-Difficulty / Close-Call Record, Instruction-Dependence Map, and Maintainer Route Rehearsal expose where an encounter or operation failed without blaming a person or assuming consumption is the only use. | HUMAN-003, HUMAN-006–008 |
| ASQ mistake-proofing distinguishes source, self, and successive inspection; warning from control; and methods that eliminate, replace, facilitate, detect, or stop a known error route. [ASQ mistake-proofing](https://asq.org/quality-resources/mistake-proofing) | **Source-Condition Interlock** projects existing CLIN-005 preconditions, Inspection-Position Declaration is carried by the inspection receipt, and Stop-the-Line Hold uses CLIN-012. Together they place a named invariant at the earliest useful boundary without creating competing control records. | QUALITY-001–003 |
| ASQ quality plans connect requirements, process steps, responsibilities, standards, inspections, changes, work-order travellers, tolerances, packaging, delivery, and resulting records. [ASQ quality plans](https://asq.org/quality-resources/quality-plans) | **First-Instance Witness**, Live Output Traveller, cumulative tolerance inspection, boundary specimens, inspection-method receipts, downstream-mismatch backflow, and paired process/product evidence deepen Production Packet and Proofing without creating another delivery owner. | QUALITY-004–010 |
| Toyota describes jidoka as building quality into the process by detecting an abnormality and allowing work to stop so a defective series is not passed downstream; Just-in-Time connects each stage to what the next stage actually needs. Katib adapts the stop and pull principles, not automotive throughput targets. [Toyota Production System](https://www.toyota-global.com/company/history_of_toyota/75years/data/automotive_business/production/system/change.html), [Toyota production-system history](https://www.toyota-global.com/pages/contents/investors/ir_library/sec/pdf/20-F_201703_final.pdf) | **Stop-the-Line Hold** contains only an affected output family; downstream pull is represented by explicit recipient/destination demand in the Live Output Traveller rather than speculative derivative copies. | QUALITY-001, QUALITY-005 |

## Candidate mechanics and interactions

### Human encounter evidence

- **HUMAN-001 Encounter Condition Triad:** every meaningful rehearsal names the participating person/role characteristics that matter, the actual use environment, and the exact interface or representation. It never substitutes a demographic persona for a person or observed condition.
- **HUMAN-002 Critical Encounter Route:** identify the exact audience/operator steps where omission, misidentification, lost context, inaccessible action, wrong destination, or irreversible public action would materially break the intended encounter. “Critical” is an owner-declared consequence relation, not a severity score.
- **HUMAN-003 Perception-to-Feedback Trace:** for an interactive or operational moment, record what was available to perceive, how the person described their interpretation, what action they attempted, what Katib or the destination received, what changed, and what feedback returned. The trace does not infer cognition.
- **HUMAN-004 Representative Condition Matrix:** select real combinations of language, literacy, access route, familiarity, device, input method, lighting/noise, motion, interruption, connectivity, and collaboration condition that the work is intended to survive. Coverage remains explicit and incomplete.
- **HUMAN-005 Evidence-Phase Label:** distinguish exploratory/formative rehearsal used to discover and change a design from release-condition confirmation against a pinned artifact/configuration. A successful exploratory session does not validate a later build; a confirmation witness proves only its named route and conditions.
- **HUMAN-006 Use-Difficulty / Close-Call Record:** preserve confusion, hesitation, recovery, workaround, near-miss, and successful-but-fragile completion with exact route and conditions. It remains observation until promoted through KNOW-003/CLIN-007; it becomes a live anomaly only when MISSION-008 criteria are met.
- **HUMAN-007 Instruction-Dependence Map:** reveal every encounter step that succeeds only because of onboarding, a label, a manual, a facilitator, remembered convention, or specialist knowledge. It does not assume instruction is bad; it prevents training from hiding an interface dependency.
- **HUMAN-008 Maintainer Route Rehearsal:** rehearse opening, checking, updating, migrating, repairing, revoking, correcting, handing over, and retiring a work—not only consuming it. Merge ENG-017, Archive, Rights, Recovery, and role-specific Production Mirrors.

### Quality built into the creative-production route

- **QUALITY-001 Stop-the-Line Hold:** CLIN-012 owns the hold's target, basis, scope, expiry, override, restart, and history; MISSION-008 applies it when live containment is required. An authorized participant can invoke it only for the affected batch, destination family, or operation. It grants no manuscript authority and cannot silently widen.
- **QUALITY-002 Source-Condition Interlock:** project CLIN-005 consequential-action preconditions at the earliest responsible source step and link PRESS-002 proof plus TRUST-018 external-execution controls. Confirm exact revision, identity, language, right, destination, access channel, asset, or recipient route; never mutate work through an invisible auto-fix.
- **QUALITY-003 Inspection-Position Declaration:** as a required field of QUALITY-008, state whether a check occurs before the step, by the producer immediately after it, at the receiving next step, at final assembly, or after public observation. Different positions answer different questions; repeating the same weak check does not create confidence.
- **QUALITY-004 First-Instance Witness:** after a meaningful configuration, renderer, template, language, asset, or route change, inspect the first actual output instance before authorizing multiplication. It extends CRAFT-020 Test Tile, CRAFT-018 Batch Card, and Production Proofing; it is not a universal release gate.
- **QUALITY-005 Live Output Traveller:** a materialized projection of Production Packet moves with one output family through source baseline, destination/recipient demand, operations, tolerances, checks, witnesses, exceptions, handling, package, delivery, and return. It owns none of those records and prevents an unrequested speculative derivative from masquerading as current work.
- **QUALITY-006 Cumulative Tolerance Stack:** ENG-005 owns each local allowance; this view calculates and visualizes how translation, shortening, timing, crop, scale, color, compression, captioning, and platform transformations accumulate. Several locally permitted changes can still exceed the declared end-to-end intent.
- **QUALITY-007 Boundary Specimen Board:** pin concrete accepted, accepted-with-exception, rejected, ambiguous, and not-yet-tested examples beside the condition, named authority, effective time/expiry, exception scope, and untested space that bound the disposition. Specimens teach a boundary but never become a universal taste model.
- **QUALITY-008 Inspection-Method Receipt:** every automated or human check declares artifact/configuration, characteristic inspected, inspection position, method/tool/version, operator or witness role, calibration/reference where relevant, coverage, blind spots, result, and evidence. A check result never proves what the method could not observe.
- **QUALITY-009 Downstream Mismatch Backflow:** when a mismatch appears downstream or in public, navigate to the earliest responsible condition/check that could have prevented or exposed it; preserve the escaped instance, response, changed mechanism, and outputs needing reproof. It is learning and correction reach, not blame assignment, and it does not presume legitimate variation is a defect.
- **QUALITY-010 Process Evidence / Product Evidence Pair:** show separately that the declared production route was followed and that the actual output satisfied named invariants under observed conditions. Neither substitutes for the other: a correct process can yield an unexpected output, and a good-looking output can conceal an uncontrolled route.

## Katib-native compound extensions

### Human Encounter Verification Loop

```text
TRUST-006/007 + FIELD-010 participation, capture, reuse, withdrawal, and retention terms
  -> intended encounter and consequence
  -> person / environment / interface conditions
  -> critical route and representative matrix
  -> exploratory rehearsal and revision
  -> pinned release-condition confirmation
  -> actual encounter witness
  -> difficulty, close call, correction, or maintained route
```

Capture uses the minimum relevant role/condition data rather than identity data by default. This extends Fit Room, Output Theatre, Rehearsal, Accessibility, and Witness Cabinet. It makes preview accountable to real use without reducing creative encounters to task-completion metrics.

### Built-In Quality Route

```text
named output invariant
  -> earliest source-condition interlock
  -> declared inspection position and method
  -> if failed: CLIN-012 scoped hold / authorized exception / visible restart -> reproof
  -> first actual instance
  -> receiving-step handshake and batch continuation
  -> packaged / delivered / observed result
  -> downstream-mismatch backflow, correction reach, and reproof
```

This extends Production Packet, Production Proofing Lab, Test Tile, Batch Card, MISSION-008, and release reconciliation. It does not create a QA silo.

No new room is warranted. **Critical Encounter mode** belongs in Fit Room and Output Theatre; **First-Instance / Boundary-Specimen mode** belongs in Production Proofing Lab.

## Deliberate non-retentions

- No import of medical-device regulatory authority, patient-harm terminology, mandatory validation regime, or claimed clinical safety.
- No demographic persona treated as evidence for an actual audience, community, collaborator, recipient, or operator.
- No task-completion, usability, defect, capability, maturity, or quality score standing in for a witnessed encounter and named criteria.
- No claim that onboarding, documentation, or training repairs a broken interface; instruction dependence remains visible even when instruction is appropriate.
- No inspection bureaucracy added after every step. Use the earliest responsible interlock and the smallest evidence that can answer the named question.
- No stop-the-line theatre, managerial veto, productivity surveillance, worker ranking, throughput target, or “lean” excuse to narrow the creative destination.
- No golden sample that silently becomes universal taste or freezes legitimate language, cultural, accessibility, or artistic variation.
