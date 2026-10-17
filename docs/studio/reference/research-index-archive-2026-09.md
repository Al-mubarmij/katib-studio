# Research index archive, 2026-09

Rows moved verbatim out of [`research/INDEX.md`](../research/INDEX.md) when it reached its byte budget (`records.test.ts`, ADR 0221 rule 4). Each keeps a short pointer row in the index, under "Research kept outside the corpus".

Moved 2026-09-23 (S-1, ADR 0236), to make room for three new corpus entries:

- `../reference/menus-terminology-research-2026-08-17.md` — menu-bar structure and writer-facing terminology, measured against macOS HIG, Word, Docs, Scrivener, Final Draft, Ulysses, Premiere, Final Cut. Used by ADR 0033 §4. Still the source for *what each app's menu bar contains*; for the published *rules* on grouping, destructive rows and similar command names, see [Menu ordering, dangerous rows, and near-identical command names](menu-ordering-and-command-names.md) above, which fills the gap it left.
- `../reference/production-run-2026-08-18-review/FIX-PHASES.md` (the folder's own index is `../reference/production-run-2026-08-18-review/README.md`) — each fix phase's own cited research base (F5's toolbar base, the lens-row placement measurements). **Two of its F6 sections have since been moved into the corpus and should be cited from there, not from here:** the C-048 dock-clearing-mode survey is now [Focus and distraction-free modes](focus-and-distraction-free-modes.md) (with two of its details corrected against the sources), and F6's uncited "named destination in a persistent rail / single fixed primary action" research base is now checked and cited in [Export destinations and the one primary action](export-destinations-and-primary-actions.md).
- `../reference/deployment-and-potential-assessment-2026-08-23.md` — **business, not UI**: what the studio costs to host and to sell (static ≈ $0; licence-key tier; sync tier), market comparables and base rates, how AI-written code is judged by employers/buyers, and the unknown-unknowns (Safari 7-day storage eviction, the "Katib" name collision, copyright thinness). Raw sourced findings in `../reference/assessment-research-2026-08-23/` (market, deployment costs, AI-code reception). Checked 2026-08-23. Reuse before re-searching any of these.

Moved 2026-09-26 (SX-1, ADR 0242), to make room for one new corpus entry:

- ADR 0045 — docked-panel depth measured across ten published systems (VS Code, IntelliJ, Primer, Zed, Fluent 2, Material 3, Spectrum, Carbon, Atlassian); the flat-tone-step + seam convention, with the mockup at `../reference/panel-depth-mockup-2026-08-19.html`.
- [../reference/repurposing-link-model-2026-08-27.md](../reference/repurposing-link-model-2026-08-27.md) — row 50's link-model design: every derived section keeps a birth record (source section id + the exact words it was cut from), so staleness is a real text comparison shown in place, reconciled only by explicit gestures

Moved 2026-09-26 (AR-1, ADR 0243), to make room for two new corpus entries; each keeps a short row with its link in the index:

_Three concurrent discovery passes grounding the owner-adopted mobile initiative (ADR 0110). The acceptance criteria they define live in [`../reference/mobile-ux-acceptance-criteria-2026-08-25.md`](../reference/mobile-ux-acceptance-criteria-2026-08-25.md); the decision is [ADR 0110](../decisions/0110-native-mobile-shell.md). All three were previously absent from the corpus, so web research was warranted; each cites Apple HIG, Material 3, WCAG 2.2, MDN and named real apps directly._
- [Mobile text editing and RTL](mobile-text-editing-and-rtl.md) — the editor surface on a phone. **Formatting → a keyboard accessory bar** pinned above the keyboard is the converged pattern for serious prose (iA Writer's Keyboard Bar, Ulysses' Markup Bar, Apple Notes' Aa, Notion, Word's mobile ribbon — six apps, one shape)
- [Help-viewer typography and the shortcut chip](help-viewer-typography.md) — the in-app Help window's type roles audited against real software (Apple HIG: hierarchy by weight at shared sizes; JetBrains' published 7-role IDE spec: zero colour differentiation) and against the studio's own shipped roles

Moved 2026-09-26 (the phone design pass, ADR 0247), to make room for its corpus entries; each keeps a short row with its link in the index:

- [Seeded section templates at creation, and per-section "roles"](seeded-section-templates-and-roles.md) — does imposing a fixed Hook · Context · Payoff beat · CTA skeleton on every new Script (each with a `role`) match how real tools handle structure at creation, and do those roles DRIVE anything? **Part A (web):** "start blank, templates opt-in" is the cross-tool standard
- [Forbidden and required terms in writing tools, and the brief's mandatories](forbidden-and-required-terms-in-writing-tools.md) — IMPLEMENTATION GROUNDING for the copy checks: the translation trade ships a forbidden-term pass SEPARATE from any required-term pass, matching literally rather than by stem, and the brief's mandatories is one bundled field. Checked 2026-09-04
- [Naming and taglines — what the trade measures and refuses to measure](naming-and-tagline-craft.md) — grounds M14 (ADR 0207): the naming sequence and its lengths, the two published slogan word-counts and why they cannot be a band, and the two negative findings the studio ships on — pronounceability is caught by people and clearance by an attorney, never by a score
- [Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md) — grounding the owner-adopted **script-timed preview** (teleprompter + captions + on-screen text + quote cards + camera angles, played back against the studio's own estimated pace), at MECHANISM level per the owner's "ground the actual mechanism, not the idea" concern

Moved 2026-09-26 (the grounding for ADR 0248), to make room for one new corpus entry; each keeps a short row with its link in the index:

- [What a writer's ideation and thinking surface holds](ideation-and-thinking-tools.md) — a DISCOVERY pass over 18 areas of idea work before writing; the load-bearing findings are that every such product ships a save-it-for-later bin, the board of cards is the commonest shape, and no mainstream writing editor ships a non-AI prompt deck. Checked 2026-09-03
- [The standards and the craft of Arabic text itself](arabic-script-standards-and-typography.md) — a DISCOVERY pass on what a text tool can actually act on in Arabic: W3C ALReq, the six justification mechanisms, shaping and joining, OpenType's Arabic features, where normalisation turns destructive, and the Arabic Script Gap Analysis per engine. Checked 2026-09-03

Moved 2026-09-26 (sizing the costly numbers, ADR 0240 point 4 and ADR 0248), to make room for one new corpus entry; each keeps a short row with its link in the index:

- [Arabic operations a writer INVOKES on purpose](arabic-invocable-operations.md) — a DISCOVERY pass cutting the three earlier Arabic passes a new way: of everything shipping software does to Arabic text, which items are things a writer RUNS — a named command, a place, sometimes a chord — rather than a setting, a display preference or a passive check.
- [A project's instruments on a phone](phone-instrument-screens.md) — Google Ads' phone "Edit ad" (candidates per slot, preview behind an icon), Docs for Android's one-at-a-time spelling bar, iPhone's "Add Language" row, Kindle's notes behind a top icon (secondary), HIG segmented controls, switches, steppers and edit-mode reordering, Material 3's on-focus help, the keyboard at 346/301pt; 2026-09-26

Moved 2026-09-27 (the Skim/Coverage merge grounding, A2/row 56), to make room for one new corpus entry; each keeps a short row with its link in the index:

- [Sub-surfaces, and the way back](sub-surfaces-and-the-way-back.md) — where a back control goes (top-left, unanimous: Apple, Microsoft, Material, YouTube Studio) and Microsoft's two extra rules (put it in the title bar if the title bar is customised; grey it rather than move the UI, but omit it entirely only if there will *never* be a backstack)

Moved 2026-09-28 (the sync-mechanisms grounding, ADR 0248/0249), to make room for one new corpus entry; each keeps a short row with its link in the index:

- [Copywriting in Arabic and the MENA market, in practice and in tooling](copywriting-discovery-arabic-and-mena-market.md) — a DISCOVERY pass: "White Arabic", "Arabic-first" briefing, a nine-field Arabic brief, Mawthooq, ABG, Egypt's contest rule, سجع and جناس as slogan craft, an awarded Arabic content style guide. Checked 2026-09-06
- [What clients ask for, what sits past the line, and what nobody has built](copywriting-discovery-client-side-edges-and-unbuilt.md) — a DISCOVERY pass: the revision round as a contractual unit, options with a client-facing reason, the client's choice recorded nowhere, no view across jobs, brief intake through Jira and Typeform. Checked 2026-09-06
- [In-app identity placement — where real apps show their own brand mark inside the working app, and where they deliberately don't](in-app-identity-placement.md) — a DISCOVERY pass, post-ADR 0152, on whether/where the delivered kaf/K identity mark belongs anywhere inside the app's own UI (it is applied to icons/favicons only today)

Moved 2026-10-09 (the tablet design pass, ADR 0247), to make room for three new corpus entries; each keeps a short row with its link in the index:

- [Register and language variety (Arabic), and the add-a-language control](register-and-language-variety.md) — grounded LANG-011: a language is added from a PICKER over a curated list and carried as a BCP 47 code; Arabic's varieties are subtags; the languages already added are a LIST, not a switcher. Checked 2026-08-21, extended 2026-08-22
- [What lives in the bottom panel, across studios, IDEs, and writing tools](bottom-panels-across-studios.md) — on the owner's question of what a bottom panel should hold and whether the studio's "bottom shelf" (ADR 0013) should hold what it does, checked against the three families ADR 0013 names
Moved 2026-10-09 (ADR 0253), to make room for one new corpus entry:

- [Editorial time models — instants vs. intervals (markers vs. regions)](editorial-time-models-and-markers.md) — grounds the owner's "anything to do with time marks the BEGINNING but not the END": the universal editorial distinction between a marker (a point) and a region (a span with an in and an out), from the known implementations

Moved 2026-10-09, to keep the index inside its budget after two passes landed together:

- [Real briefs and hand-off documents from named agencies and marketing teams](real-briefs-and-hand-offs.md) — 23 attributable documents downloaded (5 briefs, 18 hand-off guides; 3 Arabic), each with its field list verbatim; Part C compares the fields, Part D lists ten things the plan does not hold. Checked 2026-09-06

Moved 2026-10-09 (AR3, ADR 0251), to keep the index inside its budget; each keeps a short row with its link in the index:

- [The copywriter's day, from first contact to last approval](copywriting-discovery-the-copywriters-day.md) — a DISCOVERY pass: the client questionnaire, the client-approved messaging blueprint, the outline step, the writer's private drafts before "draft 1", three feedback conventions, the swipe file no tool owns. Checked 2026-09-06
- [What reviewers check, and what adjacent trades hold that copy does not](copywriting-discovery-reviewers-eye-and-adjacent-trades.md) — a DISCOVERY pass: proofreading marks, MLR review and annotated claims, Vale and ASD-STE100, the compliance matrix, the contract playbook, two legal exceptions to "no score". Checked 2026-09-06
- [The tools of the copywriting trade, feature by feature](copywriting-discovery-tools-of-the-trade.md) — a DISCOVERY pass on 41 tool features the corpus lacked: Persado's predictive scores, AI detection as a hand-off gate, Crowdin's in-context overlay, Airtable's status field, Contentful's save-time caps. Checked 2026-09-06
- [The fold, and how a panel says "there is more below"](the-fold-and-scroll-cues.md) — the problem's real name (**illusion of completeness**, Tognazzini 1998, NN/g) and the uncomfortable finding that a full-width horizontal rule is one of its named causes, which this project's own seam convention (ADR 0045) can produce

Moved 2026-10-09 (serving a member's file, ADR 0254), to keep the index inside its budget; each keeps a short row with its link in the index:

- [RTL/bidi app-chrome hardening — CSS logical properties enforcement, LTR-chrome/Arabic-content correctness, and how real projects test it](rtl-chrome-hardening-and-logical-css.md) — grounds the phase's RTL/CSS half, extending `rtl-and-localization.md` and `mobile-text-editing-and-rtl.md` rather than duplicating them
- [Professional .docx typography — English and Arabic, and what this studio ships today](docx-export-typography-standards.md) — grounds the docx-typography owner ruling (register row 63). A 2026-09-04 addendum records the `w:i` / `w:iCs` split and that `docx@9.7.1` defaults the complex-script toggle from the Latin one.

Moved 2026-10-09 (the day's landings), to keep the index inside its budget; each keeps a short row with its link in the index:

- [Archival package manifests and multilingual HTML](archival-package-manifests-and-multilingual-html.md) — grounded P8. Package manifest/index conventions (BagIt, RO-Crate), multilingual HTML `lang`/`dir` (W3C), YouTube chapters-in-description, BBC/Netflix caption headers, InDesign Preflight, and film turnover practice
- [Email sequence planning surfaces](email-sequence-surfaces.md) — a DISCOVERY pass on how real software shows a SEQUENCE of emails: two structurally different families, the per-message fields, and the "Day 0/3/7" planning convention no shipped tool actually uses as a field. Grounds ADR 0205. Checked 2026-09-05
- [Sourcing, disclosure, and material facts](sourcing-disclosure-and-material-facts.md) — grounded P5. FTC sponsorship/endorsement disclosure (16 CFR 255.5 + .com Disclosures), DACS archival description, First Draft News' five pillars, DAM rights/expiry practice, and the archival "unknown provenance" label
- [Renaming a thing on a surface where ONE press already opens it](rename-on-a-single-click-opens-surface.md) — VS Code's Explorer, pinned at tag 1.108.0: a single-click-opens list binds rename to F2 and a context-menu row, never to a double-click, which already means open-pinned there (ADR 0204)
- [Arabic lexical resources, audited by licence, size and runtime](arabic-lexical-resources-and-licences.md) — an AUDIT pass over seven named Arabic lexicons and morphology projects, each cloned and read on disk, judged against a closed-source, statically bundled browser app. Checked 2026-09-04
- [Spark, Worry Ledger, constraint family, and the Obvious List](craft-instruments-spark-worry-constraint-obvious.md) — grounds the four remaining craft instruments in what can be attested, names the software forms to transcribe, and the two mechanics no tool anywhere ships. Checked 2026-09-04

Moved 2026-10-16 (ADR 0247, the tablet's navigation grounding), to make room for one new index row:

- [Serving a member's file from the origin that holds the session](serving-a-members-file.md) — Google's header set for user data from the application's own origin, GitHub's and Google's live headers, Slack's forced download, R2's metadata; grounds ADR 0254; what a cookieless domain would take. Checked 2026-10-09

Moved 2026-10-16 (REA's reference), to make room for its row; each keeps a short row with its link in the index:

- [Timing: user-set pace, per-part duration, and position along a script](timing-runtime-and-position.md) — a settable words-a-minute is the norm (CONFIRMED) and a per-element time position is a real convention (broadcast rundown front-time columns). Checked 2026-08-20, extended 2026-08-22
- [The episode teaser / announcement post — the open landscape](episode-teaser-and-announcement-assets.md) — a DISCOVERY pass on the owner's "creators make posts with a photo, caption, thumbnail and premiere time." **CONFIRMED two structurally different YouTube mechanisms**, often conflated
- [Sync mechanisms behind projects on the account](sync-mechanisms-grounding-2026-09-28.md) — Replicache, Zero, Firestore and PowerSync read live off the local store; Stripe's idempotency key; our own project-create has none. 2026-09-28. Part 5 (2026-10-09): how ACCT-5, 7 and 8 work underneath

Moved 2026-10-16 (the Pencil discovery, ADR 0252), to make room for its row; it keeps a short row with its link in the index:

- [Skim and Coverage, one columned overview](../reference/skim-and-coverage-merge-grounding-2026-09-27.md) — grounds A2/row 56: Scrivener's Outliner (Mac/Windows/iOS), Final Draft's Navigator 2.0 and Highland 2's Navigator, against the phone's already-shipped Outline (§6.10); 2026-09-27

Moved 2026-10-17 (the video depth grounding), to make room for five new corpus entries; each keeps a short row with its link in the index:

- [What happens to a dismissed finding, after the dismissal](dismissed-findings-after-the-dismissal.md) — a DISCOVERY pass on the life of an "ignore"/"dismiss" decision afterwards, across GitHub, SonarQube, Snyk, ESLint and the writing tools; four converging axes. Checked 2026-09-04
- [Research materials and reference readers](research-materials-and-reference-readers.md) — the owner's eleven-point report on the Materials pane and full material reader (ADR 0031, ADR 0040), checked against Scrivener's Research folder/Copyholder, Notion, Obsidian, Ulysses and Zotero
- [Local-first data safety — persistence, PWA installability, automatic backup, storage status, quota resilience](local-first-data-safety.md) — grounds the deployment assessment's own top unknown-unknown (`../reference/deployment-and-potential-assessment-2026-08-23.md` §8/§11)
- [Source-available / "closed-but-showable" licensing](source-available-licensing.md) — a DISCOVERY survey of the real licensing landscape for a repo that stays visible for evaluators/hosts while the owner keeps all commercial rights and accepts no obligation to take contributions
- [Creator vocabulary for a video's promise](creator-vocabulary-video-promise.md) — a DISCOVERY survey of what the trade calls the title/thumbnail/hook commitment to the viewer (ADR 0024's promise strip, and its naming collision with the setup/payoff feature, OPEN-QUESTIONS §A17)
- [Mechanical source/target pair checks — the whole landscape](source-target-pair-checks.md) — what shipped software checks across a piece written in two languages, non-scored and mechanical; Weblate read first-party, the rest search-summary only. Grounds ADR 0203. Checked 2026-09-05.
- [How to audit a product's interface, and the published numbers to measure it against](ui-audit-method-and-published-measures.md) — the inventory and heuristic method, and published spacing, chrome, line length and target size; no manuscript tool marks a heading with a dash; 2026-09-26
- [Holding someone else's unpublished work — what breaks, and what it obliges](holding-someone-elses-unpublished-work.md) — the failure modes of link-sharing are a small closed set, and the review rounds, not the file, are what vanish when a service dies. Checked 2026-09-03
- [View headers and standing explainers](view-headers-and-standing-explainers.md) — every deliverables page prints title + "For {document}" + a "How this works" link + a permanent blurb paragraph, flagged as noise by the owner's test pass ("For Start here", "this bullshit")
- [Alternate versions and takes across tools](alternate-versions-and-takes-across-tools.md) — DISCOVERY + GROUNDING on Takes' four named defects (grows-forever list, full-text labels, section-only grain, focus loss on switch — the owner's own "why not more, why not whole?")
- [Newsletter and thread tools — what a writer plainly needs](newsletter-and-thread-tools.md) — per-format landscape for the studio's linked-repurposing feature (script → Newsletter / Thread, each format's instrument set declared as DATA, per owner ruling, register row 55)
