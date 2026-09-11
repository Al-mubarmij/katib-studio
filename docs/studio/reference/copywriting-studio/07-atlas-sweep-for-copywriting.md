# The Idea Atlas swept for copywriting

_Banner, 2026-09-11 (ADR 0221): evidence. The suggestions in §6 are the session's own reading, not a ruling. The ruling they wait on is row A24 in [`../../open-questions/A-waiting-on-the-owner.md`](../../open-questions/A-waiting-on-the-owner.md)._

**Provenance:** claude-sonnet-5 · subagent · 2026-09-06

_Part 7 of the copywriting solution. Written on the owner's instruction of 2026-09-06: one
agent sweeps the whole atlas for what serves a copywriter as it stands or with a twist, and
the report is kept in full. The session's own suggestions follow the sweep, below §5, and
change nothing above them._

## 1. How the sweep was done (what was read, in what order, what was skipped and why)

Read first, so "already planned" could be said honestly rather than guessed: part 5 (the
copywriter studio plan, all ten sections), part 1 (the fourteen pains and their answers),
part 2 (the feature map by family), and part 6 §2 (the hand-off stance the owner set for
judging findings). Then the atlas itself, `docs/studio/STUDIO-IDEA-ATLAS.md`, in its own
order: the 78 operating philosophies, the fast map of 89 compound capabilities, the "How
the future studio stays coherent" section, then every domain from I (CORE) to XXXII (CMP),
then the REJECT list. Nothing in the atlas was skipped; a domain with no plausible copy
use still gets its per-ID line in the compact list below, so the owner can see the sweep
reached it and can disagree.

This file is written and appended domain by domain as the sweep proceeds, not held in
memory for one final assembly, following the instruction that a pass which loses unwritten
work at the end has failed. §4's table and §5's counts are written last, after §3 is whole,
because they are a second pass over material already on disk.

## 2. The philosophies and the coherence section, read for copy

Most of the 78 philosophies are written for the video/production/archival/live-event
studio and do not bear on a copywriter's job at all (rights disputes, live broadcast
recovery, conservation of physical objects, signed-language interpretation, choreography).
The ones below say something a copywriter's studio should hear.

