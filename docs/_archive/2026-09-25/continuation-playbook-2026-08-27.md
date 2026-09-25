# Continuation playbook — 2026-08-27

_Banner, 2026-09-11 (ADR 0221): history, not a live queue. ADRs 0113 to 0145 answered most of its fourteen owner decisions. The ones still waiting are rows A1, A2, A6, A8, A10, A11, A12, A13, A15 and A17 in [`../open-questions/A-waiting-on-the-owner.md`](../open-questions/A-waiting-on-the-owner.md), which is the live list._

**What this is.** The 2026-08-27 owner-review session closed with work still open. This
file is the handoff: where to pick up, how the session worked, how to hand work to
agents, and the owner's own standing directions written down so **the owner never has
to repeat themselves** (their own rule — register row 42).

**Read with it, in this order:**

1. [`owner-feedback-2026-08-27.md`](owner-feedback-2026-08-27.md) — the register. The
   session's ledger: rows 1–44 plus found items, each carrying its own ► stamp. It is
   the authority on what is done and what is not; this playbook only orders what it
   already says.
2. [`build-wave-grounding-2026-08-27.md`](build-wave-grounding-2026-08-27.md) — the
   grounding spec, §G1–§G23. Every open build below already has its §G section, so the
   research is bought and paid for. **Do not re-buy it.**
3. [`../OPEN-QUESTIONS.md`](../OPEN-QUESTIONS.md) §A and §B — the older owner queue and
   the deliberately-open rows.
4. [`../NOW.md`](../NOW.md) — the verified state and the live stop boundary.

Everything listed in section (a) was checked against its register stamp on 2026-08-27
before it was written here. Anything already fixed is not listed.

---

## (a) Where to continue

### A1. Owner decisions — raise these EARLY, with the evidence, not at the end

Nine of these are new from this session; five are older. Each names where its evidence
already sits, so the conversation opens with the reasoning, not a scramble.