- **#3, every editable projection has a write-back law.** Already the shape part 5 uses
  for every derived asset (an ad cut from the Message writes back to "used in N assets").
  Direct bearing: a copywriter's ad, page, and email are all projections of the Message,
  and each must declare whether editing the asset writes through to the Message, stays
  local, or detaches. Part 5 assumes local-only (an asset's wording is its own once cut);
  this philosophy says that choice should be stated, not implicit. Minor gap, worth a line
  in the Message's own spec.
- **#8, a working set is not the whole work. Focus may defer material; it cannot erase
  obligations or disguise absence.** This is exactly the missing-list at hand-off (part 5
  §7): the brief's mandatories and the offer's facts must stay visible even when the
  writer is deep in one asset. Already planned, part 5 §4.4 and §7.
- **#17, constraints are authored commitments, not optimization objectives.** Bears
  directly on the brief's mandatories and the platform caps: a cap is a hard constraint to
  respect, never a target to game or a score to maximize. This underwrites ADR 0004's "no
  scores" stance applied to copy specifically — a five-star headline grader would violate
  this philosophy, not just the no-scores rule.
- **#20, a reusable instrument is a bounded contract grown from work, not an ambient
  plugin.** Bears on the craft rail (part 5 §4.6): each scaffold (AIDA, PAS, the four U's)
  should declare what it reads and what it proposes, rather than being an unexplained menu
  item. Confirms the existing design rather than adding to it.
- **#29, shared material is not shared understanding. Every handoff preserves local
  framing, assumptions, non-equivalences, and the recipient's right to read differently.**
  This is the deck's whole job (part 5 §7): the designer's pack and the client's pack are
  not the same document with a filter, they carry different framing for different readers.
  Already planned.
- **#33, influence is a declared relation, not incorporation or authority. One condition
  may shape a treatment only through an inspectable mapping and bounded target.** A real
  fit for the brief's two rungs (awareness and sophistication, part 1 pain 8): the rungs
  should visibly shape which craft sheet appears first, through a named mapping, rather
  than silently reordering the rail. Already planned as a rule (part 5 §4.6, "the order
  changes with the two rungs"); this philosophy is the general principle behind it.
- **#52, external round trips disclose loss.** Bears on export: when the copy deck is
  exported to Word or the strings grid to CSV, anything the destination format cannot
  carry (a linked proof passage, a version's "since V1" note) should say so rather than
  silently drop. Not named in part 5's hand-off section; worth a line when the deck's
  Word/PDF export is built (part 5 §9 unit 9).
- **Coherence section ("Studio Map / Room Floor / Instrument Surface").** This is
  architecture for the whole future studio (Compose, Shape, Source, Projection,
  Rehearsal, Output, Operations, Public Life, Archive) built around the video project's
  richer state. For the Copywriter Studio as part 5 specs it, the workspace stays inside
  the existing five-container Compose room (ADR 0013); nothing here changes that. The one
  transferable idea is **cross-probing** ("selecting an object in one instrument
  illuminates the same object elsewhere") — already the mechanism behind "used in N
  assets" and the coverage bar. Already planned in spirit; no new mechanism needed.

Nothing else in the 78 philosophies or the coherence section names anything a copywriter's
job needs that the above does not already cover.

## 3. The sweep, domain by domain

### I. Shared semantic foundation (CORE-001–021)

#### Use as is

None. This domain is the foundation layer the rest of the atlas builds on; its items are
too general to hand a copywriter directly, they need a domain-specific shape first (which
is what happens below and in the later domains).

#### Repurpose

- **CORE-003 · Passage Passport.** Source: general studio architecture (identity, source
  links, versions, translations, output uses, constraints, credits, instances,
  corrections in one record). Domain: I, Shared semantic foundation. Twist: for copy,
  one card per **proof point or claim** — not a passage in prose — holding its proof
  link, every asset that carries it, its Arabic pair, and whether it is still current.
  Step: drafting, review. Job kind: all. Stance: meets (states facts, no verdict).
  New or extends: extends the proof ledger and Materials (part 1 pain 3), giving each
  claim its own single card instead of only a ledger row. Confidence: medium — the ledger
  already does most of this; the "one card per claim" framing may be a restatement, not a
  new mechanism.
- **CORE-005 · Significant Properties.** Source: general studio ("owner-declared qualities
  that must survive a transformation: wording, order, timing..."). Domain: I. Twist: for
  copy, let the writer mark a specific phrase in the Message ("save 40%", the exact
  number) as a property that must survive verbatim into every asset that cuts from it,
  distinct from a pillar (a theme) or a mandatory (a policy phrase) — a third, narrower
  kind of must-say tied to one exact wording. Step: writing the Message. Job kind: all.
  Stance: meets. New or extends: extends the mandatories check (part 1 pain 10) with a
  narrower, per-phrase version. Confidence: medium.
- **CORE-007 · Transformation contract.** Source: general studio (every derivative
  declares input, rule, intended preservation, permitted loss, output, responsibility).
  Domain: I. Twist: make the Arabic "second write" (part 1 pain 11) declare, once, what
  it is allowed to change on purpose (the "White Friday, not Black Friday" transcreation
  move) versus what must survive — turning today's free-text translator's note into a
  small declared contract instead of prose alone. Step: the Arabic write. Job kind: all
  bilingual jobs. Stance: meets. New or extends: extends the translator's note (ADR 0071).
  Confidence: medium.
- **CORE-010 · Representation Status Mark.** Source: general studio (original, excerpt,
  translation, reconstruction, facsimile, placeholder, AI-derived, observed capture).
  Domain: I. Twist: label an Arabic section as a full transcreation, a literal
  translation, or not yet written — three plain states the trade already distinguishes
  (deliverables §3) — rather than leaving it implied by whether the translator's note is
  filled in. Step: the Arabic write, review. Job kind: bilingual jobs. Stance: meets.
  New or extends: extends the Translations node. Confidence: medium.
- **CORE-016 · Semantic clipboard.** Source: general studio (copy an object with its
  declared relationships; cutting previews what obligations are left behind). Domain: I.
  Twist: when a writer copies a proven headline (a Take) from one ad group into a new
  one, its proof link and pillar tag travel with it instead of becoming a bare string.
  Step: drafting, options. Job kind: ads, pages. Stance: meets. New or extends: extends
  Takes (part 1 pain 6). Confidence: medium.

#### Already planned

- **CORE-001 · Work / Expression / Manifestation / Instance model.** The Message-to-asset
  half is part 1 pain 1 and part 5 I1 (derived documents with birth records). The
  "Instance" half (what the audience actually encountered, post-publish) crosses the
  hand-off stance — see Not for copy.
- **CORE-002 · Object identity graph.** Underlies the term list, Materials, proof links
  and promise marks already named across part 1 and part 5 §4.
- **CORE-006 · Output Invariants.** The named examples (disclosure present, quotation
  exact, Arabic legible) are part 1 pains 3, 10 and 11 verbatim.
- **CORE-009 · Protected Source / Working Copy / Derived Output.** The Message as
  protected source and every asset as a derived, non-live-transcluded output is ADR 0038
  §3, cited in part 1 pain 1 and part 2 §2e.
- **CORE-012 · Proposed/Agreed/Effective/Performed/Delivered/Current state.** This is
  exactly "review states, plainly named" — part 1 §15 and part 2 §2h name it and defer it
  to later, which is where it stays here too.
- **CORE-014 · Honest unresolved state.** The missing-list (part 5 §7) and the open-promise
  and no-proof findings (part 1 pains 2 and 3) are this idea already applied to copy: an
  unresolved item is a durable, visible state, never forced closed.
- **CORE-017 · Selective change basket.** The compare lens and "since V1" as plain facts
  (part 1 pain 7, part 5 §4.5) already read a version's changes as coherent semantic
  facts, not raw text diff.
- **CORE-019 · Where-used / affected-by view.** This is the "used in N assets" reading and
  the coverage bar verbatim (part 1 pain 1, part 5 §4.4).

#### Not for copy

- CORE-001 (instance half): tracks what the audience actually encountered after publish;
  crosses "the studio ends at hand-off, nothing sends, buys, publishes" (part 6 §2).
- CORE-004 · Content Passport: its "current public condition" field is post-publish
  tracking; the pre-publish half is already the I0 brand object.
- CORE-008 · Material Loss Ledger: built for lossy media transformation (a recording
  compressed, a translation shortened); copy's version of "what got cut for space" is
  already the coverage bar's gap reading, so a second ledger would duplicate it.
- CORE-011 · Desired/Observed/As-operated state: needs a live, running public thing to
  observe; the studio never gets there.
- CORE-013 · Unknown-source-trail state: for ingesting found material of unknown
  provenance (archival documents, recovered manuscripts); a copywriter's swipe file is
  usually attributed to a known source (a review, an interview).
- CORE-015 · Originality channel: built to separate live-interpretation channels (floor
  speech, relay interpreter); copy's translation/transcreation distinction is simpler and
  already named in CORE-010's repurposing above.
- CORE-018 · Work Registrar: "which state is public" and "public uses" are post-publish;
  its pre-publish half (where an object is, its stage) is already the job/brand/asset
  hierarchy in part 5 §3.
- CORE-020 · Exact-edition time machine: reconstructing a historical render is a video/
  archival need; a copy version's text is already fully recovered by named versions.
- CORE-021 · Motif Family and Transformation Ledger: built for tracking a recurring
  image or phrase's transformations across a whole narrative work; copy's equivalent (a
  key phrase repeated across assets) is already served by the simpler pillar/thread
  mechanism, so a second, heavier system would not earn its keep.

### II. IDE and programming-language philosophy (IDE-001–060)

#### Use as is

- **IDE-001 · Living-object Inspector** and **IDE-002 · Definition/usage/projection
  navigation.** Source: IDE design (click an object, see its definition, uses,
  projections, constraints, actions). Domain: II. What the copywriter has: exactly the
  facts panel (part 5 §4.3) — click a claim and see its proof passage, click a term and
  see its do/don't pair, click a section and see which pillar it carries. Step: any.
  Job kind: all. Stance: meets. New or extends: this IS the facts panel; already planned
  in part 5 §4.3 in copy's own words. Confidence: high.
- **IDE-041 · Direct Semantic Manipulation Grammar** (direct reversible handles in the
  object's own projection, preview the result, record the operation, never raw
  coordinates). Source: IDE design. Domain: II. What the copywriter has: the whole
  studio's non-modal, direct-manipulation feel (ADR 0003) already applies here — dragging
  a Take into a slot, ticking a mandatory, is already this pattern. Step: any. Job kind:
  all. Stance: meets. New or extends: general studio principle already governing every
  copy surface part 5 describes. Confidence: high.
- **IDE-047 · Visible Vocabulary Field** (beside active material, show available object
  types, relations, transformations, examples; trying one makes a temp result, not a
  recommendation feed). Source: IDE design. Domain: II. What the copywriter has: the
  craft rail (part 5 §4.6) exactly — a drawer of scaffolds and checklists the writer can
  try, reordered by the two rungs, nothing pushed. Step: drafting. Job kind: all
  persuasive copy. Stance: meets. New or extends: already planned, part 5 §4.6.
  Confidence: high.

#### Repurpose

- **IDE-004 · Multilingual identity refactoring** (change a person's or institution's
  presentation across Arabic/Latin forms and transliterations while protecting
  quotations). Source: IDE, extended for Arabic identity work. Domain: II. Twist: rename
  the client's brand name's Arabic transliteration once (a spelling correction, a new
  house style) and have it propagate to every section that uses it, while any exact-quote
  or do-not-translate span (LEX-037, shipped) is left untouched. Step: the voice/brand
  step, the Arabic write. Job kind: all bilingual jobs. Stance: meets. New or extends:
  extends the do-not-translate marks and the term list. Confidence: medium.
- **IDE-016 · Narrative debugger** (step through a reader route, promise chain, claim
  chain, or cue sequence, inspecting state at each transition). Source: IDE design.
  Domain: II. Twist: turn the promise lane and the awareness ribbon (part 5 §4.4) from a
  whole-page bar into a step-through: click each ad-to-page promise pair, or each block
  of a long sales page, and see it in isolation before moving to the next. Step: review,
  revision. Job kind: ads, long sales pages. Stance: meets. New or extends: extends the
  promise lane and awareness ribbon. Confidence: medium.
- **IDE-017 · Reader-state stack trace** (at any point, show what the audience has been
  told, may remember, has not yet seen, and which assumptions this moment depends on).
  Source: IDE design. Domain: II. Twist: on a long sales page block, show plainly what
  the reader has already been told by this point (the price, the guarantee, an objection
  answer) so the writer can see if this block assumes something not yet said. Step:
  drafting a long sales page. Job kind: sales pages, sequenced email. Stance: meets. New
  or extends: extends the rung mark and awareness ribbon (I8, part 5). Confidence:
  medium-high — this is a real, currently-missing piece of the awareness ribbon: it names
  the sequence of rungs but not what facts have already landed.
- **IDE-036 · Compatibility Contract and Upgrade Diff** (declare supported schemas,
  breaking changes, affected consumers, and a reversible upgrade path). Source: IDE/
  package-management design. Domain: II. Twist: when a platform changes its published
  cap (Google resizes a headline field, Meta changes the primary-text limit), show every
  open job's affected slots and a reversible way to re-check them, instead of the writer
  discovering it by accident. Step: any step touching a slot format. Job kind: ads, UX
  strings. Stance: meets. New or extends: extends the ad Format's cap data (ADR 0024 §3,
  part 1 pain 5) with an upgrade/migration view. Confidence: medium.
- **IDE-042 · Projection Lens Contract** (every editable projection declares write-through
  to a named fact, local overlay, split/detach, or read-only). Source: IDE design.
  Domain: II. Twist: state plainly, for each preview (the search-result row, the ad
  card, the inbox row), that it is read-only — editing happens in the title/slug/meta
  fields, never by typing into the drawn card. Step: any preview. Job kind: all. Stance:
  meets. New or extends: this is already the rule behind "a static frame with slots,
  nothing false drawn" (part 2 §2d); worth stating as an explicit contract rather than
  leaving it implicit. Confidence: medium.
- **IDE-046 · Consequence Signature** (every operation exposed as ordered effect stages —
  inspect, derive, local write, share to named scope, external execution, public action —
  with authority required at each boundary). Source: IDE design. Domain: II. Twist: label
  plainly, on any control that could be mistaken for a send button (the ad preview, the
  email preview), that it stops at "preview," never crosses into "send" or "publish" —
  giving the hand-off stance (part 6 §2, "nothing sends, buys, publishes") a visible,
  per-control marker instead of only a written rule. Step: any preview or export. Job
  kind: all. Stance: meets (it exists to enforce the stance). New or extends: new
  surface-level labelling on top of an already-decided rule. Confidence: medium.
- **IDE-048 · Concrete-to-Pattern Lift** (from concrete instances, name the variable parts
  and invariant relations, then optionally promote a reusable assembly). Source: IDE
  design. Domain: II. Twist: after writing three product ads in one campaign, lift the
  shared skeleton into a reusable ad template with the varying words marked, for the
  fourth and fifth products — without erasing the three originals. Step: drafting, at
  scale within one job. Job kind: ads, multi-product campaigns. Stance: meets. New or
  extends: NEW; nothing in part 5 names a within-job template-lift. Confidence: medium.
- **IDE-050 · Constraint Negotiation Dossier** (declare required, tolerated, and preferred
  conditions, responsible owners, conflicting combinations, and proposed relaxations for
  one treatment). Source: IDE/engineering-constraint design. Domain: II. Twist: put the
  brief's mandatories, the platform's hard caps, and the client's soft preferences
  ("under 60 characters if possible") on one legible dossier per asset, naming which are
  non-negotiable and which are the client's own taste — instead of scattering them across
  separate findings. Step: the brief, drafting. Job kind: all. Stance: meets. New or
  extends: unifies the mandatories check, the cap check, and an unnamed "soft preference"
  category part 5 doesn't currently separate out. Confidence: medium.
- **IDE-054 · Analytic Mark Basis Card** (any count, highlight, or warning reveals its own
  expression, inputs, exclusions, and staleness on demand). Source: IDE design. Domain:
  II. Twist: applied to copy's own estimates (Arabic expansion headroom, reading time,
  the five-second line) so any of them can be asked "where did this number come from."
  Step: any. Job kind: all. Stance: meets. New or extends: already the standard part 1
  sets for every estimate ("a labelled estimate with its source"); this names the general
  mechanism behind that standard rather than adding a new one. Confidence: high — mark
  as already planned in substance, repurposed here only as the general form.
- **IDE-059 · Possibility Sweep Cabinet** (sweep one or two named variables across
  declared ranges, pin small-multiple results, keep several without ranking). Source:
  IDE/engineering-exploration design. Domain: II. Twist: a small-multiples grid of
  headline variants across two axes at once — say, length against tone — laid out for a
  glance comparison, never scored or ranked. Step: options, drafting. Job kind: ads,
  naming, taglines. Stance: meets. New or extends: extends the naming gallery (I6) and
  Takes with a two-axis grid view. Confidence: medium.

#### Already planned

- IDE-003, IDE-005: "used in N assets" and the change marker at the exact sentence
  (part 1 pain 1, ADR 0149 phases 3–4) already cover renaming/changing a shared object
  and finding every use that needs adapting.
- IDE-007: the mechanical pair check (part 1 pain 11) is exactly a structural query
  binding roles across languages, not a string search.
- IDE-011: Passage Archaeology is the derivation/birth-record mechanism (ADR 0149) over
  time.
- IDE-013: named scratch compartments are the Cuts tray and options tray (part 1 pain 6).
- IDE-027: the "Source changed — re-check" staleness flag (ADR 0069, LEX-035) is this
  exactly.
- IDE-030: Semantic Breakpoint's named examples (a cap crossed, an Arabic section
  missing) are already copy's own findings (part 1 pains 5 and 11).
- IDE-039: a Derived Rule Card is what any fact in the facts panel already is (a count,
  a reading time, a cap check).
- IDE-052: Reified Selection Expression is the masthead's keyword filter by pillar or
  platform (part 1 pain 1).
- IDE-022, IDE-049: covered above under CORE and by the preview lens's reading-pace clock
  (part 1 pain 9); no separate mechanism needed.

#### Not for copy

- IDE-006 Demonstrate once → semantic transformation: built for repairing a pattern
  across many files at scale; a copy job's "thirty assets" (part 1's own framing) is
  small enough to fix by hand, and inferring a rule from one repair edges toward text
  generation, which the studio rules out.
- IDE-008 Semantic action recorder: infrastructure-level provenance, not a writer
  surface.
- IDE-009 Creative bisect (find the version where a condition first appeared): a debug
  tool for long, deep version histories; a copy job's handful of named versions do not
  need it.
- IDE-010 Change transplant: cross-project reuse is explicitly deferred (part 1 §15);
  within one job, the where-used view already covers it.
- IDE-012 Conflict-resolution memory: edges toward remembering and replaying a past
  editorial judgment, which the pull-only craft rail deliberately avoids.
- IDE-014 Live Workbench, IDE-029 Inquiry Cell Receipt: a general query REPL is more
  power than a 14-to-30-asset job needs; the canned bars and views already answer the
  recurring questions.
- IDE-015 Output DevTools: a render diagnostics tool; the facts panel's stated sources
  already cover the copywriter's need to know "why does this say what it says."
- IDE-018 Local working history: autosave infrastructure, not a copy-specific feature.
- IDE-019, IDE-020 Treatment worktrees, Rehearsable refactor: heavier machinery than
  named versions plus Compare need to solve at copy's scale.
- IDE-021, IDE-023, IDE-024, IDE-026, IDE-031, IDE-032, IDE-033, IDE-035, IDE-037,
  IDE-038, IDE-044, IDE-045, IDE-056, IDE-057, IDE-058, IDE-060: formal-methods,
  service-contract, or generative-system infrastructure (parser grammars, obligation
  proofs, model checking, property-based testing, ambient plugin authority, procedural
  generation, animation macros) with no analogue in hand-written prose copy.
- IDE-025 Assumption Switchboard: an interesting idea (toggle the reader's awareness
  rung and see what's flagged) but speculative; nothing in part 5 needs it yet.
- IDE-028 Transformation Order Comparator: the ordering question it solves (translate
  first or write first) is already settled by policy — Arabic and English are both
  original writes, not a translation of each other (part 1 pain 11).
- IDE-034 Perturbation Family: a stress-test metaphor ("what if this proof point were
  removed") too abstract for a copywriter's normal workflow.
- IDE-040 Rule Run Explanation: a minor drill-down already implied by the findings'
  own requirement to point at exact words (part 5 §4.2).
- IDE-043 Concurrent Lifecycle Protocol: review states are named and deferred (part 1
  §15); this is the general mechanism behind that later decision.
- IDE-051 Target-Condition Explorer: a filter over Takes ("show drafts under 30
  characters containing the brand name") — plausible but minor; folds into Takes' own
  options list rather than earning a separate instrument.
- IDE-053 Selection Capture Receipt: a minor freeze-in-time detail under "options
  considered" in the deck (part 1 pain 6), not a separate feature.
- IDE-055 Example Generalization Interrogation Deck: a minor extension of IDE-048's
  template-lift, not separately worth building.

### III. Architecture, spatial design, and critique culture (ARC-001–024)

#### Use as is

None outright — every genuine fit below needs at least a small twist to fit a
copywriting job rather than a building or an editorial critique session.

#### Repurpose

- **ARC-002 · Work Plan** (top-level organization, adjacency, sequence, and access
  paths). Source: architecture. Domain: III. Twist: a campaign map showing how the
  assets connect as the reader's actual journey — the ad leads to the landing page leads
  to the email — laid out visually, distinct from the sequence shelf (which today is
  built for one email job's timing only). Step: brief, drafting. Job kind: campaigns
  spanning several asset kinds. Stance: meets. New or extends: NEW; nothing in part 5
  shows the cross-format reader journey as one map. Confidence: medium-high.
- **ARC-010 · Parti Room and Anti-Parti** (the organizing idea and its strongest
  alternative or contradiction, neither an automatic quality verdict). Source:
  architecture. Domain: III. Twist: applied to the Message's Big Idea itself — keep the
  strongest positioning direction the writer rejected, visibly, beside the one chosen,
  the way options are kept at the line level (part 1 pain 6) but at the strategy level
  instead. Step: writing the Message. Job kind: all. Stance: meets. New or extends:
  extends the options-with-reasons mechanism upward from lines to the whole proposition.
  Confidence: medium-high.
- **ARC-012 · Adjacency Matrix** (which objects must, may, or must never touch, or need a
  transition). Source: architecture. Domain: III. Twist: declare up front, as data,
  that "the ad's headline and the landing page's H1 must share the same promise" or "the
  two emails in this sequence must not open with the same line" — turning today's
  after-the-fact promise-lane finding into a rule stated before drafting starts. Step:
  brief, the Message. Job kind: campaigns, sequences. Stance: meets. New or extends:
  extends the promise marks (ADR 0133) with an upfront declared-adjacency layer.
  Confidence: medium.
- **ARC-014 · Model Shop / Scheme District** (maintain several coherent whole schemes as
  alternatives, not a pile of unrelated snippets). Source: architecture. Domain: III.
  Twist: keep two or three whole competing campaign concepts — each with its own Big
  Idea, tone, and a sample asset — as coherent alternatives for the client to choose
  between, distinct from Takes (which vary one line at a time). Step: the brief, the
  Message. Job kind: all, especially a new client's first job. Stance: meets. New or
  extends: NEW — nothing in part 5 holds a whole rival concept as a first-class object;
  Takes and versions both operate one level down, on lines and on one document.
  Confidence: medium-high.
- **ARC-015 · Grand Pin-Up** (a large comparison wall for treatments, outputs, passages,
  and proofs, supporting critique without scores or forced convergence). Source:
  architecture. Domain: III. Twist: a wall showing every ad variant, or every headline
  candidate, side by side for a review — the naming gallery (I6) already does this for
  names; this generalizes the same wall to any asset kind for a client review meeting.
  Step: review. Job kind: all. Stance: meets. New or extends: extends I6's board pattern
  to other asset kinds. Confidence: medium-high.
- **ARC-017 · Precedent Anatomy** (study exactly which mechanism from a precedent
  mattered, what context made it work, what should not be copied). Source: architecture.
  Domain: III. Twist: a structured note on a swipe-file ad — not just "why I saved this"
  but "the mechanism" (the specific device: a number in the headline, a question that
  mirrors the reader's own words) versus "what not to copy" (the brand voice, the exact
  wording). Step: research, drafting. Job kind: all. Stance: meets. New or extends:
  extends Materials/the swipe file (part 1 pain 6) with a named note shape. Confidence:
  medium.
- **ARC-019 · RFI / Change Order** (ask a precise question about ambiguity or missing
  authority; record consequential scope changes separately from ordinary revision).
  Source: architecture/construction. Domain: III. Twist: a tracked "question to the
  client" object — "the brief doesn't say whether the guarantee is 30 or 60 days" —
  distinct from an ordinary edit and from the end-of-job missing-list, so an open
  question surfaces the moment it is found rather than only at hand-off. Step: any step
  where the brief runs out. Job kind: all. Stance: meets. New or extends: NEW — the
  missing-list (part 5 §7) catches this only at the end; this catches it as it happens.
  Confidence: medium-high.

#### Already planned

- ARC-001 Studio of Projections: the lens system (Skim, Slide, Pair, Preview, Compare,
  part 5 §4.5) is already this idea applied to copy.
- ARC-003 Meaning Section: the coverage bar reading across the whole job by pillar
  (part 1 pain 1) already cuts through the work this way.
- ARC-004 Public Face/Elevation: the search-result-row, share-card and inbox-row
  previews (part 5 I3, I4) already separate the public face from the core draft.
- ARC-005 Context/Site Plan: the brief's competitors field (part 5 step 0) is the
  in-stance half; anything beyond it (live discourse monitoring) is out of scope, see
  Not for copy.
- ARC-006 Encounter Perspective: the awareness rung plus the phone-frame, first-screen
  marks are this reconstructed reader position already.
- ARC-011 Brief Constitution: this is the brief (part 5 step 0), named in general terms.
- ARC-016 Desk Crit / Critique Court, ARC-021 Critique Frame Contract, ARC-023 Review
  Relay Integrity Card, ARC-024 Critique-Reply Couplet: all instances of review states,
  which part 1 §15 names and defers.
- ARC-020 Afterlife Studio / Adaptive Reuse Yard: this is cross-project reuse, also
  named and deferred (part 1 §15, part 2 §2f).

#### Not for copy

- ARC-007 Critical-joint Detail: a nice framing (zoom to the exact seam of a promise and
  its payoff) but it adds no mechanism beyond the already-planned promise marks.
- ARC-008 Trace Light Table: an overlay-with-opacity comparison; the Pair lens's plain
  side-by-side already serves the same need more simply.
- ARC-009 Semantic zoom / Scale Ladder: a navigation nicety already covered by the
  existing Navigator (ADR 0013).
- ARC-013 Reader Circulation / Threshold Book: overlaps completely with the heading
  outline (I3) and the awareness ribbon (I8) already planned.
- ARC-018 Field Markup Chain: needs a published, observed public thing to mark up;
  crosses "the studio ends at hand-off."
- ARC-022 Spatial Proposition Layer: a minor UI detail (card placement on a board
  carrying meaning) already implicit in the naming gallery and pin-up wall above.

### IV. Film, editing, sound, and post-production (FILM-001–031)

#### Use as is

None — every fit needs a twist, since this domain is built for footage and audio.

#### Repurpose

- **FILM-007 · Temp / Final distinction** (temporary music, art, title, translation,
  voice, or proof cannot silently become a released asset). Source: film post-
  production. Domain: IV. Twist: a claim or number written as a placeholder — "revenue
  up [X]%" pending the client's real figure — is flagged as temp and cannot silently
  survive into the hand-off deck as if it were confirmed. Step: drafting, the Message.
  Job kind: all, especially anything with a client-supplied statistic. Stance: meets.
  New or extends: extends the proof ledger (part 1 pain 3) with an explicit
  temp-vs-confirmed state on a claim. Confidence: medium-high.
- **FILM-008 · Conform Loop** (reconnect an approved edit to final sources and verify
  every substitution before release). Source: film post-production. Domain: IV. Twist:
  before hand-off, a check that every placeholder number or claim from FILM-007 has been
  swapped for its confirmed final value — a "nothing temp shipped as final" pass folded
  into the missing-list. Step: hand-off. Job kind: all. Stance: meets. New or extends:
  extends the missing-list (part 5 §7) with this one more named check. Confidence:
  medium.
- **FILM-018 · Shape Memory** (remember earlier structural forms and let the writer
  revisit or transplant their relationships, not only recover the text). Source: film
  editing. Domain: IV. Twist: reuse the STRUCTURE of an earlier page (which block came
  first, which order the objections were answered in) for a new page, without reusing
  its words — distinct from cross-project text reuse, which stays deferred (part 1
  §15), because only the shape travels. Step: the web page or sales page step. Job kind:
  pages, sales pages. Stance: meets. New or extends: NEW; nothing in part 5 separates
  structure-reuse from text-reuse. Confidence: medium.
- **FILM-020 · Absence Ledger** (track deliberately omitted material separately from
  accidental loss). Source: film editing. Domain: IV. Twist: let the writer mark an
  objection, a competitor, or a claim as deliberately left out — "on purpose, not
  forgotten" — so the missing-list does not flag a considered omission the same way it
  flags an oversight. Step: drafting, hand-off. Job kind: all. Stance: meets. New or
  extends: extends the missing-list (part 5 §7) with a distinct "omitted on purpose"
  state. Confidence: medium.

#### Already planned

- FILM-001 Lined Work: Materials with exact passage links (ADR 0020), already reused for
  proof and the reader's own words (part 1 pains 3 and 4).
- FILM-002, FILM-006, FILM-017: Takes, Cuts, the slot model, and Comping are already the
  shipped shape for options, killed lines, and slot-based structure (part 1 pain 6, part
  2 §2e).
- FILM-009 Turnover packages: the client, designer, and developer packs (part 1 pain 12).
- FILM-010 Continuity ledger: the term list and its must-say/must-not-say check (part 1
  pain 10) already track terminology continuity.
- FILM-027 Storyworld / Series Bible Witness: the I0 brand object as the client's living
  reference is this idea, already planned.

#### Not for copy

- FILM-003, FILM-004, FILM-005: source/proxy separation and stringout grammar solve
  heavy-media workflow problems copy's plain-text drafting does not have.
- FILM-011 Actual-wording difference: built for transcription drift between spoken and
  written; copy is written directly except in a VO spot, which is a small edge case.
- FILM-012 Spotting Room: folds entirely into the existing slot/section model.
- FILM-013 ADR/pickup/replacement, FILM-014 M&E masters: audio/video re-recording and
  mixing concepts with no text analogue.
- FILM-015 Color script/treatment arc: an emotional-arc strip that would duplicate the
  rhythm strip and the awareness ribbon already planned.
- FILM-016 As-screened ledger: crosses "the studio ends at hand-off" — needs a live
  audience-facing showing to record.
- FILM-019 Editorial Palimpsest: overlaps completely with Compare and named versions.
- FILM-021 through FILM-026 and FILM-028 through FILM-031 (scene breakdown cards,
  realization-order boards, output delta review packets, montage/counterpoint scores,
  compound media selector addresses, selector re-anchor ledgers, continuity claim
  registries, chronology ledgers, script-to-capture packets, revision cascades): built
  for shoot logistics, fictional continuity, and media-timeline anchoring; none has a
  copy analogue, and several cross the hand-off stance by needing a captured or released
  instance to reconcile against.

### V. Music, performance, choreography, and live production (PERF-001–031)

#### Use as is

None.

#### Repurpose

None with enough weight to list separately from what Already planned already covers;
see PERF-002, PERF-006 and PERF-010 below.

#### Already planned

- PERF-002 Score and Parts: the client, designer, and developer packs generated from one
  job (part 1 pain 12) are role-specific views of one master already.
- PERF-006 Take Library: Takes (part 1 pain 6).
- PERF-010 Play versus Record: the general draft-versus-saved-version model already in
  force across the studio.

#### Not for copy

- PERF-001, PERF-003, PERF-004, PERF-007, PERF-008, PERF-009, PERF-011 through PERF-015,
  and PERF-016 through PERF-031 (part amendment packets, re-entry landmarks, generative
  task cards, serendipity adoption, temporal coordinate contracts, capture envelopes,
  take lineage, capture-to-score proposals, revival/remount offers, consent-bound recall
  buffers, presence window matrices, synchronized witness groups, recitation/breath
  layers, documentation treatment charters, witness position cards, documentary
  encounter routes): every one of these needs a live ensemble, a rehearsal with people
  present, or a captured performance to attach to. A copywriter working alone on text has
  none of these; where a loose echo exists (PERF-003's register variants, PERF-005's
  rehearsal-as-preview) it is already served more simply by Register (LANG-011, shipped)
  and the Preview/Skim/Slide lenses.

### VI. Broadcast, control rooms, and operational media (LIVE-001–018)

#### Use as is

- **LIVE-002 · Real Output Theatre** (render the writing as Facebook, X, carousel,
  newsletter, teleprompter, YouTube captions, audio, print, or another actual
  destination surface). Source: broadcast operations, generalized. Domain: VI. What the
  copywriter has: the static-frame preview for every destination — the search ad card,
  the social ad card, the search-result row, the inbox row, the share card — drawn true
  with the writer's own words in the slots, nothing false. Step: drafting any asset,
  review. Job kind: all. Stance: meets. New or extends: this is the named origin of the
  whole preview mechanism (part 2 §2d); already planned across every one of the nine
  forms in part 5 §5. Confidence: high.

#### Repurpose

- **LIVE-003 · Multiviewer** (observe several source, preview, and status feeds
  simultaneously). Source: broadcast control room. Domain: VI. Twist: show the Google
  card, the Meta card, and the LinkedIn card for the same ad side by side at once,
  instead of switching between them one at a time. Step: the ads step. Job kind: ads run
  on several platforms at once. Stance: meets. New or extends: extends I2's per-platform
  card drawing with a side-by-side layout. Confidence: medium.

#### Already planned

- LIVE-007 Persistent obligation overlays: the sponsor fields that compose a disclosure
  line (ADR 0080, part 1 pain 10) already keep the disclosure attached per destination.
- LIVE-010 Synchronization / genlock principle: the mechanical pair check keeping English
  and Arabic aligned (part 1 pain 11) is this idea already in force.

#### Not for copy

- LIVE-001, LIVE-004, LIVE-005, LIVE-006, LIVE-008, LIVE-009, LIVE-012 through LIVE-018
  (program/preview constitution, tally monitors, clean feeds, transition grammar,
  routing matrices, holding slates, panic/recovery, rundowns, source-to-air lineage,
  as-run records, feed contracts, live change entry, signal/control splits): every one
  needs a live broadcast or a running public operation; nothing here publishes or airs.
- LIVE-011 Presets/snapshots/magic sheets: a workspace-layout convenience, not a craft
  instrument; low value at copy's scale.

### VII. Comics, graphic narrative, and authored revelation (COMIC-001–025)

#### Use as is

None.

#### Repurpose

- **COMIC-016 · Thumbnail wall / contact sheet** (read the rhythm of an issue, sequence,
  campaign, or carousel at a glance). Source: comics production. Domain: VII. Twist: a
  thumbnail wall of every ad card or social post in a launch, to read the visual rhythm
  of the whole campaign at once. Step: review. Job kind: ads, social. Stance: meets. New
  or extends: extends the pin-up wall idea (ARC-015) above. Confidence: medium.
- **COMIC-023 · Carousel as visual essay** (treat social slides as authored panels and
  gutters — cover, movement, reveal, breath, evidence, return, afterlife — not chopped
  paragraphs). Source: comics and visual-essay design. Domain: VII. Twist: give a
  multi-slide social carousel (Instagram, LinkedIn) its own real structure with named
  beats, the way the long sales page has thirteen blocks tagged to a rung. Step: the
  social lines step. Job kind: social, especially carousel ads and organic posts.
  Stance: meets. New or extends: NEW — part 5's line bench (I7) holds single captions and
  short posts; nothing today gives a multi-slide carousel its own beat structure.
  Confidence: medium-high — this names a real, currently unaddressed copy form.

#### Already planned

- COMIC-010, COMIC-011 Direction Profile / Direction Atlas: shipped (ADR 0066, the
  RTL/bidi hygiene check), universal and already inherited by any Arabic copy without
  being project-type-specific.
- COMIC-013 Story/Publication/Encounter clocks: the sequence shelf's send order versus
  arc labels (part 1 pain 13) is this same separation, already in force for email.

#### Not for copy

- COMIC-001 through COMIC-009, COMIC-012, COMIC-014, COMIC-015, COMIC-017 through
  COMIC-022, COMIC-024, COMIC-025 (encounter graphs, panel-gutter grammar, reveal gates,
  co-visibility sets, lettering graphs, balloon ownership, visual-text and redraw
  ledgers, format topology, reader-knowledge horizon, production plate stacks, living
  plates, page-turn theatre, vertical-scroll rehearsal, physical book imposition, visual
  cadence strips, accessible narrative tracks, encounter diff, silent gutters, the
  narrative encounter engine): all built for panelled, paged, or scrolling visual
  narrative with drawn art; copy has no panels or gutters, and its one real point of
  contact (the social carousel) is covered by COMIC-023 above.

### VIII. Museum, exhibition, and curatorial practice (MUSE-001–037)

#### Use as is

None.

#### Repurpose

None beyond what Already planned below already covers with more precision.

#### Already planned

- MUSE-001 Interpretive Thesis: the Message's one idea, the Big Idea pinned above the
  work (part 5 §4.1), is this same thing under a different name.

#### Not for copy

- Every other candidate in this domain (Interpretation Stack, Description/Interpretation
  Split, Interpretation Constellation, Encounter Route Composer, Here-ness Card,
  Interpretive Density Map, Threshold/Landmark System, Equivalent Encounter Contract,
  Access Rehearsal Log, Support Rig, Venue Overlay, Travel Passport, Arrival/Departure
  Condition Check, Deinstallation Protocol, Before/During/After Viewer, Conservation
  posture, Visibility Rotation/Rest Policy, Truthful Rendering Policy, Handling Class,
  Custody/Claim Ledger, Contested Context Card, Activation Program, Guide Score,
  Interference Map, Constellation Route, Meaning Link Graph, Curatorial Revision Layer,
  Future Venue Envelope, Exhibition Compiler, Interpretive Cabinet, Traveling Work
  System, Conservation of Meaning, Living Exhibition, On-view Condition Survey,
  Selection Genealogy, Reciprocal Invitation Chain): this domain is built for physical or
  virtual exhibitions of found and owned cultural objects — custody, conservation,
  installation, deinstallation, and post-launch public life. A copywriter's job produces
  no physical artifact and the studio's work ends before anything goes on view; where a
  loose echo exists (Encounter Route Composer, Interpretive Density Map) it is already
  served more simply by the heading outline, the awareness ribbon, and the reading pull
  planned in part 5.

### IX. Aviation, spaceflight, and mission operations (MISSION-001–025)

#### Use as is

None.

#### Repurpose

- **MISSION-003 · Publication Commit Board** (exact baseline, evidence, known exceptions,
  fallback, public voice, and a named decision for one event, all on one screen).
  Source: mission operations. Domain: IX. Twist: frame the pre-hand-off missing-list
  (part 5 §7) explicitly as a single go/no-go screen — what's ready, what's excepted on
  purpose (see FILM-020 above), and the plain fact of what happens if a slot still fails
  its cap — read once, right before hand-off, rather than assembled from several
  findings. Step: hand-off. Job kind: all. Stance: meets. New or extends: a reframing of
  the already-planned missing-list, not a new mechanism. Confidence: low-medium — this
  may be no more than a restatement of what part 5 §7 already does.

#### Already planned

None beyond the reframing above.

#### Not for copy

- Every other candidate (Operational Rules Cabinet, Creative/Production/Public-op
  readiness, Active Baseline, Mission Rehearsal Range, Deliberate Disturbance Deck,
  Anomaly Workbench, Repairable Playbook, Fallback Manifest, Front/support rooms,
  Console Handoff, Speak-Up Channel, Critical Pair Confirmation, Protected Operation
  Window, Event/Decision Recorder, As-Encountered Replay, Mission Debrief, Intent/Route
  separation, External Voice Seat, Creative Test Card, Operational Envelope, Public
  Event Console, Off-Nominal Studio, Public Operation System): every one needs a live,
  running public operation to steer, recover, or debrief — a real-time event the
  pre-production studio never reaches. Creative Test Card names its own exclusion
  directly: it is a real experiment measured after publish, and A/B measurement is
  explicitly out (part 2 §3).

### X. Databases, observability, control theory, and configuration management (STATE-001–018)

#### Use as is

None.

#### Repurpose

- **STATE-006 · Desired/observed divergence** (a declared mismatch shown as a plain scope,
  never a quality judgment). Source: control theory/observability. Domain: X. Twist:
  this is the shape behind the offer's facts bar (part 5 §4.4) — the brief states the
  price, each asset states it, a difference is a plain finding — worth citing as the
  general mechanism, not a new one. Step: any. Job kind: all. Stance: meets. New or
  extends: already planned in substance; listed here because it names the general
  pattern precisely. Confidence: high.
- **LANG cross-reference held for §XIV below:** STATE-008 Configuration table and
  STATE-009 Effectivity are folded into the fuller Applicability Matrix repurposing under
  domain XIII (LAW-006) rather than repeated here, since LAW-006 is the more complete
  version of the same idea.

#### Already planned

- STATE-001 Materialized views: the lens system, with explicit staleness via the "Source
  changed — re-check" flag (ADR 0069), is this exactly.
- STATE-003 Event journal and snapshots: general studio autosave/history infrastructure,
  not copy-specific but already present.

#### Not for copy

- STATE-002 Transactional creative changes: an implementation guarantee (a batch of
  edits applies together or not at all), not a writer-facing surface.
- STATE-004 State strip, STATE-005 Situation board: need either a team's shared
  real-time picture or a formal review-state model; both are named and deferred
  elsewhere (part 1 §15) at a scale simpler than this domain assumes.
- STATE-007 Dependency closure: mostly covered already by the designer's materials
  list in the hand-off pack.
- STATE-008 Configuration table, STATE-009 Effectivity: real but modest ideas, folded
  into LAW-006's fuller Applicability Matrix below rather than built twice.
- STATE-010 Recall/correction reach: needs a published, corrected instance; crosses
  "the studio ends at hand-off."
- STATE-011, STATE-012, STATE-013: general recovery/session infrastructure, not
  copy-specific.
- STATE-014 Content Package Manager: the reusable-template idea it points at is already
  covered by IDE-048's concrete-to-pattern lift and by cross-project reuse, named and
  deferred (part 1 §15).
- STATE-015 Deterministic agent runs: the studio generates no text with agents; nothing
  to audit.
- STATE-016, STATE-017, STATE-018: infrastructure for attention-routing, state
  lifetimes, and procedural/chance generation; none applies to hand-written copy.

### XI. CAD, BIM, engineering, and product lifecycle (ENG-001–036)

#### Use as is

None.

#### Repurpose

- **ENG-002 · Design Intent Timeline** (preserve why a structure or constraint exists,
  separate from the edit history). Source: engineering design history. Domain: XI.
  Twist: record WHY a mandatory exists — a legal requirement versus a client's taste —
  separately from the brief's flat list, so a later writer knows which is negotiable and
  which is not. Step: the brief. Job kind: all. Stance: meets. New or extends: extends
  the brief's mandatories field with a reason. Confidence: medium.
- **ENG-003 · Parametric history**, reinforced by **KNOW-017 · Reactive manuscript**
  (edit one parameter and downstream, declared uses update; authored prose and approval
  stay explicit). Source: CAD/engineering plus scientific-manuscript design. Domain: XI
  and XII together. Twist: declare the price, the deadline, or a headline statistic as a
  single controlled value in the Message; every asset that states it reads from that one
  value, so correcting the client's number once corrects it everywhere it is quoted,
  while the writer's surrounding sentence is untouched and still needs their own
  approval. Step: the Message, drafting. Job kind: all, especially anything with a
  numeric offer. Stance: meets — this strengthens rather than crosses the offer's-facts
  check (part 5 §4.4), turning a found mismatch into a mismatch that cannot occur for
  that one value. New or extends: extends the offer's facts bar from a checker into a
  single source of truth for the number itself. Confidence: medium-high — this is one of
  the stronger, more concrete finds in the sweep.
- **ENG-006 · Exploded output** (pull a finished output apart into the source passages,
  transformations, and rules that produced it). Source: engineering/manufacturing.
  Domain: XI. Twist: an "exploded view" of a finished ad showing, part by part, which
  Message pillar, which proof point, and which brief mandate produced each line —
  useful for training a new writer on the job or for a client asking "where did this
  come from." Step: review. Job kind: all. Stance: meets. New or extends: mostly already
  covered by the facts panel (§4.3); this names a combined, single-screen version of it.
  Confidence: low-medium.
- **ENG-022 · Variation Axes Contract** (declare independent or coupled axes of
  variation, and mark which combinations are allowed, dependent, intentionally absent,
  or unknown, without demanding every combination be generated). Source: engineering
  product-family design. Domain: XI. Twist: for a campaign varying by platform and
  language, declare plainly that "no LinkedIn ad in Arabic exists for this campaign, on
  purpose" rather than leaving that combination silently missing from the ad matrix.
  Step: the ads step, campaign planning. Job kind: multi-platform, multi-language
  campaigns. Stance: meets. New or extends: extends the ad matrix (I2) and the coverage
  bar with a declared-absence state. Confidence: medium.
- **KNOW-002 · Assumption Register**, reinforced by **KNOW-025 · Inquiry Commitment and
  Deviation Witness** (make the brief's key assumptions visible, dated, sourced, and
  connected to every output that depends on them; preserve the original question and
  scope beside later, attributed deviations). Source: scientific method. Domain: XII.
  Twist: register "the client says their competitor doesn't offer X" or "this reader is
  assumed to already know the product category" as a dated, sourced assumption; if the
  client later corrects it, every asset that was built on it is visible in one place,
  distinct from an ordinary edit. Step: the brief, ongoing. Job kind: all. Stance:
  meets. New or extends: NEW — nothing in part 5 names a mechanism for tracing which
  assets depend on which brief assumption, only that the brief's fields exist. Confidence:
  medium-high — this closes a real gap: a wrong assumption caught late currently means
  hunting by hand for what it touched, exactly the pain part 1 pain 1 already solves for
  the proposition but not for an assumption.
- **KNOW-016 · Specimen/sample provenance** (a selected excerpt stays attached to the
  population and selection method it came from). Source: scientific sampling. Domain:
  XII. Twist: a swiped customer-review quote stays attached to which set of reviews it
  came from and how it was chosen, not just the bare quote — a small strengthening of
  the reader's-own-words material (part 1 pain 4). Step: research, drafting. Job kind:
  all. Stance: meets. New or extends: extends Materials with a provenance field.
  Confidence: medium.
- **KNOW-024 · Claim-Check Packet** (check one named assertion against its exact
  sources and return "supported as stated," "needs qualification," "unsupported in
  checked scope," "conflicting," or "unable to determine" — never truth or permission).
  Source: fact-checking practice. Domain: XII. Twist: go one step past today's proof
  ledger. The ledger today records only whether a claim has a linked source at all
  (part 1 pain 3); this checks whether the linked source actually supports the claim's
  exact wording — closer to the trade's own rule, "never make a claim bigger than your
  proof" (archived craft §A7). Step: review, before hand-off. Job kind: all. Stance:
  **crosses** — ADR 0004 and part 1 pain 3 are explicit that "the studio does not verify
  claims... it never says a claim is true," and this mechanism's five-way verdict
  ("supported," "unsupported," "conflicting"...) is a judgment about whether the source
  actually backs the wording, which is a step past merely stating what the writer relied
  on. Reported anyway, as instructed, because the trade's own rule is exactly what this
  would serve; the owner rules on whether "does the passage plainly say what the claim
  says" is a fact a human can state without becoming a truth engine, or whether it is
  the verdict ADR 0004 rules out. New or extends: would extend the proof ledger. Confidence:
  medium — genuinely useful if the line holds, genuinely risky if it does not.

#### Already planned

- ENG-001 Work Model versus drawings: the Message as the primary semantic work with
  every asset as a coordinated projection is the whole shape of part 1 pain 1.
- ENG-007 Bill of materials, ENG-010 View registry and sheet sets: the hand-off deck's
  per-asset table and the turnover presets (client, designer, developer packs; part 1
  pain 12, ADR 0103).
- ENG-008 Cross-probing schematic/physical layout: cross-probing between a pillar and
  every asset that carries it is already the coverage bar's own mechanism.
- ENG-009 Logical versus physical checks: the mandatories check (logical) is already
  kept separate from the cap/count check (physical/render) in the checks engine.
- ENG-012, ENG-016 Intent/obligation trace, Where-used/effectivity/recall: cited
  directly in part 1 pain 1 as the atlas source for the promise-to-asset trace and the
  coverage bar.
- ENG-011 Design options, ENG-018 Adaptive reuse: the same territory as ARC-014's Model
  Shop repurposing and FILM-018's structure-reuse repurposing above; not repeated as
  separate mechanisms.
- ENG-017 Maintenance manual: cross-project reuse and "the next job starts with the
  brand already there," both named and deferred (part 1 §15).
- KNOW-008 Proof obligation/counterexample: cited directly in part 1 pain 3 ("atlas
  KNOW-008: never market it as truth verification").
- KNOW-010 Negative-search record: the naming clearance checklist's domain/trademark
  search notes (I6, part 5) already record a documented "checked, not found."
- KNOW-018 Disclosure bundle: the proof ledger plus the deck's per-claim source line
  (part 1 pain 3).

#### Not for copy

- ENG-004 Narrative datums: folds entirely into the Message's proposition and
  mandatories, already planned.
- ENG-005 Joints and tolerances: the transcreation-tolerance idea it points at is
  already covered under CORE-007's repurposing above; a second mechanism would
  duplicate it.
- ENG-013, ENG-014, ENG-019, ENG-021, ENG-024, ENG-026 through ENG-036 (scenario
  co-simulation, digital twins, as-installed records, resolved expression stacks,
  override/upgrade trials, verification intent maps, portable rehearsal scenarios,
  federated model receipts, counterfactual stages, realization state contracts,
  external execution boundaries, intent/instance/observed-state triangles,
  capability-bounded realization graphs, frozen working representations, external
  interchange profiles, semantic mapping/loss ledgers, round-trip witnesses): built for
  routing heavy, costly, or physical work to external specialist tools (CAD, 3D,
  fabrication, simulation) and reconciling what comes back; copy is plain text that
  never leaves the studio for a specialist render, so none of this machinery has
  anything to attach to.
- ENG-015 As-built/as-operated record: redundant with named versions and Compare at
  copy's scale; also brushes the post-publish stance for its "as-operated" half.
- ENG-020, ENG-023, ENG-025: minor variants of Compare and the missing-list (comparing
  under a named condition, a scoped working set, a verification-coverage map); each
  would duplicate an existing, simpler mechanism rather than add real value.
- KNOW-001: folds into the brief (ARC-011), already planned.
- KNOW-003: a modest overlap with the proof ledger; not worth a separate mechanism.
- KNOW-004, KNOW-005: need a post-publish correction timeline; crosses the hand-off
  stance.
- KNOW-006: a richer typing of Materials than the studio needs today.
- KNOW-007: folds into ARC-010's Parti/Anti-Parti repurposing above.
- KNOW-009, KNOW-011, KNOW-012: research-methodology and import-error infrastructure a
  copywriter's informal research step does not need.
- KNOW-013: the same speculative "toggle an assumption and see what changes" idea as
  IDE-025; kept consistent, not built for the same reason.
- KNOW-014: multi-person contributor tracking, folded into the deferred review-states
  and cross-project-reuse decisions (part 1 §15).
- KNOW-015: overlaps with Materials.
- KNOW-019, KNOW-020: artistic-research documentation formats, not applicable.
- KNOW-021, KNOW-022, KNOW-023: designed data-visualization/figure mechanisms; the
  studio keeps visuals as static template frames, not authored charts, so these have no
  surface to attach to.

### XII. Science, laboratories, scholarship, and field research

_(KNOW-001–025 swept together with domain XI above, since the strongest finds in this
sweep — the Assumption Register and the Reactive-manuscript/Parametric-history pairing —
span both domains; see §XI for the full KNOW disposition list.)_

### XIII. Law, legislative drafting, negotiation, and deliberation (LAW-001–024)

#### Use as is

None.

#### Repurpose

- **LAW-006 · Applicability matrix** (which language, audience, format, platform,
  territory, time, edition, client, or public instance a rule applies to). Source:
  legislative drafting. Domain: XIII. Twist: one visible matrix stating that a
  mandatory, a claim, or a disclosure applies only to a named market or time window —
  "this guarantee wording is UAE-only," "this disclosure is for sponsored placements
  only" — rather than a flat mandatories list that implies universal application. Step:
  the brief, drafting. Job kind: multi-market campaigns, sponsored copy. Stance: meets.
  New or extends: extends the mandatories check (part 1 pain 10) and folds in the
  Effectivity idea from STATE-009 and ENG's territory concerns above. Confidence:
  medium.
- **LAW-009 · Visibility envelope**, with **LAW-010 · Disclosure ledger** (a proposal,
  rationale, or note is visible only to named parties or roles, and does not leak
  through a generated summary or preview). Source: legal/negotiation drafting. Domain:
  XIII. Twist: make explicit that the designer's private notes ("why we rejected this
  headline internally") never appear in the client's pack, and the client's own private
  comments never leak into the developer's strings export — a plain visibility rule
  behind the three turnover presets (part 1 pain 12), rather than an assumption. Step:
  hand-off. Job kind: all. Stance: meets. New or extends: extends the turnover presets
  (ADR 0103) with an explicit visibility rule per pack. Confidence: medium.
- **LAW-003 · Applied preview** (show the consolidated result of a proposed change
  without overwriting the current effective text). Source: legislative drafting.
  Domain: XIII. Twist: preview what every asset would read like if a proposed pillar or
  mandatory change were applied, before committing to it — a sandbox for a Message-level
  edit, distinct from actually making the edit. Step: revising the Message. Job kind:
  all. Stance: meets. New or extends: NEW, a small addition to the Message's editing
  flow. Confidence: medium-low.
- **LAW-017 · Semantic change review** (show changes to obligation, permission, or
  meaning-bearing identity, not just word count). Source: legal drafting. Domain: XIII.
  Twist: let "since V1" (part 1 pain 7) flag specifically when a change touched a
  mandatory or a promise, not only how many words changed — a meaning-aware version of
  the existing plain-facts change note. Step: review. Job kind: all. Stance: meets. New
  or extends: extends the compare lens and version notes. Confidence: medium.
- **LAW-015 · Ambiguity and non-agreement register** (preserve terms intentionally left
  open by a party, distinct from an accidental gap). Source: negotiation. Domain: XIII.
  Twist: reinforces the RFI idea (ARC-019) and the deliberate-omission idea (FILM-020):
  when the client has not yet decided the guarantee terms, that is a different, plainer
  state than a forgotten mandatory, and both deserve their own mark. Step: the brief,
  ongoing. Job kind: all. Stance: meets. New or extends: extends the missing-list with a
  third state ("open by agreement," beside "missing" and "omitted on purpose"). Confidence:
  medium.

#### Already planned

- LAW-002 Amendment as operation, LAW-005 Stable provision identity: the compare lens's
  "since V1" as plain facts, and sections carrying stable identity through reordering,
  already cover this (part 1 pain 7; ADR 0038's sections-with-roles).
- LAW-016 Authority-aware preview: the turnover presets already draw a different pack
  per audience (part 1 pain 12).

#### Not for copy

- LAW-004 Amendment collision: needs simultaneous multi-editor conflict, which a
  single-writer studio does not have.
- LAW-007, LAW-011, LAW-012, LAW-014: obligation graphs, bracketed reservations, option
  packages, and private caucus workspaces are all shapes of the deferred review-state
  and multi-person decision (part 1 §15); each is more machinery than a single writer's
  job needs before that decision is made.
- LAW-008, LAW-013: deliberative-draft visibility and mandate/authority envelopes for
  multiple negotiating parties or agents; the studio has one writer and no negotiating
  counterparty inside it.
- LAW-018 through LAW-024 (Living Agreement, Commission Relationship Constitution,
  Refusable Brief/Counterproposal Packet, Authorship Scope Claim, Room Engagement
  Boundary, Provision/Production/Rights Separation, Collective/Individual Boundary
  Ledger): these govern the CLIENT CONTRACT — fees, credit, IP, termination, collective
  authorship disputes. The studio is a writing tool, not an agency-management or
  invoicing product, and nothing in parts 1, 2 or 5 proposes it become one.

### XIV. Localization, interpretation, Arabic typography, and multilingual production (LANG-001–026)

#### Use as is

None beyond what is already shipped, listed below.

#### Repurpose

- **LANG-002 · Language Matrix** (rows are semantic objects, columns are languages,
  registers, territories, and formats, with state, source, owner, and exception per
  cell). Source: localization tooling. Domain: XIV. Twist: today's Arabic write is
  built around exactly one second language (part 1 pain 11); this generalizes it to a
  full matrix for a client needing three or more languages, or two Arabic registers
  (Gulf formal and Egyptian colloquial) for one campaign. Step: the Arabic write.
  Job kind: multi-language bilingual-and-beyond jobs. Stance: meets. New or extends:
  extends the Translations node past the two-language pair the current plan scopes to.
  Confidence: medium — clearly useful, but scoped past what part 1/5 currently plan for
  (English-Arabic only), so it is a "later" candidate rather than a gap in what exists
  today.
- **LANG-007 · Live Term Board**'s five states — suggested, confirmed, preferred,
  deprecated, disputed. Source: live-interpretation terminology management, adapted.
  Domain: XIV. Twist: give the brand's term list (I0, part 5) these five states instead
  of a flat do/don't pair, so a term mid-transition (the product is being renamed) can
  be marked "deprecated, being phased out" rather than simply "don't use." Step: the
  voice step, ongoing. Job kind: all. Stance: meets. New or extends: extends the term
  list (part 2 §2b). Confidence: medium.

#### Already planned or shipped

- LANG-001 One shared Arabic normalization service: the current high-priority
  foundation the atlas itself names.
- LANG-009 Listener Coverage Map: shipped as the untranslated-sections readout (ADR
  0064), directly serving part 1 pain 11's "which sections have their second write."
- LANG-010 Translation witness: this is the "Arabic as its own write, not a shadow
  string table" stance (part 1 pain 11) exactly.
- LANG-011 Register treatment: shipped (ADR 0067) as the chosen-from-a-list language
  picker and Arabic-only register tag, and directly useful for a Gulf-formal versus
  casual-social register choice in marketing copy.

#### Not for copy

- LANG-003, LANG-004, LANG-005, LANG-006, LANG-008: floor/relay/pivot interpretation
  routing, capture manifests, and handover incidents are built for live spoken
  interpretation with multiple human interpreters; a copywriter writes directly, with no
  interpretation chain.
- LANG-012 Typeface Pair Card and LANG-013 through LANG-022 (font rendering passport,
  actual-text coverage, fallback reveal, shaping trace, positional-form book, mixed-
  script stress book, line-break/justification book, cross-renderer matrix, typography
  incident, the Arabic Production Lab): deep Arabic type-rendering engineering. This is
  foundation work that makes the Arabic preview frames the copywriter already sees
  trustworthy, but it is not itself a copywriter-facing craft feature — a writer never
  picks a font or inspects a glyph-shaping trace. Noted so the sweep does not skip it,
  not proposed as a copy feature.
- LANG-023 through LANG-026 (Signed Expression Witness, Signed Encounter/Framing
  Contract, Signed Rendition/Interpretation Package, Independent Signed/Spoken/Text
  Channel Relation): sign-language interpretation and accessibility for live and video
  audiences; the studio's copy work ends before any video or live event is produced, so
  none of this has anything to attach to yet.

### XV. Archives, textual scholarship, and preservation (ARCHIVE-001–021)

#### Use as is

None.

#### Repurpose

- **ARCHIVE-017 · Holding window / Freshness horizon** — wait, this is CRAFT-017; see
  domain XVI. No archive-domain item earns a repurpose entry of its own: the closest
  candidates (Witness Set, Variant Bundle, Edition Cabinet) are all more simply served
  by named versions, Translations, and the compare lens the studio already plans.

#### Already planned

- ARCHIVE-012 Witness Set, ARCHIVE-019 Variant Bundle, ARCHIVE-020 Edition Cabinet:
  named versions plus the Translations node plus "options considered" in the deck
  (part 1 pains 6, 7, 11) already cover the same ground more simply.

#### Not for copy

- ARCHIVE-001 through ARCHIVE-011 (intake/preservation/access packages, fixity,
  representation kits, replay capsules, reference rendering, preservation event ledger,
  archive health facets, migration branch, emulation route, replication map): bit-level
  digital-preservation and format-migration machinery; a copywriting job's export and
  hand-off already solve what little of this applies.
- ARCHIVE-013 through ARCHIVE-018, ARCHIVE-021 (variant apparatus, no-base/chosen-base
  views, diplomatic/reading view, editorial declaration, gap semantics, witness
  coverage, genetic revision dossier): critical-edition apparatus for texts with
  multiple historical manuscript witnesses; a copywriter's job has no such witnesses.

### XVI. Print, fashion, bookbinding, culinary, ceramic, and material craft (CRAFT-001–038)

#### Use as is

None.

#### Repurpose

- **CRAFT-002 · Proof Pull Wall** (complete output proofs with destination, state,
  layers, rendering conditions, authority, annotations, disposition). Source: print
  production. Domain: XVI. Twist: a wall of every asset's current, latest-approved
  version — distinct from the pin-up wall (ARC-015), which is for comparing options
  while still drafting — used as a single pre-hand-off check that every asset's final
  state is what everyone thinks it is. Step: review, hand-off. Job kind: all. Stance:
  meets. New or extends: extends the missing-list/hand-off view. Confidence: medium.
- **CRAFT-011 · Gutter Risk Inspector** (detect required context, speaker identity,
  comparison, disclosure, or source support trapped across a boundary). Source: print/
  publication layout. Domain: XVI. Twist: check not just whether a social post is under
  its character cap, but whether the platform's "See more" fold would cut it off
  BEFORE the disclosure line or before a claim's needed context lands — a finding about
  what a truncation would hide, not just how long the text is. Step: the ads and social
  steps. Job kind: ads, social, sponsored copy. Stance: meets. New or extends: extends
  the platform-cap check (part 1 pain 5) and the disclosure check (pain 10) with a
  combined "what does the fold cut off" finding. Confidence: medium-high — a genuine,
  currently-missing combination of two checks the studio already plans separately.
- **CRAFT-017 · Holding window / Freshness horizon** (when a fact, approval, quote,
  right, or public context remains valid, and which outputs go stale when it changes).
  Source: culinary/print production. Domain: XVI. Twist: give a proof point or a
  client-supplied number its own validity window — "this figure is from Q3, recheck
  after Q4" — so it can go stale on a TIME trigger even when nobody has edited the
  Message, distinct from the shipped "Source changed — re-check" flag (ADR 0069, LEX-035)
  which only triggers on an edit. Step: drafting, ongoing. Job kind: all, especially
  anything citing a dated statistic. Stance: meets. New or extends: extends the proof
  ledger and the staleness flag with a time-based trigger. Confidence: medium-high.
- **CRAFT-024 · Warp Inspector** (reveal when form bends meaning: crop reverses
  emphasis, a headline overstates certainty, order changes causality, a caption breaks
  identity). Source: photojournalism/editorial ethics. Domain: XVI. Twist: a finding
  that compares a headline's certainty ("guaranteed," "proven," "the only") against the
  hedging or scope of the proof passage it links to, and says plainly when the headline
  claims more certainty than the linked passage supports — a wording-level fact about
  two pieces of text, not a truth verdict about the world. Step: review, before
  hand-off. Job kind: all. Stance: meets — unlike KNOW-024 above, this compares the
  CLAIM'S OWN WORDING to its cited source's wording (a textual fact), rather than
  judging whether the source is actually true, so it sits inside "never make a claim
  bigger than your proof" (archived craft §A7) without becoming a truth-verification
  engine. New or extends: extends the proof ledger (part 1 pain 3) with a
  certainty-versus-proof finding. Confidence: medium-high.
- **CRAFT-008 · Cut plan and yield record**, with **CRAFT-029 · Offcut Ledger** (a good
  but unused fragment keeps its source, reason, and possible future fit, instead of
  disappearing into an anonymous scraps bin). Source: fabric/print cutting. Domain:
  XVI. Twist: give Cuts (part 1 pain 6) a second bin beside "killed because it didn't
  work": a line that is good but simply did not fit THIS asset, tagged with where it
  might fit next — the swipe file's own future material, not a rejection. Step:
  drafting, options. Job kind: all. Stance: meets. New or extends: extends the Cuts
  tray with a second, non-rejection state. Confidence: medium.
- **CRAFT-019 · Substitution protocol** (what changed, why, equivalence for the stated
  purpose, authority, and affected outputs — never a silent approximation). Source:
  material substitution in production. Domain: XVI. Twist: when a client swaps one
  testimonial or proof point for another mid-job, record why and which outputs it
  affects, rather than letting the change look like an ordinary edit. Step: revision.
  Job kind: all. Stance: meets. New or extends: extends the proof ledger and version
  notes. Confidence: medium.
- **CRAFT-027 · Dry Fit** (assemble the complete release without committing authoritative
  state). Source: garment construction. Domain: XVI. Twist: assemble a full mock
  hand-off deck mid-job, before everything is finished, purely to see whether the pieces
  fit together — a rehearsal of hand-off itself, not the real hand-off. Step: mid-job
  review. Job kind: all. Stance: meets. New or extends: extends the hand-off deck
  (part 5 §7) with an earlier, non-final preview mode. Confidence: medium.

#### Already planned

- CRAFT-001 Master/Pattern/Impression view, CRAFT-003 Content Tech Pack: the same
  ground as CORE-001 and the hand-off pack recipe (part 1 pain 12).
- CRAFT-004 Registration Table: exactly the mandatories-per-asset check and the pair
  check (part 1 pains 10 and 11).
- CRAFT-005 Fit Room: the platform-card and phone-frame previews (part 1 pains 5 and 9).
- CRAFT-006 Grading and tolerance: the slot/cap mechanism adapting one Message across
  platform limits (part 1 pain 5).
- CRAFT-009 Gathering and collation map: the coverage bar plus the missing-list, and it
  names "campaign" directly as one of its own examples.
- CRAFT-012 Binding Specification, CRAFT-013 Cover/Text Block separation, CRAFT-014
  Studio mise en place: destination-profile preview data (part 2 §2d), the search-
  result-row/share-card separation (ARC-004), and the missing-list plus Materials
  (part 5 §7).
- CRAFT-028 Jig/fixture: the slot-format concept itself (part 1 pain 5).
- CRAFT-030 Patchwork/Seam provenance: the derivation/birth-record mechanism (ADR 0149).
- CRAFT-038 Embodied Surrogate and Transfer-Limit Card: this is, almost word for word,
  the studio's own static-template-frame policy — a mock-up that names what it does not
  prove (the finished, designed look), already the whole point of I9 and the four
  preview rules (part 2 §2d).

#### Not for copy

- CRAFT-007 Seam/join/allowance map: duplicates the tolerance idea already covered
  under ENG-005/CORE-007.
- CRAFT-010 Opening Behavior Simulator: duplicates ARC-006's Encounter Perspective,
  already noted.
- CRAFT-015, CRAFT-016 (Production/Service recipe, Pass Board/Service Pass): their
  useful half (assembling the release) is already the hand-off deck; their live-release
  half crosses "nothing publishes."
- CRAFT-018 Batch card and lot tracking: redundant with "used in N assets" plus the
  staleness flag.
- CRAFT-020 Test Tile Wall, CRAFT-021 Firing Curve/Kiln Log, CRAFT-022 Witness Tile:
  rendering-diagnostics infrastructure that makes the previews trustworthy, not a
  writer-facing craft feature (see LANG's typography domain, §XIV, for the same point).
- CRAFT-023 Body/Surface distinction: folds into the existing Message-versus-asset
  separation.
- CRAFT-025 Repair Conservatory, CRAFT-031 Edition Closure items: need a published,
  correctable public instance; cross the hand-off stance.
- CRAFT-026 Story Stick: redundant with the term list and the brief's fixed facts.
- CRAFT-032 through CRAFT-037 (stewardship option portfolios, intervention probes,
  emergent-finding change requests, technique-transmission permissions, edition-closure
  certificates, reference-study treaties): physical-object conservation, apprenticeship
  permissions, and print-run/fair-use concerns with no copy analogue; CRAFT-034's one
  live idea (freeze work when a plan-changing fact appears) already folds into ARC-019's
  RFI repurposing above.

### XVII. Publishing, newsroom, advertising, and public life (PUB-001–025)

#### Use as is

None.

#### Repurpose

- **PUB-009 · Commercial identity object** (headline, campaign, product name, tagline,
  legal name, public claim, and localized forms remain related but independently
  governed). Source: publishing/brand management. Domain: XVII. Twist: let the I0 brand
  object track a client's several name forms — the legal name, the marketing name, the
  Arabic transliteration, the tagline — as related but separately editable identities,
  rather than one flat "brand name" field. Step: the voice/brand step. Job kind: all.
  Stance: meets. New or extends: extends I0's identity section. Confidence: medium.
- **PUB-011 · Placement ensemble**, with **PUB-013 · Sequence rehearsal** (rehearse
  several ads or posts around each other and the surrounding environment; rehearse a
  campaign as an unfolding encounter, including entry in the middle or a missed
  installment). Source: advertising/publishing. Domain: XVII. Twist: rehearse the
  campaign map (ARC-002 above) as a reader would actually meet it — seeing the ad, then
  the page, then the email — AND check what happens if a reader enters an email sequence
  at message three, forwarded, without having seen one and two. Step: review. Job kind:
  campaigns, sequences. Stance: meets. New or extends: extends the sequence shelf and the
  campaign map with an entry-point rehearsal. Confidence: medium.

#### Already planned

- PUB-001 Publishing Product Family: the Message deriving into many asset types (part 1
  pain 1).
- PUB-006 Source-to-air desk (its in-scope half): Materials with exact passage links
  (ADR 0020) already cross-probe source to copy; its "observed publication" half is out
  of scope, see Not for copy.
- PUB-008 Claim + disclosure unit: the proof ledger plus the mandatories/disclosure
  check (part 1 pains 3 and 10) verbatim.
- PUB-017 Story Spine across packaging: the coverage bar reading a pillar across every
  asset (part 1 pain 1).
- PUB-019 Campaign Constellation: this is, almost exactly, the decision already made to
  build the Campaign as the first project type (part 2 §6, ADR 0202).
- PUB-021 Threshold Assembly: the search-result-row/share-card separation (ARC-004,
  CRAFT-013).
- PUB-025 Editorial Relationship and Material-Access Disclosure: the sponsor fields
  composing a disclosure line (ADR 0080, part 1 pain 10) already serve the in-scope
  half of this.

#### Not for copy

- PUB-002 Release Chain, PUB-003 Circulation control, PUB-004 Kill/replace/supersede,
  PUB-005 Right-of-reply, PUB-007 Corrections desk, PUB-010 Traffic instruction, PUB-012
  Make-good relationship, PUB-014 Trade Truth, PUB-015 Royalty/use reconciliation,
  PUB-016 Returns and reserves, PUB-018 Public Truth Network, PUB-020 Consequence
  Horizon, PUB-022 through PUB-024 (typed external route contracts, historical fallback
  witnesses, correction propagation): every one of these needs a scheduled, bought,
  placed, or already-public release to operate on — embargoes, ad trafficking,
  syndication, corrections, link-rot monitoring, royalty accounting. The studio never
  buys, schedules, or publishes (part 5 §1), so none of this has a release to attach to.
  PUB-010 names its own exclusion directly: media buying and placement are explicitly
  out (part 5 §1, "the writer never buys the ad").

### XVIII. Games, interactive narrative, service design, and learning environments (INTERACT-001–018)

#### Use as is

None.

#### Repurpose

- **INTERACT-007 · Service blueprint** (audience-visible encounter, backstage work,
  supporting systems, handoffs, evidence, and failure points on one aligned map).
  Source: service design. Domain: XVIII. Twist: extend the campaign map (ARC-002) to
  show plainly which parts of the customer's real journey the studio actually writes
  (the ad, the page, the email) and which happen elsewhere and are not this studio's job
  (a sales call, a support ticket) — making the studio's own boundary visible on the map
  itself. Step: the brief, campaign planning. Job kind: campaigns. Stance: meets. New or
  extends: extends ARC-002's campaign map. Confidence: medium.

#### Already planned

- INTERACT-004 Prefabs/reusable encounters: the same territory as IDE-048's
  concrete-to-pattern lift, already noted under domain II.
- INTERACT-005 Quest/obligation trace: the promise marks (ADR 0133, part 1 pain 2)
  already track a setup through to its payoff.
- INTERACT-006 Stateful reader simulator: IDE-017's reader-state stack trace, already
  noted under domain II.
- INTERACT-008 Journey and backstage cross-probing: the facts panel's cross-probing
  (part 5 §4.3).
- INTERACT-009 Recovery and re-entry path: folds into PUB-013's sequence rehearsal above.
- INTERACT-011 Misconception Atlas: the long sales page's objections block (I8, part 5
  §5) already catalogs the reader's likely objections.
- INTERACT-013 Sandbox and consequence reset: LAW-003's Applied preview, already noted
  under domain XIII.

#### Not for copy

- INTERACT-001, INTERACT-002, INTERACT-003: world-state graphs, branching narrative
  routes, and play mode are built for interactive fiction with real branching; the
  studio's sequences are linear and scheduled, not branching (part 5 §5, I4).
- INTERACT-010 Learning objective/activity/evidence trace: educational-design specific;
  copy is not typically an instructional product.
- INTERACT-012 Facilitator score: needs a live teacher or host session.
- INTERACT-014 Audience route coverage: overlaps completely with the heading outline
  and the sequence shelf.
- INTERACT-015 through INTERACT-018 (conditional continuation contracts, template/live-
  instance separation, bounded response guards, encounter debug traces): live
  interactive-system and agent-response infrastructure with no copy analogue.

### XIX. Accessibility, privacy, safety, and trustworthy agency (TRUST-001–022)

#### Use as is

None.

#### Repurpose

- **TRUST-001 · Accessibility tree as a creative projection**, with **TRUST-002 ·
  Screen-reader rehearsal** (inspect the semantic reading structure assistive technology
  receives; hear and navigate the actual output order, labels, and landmarks in
  context). Source: accessibility engineering. Domain: XIX. Twist: for a web page or a
  set of UX strings, show the reading order a screen reader would actually encounter —
  heading levels, alt text, control labels — and let the writer hear or step through it,
  catching an awkward order or a missing label before hand-off, since the copywriter is
  the one who writes the alt text and the labels in the first place. Step: the web page
  and strings steps, review. Job kind: web pages, UX strings. Stance: meets. New or
  extends: extends the heading outline (I3) with an accessibility-order check.
  Confidence: medium.
- **TRUST-004 · Sensory-equivalence map** (author equivalent meaning across visual,
  audio, text, touch, and cognitive access, without promising identical sensation).
  Source: accessibility design. Domain: XIX. Twist: applied narrowly to alt text as a
  deliverable — writing an image's alt text so it carries the same MEANING the visual
  carries for a sighted reader, not a bare literal description, with the check stating
  the alt text exists and is not empty or generic. Step: the strings/web page step. Job
  kind: web pages, UX strings. Stance: meets. New or extends: a narrow extension of the
  plain-language checklist (part 2 §2c) to alt text specifically. Confidence: medium-low.

#### Already planned

- TRUST-005 Accessible media object (its plain-language half): the plain-language
  checklist (part 2 §2c) already covers writing for a broad reader; the caption/
  transcript half belongs to video production, out of the copy studio's scope.

#### Not for copy

- TRUST-003 Keyboard route map: about the built product's own keyboard navigation, not
  something the copywriter authors.
- TRUST-006 through TRUST-018 (trust/data-flow maps, purpose/consent/egress contracts,
  source shield, revocation propagation, confidentiality-safe agent studio, agent crew
  deck, representation mesh, production mirror, no-resurrect memory, agent action
  provenance, authority escalation, source-scope receipts): AI-agent safety and data-
  governance infrastructure for a studio that uses generative agents to help produce
  work; this studio does not generate copy, so almost none of it has anything to govern.
  TRUST-018's one useful idea (preview what would be sent or published, and by what
  authority, before it happens) already folds into IDE-046's Consequence Signature,
  noted under domain II.
- TRUST-019, TRUST-021, TRUST-022 (mutual visibility envelopes, support-layer routing,
  adaptation drift witnesses): more machinery than the plain-language checklist needs to
  solve the same problem at copy's scale.
- TRUST-020 Accessible Adaptation Contract: its useful half (declaring a plain-language
  version's omissions) folds into the plain-language checklist already planned; a
  separate contract object is not needed at this scale.

### XX. Cartography, atlases, wayfinding, and navigation (MAP-001–030)

#### Use as is

None.

#### Repurpose

- **MAP-009 · Coverage Footprint and Interior Gaps** (show exactly what a search or
  output covers, plus unsurveyed areas and known holes; absence outside coverage proves
  nothing). Source: cartography. Domain: XX. Twist: give the proof ledger and Materials
  an honest "we never looked into this" state, distinct from "forgot to add proof" — a
  gap in research is a different, plainer fact than a gap in sourcing. Step: research,
  hand-off. Job kind: all. Stance: meets. New or extends: extends the missing-list with
  a third state. Confidence: medium.
- **MAP-019 · Local Context Pilot**, with **MAP-020 · Owner/Pilot Exchange** (a local-
  language or community expert contributes route knowledge and warnings; the exchange
  of local conditions before adaptation is preserved as a record). Source: cartography
  and expedition practice, adapted. Domain: XX. Twist: when a Gulf-market reviewer or a
  native Arabic copywriter checks the Arabic write for cultural fit, record what they
  flagged and what was adopted as a distinct, attributed exchange — separate from the
  writer's own translator's note (ADR 0071), because it comes from someone else's
  expertise. Step: the Arabic write, review. Job kind: bilingual jobs, especially Gulf/
  MENA-market campaigns. Stance: meets. New or extends: extends the translator's note
  with a second, attributed voice. Confidence: medium.

#### Already planned

- MAP-008 Legend Contract: "no fake scores, color verdicts" (ADR 0004) already states
  this rule generally.
- MAP-011 Context Inset, MAP-026 Feature/Representation separation: already covered
  under ARC-007's critical-joint detail and the Message-to-asset projection model.

#### Not for copy

- MAP-001 through MAP-007, MAP-010, MAP-013, MAP-014, MAP-018, MAP-021 through
  MAP-025, MAP-027 through MAP-030 (projection disclosure, reference frames, frame
  transformation, generalization ladders, scale profiles, topology separation, thematic
  layers, sheet indexing, route/track distinctions, route criteria, render catalogs,
  landmark networks, viewsheds, uncertainty envelopes, purposeful distortion,
  map-reading critique, narrative atlases, charted-through records, track replay, place
  gazetteers): built for genuinely large, multi-scale corpora and live geographic or
  operational tracking; a 14-to-30-asset copy job does not need sheet indexing or a
  scale ladder, and several cross the hand-off stance by needing a live or published
  operation to track. MAP-024's "purposeful distortion" is deliberately not adopted:
  advertising already has enough temptation toward overclaiming without a named
  instrument for it; CRAFT-024's certainty-versus-proof finding (domain XVI) is the
  safer, in-stance way to handle the same territory. MAP-015 through MAP-017 (notice to
  editions, base/update cells, currency stamps) duplicate the shipped staleness flag
  (LEX-035) and CRAFT-017's freshness horizon above.

### XXI. Archaeology, field context, ethnography, and oral history (FIELD-001–026)

#### Use as is

None.

#### Repurpose

- **FIELD-010 · Consent and Use Agreement Timeline**, with **FIELD-011 · Interview
  Witness Set and Narrator Review Round** and **FIELD-024 · Narrator Publication Review
  Packet** (negotiate recording, quotation, publication, attribution, and anonymity
  through dated rounds; let the person quoted review and adopt, decline, or restrict the
  exact words before they are published; no response never implies approval). Source:
  oral history and ethnographic fieldwork. Domain: XXI. Twist: when a client's real
  customer review or interview quote is used as a testimonial in an ad — voice-of-
  customer material, part 1 pain 4 — track whether that person consented to being
  quoted, whether by name or anonymized, and let them see and approve the exact line
  before it ships, the way an interviewee reviews a quote before a story runs. This is a
  genuine, practical gap: advertising testimonials carry real disclosure obligations
  (the sponsor-fields mechanism, ADR 0080, already handles paid endorsement disclosure,
  but not the separate question of the quoted person's own consent and review). Step:
  research, before hand-off. Job kind: any job using a real customer's words. Stance:
  meets. New or extends: extends Materials and the reader's-own-words mechanism (part 1
  pain 4) with a consent-and-review record. Confidence: medium-high.
- **FIELD-012 · Encounter Context and Off-record Boundary** (record only what an
  agreement permits; something said off the record stays off the record). Source: oral
  history. Domain: XXI. Twist: a small, sensible safeguard on the same voice-of-customer
  material above — a customer's aside during an interview that they did not intend for
  publication should never be swipeable into a headline. Step: research. Job kind:
  testimonial-based copy. Stance: meets. New or extends: extends Materials. Confidence:
  medium.

#### Already planned

None distinct from the repurposing above.

#### Not for copy

- FIELD-001 through FIELD-009, FIELD-013 through FIELD-023, FIELD-025, FIELD-026
  (context envelopes, source-position triads, relative sequence graphs, field context
  units, assemblages, sample/residue ledgers, irreversible-transformation records,
  origin proposal sets, negative-evidence receipts, community stewardship mandates,
  return covenants, plural testimony maps, reflexive method layers, the compound field
  modes, method-revision witnesses, residency envelopes, participation position cards,
  community address/accountability routes, community protocol applicability and change
  packets): built for extracting testimony and material from communities, indigenous
  knowledge holders, and vulnerable research subjects under cultural protocol and
  consent regimes far beyond a commercial client interview. A copywriter's voice-of-
  customer work is a much smaller, simpler relationship, already served by the
  repurposing above.

### XXII. Libraries, cataloguing, finding aids, and reader discovery (LIB-001–041)

#### Use as is

None.

#### Repurpose

- **LIB-020 · Research Trail / Reader's Cart** (preserve a route through the archive:
  question, starting point, chosen materials, notes, citations, rejected leads, next
  branch). Source: library reference work. Domain: XXII. Twist: a light research log for
  the brief step — which competitor pages and reviews were actually looked at, and which
  were set aside — kept separate from the Materials that made it into the final copy.
  Step: research. Job kind: all. Stance: meets. New or extends: NEW, a small addition
  beside Materials. Confidence: low-medium — plausible but not clearly a gap; most
  copywriters keep this in their head or a private notes app.

#### Already planned

- LIB-026 Citation Binding: the proof ledger and exact passage links (ADR 0020, part 1
  pain 3) already bind a claim to its source with a locator and status.

#### Not for copy

- Every other candidate (Collection Portrait, Description Ladder, Received Order/
  Arrangement/Discovery View, Import Receipt, Recoverability Finding Aid, Series
  Builder, the Find/Identify/Inspect route, Authority Workbench, Nomen Card, Vocabulary
  Garden, Discovery Match Explanation, Identity Crosswalk, Local Annotation Layer,
  Shelf Browse, Shelfmark addressing, Facet Contract, Discovery Card Schema, Known/
  Nearby/Unexpected modes, Reference Desk, Contribution Role Discovery, the About/Is/
  Used-For triad, Appraisal and Departure Ledger, Existence/Availability/Permission
  panel, Relationship Discovery View, Collection Development Map, Cataloguing Coverage
  Map, the Living Finding Aid, Discovery Engine with Reasons, the Nomen/Authority
  Garden, Creative Shelf, Index Purpose/Audience Charter, Authored Concept Entry/
  Cross-Reference Network, Edition-Aware Locator Projection, Multilingual Access-
  Heading Profile, Reader Apparatus Layer Contract, Apparatus Navigation Witness,
  Personal Commonplace Constellation, Reader Annotation Stance Card, Description
  Witness/Reparative Relation Ledger): this whole domain is built for making a large,
  partly processed archive or a published book's back matter findable. A copywriting
  job of a handful of assets has no such archive to catalogue; the one place this
  territory could ever matter — a swipe file grown large across many jobs — is exactly
  cross-project reuse, already named and deferred (part 1 §15).

### XXIII. Clinical reasoning, handoff, consequence, and continuity (CLIN-001–012)

#### Use as is

None.

#### Repurpose

- **CLIN-004 · Receiver-authored Handoff** (a hand-off completes only after the
  incoming person restates the baseline, uncertainty, constraints, authority, and
  fallback, with any difference from what was sent made visible). Source: clinical
  shift-handoff practice. Domain: XXIII. Twist: today's copy hand-off (part 5 §7) is
  one-directional — the writer produces a deck and packs, and nothing confirms the
  designer or developer actually understood the mandatories and the constraints before
  starting production. This would have the receiving side restate its own understanding
  back, surfacing a misreading before it becomes a wrong design or a wrong build. Step:
  hand-off. Job kind: all. Stance: meets. New or extends: NEW; nothing in part 5
  currently closes this loop. Confidence: medium — genuinely useful, but it needs a
  receiving party inside the tool, which brushes against the same "the studio is
  single-writer today" limit that defers review states (part 1 §15), so this may belong
  beside that decision rather than ahead of it.
- **PRESS-010 · Anchored Editorial Query and Response Sheet** (bind a question to exact
  material, with a reason, a proposed remedy, and a disposition — answered, accepted,
  declined, deferred, superseded, no response, or unresolved). Source: editorial
  production, cited here because it is the fullest, most precise version of the same
  idea ARC-019's RFI raised under domain III. Twist unchanged: a tracked "question to the
  client," anchored to the exact line it concerns, with a clean disposition state, kept
  separate from an ordinary edit and from the end-of-job missing-list. Confidence raised
  to medium-high on this fuller citation, since PRESS-010 names the exact field shape a
  build would need.

#### Already planned

- CLIN-001 Working Representation, CLIN-006 Closure Reconciliation: the missing-list
  (part 5 §7) already reconciles carried, missing, and unresolved items at hand-off in
  exactly this shape.

#### Not for copy

- CLIN-002 Evidence Conference: needs a live meeting with several participants; the
  studio is single-writer.
- CLIN-003 Critical Reframing Pause: folds into ARC-010's Parti/Anti-Parti repurposing.
- CLIN-005 Scope-and-Authority Timeout: a minor confirmation-dialog idea, not worth a
  named instrument.
- CLIN-007, CLIN-008, CLIN-009, CLIN-010: response routing, open consequence records,
  continuity/adaptation plans, and non-blaming reviews all need a real post-publish
  incident or loss to respond to; the studio's work ends before that.
- CLIN-011: a compound built from the above; not for copy for the same reasons.
- CLIN-012 Scoped Protective Hold: folds into IDE-046's Consequence Signature, already
  noted under domain II.

### XXIV. Lexicography, corpus linguistics, terminology, and translation tooling (LEX-001–048)

#### Use as is

None beyond what is already shipped, listed below.

#### Repurpose

- **LEX-045 · Constrained Expression Charter** (declare a literary or formal constraint
  — at letter, word, sound, line, or passage scale — with allowed operations,
  exceptions, a stopping condition, and the purpose it serves; no compliance score).
  Source: constrained-writing and formal-poetics practice. Domain: XXIV. Twist: for
  naming and taglines (I6), let the writer declare a real constraint — "no more than
  three syllables," "avoid a sound that reads awkwardly in Arabic" — as a checkable rule
  the naming board enforces, rather than a rule kept only in the writer's head. Step:
  the naming step. Job kind: naming, taglines. Stance: meets. New or extends: extends
  I6's naming gallery. Confidence: medium.
- **LEX-048 · Translator Query, Consultation, and Decision Ledger** (bind an exact
  anchor to a translation question, its alternatives, the permitted consultation, the
  response, and the translator's own decision; no source author silently overrides the
  translator's expression). Source: translation-project management. Domain: XXIV.
  Twist: turn "should this be 'White Friday' or keep 'Black Friday'" from a single
  freeform translator's note (already shipped, ADR 0071) into a tracked question-and-
  answer with the client, anchored to the exact phrase, so the reasoning survives
  as a small thread rather than one sentence. Step: the Arabic write. Job kind:
  bilingual jobs. Stance: meets. New or extends: extends the translator's note.
  Confidence: medium.

#### Already planned or shipped

- LEX-011 Morphological Analysis Set, LEX-015 Numeral and Measure Profile, LEX-016
  Transliteration Profile, LEX-027 Pronunciation Lexicon, LEX-035 Source-change
  Staleness Route, LEX-036 Translation Instruction Layer, LEX-037 Translatability and
  Protected-form Rule, LEX-038 Protected Inline Object: all shipped (ADR 0065, 0068,
  0069, 0071, 0072, 0073), and each already directly useful to copy exactly as shipped
  (numerals, transliterated brand names, pronunciation guides for VO lines, the
  staleness flag, the translator's note, do-not-translate marks).
- LEX-028 Concept-oriented Terminology Record, LEX-029 Term Decision Applicability,
  LEX-030 Terminology Occurrence Overlay: the term list's do/don't check (part 1 pain
  10) and the five-state term board repurposed under LANG-007 (domain XIV) already
  cover this territory; LEX-029's applicability fields fold into LAW-006 (domain XIII).

#### Not for copy

- LEX-001 through LEX-010, LEX-012 through LEX-014, LEX-017 through LEX-024
  (text-layer stacks, normalization maps, comparator profiles, boundary profiles,
  clitic segmentation, bidi KWIC, concordance grouping, query recipes, form/lemma/root
  exploration, grammatical feature lenses, vocalization witnesses, transliteration and
  collation profiles beyond what LEX-016 ships, variant spelling graphs, corpus slice
  receipts, attestation cards, frequency-with-denominator, collocation environments,
  intertext explorers): scholarly Arabic corpus-linguistics tooling for analyzing a
  large text corpus word by word, root by root. A copywriter writes short marketing
  copy directly; none of this has a corpus to run against.
- LEX-025, LEX-026: dictionary-building tools (lexical entries, attested example
  banks), not a copywriting need.
- LEX-031 through LEX-034, LEX-040, LEX-041, LEX-043 (parallel passage alignment,
  alignment state, translation alignment work packages, translation-memory match
  explanation, translation exchange/XLIFF packages, the corpus/concordance studio, and
  the translation-memory/terminology compound): these are the mechanics of a classic
  CAT tool (Trados, memoQ). Part 1 pain 11 already explains why the studio does not
  want this shape for copy: the mechanical pair check takes "the shape memoQ's QA has
  without its translation memory, which the trade itself says is wrong for transcreated
  copy" — a match-and-reuse translation-memory model actively fights against the "Arabic
  as its own write, not a shadow string table" stance. Crosses: LEX-031/032/033/034/040/
  041/043 would reintroduce exactly the translation-memory shape the studio already
  rejected for good reason.
- LEX-039 Locale/Destination Applicability: folds into LAW-006.
- LEX-042 Arabic Lexical Lab mode, LEX-044 Multilingual Passage Passport: compound
  scholarly modes with no copy audience.
- LEX-046 Lineation and Reflow Contract, LEX-047 Plural Prosodic Reading Set: real but
  narrow edge cases (a rhymed jingle's meter, a poetic line break that must not
  rewrap) — plausible only for the rare sung or verse-form tagline, not worth a named
  instrument at today's scale.

### XXV. Type design, editorial production, color, and photographic imaging

_(TYPE-001–005, PRESS-001–014, COLOR-001–004, IMAGE-001–006)_

#### Use as is

None.

#### Repurpose

- **PRESS-010 · Anchored Editorial Query and Response Sheet** — see domain XXIII above,
  where it is listed once as the fuller citation for the RFI/question-to-client
  repurposing; not repeated here as a second, separate item.

#### Already planned

- PRESS-008 Scoped Editorial Style Memory: reinforces ENG-002's already-noted repurpose
  (recording why a mandatory or a preferred term exists) and the term list itself
  (part 2 §2b).
- PRESS-011 Editorial Change-Class Ledger: reinforces LAW-017's semantic change review,
  already noted under domain XIII — a taxonomy of what kind of change "since V1"
  represents, not a new mechanism.
- PRESS-013 Copy-to-Proof Collation Witness: reinforces FILM-008's Conform Loop,
  already noted under domain IV — a final check that nothing silently changed between
  approval and export.

#### Not for copy

- TYPE-001 through TYPE-005 (actual-text feature maps, typography delta inspection,
  optical condition profiles, typographic override ledgers, typographic proof corpora):
  font-rendering engineering that makes the Arabic and Latin previews trustworthy, not a
  copywriter-facing feature — the same point made for LANG's typography items (domain
  XIV).
- PRESS-001 through PRESS-007, PRESS-009, PRESS-012, PRESS-014 (output intent cards,
  preflight profiles, package closure manifests, edge/trim/safe-area risk maps, channel
  separation, proof purpose/acceptance, preflight exceptions, editorial pass charters,
  edition style-sheet snapshots, author-alteration/production-error registers):
  physical-print prepress engineering (bleed, trim, color profiles, package closure for
  a printer) or deferred multi-editor review-state territory; neither applies to a
  copywriter handing off a text deck.
- COLOR-001 through COLOR-004 (color appearance, gamut/transform difference, viewing-
  condition cards, color transform receipts): color-management engineering for printed
  or screen-rendered images; the studio's visuals are static template frames with
  slots, never a color-managed image the studio itself produces.
- IMAGE-001 through IMAGE-006 (capture-to-public image chains, frame/crop/retouch
  ledgers, contact/selects ledgers, visual adjustment stacks, capture quality/surrogate
  receipts, image condition cards): a photo-retouching pipeline. The studio never
  touches an actual photograph — visuals are static template frames with a slot marked
  "picture of X here," never a finished or edited image (the owner's own ruling,
  refining ADR 0025) — so this whole domain confirms a boundary the studio already
  holds rather than suggesting a feature to cross it.

### XXVI. Poetics, calligraphic mark-making, dramaturgy, stage, audio, and animation production

_(DRAM-001–003, STAGE-001–004, AUDIO-001–010, ANIM-001–017, MARK-001–005)_

#### Use as is

None.

#### Repurpose

- **AUDIO-007 · Sound-Return Network** (relate exact textual or performed anchors
  through declared rhyme, refrain, assonance, alliteration, or another tradition-
  specific return; similarity is evidence, never merit). Source: prosody and sound
  studies. Domain: XXVI. Twist: a narrow but real use for a sung or rhymed tagline or
  jingle line — mark where a deliberate sound device (alliteration, a rhyme) occurs,
  the way the naming gallery already lets a writer mark sound devices by hand (I6, ADR
  0035), generalized past names to any line. Step: the naming/line-bench steps. Job
  kind: naming, taglines, jingles. Stance: meets. New or extends: a narrow extension of
  the naming gallery's existing hand-marked devices. Confidence: low-medium — real but
  a small edge case.

#### Already planned

None beyond the naming gallery's existing hand-marked sound devices (ADR 0035), which
already cover the useful part of AUDIO-007 above.

#### Not for copy

- DRAM-001 through DRAM-003, STAGE-001 through STAGE-004 (contribution-to-adoption
  trails, directorial propositions, playable-beat readings, prompt-copy witnesses,
  performance track/cover routes, rehearsal observation routing, session consent
  checkpoints): live theatrical direction and rehearsal management; no analogue for a
  copywriter working alone on text.
- AUDIO-001 through AUDIO-006, AUDIO-008 through AUDIO-010 (acoustic scene graphs,
  listening rehearsals, contribution edit audits, must-hear layer contracts, keyed
  influence routes, parallel treatment returns, actuality/context cards, sonic
  continuity ledgers, listening-led structure scores): audio mixing and sound-editing
  concepts; the studio never produces or edits sound.
- ANIM-001 through ANIM-017 (performance-derived timing, temporal binding, exposure
  plans, key-state contracts, reuse coupling, model/variation envelopes, speech
  articulation witnesses, temporal placement, structural-event/modulation splits,
  automation curves, resolution declarations, automation precedence, state morphs,
  per-occurrence expression locks, live intervention capture, sequence edit effects,
  staggered channel transitions): animation and motion-graphics production; the studio's
  visuals are static frames, never animated or timed media.
- MARK-001 through MARK-005 (text-mark companion contracts, calligraphic composition
  units, guide/proportion charters, construction/commitment witnesses, counterform/
  field studies): calligraphy and lettering-art production; no analogue in typed
  marketing copy.

### XXVII. Structured analysis, public coordination, traceability, and reconciliation

_(INTEL-001–004, RHET-001–008, COORD-001–008, CHAIN-001–006, RECON-001–004)_

#### Use as is

None.

#### Repurpose

- **RHET-003 · Claim–Support–Inference Relation** (relate one stated claim to its
  exact support and an attributed inference or warrant; the relation never proves the
  claim). Source: rhetoric and argumentation theory. Domain: XXVII. Twist: add a
  "why this proof supports this claim" field to the proof ledger (part 1 pain 3) —
  today the ledger records whether a link exists; this adds the missing reasoning step
  between the linked passage and the claim it is cited for, which is where a claim
  quietly outgrows its proof. Step: drafting, review. Job kind: all. Stance: meets. New
  or extends: extends the proof ledger. Confidence: medium.
- **RHET-004 · Qualification, Countercase, and Concession Ledger** (preserve a claim's
  own qualifications, hedges, and countercases as relations attached to it, without
  forcing balance or a reply). Source: rhetoric. Domain: XXVII. Twist: attach a claim's
  fine print or eligibility limit directly to the claim itself, not only to a general
  objections block — so "this offer excludes existing customers" travels with the
  specific claim it qualifies. Step: drafting, the offer's facts. Job kind: all. Stance:
  meets. New or extends: extends the offer's-facts bar (part 5 §4.4) and the proof
  ledger. Confidence: medium.
- **RHET-005 · Evidence–Reasoning–Encounter Placement Map** (map where a claim, its
  support, and its qualification actually appear across one expression, without
  measuring audience belief). Source: rhetoric and regulatory disclosure practice.
  Domain: XXVII. Twist: a plain fact about PROXIMITY — does the qualifying fine print
  sit near the claim it qualifies, or only in small type far away — relevant because
  advertising disclosure rules generally want a disclosure "clear and conspicuous," near
  the claim it modifies. Step: review, before hand-off. Job kind: ads, sponsored copy,
  sales pages. Stance: meets. New or extends: extends the disclosure/mandatories check
  (part 1 pain 10) with a proximity finding. Confidence: medium.
- **CHAIN-004 · Mixed-Rights Assembly Register**, with **RECON-003 · Rights/Use
  Obligation Completion Receipt** (show each incorporated passage's permission,
  attribution, and territory/time obligation, and whether that obligation has been
  met; not legal advice). Source: rights management. Domain: XXVII. Twist: for a real
  customer testimonial or a licensed line used in the copy, track what usage rights
  apply and whether they have actually been confirmed before hand-off — a practical
  companion to the testimonial-consent repurposing already noted under FIELD (domain
  XXI). Step: research, hand-off. Job kind: any job reusing someone else's real words.
  Stance: meets. New or extends: extends Materials with a rights-obligation field.
  Confidence: medium.
- **RHET-001 · Rhetorical Situation and Public-Reasoning Charter**'s one explicit rule
  — it "never records or infers demographic, belief, emotion, vulnerability, or
  persuadability profiles." Source: rhetoric, stated as a design guardrail. Domain:
  XXVII. Worth stating plainly for copy specifically: the brief's two rungs (reader
  awareness, market sophistication, part 1 pain 8) are real, stated facts the client
  supplies, not an invented demographic persona ("Sarah, 34, marketing manager") built
  to sound like evidence — the studio already does this correctly, and this atlas item
  is worth citing as the reason to never add persona-building as a feature later. Not a
  new mechanism; a principle worth writing down once, beside HUMAN-001 below.

#### Already planned

- RHET-002 Declared Reasoning-Grammar Profile: the craft catalogue's declared
  frameworks (AIDA, PAS, BAB), reordered per project type (part 2 §2e).
- COORD-006 Common-Space Context Card: folds into CLIN-004's receiver-authored
  handoff, already noted under domain XXIII.
- CHAIN-001 Handling/Transfer/Receipt Event: folds into the same CLIN-004 repurposing.

#### Not for copy

- INTEL-001 through INTEL-004 (key-judgment dossiers, evidence-condition cards,
  independent challenge rounds, question-to-evidence coverage maps): intelligence-
  analysis tradecraft; each either duplicates the proof ledger and the Assumption
  Register already noted, or needs a second reviewer the single-writer studio defers.
- RHET-006, RHET-007, RHET-008 (cross-expression reasoning, plural counter-reading and
  reply, argument-route rehearsal): RHET-006 duplicates the pair check; RHET-007 needs a
  public reply to a published claim, crossing the hand-off stance; RHET-008 duplicates
  the Slide lens and framework rail already planned.
- COORD-001 through COORD-005, COORD-007, COORD-008 (essential-facts strips,
  responsibility transfer receipts, public statement alignment boards, capability
  availability cards, soft work claims, semantic feedthrough, view rendezvous): live-
  operations and multi-person coordination; the studio is single-writer and pre-
  production.
- CHAIN-002, CHAIN-003, CHAIN-005, CHAIN-006 (assembly/transformation distinctions,
  recipient delivery witnesses, external credential boundaries, credential action
  receipts): package-delivery and digital-content-credential (C2PA-style) mechanics with
  no analogue for a text hand-off deck.
- RECON-001, RECON-002, RECON-004 (release reality reconciliation, open difference
  registers, independent reconciliation witnesses): need a published release to
  reconcile against, or a second reviewer; both cross the stance or the single-writer
  scope.

### XXVIII. Live, spatial, and site realization (SPATIAL-001–030)

#### Use as is

None.

#### Repurpose

None.

#### Already planned

None.

#### Not for copy

- Every candidate in this domain (Site Configuration, Spatial Address Board, Surface
  Passport, Stage Transformation State, Perceptual Effect Contract, Audience Position
  Set, Multi-position Encounter Matrix, Cue Basis Contract, Cue Dependency Graph,
  State-isolated Cue Preview, Command/Acknowledgement/Effect Triplet, Projection
  Placement Contract, Mapping/Calibration Receipt, Cross-surface Continuity Witness,
  Acoustic Field Contract, Spatial Trajectory Witness, Spatial Hearing-Zone Card,
  Movement Phrase Passport, Multi-angle Movement Witness Set, Staging Variation Ledger,
  Technical Rehearsal Test Protocol, Commissioning Matrix, As-installed Spatial
  Receipt, Remount Fit Dossier, Portable Site Envelope, Arrival/Threshold/Exit
  Contract, Site Route Rehearsal, Touring Conditions Capsule, Scenographic Proposition
  Layer, Scenic Element Transformation Ledger): every one requires a physical venue, a
  live audience in a room, a stage, or a touring production. A copywriter never books a
  venue or stages a performance; the domain has no point of contact with the studio at
  all.

### XXIX. Collective narrative, scenarios, and systems (SCEN-001–002, SYS-001, FUT-001)

#### Use as is

None.

#### Repurpose

None.

#### Already planned

None.

#### Not for copy

- SCEN-001 Scenario Logic Card, SCEN-002 Decision Exposure Card, SYS-001 Causal
  Mechanism and Feedback Lens, FUT-001 Anticipatory Frame Witness: strategic-scenario-
  planning and systems-thinking tools built for organizational futures work (possible
  worlds, causal loops, consented futures workshops). A copywriting job is scoped and
  short; nothing in part 1, 2, or 5 calls for scenario modeling, and building it would
  be far more machinery than any pain named there needs.

### XXX. Human factors and built-in production quality (HUMAN-001–008, QUALITY-001–010)

#### Use as is

None.

#### Repurpose

- **QUALITY-006 · Cumulative Tolerance Stack** (visualize accumulated drift — several
  permitted local changes, each individually fine, that together exceed the original
  intent). Source: manufacturing quality control. Domain: XXX. Twist: when the long
  sales page is cut to a landing page, cut again to an ad, then translated to Arabic,
  each step is individually a permitted, small change — but the CUMULATIVE drift across
  every hop might depart from the Message further than any single check would catch.
  This is a genuinely different point from the coverage bar or a single pair check:
  it looks across the whole derivation chain, not one step. Step: review, before
  hand-off. Job kind: any job with several derivation hops (long page to ad to social
  line). Stance: meets. New or extends: NEW; extends the coverage bar and the
  Message-to-asset trace with a cross-hop view. Confidence: medium.
- **HUMAN-001 · Encounter Condition Triad**'s explicit rule against substituting a
  demographic persona for a person. Source: human-factors research. Domain: XXX.
  Reinforces RHET-001's same point above (domain XXVII): worth stating once, plainly,
  as a reason the brief uses the reader's real, stated awareness and sophistication
  (part 1 pain 8) instead of an invented persona — not a new mechanism, a principle
  worth writing down.

#### Already planned

None distinct from the two notes above.

#### Not for copy

- HUMAN-002 through HUMAN-008 (critical encounter routes, perception-to-feedback
  traces, representative condition matrices, evidence-phase labels, use-difficulty/
  close-call records, instruction-dependence maps, maintainer route rehearsal): built
  for live usability testing with real participants and real software interfaces; the
  studio runs no live user tests (part 2 §3, "live search-engine research" and similar
  are out) and a copy deck is not an interface to usability-test.
- QUALITY-001 through QUALITY-005, QUALITY-007 through QUALITY-010 (stop-the-line
  holds, source-condition interlocks, inspection-position declarations, first-instance
  witnesses, live output travellers, boundary specimen boards, inspection-method
  receipts, downstream-mismatch backflow, process/product evidence pairs):
  manufacturing-line quality-control metaphors built for physical or software
  production runs with multiple inspection stations; a copy job's checks engine and
  missing-list already do the equivalent work at a scale that does not need a factory's
  worth of inspection machinery.

### XXXI. Additional studio forms and specialized rooms (ROOM-001–039)

#### Use as is

None — these are architecture-level room groupings (marked `ARCH` in the atlas, meaning
"an implication for future studio architecture, not a single feature"), not features a
copywriter would use directly.

#### Repurpose

None as new mechanisms; every genuinely useful room-level idea is already the atomic
mechanism it groups, repurposed above.

#### Already planned

- ROOM-005 Model Shop echoes ARC-014's already-noted repurposing (whole competing
  campaign concepts, domain III).
- ROOM-016 Grand Pin-Up echoes ARC-015's already-noted repurposing (domain III).
- ROOM-018 Evidence Room echoes the proof ledger and Materials, already planned
  (part 1 pains 3 and 4).
- ROOM-006 Translation Room and ROOM-007 Arabic Production Lab echo the Arabic-write
  mechanism (part 1 pain 11) and the typography foundation work (domain XIV), already
  covered.
- ROOM-012 Deliverables Room echoes the hand-off deck and packs (part 1 pain 12).
- ROOM-024 Campaign Constellation echoes the decision, already made, to build the
  Campaign as the studio's first project type (part 2 §6, ADR 0202).

#### Not for copy

- Every other room (Compose, Shape, Source, Projection Studio, Translation Room past
  what is noted above, Lettering Room, Layout Room, Rehearsal Room, Output Theatre,
  Public Operation Planning, Public Event Console, Anomaly Workbench, Live Workbench,
  Rights and Custody Room, Public Life Room, Archive and Edition Cabinet, Adaptive
  Reuse Yard, Repair Conservatory, Stage Room, Dailies Theatre, Proof Pull Wall, Fit
  Room, Interpretive Cabinet, Witness Cabinet, Map Room, Collection and Discovery Room,
  Context and Testimony Workspace, Production Proofing Lab, Corpus and Lexical Studio,
  Live and Site Realization Studio, Poetry/Prosody/Recitation Studio, Calligraphic
  Mark-Making Studio, Index and Reader Apparatus Studio): the Copywriter Studio, per
  part 5 §3, stays inside the existing five-container Compose workspace (ADR 0013); it
  does not need a separate room architecture, and none of these rooms names a
  copy-specific job the existing workspace cannot already hold. The one exception,
  ROOM-024's Campaign Constellation, is already the studio's own decided first type.

### XXXII. High-value compound systems (CMP-001–089)

#### Use as is

None — every CMP entry is, by the atlas's own description, a compound built from
several atomic IDs already swept above; none introduces a fact that was not already
judged at the atomic level.

#### Repurpose

None beyond what their atomic parts already carry (see the domains named below for each
compound's real content).

#### Already planned

- **CMP-007 Publishing Product Family** compounds PUB-001, already noted as planned
  (part 1 pain 1's Message-to-many-assets derivation).
- **CMP-020 Conditioned Output Chain** compounds the destination-preview mechanism
  (LIVE-002, part 2 §2d) already planned across every one of part 5's nine forms.
- **CMP-023 Bounded Deliverable Chain** compounds the hand-off packs and reconciliation
  already planned (part 1 pain 12, part 5 §7).
- **CMP-085 Accountable Argument Composition Chain** compounds the RHET repurposings
  already noted under domain XXVII (claim-support-inference, qualification ledger,
  placement map); nothing in the compound goes beyond its already-listed atomic parts.

#### Not for copy

Every remaining compound (CMP-001 through CMP-006, CMP-008 through CMP-019, CMP-021,
CMP-022, CMP-024 through CMP-084, CMP-086 through CMP-089) is built from atomic IDs this
sweep already placed in Not for copy for their own domains — Real Output Theatre
variants for video/print/live destinations beyond what LIVE-002 already covers, the
Narrative Encounter Engine (comics/carousels beyond COMIC-023's already-noted
repurposing), the Semantic Transformation Bench and Lined Work/Production Mirror
(engineering-grade refactoring and cross-probing beyond what part 5 needs at copy's
scale), the Public Operation System and Public Truth Network (live public operations,
crossing the hand-off stance), the Exhibition Compiler (museum installation), the
Arabic Production System and Corpus/Concordance Studio (typography and corpus-
linguistics foundations, not writer-facing), Durable Cultural Memory and the Living
Finding Aid (archive-scale preservation and discovery), the Agent Crew Studio and
Autonomous Local Studio (multi-agent infrastructure the studio does not use to generate
copy), the Narrative Atlas and Context Recovery/Negotiated Testimony compounds (large-
corpus navigation and ethnographic fieldwork), the Translation Memory and Terminology
Workshop (the CAT-tool shape part 1 pain 11 already explains the studio deliberately
avoids), the Image Witness Chain and Typography-in-Reality compounds (photo and font
engineering), the Causal Output Engine, Adversarial Integrity Lab, and Conditional
Integrity Loop (formal-verification-grade testing machinery), every Live/Site/Spatial
compound (CMP-029 through CMP-033), the System Story Lens (scenario planning), the
Human Encounter Verification Loop and Built-In Quality Route (usability-lab and
manufacturing-QA metaphors), the Living Projection Loop and Declared Protocol/Route Lab
and Semantic Change Workbench (formal-methods infrastructure), the Resolution-to-
Realization Chain and External Studio Treaty (routing work to specialist production
tools the studio does not have), every collaboration/ensemble/commission compound
(CMP-045, CMP-046, CMP-055 through CMP-061), the Production Recomposition Board and
Expressive Influence/Variation Stack (film/animation production), the Poetry/Prosody
and Calligraphic Text-Mark chains (verse and lettering craft), the Authored Index and
Reader Apparatus Chain (book back-matter, domain XXII's LIB territory), the
Interchange/Provenance/Credential compounds (CMP-072 through CMP-075, CMP-104-style
credential work), Signed-Language and Accessible Adaptation routes beyond the plain-
language checklist already planned, the Evidence-Bearing Explanatory Figure (designed
data charts the studio does not build), the Partner-Governed Knowledge Route and
Secondary Encounter/Witnessing Loop (community protocol and live-event documentation),
the Attributed Direction/Scenographic Realization Chain and Sound-Led Narrative chain
(theatrical direction and audio production), the Private-to-Shared Reading
Constellation (reader annotation for a published work), the Editorial-to-Public
Correction Loop and Plural Public Reasoning Loop (post-publish correction and reply,
crossing the hand-off stance), the Serial Storyworld/Page-to-Screen Continuity Loop
(fiction continuity), the Inquiry Commitment/Living-Deviation Chain (research-rigor
tracking), and the Description Stewardship and Access Chain (archival access
description). None of these has a copy-specific point of contact beyond what its
atomic parts already offered, and each is named here individually so the sweep can be
checked against the atlas's own compound list rather than skipped as "obviously
compound."

### The REJECT list, read for copy (REJECT-001–130)

The instruction for this part of the sweep is specific: a rejection written with the
video studio in mind may or may not hold for a copywriting studio, and where it would
NOT hold, say so plainly. Read against all 130 rows, the honest finding is that almost
every rejection is a general design principle (no fake scores, no silent overwrites, no
surveillance, specialist tools stay specialist, consent and attribution stay explicit)
that transfers to copy without change — copy is just as capable of a "readability
score" or a "which headline will convert best" verdict as a video project is of a fake
quality score, and the same reasoning that rules one out rules out the other. Rows built
around a video- or physical-production-specific mechanism (a DAW, a lighting desk, a
choreography editor, a calligraphy canvas) are not "wrong for copy" so much as simply
not about anything copy has — there is nothing in a copywriting job for that particular
rejection to apply to, so it neither holds nor fails to hold; it is moot. Below are the
few rows worth a second look, followed by the bulk confirmation.

**Worth a second look:**

- **REJECT-002**, "a generic project-management dashboard," kept instead as "living
  creative objects, their relationships, transformations, encounters, and public
  lives." This holds as written, but copywriting work is more inherently
  project-and-client-shaped than a solo video script — a job has a deadline, an
  approval step, and a named client from day one (the brief already has a deadline
  field, part 5 step 0, and part 1 §15 names review states as a real, if deferred,
  need). The rejection is right to rule out a GENERIC dashboard bolted on top of the
  work, but a copywriting studio will likely need slightly more of a job-status view
  (brief drafted, client reviewing, approved, handed off) than a video project would,
  simply because the client relationship is more central to what a copywriting job
  is. Not a reversal — the review-states decision, already deferred, is exactly where
  this gets decided — but worth flagging so a future "add a status field" request is
  not mistaken for the generic dashboard this row actually rules out.
- **REJECT-030**, a demographic persona rejected as evidence that "an audience can use
  or understand an interface." On a close reading this does NOT conflict with normal
  copywriting practice: REJECT-030 is about treating a fictional persona as
  USABILITY-TEST evidence, a narrower claim than the trade's ordinary habit of
  defining who a piece of copy is for. The studio already handles the "who is this
  for" question correctly and without inventing a persona — the brief's awareness and
  sophistication rungs are real, client-supplied facts (part 1 pain 8), not a
  fabricated "Sarah, 34, marketing manager." So this rejection holds, and the
  studio's existing brief design already avoids the trap it names; the note is here
  so nobody reads REJECT-030 as forbidding ordinary audience targeting, which it does
  not.
- **REJECT-047** and **REJECT-074**, ruling out a "solver" or "constraint system"
  presented as an "editorial optimizer or best version machine," and "structural fit
  presented as... predicted reader response, or a best version." These hold
  strongly for copy and are worth naming explicitly rather than filing quietly,
  because this is exactly where real competing copy tools differ from what this
  studio will be: several shipped products sell "AI predicts which headline
  converts best" as a feature. This atlas rules that out for the video studio, and
  the same reasoning rules it out for copy just as firmly. Recording it here means a
  future request for a "which of these five headlines will perform best" feature can
  be answered by pointing at this rejection rather than re-litigating it.
- **REJECT-118**, source-checking and proof collation ruled out as "a truth,
  permission, fairness, authorship, or readiness verdict." This is the same line
  KNOW-024's Claim-Check Packet was measured against in domain XI/XII, and crosses it
  the same way: if a future build ever checks whether a linked proof passage
  genuinely supports a claim's exact wording, that check sits right on this
  rejection's boundary. Recorded here as the REJECT-list's own version of the same
  tension, for whoever rules on KNOW-024 later.

**Confirmed as holding, in bulk, by category** (read individually; none found to
conflict with a copywriting studio beyond the four rows above):

- **No fake verdicts, anywhere** (REJECT-003, 011, 012, 018, 019, 027, 032, 039, 040,
  047, 071, 074, 079, 083, 089, 098, 100, 104, 110, 112, 118, 121, 127, 129): all hold
  for copy without change. A "readability score," a "confidence score" on a proof
  point, a "best headline" verdict, or a translation-equivalence guarantee is exactly
  as ruled out for copy as a video quality score is for video. This is the single
  most load-bearing category for a copywriting studio, since the trade it serves is
  full of shipped competitors that sell exactly these scores.
- **No surveillance, no silent tracking presented as proof of receipt or agreement**
  (REJECT-008, 020, 024, 025, 030, 043, 051, 056, 059, 064, 066, 068): all hold. A
  client's "read receipt" on the hand-off deck, or a claim that a testimonial's
  original speaker "agreed" because they did not object, are exactly the shape this
  category rules out.
- **No hidden write-back or silent overwrite** (REJECT-006, 035, 037, 041, 053, 057,
  058, 069, 070, 084, 086, 087, 102, 103, 105, 111): all hold. A translated Arabic
  line silently overwriting the English on export, or a client's late correction
  silently applying to every asset without a visible marker, is the copy version of
  what these rows rule out.
- **Specialist tools stay specialist** (REJECT-017, 021, 033, 038, 049, 091): all hold
  and are mostly moot for copy in the narrow sense — the studio was never going to
  become a DAW or a font editor for a copywriter — but the general shape (do not let
  Katib swallow a specialist tool's job) is exactly why the studio should not, for
  example, become a full translation-memory/CAT tool, which is the same reasoning part
  1 pain 11 already used to reject that shape.
- **Consent, attribution, and non-forced disclosure** (REJECT-045, 046, 059, 060, 061,
  062, 063, 075, 076, 090, 113, 114, 116, 117, 122, 125, 126, 128, 130): all hold, and
  several are directly useful beyond confirmation — REJECT-062's warning against
  merging "reviewer, editor, facilitator... into an unattributed house voice" is the
  same shape as the FIELD-010/011 testimonial-review repurposing above (domain XXI):
  a customer's actual words must stay attributed to them, not folded silently into the
  brand's voice.
- **No universal grammar, no cosplay of another field's authority** (REJECT-009, 029,
  034, 073, 077, 078, 080, 081, 082, 083, 088, 092, 093, 094, 095, 096, 097, 099, 108,
  109, 115, 119, 120, 123, 124): all hold and are almost entirely about calligraphy,
  poetry, indexing, and continuity mechanics with no copy point of contact (moot
  rather than conflicting), except REJECT-073's editorial-style-memory warning
  ("never a universal language police... ranking of dialect, community language, or
  author preference"), which bears directly on the term list: the brand's do/don't
  terms are the CLIENT's preference, never the studio grading the writer's own voice.
- **Scenario, argument, and reasoning tools stay tools, not verdicts** (REJECT-027,
  028, 121, 122): all hold. REJECT-121's rule against installing "Aristotelian,
  Toulmin, institutional, or tool-specific argument vocabulary... as universal
  reasoning grammar" is the reason the craft catalogue's frameworks (AIDA, PAS, BAB)
  stay named, attributed scaffolds the writer picks up, never a hidden persuasion
  engine — already the shape part 2 §2e plans.
- **Live/site/production-specific rows with no copy point of contact at all**
  (REJECT-005, 026, 030 [already discussed], 031, 044, 052, 054, 055, 065, 067, 072,
  085, 101, 106, 107): moot for copy — each names a mechanism (site mirroring,
  movement capture, an inspection-line ceremony, a universal timeline, a link-health
  crawler) copy simply does not have, so there is nothing for the rejection to rule
  in or out.

No row was found where a copywriting studio should actually DO the thing the atlas
rejects. The two rows flagged above as "worth a second look" (REJECT-002 and
REJECT-030) are clarifications of scope, not reversals; the two flagged as "confirmed
and worth naming loudly" (REJECT-047/074 and REJECT-118) are places where the
rejection matters more for copy than the atlas's own video-first framing might suggest,
because they are exactly where the trade's existing tools most often cross the line
this studio has already decided to hold.

## 4. The sweep in one table

Every USE AS IS and REPURPOSE item from §3, in the atlas's own order. "Stance" names
which line of part 6 §2 the item meets, or crosses (crossing does not disqualify it —
see the two crossing rows below, kept in because the brief said to report them
regardless).

| ID | Title | What the copywriter gets | Step | Job kind | Stance | New/extends | Confidence |
|---|---|---|---|---|---|---|---|
| IDE-001/002 | Living-object Inspector | The facts panel: click a claim, term, or section and see its proof, its do/don't, its pillar | any | all | meets | already the facts panel | high |
| IDE-041 | Direct Semantic Manipulation Grammar | The whole studio's non-modal, direct-edit feel | any | all | meets | general principle | high |
| IDE-047 | Visible Vocabulary Field | The craft rail: scaffolds to try, nothing pushed | drafting | all | meets | already the craft rail | high |
| LIVE-002 | Real Output Theatre | Every destination's static preview (ad card, inbox row, share card) | drafting/review | all | meets | already the preview mechanism | high |
| CORE-003 | Passage Passport | One card per proof point: its link, every asset using it, its Arabic pair | drafting/review | all | meets | extends proof ledger | medium |
| CORE-005 | Significant Properties | Mark one exact phrase (a number, a promise) that must survive verbatim into every asset | the Message | all | meets | extends mandatories | medium |
| CORE-007 | Transformation contract | The Arabic write declares once what it may change on purpose vs. must keep | the Arabic write | bilingual | meets | extends translator's note | medium |
| CORE-010 | Representation Status Mark | Label an Arabic section as transcreation, literal translation, or not yet written | Arabic write/review | bilingual | meets | extends Translations node | medium |
| CORE-016 | Semantic clipboard | Copying a proven headline carries its proof link and pillar tag with it | drafting/options | ads, pages | meets | extends Takes | medium |
| IDE-004 | Multilingual identity refactoring | Rename the brand's Arabic form once; it propagates except in locked quotes | voice/Arabic write | bilingual | meets | extends do-not-translate marks | medium |
| IDE-016 | Narrative debugger | Step through the promise lane or awareness ribbon one beat at a time | review/revision | ads, sales pages | meets | extends promise lane/ribbon | medium |
| IDE-017 | Reader-state stack trace | On a sales-page block, see what the reader has already been told by this point | drafting sales page | sales pages, sequenced email | meets | extends awareness ribbon | medium-high |
| IDE-036 | Compatibility Contract and Upgrade Diff | When a platform's cap changes, see every affected slot and a way to re-check | any | ads, UX strings | meets | extends cap data | medium |
| IDE-042 | Projection Lens Contract | State plainly that a preview is read-only; editing happens in the real fields | any preview | all | meets | names an existing rule | medium |
| IDE-046 | Consequence Signature | A plain "this previews, it does not send" label on any send-like control | any preview/export | all | meets | new labelling | medium |
| IDE-048 | Concrete-to-Pattern Lift | Lift three product ads' shared skeleton into a reusable template mid-job | drafting at scale | multi-product ads | meets | new | medium |
| IDE-050 | Constraint Negotiation Dossier | One dossier per asset: required vs. tolerated vs. preferred, who set each | brief/drafting | all | meets | unifies mandatories/caps/prefs | medium |
| IDE-054 | Analytic Mark Basis Card | Any estimate (reading time, expansion) can show its own source on demand | any | all | meets | names existing standard | high |
| IDE-059 | Possibility Sweep Cabinet | A small-multiples grid of headline variants across two axes at once | options/drafting | ads, naming | meets | extends naming gallery/Takes | medium |
| ARC-002 | Work Plan | A campaign map: how the ad, page, and email actually connect for the reader | brief/drafting | multi-asset campaigns | meets | new | medium-high |
| ARC-010 | Parti Room and Anti-Parti | Keep the strongest rejected positioning direction beside the chosen Big Idea | writing the Message | all | meets | extends options-with-reasons | medium-high |
| ARC-012 | Adjacency Matrix | Declare upfront that the ad's promise and the page's H1 must match | brief/Message | campaigns, sequences | meets | extends promise marks | medium |
| ARC-014 | Model Shop / Scheme District | Keep two or three whole rival campaign concepts before the client picks one | brief/Message | all, new clients | meets | new | medium-high |
| ARC-015 | Grand Pin-Up | A wall of every ad/headline variant side by side for a review | review | all | meets | extends naming gallery's board | medium-high |
| ARC-017 | Precedent Anatomy | A structured note on swipe-file material: the mechanism vs. what not to copy | research/drafting | all | meets | extends the swipe file | medium |
| ARC-019 | RFI / Change Order | A tracked "question to the client," anchored to the exact line, separate from an edit | any | all | meets | new | medium-high |
| FILM-007 | Temp / Final distinction | A placeholder number/claim is flagged and can't silently ship as final | drafting/Message | all with stats | meets | extends proof ledger | medium-high |
| FILM-008 | Conform Loop | Before hand-off, confirm every placeholder was swapped for its confirmed value | hand-off | all | meets | extends missing-list | medium |
| FILM-018 | Shape Memory | Reuse a page's block ORDER without reusing its words | web/sales page | pages, sales pages | meets | new | medium |
| FILM-020 | Absence Ledger | Mark an objection or claim as left out on purpose, not forgotten | drafting/hand-off | all | meets | extends missing-list | medium |
| LIVE-003 | Multiviewer | See the Google, Meta, and LinkedIn cards for one ad side by side | ads step | multi-platform ads | meets | extends I2's card drawing | medium |
| COMIC-016 | Thumbnail wall / contact sheet | A thumbnail wall of every ad/post in a launch, for visual rhythm | review | ads, social | meets | extends pin-up wall | medium |
| COMIC-023 | Carousel as visual essay | Real beat structure (cover, reveal, breath, return) for a multi-slide carousel | social lines | social, carousels | meets | new | medium-high |
| MISSION-003 | Publication Commit Board | A single go/no-go screen right before hand-off | hand-off | all | meets | reframes missing-list | low-medium |
| ENG-002 | Design Intent Timeline | Record WHY a mandatory exists (legal vs. taste), not just that it exists | brief | all | meets | extends brief | medium |
| ENG-003/KNOW-017 | Parametric history / Reactive manuscript | The price or a stat is one controlled value; every asset quoting it updates from it | Message/drafting | all with a numeric offer | meets, strengthens the check | extends offer's-facts bar | medium-high |
| ENG-006 | Exploded output | An exploded view of a finished ad: which pillar, proof, and mandate produced each line | review | all | meets | mostly the facts panel | low-medium |
| ENG-022 | Variation Axes Contract | Declare "no Arabic LinkedIn ad in this campaign, on purpose" | ads/campaign planning | multi-platform, multi-language | meets | extends ad matrix/coverage | medium |
| KNOW-002/025 | Assumption Register | Every asset built on a brief assumption is traceable if that assumption later changes | brief/ongoing | all | meets | new | medium-high |
| KNOW-016 | Specimen/sample provenance | A swiped quote stays attached to which review set it came from | research/drafting | all | meets | extends Materials | medium |
| KNOW-024 | Claim-Check Packet | Checks whether the linked proof actually supports the claim's exact wording | review/hand-off | all | **crosses**: ADR 0004, "never verifies claims" | extends proof ledger | medium |
| LAW-006 | Applicability matrix | One matrix: this mandatory/claim applies only to this market or time window | brief/drafting | multi-market, sponsored | meets | extends mandatories | medium |
| LAW-009/010 | Visibility envelope / Disclosure ledger | The designer's private notes never leak into the client's pack, and vice versa | hand-off | all | meets | extends turnover presets | medium |
| LAW-003 | Applied preview | Preview what every asset would read like if a proposed Message change were applied | revising the Message | all | meets | new | medium-low |
| LAW-017 | Semantic change review | "Since V1" flags when a change touched a mandatory or a promise, not just word count | review | all | meets | extends compare lens | medium |
| LAW-015 | Ambiguity and non-agreement register | "Open by agreement" as a third state beside missing and omitted-on-purpose | brief/ongoing | all | meets | extends missing-list | medium |
| LANG-002 | Language Matrix | A full language x register x territory grid, for jobs past one Arabic write | Arabic write | 3+ languages, multi-register | meets | past current scope, "later" | medium |
| LANG-007 | Live Term Board states | The term list gets suggested/confirmed/preferred/deprecated/disputed states | voice step/ongoing | all | meets | extends term list | medium |
| MAP-009 | Coverage Footprint | An honest "we never researched this" state, distinct from "forgot the proof" | research/hand-off | all | meets | extends missing-list | medium |
| MAP-019/020 | Local Context Pilot / Owner-Pilot Exchange | Record a Gulf-market reviewer's flags on the Arabic write, attributed separately | Arabic write/review | bilingual, MENA campaigns | meets | extends translator's note | medium |
| FIELD-010/011/024 | Consent and Use Agreement Timeline / Narrator Review | Track a real customer's consent to be quoted, and let them approve the exact line | research/hand-off | testimonial-based copy | meets | extends Materials | medium-high |
| FIELD-012 | Encounter Context and Off-record Boundary | An off-the-record aside from a customer interview never becomes swipeable | research | testimonial-based copy | meets | extends Materials | medium |
| LIB-020 | Research Trail / Reader's Cart | A light log of what was researched and set aside during the brief step | research | all | meets | new | low-medium |
| CLIN-004/PRESS-010 | Receiver-authored Handoff / Anchored Editorial Query | The designer/developer restates their understanding back before starting; a tracked question anchored to exact text | hand-off/any | all | meets | new | medium-high |
| LEX-045 | Constrained Expression Charter | Declare a real naming constraint ("under 3 syllables") the board checks | naming | naming, taglines | meets | extends naming gallery | medium |
| LEX-048 | Translator Query, Consultation, and Decision Ledger | Turn a single translator's-note line into a tracked question-and-answer with the client | Arabic write | bilingual | meets | extends translator's note | medium |
| CRAFT-002 | Proof Pull Wall | A wall of every asset's current, latest-approved version, before hand-off | review/hand-off | all | meets | extends missing-list | medium |
| CRAFT-011 | Gutter Risk Inspector | Checks whether a platform's fold would cut off a disclosure or a claim's context | ads, social | ads, social, sponsored | meets | combines two existing checks | medium-high |
| CRAFT-017 | Holding window / Freshness horizon | A proof point goes stale on a TIME trigger, not only when someone edits it | drafting/ongoing | all with dated stats | meets | extends staleness flag | medium-high |
| CRAFT-024 | Warp Inspector | Flags when a headline claims more certainty than its linked proof supports | review/hand-off | all | meets — a wording fact, not a truth verdict | extends proof ledger | medium-high |
| CRAFT-008/029 | Cut plan/yield / Offcut Ledger | A second bin for Cuts: good-but-unused, tagged for where it might fit next | drafting/options | all | meets | extends Cuts | medium |
| CRAFT-019 | Substitution protocol | Record why a proof point was swapped and which outputs it affects | revision | all | meets | extends proof ledger/versions | medium |
| CRAFT-027 | Dry Fit | Assemble a mock hand-off deck mid-job, purely to see if the pieces fit | mid-job review | all | meets | extends hand-off deck | medium |
| PUB-009 | Commercial identity object | Track a client's legal name, marketing name, Arabic form, and tagline as related identities | voice/brand step | all | meets | extends I0 | medium |
| PUB-011/013 | Placement ensemble / Sequence rehearsal | Rehearse the campaign as a reader actually meets it; check mid-sequence entry | review | campaigns, sequences | meets | extends campaign map/shelf | medium |
| INTERACT-007 | Service blueprint | Show which parts of the customer journey the studio writes vs. handles elsewhere | brief/campaign planning | campaigns | meets | extends campaign map | medium |
| TRUST-001/002 | Accessibility tree / Screen-reader rehearsal | Hear or step through the reading order of alt text and control labels before hand-off | web page/strings, review | web pages, UX strings | meets | extends heading outline | medium |
| TRUST-004 | Sensory-equivalence map | Alt text carries the visual's meaning, not a bare literal description | strings/web page | web pages, UX strings | meets | extends plain-language check | medium-low |
| RHET-003 | Claim-Support-Inference Relation | A "why this proof supports this claim" field, beyond just a link | drafting/review | all | meets | extends proof ledger | medium |
| RHET-004 | Qualification, Countercase, and Concession Ledger | A claim's own fine print/eligibility limit travels with it | drafting/offer's facts | all | meets | extends offer's-facts bar | medium |
| RHET-005 | Evidence-Reasoning-Encounter Placement Map | Checks whether a disclosure sits near the claim it qualifies, not buried far away | review/hand-off | ads, sponsored, sales pages | meets | extends disclosure check | medium |
| CHAIN-004/RECON-003 | Mixed-Rights Assembly Register | Track usage rights for a real testimonial or licensed line, and whether confirmed | research/hand-off | jobs reusing real words | meets | extends Materials | medium |
| AUDIO-007 | Sound-Return Network | Mark a deliberate sound device (rhyme, alliteration) in a tagline or jingle line | naming/line bench | naming, taglines, jingles | meets | extends hand-marked devices | low-medium |
| QUALITY-006 | Cumulative Tolerance Stack | See whether several small, permitted cuts across page→ad→translation add up to real drift | review/hand-off | multi-hop derivations | meets | new | medium |

## 5. Counts and honest limits

**What was read.** The atlas names 871 atomic candidate IDs across thirty-two domains
(CORE through the compound-adjacent SCEN/SYS/FUT and HUMAN/QUALITY groups), 89 compound
systems (CMP-001–089), and 130 explicit rejections (REJECT-001–130) — 1,090 named items
in total, plus the 78 operating philosophies and the "How the future studio stays
coherent" section. Every one of the 871 atomic IDs was read and placed in one of the
four dispositions in §3. Every CMP entry was read and placed in Use as is, Repurpose,
Already planned, or Not for copy in §3's CMP block, though because a compound is by
definition built from atomic IDs already judged, almost all of them resolved to
"already covered at the atomic level" rather than needing fresh judgment. Every REJECT
row was read and checked against the copywriting stance specifically, per the brief's
own instruction, in its own final block of §3 rather than the four-way disposition
(a rejection is either confirmed to hold, or found moot because copy has no such
mechanism, or — in four rows — flagged for a closer look).

**Rough counts, by disposition, across the 871 atomic IDs:**

- **Use as is: 5** (IDE-001, IDE-002, IDE-041, IDE-047, LIVE-002). This is a small
  number on purpose — the atlas's mechanisms are almost all built at one remove from
  copy's own shape (a video's scenes, a museum's objects, a live event's cues), so an
  atlas item rarely drops onto a copywriter's screen without at least a small twist;
  the honest count of true as-is fits is genuinely this short.
- **Repurpose: approximately 78**, counting every ID folded into a bundled table row
  (ENG-003/KNOW-017, CLIN-004/PRESS-010, FIELD-010/011/024, and similar groupings in
  §4) individually. These are listed in full in §4's table; five repurposings are
  called out in the final message below as the ones most worth the owner's attention.
- **Already planned: approximately 95.** These are the IDs this sweep found already
  named, with a citation, somewhere in parts 1, 2, or 5 of the copywriting solution, or
  already shipped as an ADR. They are listed per domain in §3 rather than repeated in
  a table, since the point of listing them is the citation, not a new fact.
- **Not for copy: the remainder, approximately 693.** The great majority of these are
  not weak fits so much as items with no point of contact at all: physical exhibitions,
  live broadcast operations, choreography, calligraphy, font engineering, photo
  retouching, sign-language interpretation, and formal-methods/model-checking
  infrastructure make up most of this bucket, and each carries a one-line reason in its
  domain's compact list per the brief's instruction, so the sweep's completeness can be
  checked rather than taken on faith.

**On the CMP and REJECT counts specifically:** of the 89 compounds, 4 were placed in
Already planned (CMP-007, CMP-020, CMP-023, CMP-085) because their useful content was
already captured judging their atomic parts; the remaining 85 were Not for copy for the
same reason — not because compounding makes an idea worse, but because a compound adds
nothing a copywriter's screen needs beyond what its named atomic parts already gave or
withheld. Of the 130 REJECT rows, all but four were confirmed to hold for copy exactly
as written (many of them, especially the "no fake verdicts" and "no silent overwrite"
groups, hold with real force, since competing copy tools are exactly where a shipped
product is most likely to sell a fake headline-confidence score or a silent auto-
translation). Four rows — REJECT-002, REJECT-030, REJECT-047/074, and REJECT-118 — were
flagged for a closer look, two as scope clarifications and two as places where the
rejection matters more for copy than the atlas's own video-first phrasing suggests.

**Honest limits.** A few things are worth the owner knowing before reading §3 and §4 as
settled fact rather than one sweep's best reading:

- Several REPURPOSE entries are close cousins of each other (the RFI idea under ARC-019
  reappears, sharpened, as PRESS-010 under domain XXV; the testimonial-consent idea
  spans FIELD-010/011/024 and touches CHAIN-004/RECON-003). This sweep chose to report
  each occurrence where it was found, per the instruction to keep everything a pass
  surfaces, rather than silently collapsing repeats — which means the same underlying
  idea appears more than once in §4's table under different IDs. A reader building a
  shortlist from §4 should read for the IDEA, not just count the rows.
  Reconciling near-duplicates into single features is squarely a judgment call for the
  next session, not this sweep.
- Two items (KNOW-024 and CRAFT-024) sit close enough to the "never verify claims"
  line that this sweep's own read of which side of it they land on should not be taken
  as settled — KNOW-024 was reported as crossing, CRAFT-024 as meeting, and the
  distinction drawn between them (comparing a claim's own wording to its source's
  wording, versus judging whether the source is true) is this sweep's best reading,
  not a ruling.
- Confidence ratings throughout are this sweep's own judgment of how directly the
  atlas's stated purpose maps onto a copywriter's real need, not a measurement of
  anything. A "medium" item and a "medium-high" item both deserve the owner's own look
  before either is built.
- The sweep did not re-open or second-guess any of parts 1, 2, or 5's own decisions;
  where this sweep found something "already planned," it took the existing plan's word
  for it rather than checking the shipped code, since checking a build against a plan
  written for its own project type is outside this sweep's brief.
- No web research was done for this sweep, as instructed; every real-world source
  named in the atlas itself (Ogilvy, Schwartz, memoQ, Yoast, and so on) is quoted from
  the atlas's own text, not independently re-verified here.




---

## 6. The session's reading of the whole pass, and its own suggestions

_Written by the main session (claude-fable-5-1) on 2026-09-06, after the sweep above and
the six other files of the day were read from disk in full (the five discovery entries
`research/copywriting-discovery-*.md` and the catalogue
`research/real-briefs-and-hand-offs.md`). Nothing above this line was changed. §6.1 is
the pass seen from the writer's side, as the hand-off's §7 asks; §6.2 is the lines and
tensions the owner has to rule on; §6.3 is the session's own analogies from software that
is not for writing, each cross-referenced to where an agent or the sweep found the same
thing first; §6.4 is what the session would do to part 5's build order. The findings are
evidence; the plan is the owner's._

### 6.1 What a copywriter would newly have on screen, step by step

Read as a job, from first contact to the next job. Each item names the file and finding
it rests on (day = the copywriter's day; client = client side, edges and unbuilt; rev =
reviewers and adjacent trades; ar = Arabic and MENA; tools = tools of the trade; sweep =
the table in §4 above; briefs = the real documents catalogue).

**Before the brief.** The job starts earlier than part 5 does. A copywriter sends the
client a questionnaire and reads the answers before any call (day F1; tools F39 shows it
attached to the booking itself), or holds a kick-off call instead because a form cannot
follow up (day F3; the trade has not settled this). The scope is written down as
countable deliverables with the client's own duties and an acceptance question both sides
can answer (client F6). The writer reads the brief back on the call and nothing keeps
that restatement (client F7). In an Arabic agency the account manager rewrites the
client's raw brief into a nine-field structured one, and the brief branches by which
team receives it (ar F2). So the studio's brief would arrive as answers the client gave,
refined by the writer, with a provenance mark saying which is which (tools F39), and it
would sit beside a scope the studio does not price but can count against (client F6,
F24). The Arabic brief has a field the English one lacks: the register, formal or
colloquial (ar F2), and a brief that names no dialect is itself a fact the studio can
state, because "White Arabic" is what teams fall back to when it is missing (ar F6).

**Research.** Voice-of-customer interviews run on their own clock, before the project's
first document exists, so materials must be addable to a job with no document yet (day
F8a). The pattern-finding is a separate pass across ALL the transcripts at once,
highlighting recurring phrases (day F8b); the dedicated tools for it are tag boards with
merge and cluster (tools F25), and sales-call transcripts are a source class of their own
(tools F26). A competitor audit produces its own findings document before drafting (day
F24). The swipe file is kept by niche, keeps disliked examples on purpose, and is opened at
the outline step (day F15 to F17); its real unsolved problem is finding things in it
again, not saving them (client F22). A customer's quote goes back to the customer for
consent before it is used (day F8c; sweep FIELD-010/011/024). The MENA reference archive
is Dubai Lynx and ArabAd (ar F20).

**The messaging blueprint, before any asset.** Part 5's Message is written by the writer.
The trade's version is a synthesis document the client approves as its own step, with its
own review round, before a line of copy exists (day F5). Two or three whole routes are
written and the client picks one (client F5; sweep ARC-014; §6.3 S1). The Message's
proposition, a price and a stat become single controlled values every asset reads from
(sweep ENG-003/KNOW-017), and a phrase that must survive verbatim is marked once (sweep
CORE-005). The brand voice has a real Arabic precedent: three voice pillars and four tone
axes in an awarded open-source Arabic content style guide (ar F24), a training rule for a
voice derived from examples (tools F9: three to five samples of 400 to 800 words), a
term list with states (sweep LANG-007), the brand's rules as lint data the way Vale
holds Google's and Microsoft's house styles (rev F8), and a living style guide that
changes across jobs with a dated reason per change (day F22). A "mini" tone guide can be
made inside a first job and promoted later (day F27).

**Drafting.** The writer's own three or four private passes come before what the client
calls draft 1, so versions need a writer-private and a client-facing kind (day F6). A
placeholder number is marked temp and cannot silently ship as final (sweep FILM-007), and a
proof point goes stale on a date, not only when someone edits it (sweep CRAFT-017). On a
long page the writer can see what the reader has been told by this block (sweep IDE-017;
§6.3 S4). A document is checked against its own glossary and numbering: a term used but
never defined, defined twice, a stale cross-reference (rev F7), and a claim keeps a
preferred wording, a softer fallback and a line past which the writer stops and asks (rev
F22). A mandatory can be relaxed on one asset with a reason that travels (sweep IDE-050;
§6.3 S16), and the fold is checked for cutting off a disclosure or a claim's context (sweep
CRAFT-011). For Arabic: the count of Latin-script words inside Arabic copy is a fact (ar
F26); a register that reads fine on a page and fails read aloud is a warning tied to the
medium (ar F7); parallel structure and repetition are deliberate technique, so shown, not
flagged (ar F5); rhymed prose and wordplay are slogan craft in advertising and a defect in
journalism, so any such check is per job kind, never document-wide (ar F16); Arabic on the
right or on top is a frame fact, and getting it wrong is a named revision reason (ar F15);
written Arabic runs longer because it compounds descriptive phrases and does not
abbreviate (ar F23); and the reader's gender and number are forms of one string (§6.3 S8).

**Options.** Each option shown to a client carries a one-line reason it exists, which is
not the writer's private take label (client F5), and the studio has no place to record
the client's CHOICE and their reason (client F19). Creative directors want only the best
shown, copywriters never show one option; both are real and the difference is who is
receiving (client F13). Forty name candidates are culled like forty photographs (§6.3
S13), laid on a wall (sweep ARC-015) or a small-multiples grid (sweep IDE-059); a real
naming constraint such as "under three syllables" is declared and checked (sweep
LEX-045); domain availability shows inline per candidate (tools F24); clearance is a
per-candidate, per-step status table (client F21) and the attorney's opinion letter has a
shape the studio can show beside a finalist: conclusion, conflicts, analysis, stated
limits (rev F16); a name safe in one Arab country can read badly in another (ar F18).
Good-but-unused lines get a second bin (sweep CRAFT-008/029).

**Review.** Copy has no correction vocabulary; publishing has had one for a century, with
"stet" as a named reversal (rev F1). An editor raises a change as a yes/no question on the
exact span (rev F15). A creative director separates "wrong against the brief" from "not
to my taste" (rev F26), and the brief is read back beside a piece of feedback to check it
(day F11). Feedback from several stakeholders is merged into one list before the writer
sees it (client F3; rev F18 names that stage). Written comments produce "a mish-mash of
two voices"; a call and an async video are the other two conventions (day F9, F10). The
revision round is a contractual unit with a clock and a count (client F1; rev F23), so a
count of rounds per section is a plain fact the studio can show. The returned Word file
comes home as proposals to accept one by one (§6.3 S2) and the round is a record (§6.3
S3; sweep ARC-019). Arabic review has no shared standard to point to, so "the Arabic is
not up to standard" is the feedback (ar F10); the pair view, the Arabic strip and the
translator's ledger (sweep LEX-048, MAP-019/020) are what a reviewer could point to
instead. MQM's error typology is usable as plain findings without its score (rev F30), and
back-translation asks the wrong question of a transcreated line unless it is reframed as
"does the round trip still land the brief" (rev F19).

**Hand-off.** The missing-list grows a row per brief line, answered where, the way a grant
writer's compliance matrix does (rev F11; §6.3 S9), plus "researched and set aside" and
"open by agreement" as states beside missing and omitted on purpose (sweep MAP-009,
LAW-015). Every claim carries a reference number to a reference pack, which three trades
reinvented separately (rev F3, F9, F24); that is the claims pack (§6.3 S18). The deck wears
revision marks (§6.3 S14), stable IDs on every asset and slot (§6.3 S15; rev F5), and a
page of questions for the client and assumptions made (§6.3 S17; sweep CLIN-004/PRESS-010).
The exported PDF can carry a sign-off field without a new concept (tools F31). The
exported deck says what the Word file could not carry (sweep philosophy #52). Per-market
facts go out as facts, never enforced: Saudi's advertiser licence names "texts and
phrases" as regulated content, Egypt wants three days' notice before a contest ad (ar F11,
F13). The whole campaign can sit on one calendar with day offsets, not only the emails
(§6.3 S10; sweep ARC-002, PUB-011/013). The alternatives the wider world uses are named and
not recommended: a locked live page instead of a file (tools F30), a Loom walkthrough beside
the notes (tools F32).

**The next job.** A copywriter runs several jobs at once and has no view across them, so
they build a Notion "Copywriter CRM" (client F23). The same client comes back on a cadence
and expects their facts to still be there (day F32). The living style guide, the claims
library tagged by language (rev F29) and the swipe file are cross-project objects; part 1
§15 keeps that decision the owner's, and the pass gives it a shape.

**What the real documents add.** See §6.5 below, written after the briefs catalogue
landed.

### 6.2 The lines and tensions for the owner

1. **Originality and AI-detection.** Four vendors now ship "did a human write this, and
   is it original" as one pre-hand-off gate (tools F4, F13). The stance says nothing about
   it either way. A match list against the web is a fact; an AI-detection percentage is a
   confidence in one verdict, in the vendor's own words. The owner decides whether
   originality is the studio's concern at all.
2. **The real screenshot versus the static frame.** Crowdin renders the writer's own saved
   translation into the real screenshot; Weblate and Lokalise OCR-match strings to
   screenshots; Unbounce edits inside the finished page; Vidyard writes a name onto a
   thumbnail (tools F16, F18, F35). The trade's default preview is the real thing wherever
   it is reachable. The studio's frame rule is a deliberate departure. Worth restating
   as a choice, not as the industry norm; the localization overlay is the one case
   closest to something the studio would want.
3. **Scores exist by law elsewhere.** Six US states require a minimum Flesch score on
   insurance copy, and grant funders score proposals numerically (rev F27, F25). The
   no-score line is the studio's choice for marketing copy, and the pass shows where a
   regulated copy job would force a number. Nothing to build; something to know.
4. **Claim wording against its proof.** The sweep reads CRAFT-024 (a headline claims more
   certainty than its proof supports) as a wording fact and KNOW-024 (does the proof
   support the claim) as crossing the never-verify line; REJECT-118 is the same boundary.
   The distinction is fine and the owner should draw it, not the session.
5. **Arabic character counting.** Whether Arabic counts as one or two characters against a
   platform cap is disputed among the tool-makers themselves and Google's page was
   unreachable (ar F14). The studio's counter must not assume; the cap's source sentence
   should say "unconfirmed for Arabic" until a first-party check.
6. **Rhetoric per job kind.** سجع and جناس are prized in slogans and a defect in news (ar
   F16 against the corpus's editorial entry). Any Arabic rhetoric check is data per Format,
   never a document-wide switch. Both entries stay; the tension is named.
7. **A performance fact in the next brief.** An ongoing client tells the writer "the last
   subject line opened at 40%" and the next draft is written in its light (client F17).
   Measuring is outside; a writer-entered fact in a brief field is about as far inside as
   the mandatories. The owner decides whether the brief may carry it.
8. **The business edge.** Revision rounds, scope, pricing and time tracking form one
   cluster (client F1, F2, F6, F9, F24, F25; day F12 to F14, F20, F21). The count and the
   clock are facts the studio can show; the money is outside. The owner decides where the
   cut is.
9. **Options: never one, or only the best.** Both are first-person practice (client F5,
   F13). The likely answer is who receives the work; both stay on the record.
10. **The questionnaire or the call.** Both are live (day F1, F3). The studio can hold the
    answers either way; it cannot decide the practice.
11. **The client-approved blueprint.** A second approval step before any asset (day F5)
    changes the shape of versions and review states; it is the largest structural finding
    of the pass and it waits on the review-states decision the owner still holds.

### 6.3 The session's own suggestions: analogies from software that is not for writing

The categories are the thirty-two domains the atlas was built from, plus a few kinds of
software the atlas does not name: version control, photo culling, spreadsheets, game
dialogue editors. Each item names the real mechanism in a real tool, then the twist for
copy: what a copywriter would have on screen, at which step, for which kind of job, which
line of the hand-off's §2 it meets or crosses, and where an agent or the sweep found the
same thing first. Three tiers: the ones the session would argue for, the ones worth a
look, and the ones considered and set aside, kept so they are not lost.

#### 6.3.1 The ones the session would argue for

**S1 · Routes: two whole directions of one campaign, side by side.** _From version control
and Figma branching._ A branch lets a maker try a whole second direction without touching
the first, then compare. The trade already works this way and has the word: "routes"
(client F5), two or three whole directions from one brief, and the client picks. Part 5
keeps options per slot and nothing above the slot. The twist: a job holds two Messages,
each with its own assets cut from it, named Route A and Route B; the deck prints both
under one brief; the bars read each route on its own; the client's pick lands one and
parks the other, kept. Step: after the brief, before the assets. Jobs: campaigns, naming,
pages. Stance: meets. The sweep found it as ARC-014 (Model Shop); client F13 is the
counter-voice (show only the best). Not in part 5.

**S2 · The client's marked-up Word file comes home as proposals.** _From pull-request
review and three-way merge._ A reviewer's suggested change is a proposal the author
accepts or declines one at a time, with the reason kept; a three-way merge compares base,
theirs and mine. The deck goes out as a Word file, comes back with tracked changes and
comments, and the writer re-keys the changes by hand; the trade's own complaint is that
typed-in edits make "a mish-mash of two voices" (day F9) and that several reviewers'
comments must be merged into one list first (client F3, rev F18). Import of a .docx exists
(ADR 0179). The twist: importing the returned deck against the version that went out turns
each tracked change into a proposal on the exact asset and slot, accepted or declined with
a note; the declined ones print in the next change note. Step: revision. Jobs: all. Stance:
meets, pre-hand-off, sends nothing. No agent found a tool that does this; the manual
version is what they found. Not in part 5.

**S3 · The revision round as a record.** _From PLM's engineering change order._ A change is
an object: who asked, when, what it touched, what was done, what was declined and why. The
trade defines a round as one consolidated feedback set inside a window (client F1) and
counts them (rev F23). The twist: a round is a named object holding the asks as a list,
each linked to the slots it touched, each done or declined with a reason; the change note
derives from it; the version panel names it; the hand-off report lists asks still open; the
count of rounds per section is a plain fact. Step: revision. Jobs: all. Stance: meets. The
sweep's ARC-019 (RFI / change order) and CRAFT-019 (substitution record) are halves of it.
Not in part 5.

**S4 · The reader's step-through: what the reader knows at this line.** _From a debugger's
step and watch window._ A debugger steps one line at a time and shows every variable's
state at that point. The twist: a lens that walks a page or an email block by block at the
reading pace, showing beside each block only what the reader has been told so far: the
claims made, the proof given, the objections raised and answered, the promises still open,
the block's rung against the reader's rung. Facts only, from marks already planned. Step:
drafting and self-review. Jobs: pages, sales pages, email. Stance: meets. The sweep found
the same under IDE-016 and IDE-017 (reader-state stack trace); this adds the form: the
watch window.

**S5 · Consequence before the change: "cutting this pillar affects these six assets".**
_From IntelliJ's Safe Delete and Change Signature._ Before deleting a symbol, the IDE lists
every usage that will break. The twist: deleting or rewording a pillar, a proof point, a
mandatory or the proposition opens the list of every asset and slot that carries it,
before the edit, with a link to each. Part 1 §1 has the after-the-fact marker; this is the
before-the-act half. Step: any Message edit. Jobs: all. Stance: meets. The sweep's LAW-003
(applied preview) and IDE-036 (a cap change shows every affected slot) are the same move.
Extends part 5 I1.

**S6 · One line, three spellings: within-job inconsistency.** _From translation memory's
fuzzy match and memoQ's inconsistency check._ A CAT tool flags two near-identical sources
with different targets. The twist: run across a job's assets in one language: the tagline
in three forms, the product name with and without a capital, "30 days" here and "one
month" there, the CTA verb changing for no reason. Each occurrence shown; the writer picks
the canonical. Part 5's offer's-facts bar covers price, guarantee and deadline; this is
the general case. Rev F7 (a term defined twice) and rev F15 (drift accumulated one
reasonable edit at a time) are the same defect in other trades; sweep CORE-005 marks the
phrase that must survive verbatim. Step: drafting and pre-hand-off. Jobs: all. Stance:
meets.

**S7 · Placeholders as typed slots with a sample value.** _From game dialogue editors and
localization string tables._ Ink, articy:draft and every string table carry variables in
text with a sample value for preview and a rule for plural forms; merge tags are the copy
trade's version. The twist: a placeholder in an email or a string is a declared slot with a
sample value; the inbox row and the control frame render the sample; a placeholder in the
English and missing in the Arabic is a pair finding; a string with a count carries its
plural forms as rows. Sweep FILM-007 (temp / final) is the neighbour: a placeholder that
cannot silently ship. Step: drafting emails and strings. Jobs: email, strings. Stance:
meets. Extends I4, I5 and the pair checks.

**S8 · Arabic address: the reader's gender and number as forms of one string.** _From ICU
MessageFormat and CLDR plural rules._ Localization holds one message with select and plural
branches; Arabic has six CLDR plural categories and a second-person address that is
masculine or feminine (اشترِ / اشتري, أنتَ / أنتِ). Arabic marketing copy picks one address
per audience or writes around it, and no English-first tool holds the choice. The twist: an
Arabic section or string declares its address (masculine, feminine, plural, neutral
phrasing) and holds the forms as rows of one item; the deck prints them; the pair view
shows which form each English string has. No agent found this; ar F3 (register per medium
and audience) is the nearest. Step: the Arabic write. Jobs: strings, email, ads. Stance:
meets, and it is Arabic as its own write. Not in part 5.

**S9 · The brief answered, line by line.** _From requirements traceability in systems
engineering and the mission "as-flown" record._ Each requirement maps to the artefact that
satisfies it. The twist: every brief line (objective, audience, each mandatory, each ask,
each asset requested) is a row naming the asset or section that answers it; an unanswered
row is a plain finding; the deck's front matter prints the matrix. Rev F11 found the same
shape as the grant writer's compliance matrix, sometimes submitted with the proposal; the
sweep's KNOW-002/025 (assumption register) and IDE-050 (constraint dossier) are cousins.
Part 5's missing-list has the one-row case. Step: pre-hand-off, and as a bar while
writing. Jobs: all. Stance: meets.

**S10 · The launch calendar across channels, not only the email shelf.** _From a broadcast
rundown and mission timelines._ The sequence shelf (ADR 0205) places emails at day
offsets. The twist: any asset takes a day offset (press release day −3, ads and page day
0, emails day 0, 3, 7, social lines day 1) and the shelf shows the campaign in time, with
the promise carried from one day's asset to the next. It plans and never sends. The sweep's
ARC-002 (work plan), PUB-011/013 (sequence rehearsal) and INTERACT-007 (service blueprint)
are the same view. Step: after the assets exist. Jobs: campaigns. Stance: meets. Extends
I4's shelf.

**S11 · Take comping: the final line assembled from pieces of several options.** _From
Logic Pro and Pro Tools take comping._ A DAW records takes on lanes and lets the maker
swipe the best phrase of each into one composite, keeping the lanes. Copywriters do this
with subject lines by hand. The twist: with five options open for one slot, the writer
marks a clause in each and the composite assembles below, each piece remembering its
option. No agent or sweep item has it; IDE-059 (small multiples) is adjacent. Step:
options. Jobs: ads, subjects, names, lines. Stance: meets. Extends Takes.

**S12 · The objection ledger, beside the proof ledger.** _From argument mapping (Toulmin,
Rationale, Kialo)._ Claims, grounds and rebuttals as linked nodes; the trade keeps
"objection handling" lists by hand. The twist: objections are first-class in the job,
seeded from the brief and the reader's own words, each naming where it is answered across
assets; one answered nowhere is a plain finding; the FAQ block reads the ledger. The
sweep's FILM-020 (an objection left out on purpose, not forgotten) and RHET-004 (a claim's
own fine print travels with it) sit beside it. Step: research and drafting. Jobs: pages,
sales pages, email. Stance: meets.

**S13 · Culling forty names the way a photographer culls forty frames.** _From Lightroom's
Library module._ Pick and reject flags on single keys, a survey view that drops one on a
click, a compare view of two side by side. Part 5's naming gallery names a board and a
tray without a form for the culling. The twist: pick, reject, survey and compare as the
gallery's form, transcribed from Lightroom, flags kept as facts. The sweep's ARC-015 (pin-up
wall) and COMIC-016 (contact sheet) are the wall; tools F24 (Panabee's heart flags) and
day F15 (disliked examples kept) are the flag. Step: naming. Jobs: naming, taglines.
Stance: meets. A form for I6.

**S14 · Revision marks on the deck page itself.** _From engineering drawings' revision
clouds and revision blocks._ Each changed region wears a cloud numbered to the revision
table in the title block. The twist: a cell changed since the last version wears a mark in
the deck's margin, and the version panel is the revision table. Clients read what changed
without a red page. The sweep's LAW-017 ("since V1" flags when a change touched a
mandatory or a promise) is the semantic half. Step: hand-off. Jobs: all. Stance: meets.
Extends §7's version panel.

**S15 · Stable IDs for every asset and slot.** _From broadcast traffic (Ad-ID, ISCI)._ Every
spot that airs has a code so everyone refers to the same thing; rev F5's traffic sheet
carries a creative-asset identifier per placement. The twist: every asset and slot carries
a short stable key (H07, E3-subject, page.hero.headline) shown in the deck, the frames, the
change note and the client's returned edits. The strings grid already has keys (ADR 0212).
Step: from the first asset. Jobs: all. Stance: meets.

**S16 · Relax a mandatory, with a reason that travels.** _From CAD constraint states and
atlas philosophy 17._ A required constraint can be relaxed and stays visible. The twist: a
mandatory is required by default; the writer relaxes it on one asset (the legal line does
not fit a 30-character headline) with a reason; the strip shows it relaxed, not missing;
the deck prints the reason. Client F14 says a deliberately broken rule is a craft choice a
check must sit beside; the sweep's IDE-050 (required / tolerated / preferred, who set each),
ENG-002 (why a mandatory exists) and LAW-006 (applies only to this market) are the same
ground. Step: drafting ads. Jobs: ads, strings. Stance: meets.

**S17 · "Questions for the client" and "assumptions made" in the deck.** _From clinical
hand-off (I-PASS, SBAR) and agency decks' assumptions slide._ A structured hand-off ends
with what the receiver must decide. The twist: a question parked on the exact asset (is the
price inclusive of VAT?) and an assumption (I assumed a Gulf audience), both printing as
their own deck page and in the change note; an answered question closes. The sweep found it
three times: ARC-019, CLIN-004/PRESS-010 (the receiver restates back; a query anchored to
exact text), KNOW-002/025. Client F7 is the practice it replaces (the read-back on a call
that nothing keeps). Step: drafting through hand-off. Jobs: all. Stance: meets.

**S18 · A claims pack for the compliance reviewer.** _From advertising law's substantiation
duty._ The CAP Code asks a marketer to hold evidence before publishing. Three trades
reinvented the same page form: every claim wears a reference number to a reference pack
(rev F3 pharma MLR, F24 The New Yorker, F9 NPR's "CQ" mark). The twist: a fourth pack
beside client, designer and developer: one row per claim across the job, its kind (price,
comparative, superlative, efficacy, testimonial), its proof passage and source, the assets
it appears in, and for a real testimonial its consent and rights (sweep FIELD-010/011/024,
CHAIN-004/RECON-003). The studio never says the claim is true. The sweep's RHET-003 (why
this proof supports this claim) fits inside; KNOW-024 is the line not to cross. Step:
hand-off. Jobs: all. Stance: meets.

#### 6.3.2 Worth a look

**S19 · The reader's route lens.** _From atlas philosophy 32 and route planning._ The same
assets reorganised by the path a reader takes (ad, page, email 1, email 3), the promise
shown at each join. Sweep ARC-002 and PUB-011/013. Stance: meets.

**S20 · Per-line history, the way git blame reads it.** Which version introduced this line
and the round's note attached, on hover. Sweep CRAFT-019 and LAW-017 are the record it
reads. Stance: meets.

**S21 · A minimap of the long page.** _From VS Code._ The page as a thin strip, blocks
coloured by rung, marks where claims, proof and asks sit, click to jump. Nobody found it.
Stance: meets.

**S22 · Multi-frame at once.** _From multicam viewers._ One primary text in the feed card,
the story frame and the LinkedIn card together. Sweep LIVE-003 (multiviewer) is the same.
Stance: meets.

**S23 · The runt word in a card.** _From typesetting's widows._ A headline wrapping to one
word on its second line inside the frame at the platform's width. Nobody found it. Stance:
meets, where the width is published.

**S24 · Pseudo-expansion drawn, not only stated.** _From pseudo-localization._ A ghost of
the string grown by the expansion estimate beside the control. Tools F35 (Crowdin's
overlay) and ar F23 (why Arabic runs longer) are the evidence. Stance: meets, as an
estimate with its source.

**S25 · A status board over the same assets.** _From kanban._ Tools F21 (Airtable's
Idea / Drafting / Review / Scheduled / Published), day F34 (a six-state list with "Needs
Input", blocked on the client), client F20 (Slack emoji standing in). Waits on review
states. Stance: meets if the states are plain values.

**S26 · Scope as a bill of materials.** _From CAD and manufacturing._ The job's asset
counts beside what the brief asked for. Client F6 found the scope fields and F24 the
pricing calculators that consume them. The count is inside; the price is outside.

**S27 · Syllables and stress on a tagline.** Sweep LEX-045 (a declared constraint such as
"under three syllables", checked) is the same idea. The count is a fact; stress marking is
an algorithmic call for the owner.

**S28 · Rehearse the sequence as the reader's week.** Sweep PUB-011/013 (sequence
rehearsal, mid-sequence entry) is the same. Stance: meets.

**S29 · A packaging-copy form.** _From museum label hierarchies and retail packaging._
Front of pack, back of pack, the legal panel. Rev F12 (postal rules on a direct-mail piece)
and rev F28 (the printer's proof) show print is still a destination with hard physical
rules; ar F15 gives the bilingual pack layout. A candidate tenth form, flagged, not
proposed.

#### 6.3.3 Considered and set aside, kept so they are not lost

- **Linter-style suppressions with reasons** (ESLint): folded into S16 and S17; the corpus
  entry on dismissed findings already grounds the mechanism.
- **Hover a term for its brand definition**: part 5 has "one lookup away".
- **Live templates with tab stops**: a form detail for the craft rail's scaffolds.
- **Multi-cursor across fifteen headlines**: real, small, only once the ad matrix exists.
- **Dependency graph of the job**: part 1 §1 has the where-used; S5 is the missing half.
- **Frozen or sealed approved version**: named versions cover it until review states.
- **Preflight profile per destination**: part 5 already declares checks per Format; tools
  F12 (GoVisually's checklist per review stage) is the same shape.
- **Authority records for terms**: the do-and-don't pairs already are this; sweep LANG-007
  adds the states.
- **Materialized-view staleness**: ADR 0149's in-step / moved / rewritten already is this;
  sweep CRAFT-017 adds the time trigger.
- **The offer's facts inserted by reference** ({price}): crosses ADR 0038 §3 (no live
  transclusion). The sweep's ENG-003/KNOW-017 proposes the same thing; the owner rules
  whether a controlled value in the Message is transclusion or a fact with one home.
- **Component instances with detach and reset** (Figma): the line bench's write-back law
  already carries it (atlas philosophy 3).
- **Pivot table over the job**: the coverage bar is the pivot.
- **A/B hooks, flags, dashboards, telemetry**: cross the line; listed so they were seen.
- **Go/no-go poll and read-back**: sweep MISSION-003 and CLIN-004; wait on review states.
- **Panel feedback before launch**: part 2 §3 rules it a hand-off target; tools F29 and
  F40 add the forms it comes back in.

### 6.4 What the session would do to part 5's build order

Nothing here is built. If the owner rules the way the evidence leans, the session would:

1. **Keep unit 1 as it is and add six facts to it**, because they land on seams unit 1
   already builds: the reader's state on a block (S4, IDE-017); the temp / final mark on a
   placeholder (FILM-007) and the dated staleness of a proof (CRAFT-017); "this brief
   named no dialect" (ar F6); the Latin-script count inside Arabic copy (ar F26); a
   mandatory relaxed with a reason (S16); the within-job inconsistency finding (S6).
2. **Add a unit 0, the intake**, before the Message: the questionnaire whose answers fill
   the brief with a provenance mark per field (day F1, tools F39), the scope as counts (S26),
   assumptions and questions parked on the exact line (S17), and routes (S1). It is the
   part of the job every source starts with and part 5 starts after.
3. **Make the Message's approval its own state** once review states are decided (day F5),
   and keep writer-private versions apart from client-facing ones (day F6). This is a
   version-model change and should not be improvised inside unit 1.
4. **Add a unit after the deck, the round comes home**: S2 and S3 together, on the .docx
   import that exists. It answers the trade's loudest review complaint with a mechanism
   no tool has.
5. **Give the claims pack (S18) and the brief matrix (S9) to unit 9**, the deck and packs,
   where they are pages, not new mechanisms.
6. **Hold the Arabic address forms (S8) for the strings unit (6)** and the email unit (4),
   where the forms are rows.
7. **Rule on §6.2 first.** Items 1, 4, 7 and 11 there change what unit 1 may contain;
   the rest can wait.

### 6.5 What the real briefs and hand-off documents add

_Filled when the catalogue landed; see `research/real-briefs-and-hand-offs.md` for every
document, its source and its field list._

Twenty-three attributable documents landed, five briefs and eighteen hand-off guides,
three of them Arabic (Saudi Aramco's editorial guide, the Saudi Ministry of Health's media
editorial guide, the UAE federal visual identity guide). Every one is first-party from a
government, a trade body, a brand or an awards body; the "Ogilvy DO brief" that circulates
online was left out because no copy traces to Ogilvy, and D&AD's twenty-two real 2026
briefs sit behind a free login the pass was not allowed to use. The files are on disk
beside the catalogue and are NOT committed (see the note in the session's report to the
owner); the catalogue holds each document's field list verbatim so the knowledge survives
without the file.

**What is given.** No single brief covers everything. The IPA's guide splits objectives
into three linked types, commercial, behavioural and attitudinal, and says "one brief =
one strategy" and "align on evaluation" (write the criteria the work will be judged
against into the brief). A live UK procurement brief carries the commercial envelope
(a budget ceiling, contract dates) as fields beside the creative ask. The UAE's federal
"Topic Brief" carries an Owner, a Campaign Type and Expected Outcomes, and REQUIRES a
post-campaign report against them. MENA Effie's entry kit is a brief in reverse, four
scored sections, and warns that objectives retrofitted to results are penalised. For the
studio: the brief's matrix (S9) gets typed objectives and evaluation-criteria rows, and a
commercial envelope the studio counts against and never prices.

**What is handed off.** Two unrelated companies state the same rule in near the same
words: voice stays fixed, tone shifts with the reader's situation (Atlassian, Shopify),
and two name their voice as three explained traits (GitLab: visionary, empathetic,
intentional; Atlassian: bold, optimistic, practical). Two give "writing about people"
its own first-class section (Mailchimp, Microsoft). Two hold word-level rulings ABOVE any
brief (GOV.UK's A to Z; Aramco's error-pair glossary), a tier the studio's term list does
not separate out. Two Arabic guides carry a press-format family as assets in their own
right: news item, report, feature, interview, press kit (Aramco); press statement, urgent
clarification, talking points, spokesperson conduct (Ministry of Health). FIFA's guide for
non-sponsors names a THIRD kind of constraint beside must-say and must-not-say: "may
reference, but only this way". GitLab hands off a naming PROCESS document beside its
brand guide. The UAE federal guide is a hierarchy of identities under one system, not one
identity. Google's "conditions before instructions" is a checkable rule the studio does
not carry. GOV.UK keeps "write change notes" as a named skill, which confirms part 5's
deck. For the studio: the brand object (I0) wants named traits with an explanation each
and the voice / tone split; the mandatories strip wants the third constraint kind and an
organisation-wide term tier; the press formats are a candidate form beside S29's
packaging.

**Not reached.** No agency's internal working brief (UNICEF Tajikistan's real creative
brief was blocked by a bot filter; the OASIS campaign guide's PDF is mid-migration);
Gulf telecoms and airlines were not searched; Careem's tone-of-voice page exists but is
JavaScript-only. A pass with permission to hold a free account would recover D&AD's
briefs.