| # | The decision | The evidence to bring |
|---|---|---|
| 1 | **Row 32 — how repurposing should link.** Deriving a document copies the script's text, so the copy goes stale. The discovery pass is finished and offers **two fit picks**, neither built: (1) a per-section "Pull latest from Script" action, visible only on a section the writer has not touched; (2) lift `MaterialPassageLink` cross-document so a fact carries an exact link back to the words it came from. Full live transclusion, single-sourcing and derive-at-export were all considered and set aside with stated reasons. | §G11 "Fit picks" and "What this pass does NOT decide"; `research/derived-content-sync-models.md`; register row 32 |
| 2 | **Row 36 — what a Keyword IS.** The owner cannot say what the feature is for. The research offers **two options and picks neither**: re-frame the masthead control as a FILTER (the model is right, Scrivener backs it, the control just reads like "assign here"), or CUT it under the never-keep-a-feature-that-cannot-say-what-it-is rule. A cut takes `Section.threads`, the Inspector card and the masthead control together, in ONE ADR. | §G17 "Verdict — two options, not picked"; `research/keyword-and-tag-systems-in-writing-tools.md`; register row 36 |
| 3 | **Row 41 — the Promises model's grain and nesting.** ADR 0015 fixed promises at per-section, one-at-a-time, without ever researching the craft. The research is done and flags the real question: does a PRE-PRODUCTION planning tool need to model the spine/nested hierarchy that finished scripts actually show, or is a flat list an honest simplification? It also ties to decision 7 below — settle the naming first or alongside. | §G21 "Flagged for the owner — not pre-picked"; `research/promises-open-loops-and-story-craft.md`; register row 41 |
| 4 | **Row 43 — the visual identity direction.** Five honestly-reasoned concept directions with one flagged recommendation; the pass produced CONCEPTS, not artwork. Most directions depend on the current NAME, so decision 12 below (§A15's trademark/rename question) should probably be narrowed first. | [`visual-identity-concepts-2026-08-27.md`](visual-identity-concepts-2026-08-27.md); `research/visual-identity-and-brand-marks.md`; register row 43 |
| 5 | **§A11 — what the bottom bar and its tab are CALLED.** Two names, one decision. Container candidates: Panel (still blocked — 19 proven collisions), Debug Area, Tool window, Bottom sheet, Status bar, "Container". Checks-panel candidates: Problems, Issues, Suggestions (all three checked collision-free on 2026-08-27). A second fork rides with it: prose tools dock their checks RIGHT, not bottom. Whichever word wins needs a `vocabulary.test.ts` row before it ships. | OPEN-QUESTIONS §A11 (widened 2026-08-27); §T2 of [`owner-feedback-grounding-2026-08-27.md`](owner-feedback-grounding-2026-08-27.md); `research/bottom-panels-across-studios.md` |
| 6 | **§A13 — the Inspector tab.** The owner said "I'm questioning it" on 2026-08-24 and the scope of the doubt is deliberately not guessed at. The row already carries the facts to open with: what the Inspector holds today, the tab budget, the group-not-tab rule, the cited precedent. **This blocks other work** — see A2 below. | OPEN-QUESTIONS §A13 |
| 7 | **§A17 — the word "Promise" means two things**, and the studio must split it (ADR 0039). Two candidates: keep "Promise" for the project-bar strip and let the marks feature live by its own words (Setup/Payoff), or rename the marks feature "Story thread" (Scrivener's own term). **Second half:** the heading badge already shipped using the safe words — does it follow whatever the split decides, or stay as it is? | OPEN-QUESTIONS §A17; ADR 0133 + addendum; §T4 of the first grounding spec |
| 8 | **§A19 — does the teaser post go in the hand-off packet?** ADR 0144 deliberately left it out: the `.zip` is aimed at the person who EDITS the video, and an announcement post is not something an editor acts on. But Packaging IS in the packet, so the argument cuts both ways. If yes, it is one recipe item + one serializer id + the round-trip test. | OPEN-QUESTIONS §A19; ADR 0144 |
| 9 | **§B14 — does "/" join the "@" menu?** The evidence is one-sided against it (every pure prose tool ships neither; Google Docs ships "@" and has never shipped "/"), but the owner asked for "inline commands like notion" by name, so it is recorded as a live choice, not a settled one. If yes, it is small: the same plugin, a second trigger, the command registry as its contents. | OPEN-QUESTIONS §B14; ADR 0145; §G8 |
| 10 | **§A16 — the "clear local data and reload" escape hatch.** Deliberately not built. Excalidraw ships one, but Excalidraw's storage holds ONE drawing and this studio's holds the WHOLE library, so the equivalent button is far more destructive. The recommendation on record is to leave it out until a real crash-loop is hit. | OPEN-QUESTIONS §A16; ADR 0128 |
| 11 | **§A14 — the app icon.** What ships is an explicit placeholder (a "K" in Fraunces 600). Overlaps decision 4 — settle them together. | OPEN-QUESTIONS §A14; ADR 0113 |
| 12 | **§A15 — the license posture and the product NAME.** The copyright name is answered; what stays open is (b) whether to ever grant something (evaluation-use, source-available, open-core — the landscape is already mapped, no new research needed), and, separately and older, the **name collision** ("Katib كاتب" on the Mac App Store) and likely rename. | OPEN-QUESTIONS §A15; `research/source-available-licensing.md` |
| 13 | **§A12 — the Arabic strings review.** 183 first-pass professional-MSA strings need one native-speaker sitting. The review sheet already exists as one table (Arabic · English · surface · file:line). This needs the owner's TIME, not a decision — but nothing ships an Arabic delivery until it happens. | OPEN-QUESTIONS §A12; [`arabic-strings-review-2026-08-24.md`](arabic-strings-review-2026-08-24.md) |
| 14 | **The older §A tail, still genuinely open** — raise them once the thirteen above are moving, not before: **§A1** (the Properties dock's panel material — coupled with the Inspector card tone, one pass over both, everything already sourced), **§A2** (should Skim and Coverage become one columned overview — nobody has asked a writer), **§A8** (three teleprompter follow-ups: the accessibility font needs a font-vendoring pass, the gear menu clips at narrow width, and confirm the reading-theme default), **§A10** (two deferred build items, each needing a precedent or a drop), **§A6/C-072** (the neutral "Chapter" role, decided, waiting on Phase 9). | OPEN-QUESTIONS §A1, §A2, §A8, §A10, §A6 |

### A2. Queued work — no decision needed, start whenever

**The craft tail (register row 44, §G23).** The audit found 34 dimensions; five were
built this session (B5, F2, A6, E1, F1). What is left, in §G23's own proposed order:

1. **A2 and F5 — press states and drag cursors.** The next item on the list. This is a
   pattern-level sweep across many existing controls, not one surface — §G23 says to
   batch it with whatever pass touches `patterns.test.ts` next.
2. **The lower-impact family: B6 (view transitions), G4 (print styles), G3 (theme
   flash), D3 (scroll anchoring), G6 (bidi motion), C2 (optimistic UI).** §G23 asks for
   **one owner confirmation of scope** before spending a grounding pass on these — B6
   and G4 are plausibly out of scope under the studio's own rules. That is a one-line
   question, not a design decision.
3. **Seven dimensions were flagged "not audited this pass"** and stay unexamined.

**Loose ends found while working, each real and each small.**

- **The back arrow does not mirror for RTL (register found-item F4).**
  `ProjectBar.tsx:190` renders a literal
  `←` in an `aria-hidden` span. Unicode does NOT auto-mirror arrow characters (unlike
  `>`, which UAX #9 mirrors by itself — the corpus already proved that for the path
  separator). So an Arabic UI would show a back control pointing the wrong way. The UI
  is English today, so nothing is wrong yet — but this is a **studio-wide convention
  call**, not one file: decide once how directional glyphs behave in an RTL UI, and
  apply it everywhere. Related and already-known: `publishRecipeVocab.ts:176` uses a
  hand-mirrored `◀` where a plain `>` would mirror itself (OPEN-QUESTIONS §B7e), and
  §B7e's accessible `>` form (`aria-label="and then"`) is still unbuilt.
- **The recovery banner cannot be seen from a project view (register found-item F5).**
  ADR 0041's addendum gave
  `.ed-banner` its own slot below the formatting toolbar, which is right — but the
  banner rides `ProseCanvas`, and the canvas does not render while Brief, Packaging or
  Deliverables is up (`EditorPage.tsx:3803`). So a writer sitting on a project view is
  never told there is work to restore. Flagged, not diagnosed further; whether that is
  a defect or the correct scope is a small design call.
- **The status bar still clips at narrow widths** with no overflow handling — ADR 0137
  recorded the deferral, and register row 17 names it as the remaining suspect behind
  "the bottom bar doesn't have all the buttons". If the owner still sees missing
  buttons after the view rail, this is why.
- **§G12b's remaining-surface watch.** The no-redundant-labels census covered
  `apps/studio/src/pages/editor` and `apps/studio/src/app`. Any surface added outside
  that sweep must be checked by eye against the same rule — **no guard makes this
  pattern mechanically detectable**, so it is a standing obligation, not a one-time
  task.
- **§B13's two human looks.** Nothing automated can replace them: a **printed page**
  from the PDF route (the print dialog belongs to the OS — Playwright cannot open it),
  and an **Arabic `.docx` opened in real Microsoft Word** (the XML is asserted to carry
  what Word writes for an RTL paragraph, which is a strong check, not the same as a
  person opening the file).
- **§B12 — Firefox scatters Arabic typing in the canvas.** Isolated with positive
  controls, upstream-suspected, `test.fixme(firefox)` in place so an upstream fix flags
  itself. **To close it:** reproduce (or fail to) on real Firefox with a real Arabic
  keyboard layout, then chase upstream — never invent a selection fix.
- **The prompter's real-Safari confirmation (row 20).** The float-position fix is
  shipped and pinned, but this harness drives WebKit the engine, not Safari the app.
  The closing verification is the owner's next real-Safari try.
- **Row 37's finer grain, still flagged.** Takes below section level (Final Draft's own
  line grain) has no Katib equivalent and no evidence creators need one. Reported, not
  invented — it stays open on purpose.
- **Row 38's whole-document comments view is PARKED, not refused.** Google Docs'
  sidebar and Word's List view are real right-docked precedents for exactly what the
  owner asked for. It is blocked on decisions 5 and 6 above (§A11 and §A13), because
  building it means picking its home. **Unblock those first, then build it.**

**Build candidates from the coverage map — once the owner prioritizes.** The YouTube
episode coverage map ([`youtube-episode-coverage-map-2026-08-27.md`](youtube-episode-coverage-map-2026-08-27.md))
lists what a real episode needs that the studio does not yet carry, each with the seam
it would live at. Its own "Owner decisions" section separates the clear candidates
(playlist assignment; title/thumbnail A/B candidates, which corroborate a roadmap row
already named; a cluster of small single-field Packaging additions — category,
made-for-kids, age restriction, recording date/location, language certification,
credits, featured links; and Cards/End screens, honestly flagged as genuinely NOVEL
rather than transcribed) from the boundary-questionable ones (call sheets and gear
lists, sponsorship contract terms, platform toggles with no writing behind them,
channel-level artifacts). **The candidates are ready; the priority is the owner's.**

---

## (b) How to work

This is the method that ran on 2026-08-27, written as instructions rather than as a
description. It produced fourteen ADRs and their addenda in one day without a single
red gate, so follow it.

**1. Every issue moves through five states, and the register row is stamped at each
move.** captured → grounded → built → verified → recorded. A row that has moved but
has no stamp does not count as moved — the stamp IS the record. Capture happens the
moment the owner speaks, mid-session, never batched for the end (register row 42, the
owner's own rule). Rows 20–42 exist because that rule was broken once and the owner had
to ask.

**2. Research corpus-first, and batch it.** Read
[`../research/INDEX.md`](../research/INDEX.md) before any web search and reuse what is
already verified. Search only for what the corpus lacks. Write new findings back as a
corpus entry — sources named, date checked, honest verdict — **as they land, not at the
end of the pass**, and keep everything citable the pass surfaced, not only the answer
it went looking for ("Found along the way" sections exist for this). **One agent covers
many topics**; research does not cross-reference, so one agent per topic buys nothing
and costs coordination.

**3. A discovery brief constrains METHOD, never CONCLUSIONS.** When the question is
"what should exist at all", give the agent the open question, the scope boundary and
the quality bar — corpus-first, real sources with dates, look at the real product,
transcribe never invent, be honest about confidence, say plainly what is out of scope —
and then let it go WIDE. **Never write your own candidate answers into the brief**: it
will echo your list back and miss everything you did not think to name. If you already
know enough to list the findings, you do not need the research.

**4. An implementation brief names the shipped control.** When the question is "how do
we build this known thing", the opposite applies: name the real source AND the exact
control the studio already ships that it reuses, with `file:line`, plus the data change
and the guard obligations. That is what §G1–§G23 are. Building from a spec like that
means no per-feature re-research and no invented forms.

**5. One unit = one agent = one ADR = one full-gate commit, records in the same
commit.** The ADR, the roadmap/NOW/HANDOFF edits, the walkthrough, the register stamp
and any Feature Register row all land WITH the code. Never bundle two units. Never
start a second change while a first sits uncommitted. Draft the record while building,
so the commit is one step and not six.

**6. The gate is eight steps, in CLAUDE.md's order**, and nothing is pasted into a
record until every one is green:

```
pnpm -r typecheck
pnpm --filter @katib/core test
pnpm --filter @katib/studio test
pnpm --filter @katib/studio lint
pnpm --filter @katib/studio build
pnpm --filter @katib/studio run size      # needs the fresh dist/ from build
pnpm run studio:feature-register
git diff --check
```

**7. Prove it in a real browser wherever layout, timing or input is the claim.**
`pnpm run studio:e2e` — Playwright over Chromium, Firefox and WebKit plus a Pixel-7
profile — is where those claims get proven. The browser pane is blind seven ways
(HANDOFF.md constraint 7) and six of one pass's fifteen "defects" turned out to be that
blindness, not the studio. **Put a positive control beside every negative one**: this
session's "@" menu spec builds an unfixed paragraph in the same page and engine that
MUST flip before asserting the fixed one does not, and the recovery-banner spec was
confirmed to fail against the pre-fix CSS before it was allowed to pass. A test that
has never failed has proven nothing.

**8. Maintain NOW and OPEN-QUESTIONS as work lands, not afterwards.** NOW.md is a
window with a byte budget the gate enforces — landing an entry INCLUDES moving older
entries VERBATIM to `reference/now-archive-2026-08.md` in the same commit. Answer the
budget by archiving, never by thinning the writing. Close an OPEN-QUESTIONS row when it
is genuinely answered, and add one whenever something is left unfixed on purpose.

---

## (c) How to delegate

The brief template below ran about twenty times on 2026-08-27 without a hang or a
botched commit. Use it as-is.

### The brief template

```
BINDING RULES (do not deviate):
- Do NOT start a browser or a dev server. Do not run `pnpm dev`.
- Work in the MAIN tree (or your own worktree if told so). Never a branch.
- Commit at a green gate, with EXPLICIT paths. Never `git add -A`.
- Plain simple English in every record you write.
- Ids, field keys and CSS classes NEVER move. Renames are label-only (ADR 0039).
- No redundant explainer labels anywhere (owner register row 39).

THE SPEC IS YOUR AUTHORITY:
Read docs/studio/reference/build-wave-grounding-2026-08-27.md §Gnn FIRST and follow
it exactly. It names the real source, the shipped control you reuse (file:line), the
data change and the guard obligations. Do not re-research what it already settled.

RECORDS, IN THE SAME COMMIT AS THE CODE:
- the ADR (new, or a dated addendum on the owning one)
- the register row's ► stamp in reference/owner-feedback-2026-08-27.md
- NOW.md's entry, archiving older entries verbatim if the budget demands
- any OPEN-QUESTIONS row you closed or opened

THE GATE, in this order, all green before you commit:
  pnpm -r typecheck · @katib/core test · @katib/studio test · @katib/studio lint ·
  @katib/studio build · @katib/studio run size · pnpm run studio:feature-register ·
  git diff --check

RETURN: what shipped, the test/gate results, the commit hash, and any divergence
from the spec said plainly — never quietly.

Edit early. The spec did the research; your job is the code and the records.
```

Two lines in that template carry most of its value. **"Edit early — the spec did the
research"** stops an agent burning its context re-reading the world before touching a
file. **"Divergences said plainly"** is what surfaced the two inventions the G4 audit
then corrected — an agent that hides a judgment call costs a whole audit pass later.

### Model policy

- **Research and grounding: Sonnet.** Both discovery and implementation grounding. It
  is the right tool and the batching rule keeps the count low.
- **Builds: Opus when the unit warrants it** (a real mechanism, a data-model change, a
  cross-file pattern), **Sonnet for light units** (a label pass, a data edit, a records
  fix).
- **Fable: only for a problem that already defeated the others.** Not a default.
- **Never `claude-opus-5`.**

### Parallelization — what may run at once, and what may not

- **Research and discovery agents fan out FREELY in parallel.** They touch docs only,
  they cannot collide, and they do not cross-reference each other. Launch them all in
  one message.
- **Build agents SERIALIZE on the working tree** — one change in the tree at a time
  (CLAUDE.md rule 8). If two genuinely must run at once, the second one takes its **own
  git worktree**, never a share of this tree.
- **NEVER run two gates at once.** Two `build` steps write the same `dist/` and corrupt
  each other, which also poisons the `size` step that reads it. This is the hard
  constraint that decides everything above.
- **Docs-only commits chain the gate and the commit in ONE command**, so a second agent
  cannot slip a file in between them.
- **A shared file batches its writers.** When several agents must write the same file —
  the grounding spec, `research/INDEX.md`, the register — let them finish, then make ONE
  commit for that file rather than racing three.

---

## (d) The owner's standing directions and pushbacks

**These are consolidated here so the owner never has to say them again.** Quotes are
verbatim from the register's operating-rules section and rows 20–44; the rest are the
standing rules in `CLAUDE.md` that this session leaned on hardest.

**1. Roots, not patches.** *"no patching we deal with roots and patterns"* — fix the
pattern behind a problem, not each case one by one. In practice this session: when the
menu-drop clamp was fixed, the SAME wrong-edge clamp was found and fixed in the
studio's second positioner in the same commit; when one Inspector list grew forever,
`BoundedList` fixed every Inspector list at once.

**2. No invention — every form transcribed from a real product.** *"no invention of
implementation"*, and *"don't invent things"*. If a string or a control is not already
shipped in the studio or transcribed from a checked precedent, **it does not ship**.
Look at the real product's UI before building — screenshots, docs, the internet is
right there.

**3. And the no-invention bar applies to our OWN work, today's included** (row 27).
The owner asked for the wave's own output to be audited against its own cited evidence,
and the audit found two inventions and corrected both. **Audit what you just shipped
before you call a wave finished.**

**4. Evidence outranks the owner's literal words — and the tension gets RECORDED**
(row 28). *"don't just agree for the sake of agreeing... refine and extend not change
the core principles."* The owner's product suggestions are inputs to WEIGH against the
standard, not commands. Recommend what is genuinely best even when it contradicts what
they asked for — they said so directly. What this does NOT license: quietly doing
something different. When the evidence goes against the ask, **say so in the ADR, with
the evidence**. This session did it twice in the open: the toolbar directive shipped
its intent rather than its literal wording (ADR 0136), and the owner's suggested
shift-or-option modifier was half-refused because Shift+click universally extends a
selection (ADR 0139).

**5. Read intent, not literal words.** *"you need to understand the underlying intent
of my requests rather than literal."* Sits directly beside rule 4 — the two together
mean: find what they actually want, then serve it with the evidence.

**6. No over-explaining labels ANYWHERE, for any task type** (row 39). The owner
generalized one redundant readout into a global rule. A label that echoes state the
control already shows is out. An HONEST value that exists nowhere else stays (ADR
0004) — the census kept `Attached`/`Detached` for exactly that reason and cut
`Open`/`Resolved` because the buttons beneath it already said it.

**7. Capture every complaint durably, the moment it is made** (row 42). *"i wrote a
lot of issues since the beginning of the session and i think you didn't add them all...
i don't like to repeat myself... when i change sessions i expect it to be there."*
Nothing lives only in chat. The register is where a complaint goes, in the same commit
as — or before — the work it drives.

**8. Plain simple English, always.** Every record, every report, every message to the
owner. No jargon.

**9. The orchestrator orchestrates.** *"you're an orchestrator"* — delegate the work;
do not sit and build it yourself while agents idle.

**10. Batch the research.** *"for research and ground a subagent should do it for
multiple topics at once"* — one agent, many topics.

**11. Icons, not text labels, on tools.** *"those buttons with long text i don't want,
no one puts play every uses icon this is the type of unconventional design i don't
want"*, and later, sharper: *"it actually needs to be icons just like the other tools
not this long labels"*. The kebab menu is legitimate in exactly two places — a library
card's ⋯, and the responsive overflow when the viewport is too narrow.

**12. The bar is near-perfect.** *"we want an almost perfect product and we won't go
for less, not in features, not in ui, not in smoothness not in capability not in
anything."*

**13. A good name does not justify a feature's existence** (row 21). *"justifying
naming doesn't justify the existence of it."* Proving a word is standard says nothing
about whether the row should exist. Each act earns its place in the model, or it is
cut.

**14. Design for the broad creator audience, never for one user.** The owner is ONE
user, not the spec. Judge every feature by the STANDARD and what video creators broadly
need. A capability that belongs to some project types and not others is **declared as
pack/format DATA**, never hardcoded to appear for every project because the studio has
one project type today.

**15. Two standing boundaries that keep recurring.** Visuals are **static template
frames** with slots ("picture of X here") — never a finished, dynamic or invented
visual, and never a file. And the studio's place is **pre-production**: it ends at Hand
off, before the shoot, so a feature that needs the finished video is out of place.

**Added 2026-08-27, second live-review batch (register rows 45–52) — three more
standing directions, so the owner never has to repeat them:**

**16. No disclaimer or explainer prose anywhere in the studio** (row 45, widening row
39). *"don't write to me any of this disclaimer or explanatory shit anywhere on the
studio."* No standing sentence explains a surface, points at another page, or
disclaims what a drawing is. Honest VALUES stay values (ADR 0004); anything that must
be said lives in Help or a hover tooltip. This overrules the visible-caption half of
ADR 0024/0025 on the record.

**17. Adapt and extend — never passively copy** (rows 50–51). *"your job isn't just
copying it's adapting and extending and finding solutions not just be passive... if a
superior model that fits the studio doesn't exist on other platform that doesn't mean
it can't."* The split: UI FORM still follows real conventions (direction 2 stands —
worded buttons, invented controls stay banned). Product MECHANISMS and models are
designed for THIS studio's shape from its own data model plus the research landscape
— found precedent is evidence, not a ceiling. And when weighing a comparator, weigh
the studio's FEATURE shape (command-rich, multi-document, linked), not only its
document shape.

**18. Decisions are written from the user's seat** (row 52). *"anything you mentioned
i haven't answered it automatically means that it's written in a jargon that i
haven't read... or doesn't picture it from the user side."* Every decision put to the
owner says what the USER would see and do on screen and how it fits the studio —
never internal shorthand, record ids, or mechanism names alone. An unanswered item
means it was presented badly: re-present it properly; never treat silence as an
answer.

**Added 2026-08-28, third batch (register rows 53–65) — three more:**

**19. No Opus at all; Sonnet researches and grounds; the orchestrator does the muscle
work itself and carries the risk.** *"don't use opus agents on this session, only use
sonnets for research and grounding... small fix or any muscle work, and you will
handle the risk."* Sharpens the model policy in §(c): Opus is out entirely; research
and grounding are Sonnet's; a small fix or mechanical pass is the main session's OWN
job, done directly rather than delegated — and the main session answers for it.

**20. One researcher, many topics — this is not academic research.** *"we are not
doing academic research so one researcher can look into multiple topics at once."*
Direction 10 said batch; this makes the batch the default and names the reason:
coverage, not ceremony.

**21. A pushback is never dropped — it is written where it belongs, neatly, the
moment it lands.** *"any pushback i have must not be dropped or forgetting so you
write them where they belong neatly."* Sharpens direction 7 beyond complaints: every
objection or correction the owner raises — and every recorded tension where the
evidence outranked a request (direction 4) — lands in its proper home (the register
for issues, OPEN-QUESTIONS for owner decisions, the owning ADR for rulings, this list
for standing directions), never only in chat.

**22. Quota contingency — when the other models are near their cap, NO subagents at
all** (2026-08-28, later the same day). *"don't launch more subagents, you continue
the work, as the usage of other models is 99% and also this agent might die midrun,
but fable is 90% so you can continue."* The main session does research, grounding and
builds itself; a subagent already running is STOPPED and its worktree salvaged
(finish the records, run the gate, commit) rather than left to die mid-unit — the
row-47 takes rebuild landed exactly this way. Condition-scoped: it overrides
directions 19–20's delegation split only while the cap holds; ask the owner whether
it has reset before delegating again in a later session.

---

**SUPERSEDED LAUNCHER NOTE (2026-08-27, evening):** the live launcher is now
[`next-session-launcher-2026-08-27b.md`](next-session-launcher-2026-08-27b.md) —
it carries the owner's directive that the next session lets SONNET agents research
AND build by themselves, the four grounded builds queued with their specs, and the
owner-decision list re-presented from the user's seat (direction 18). The original
launcher below described the first continuation and is history.

**The launcher for the next session is
[`next-session-launcher-2026-08-27b.md`](next-session-launcher-2026-08-27b.md).**
