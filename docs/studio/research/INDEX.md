# Research corpus — verified conventions, kept so they are never re-searched

_The rule (CLAUDE.md, Working rules): before ANY web research, read this index and reuse what is already verified here; search the web only for what the corpus lacks or for a detail a decision genuinely hinges on; and write new findings back as a corpus entry — with the date checked — in the same commit as the work they informed. A convention that lives only in one session's chat is lost by default; that is why this directory exists._

_An entry states the convention, the named sources, the date checked, and an honest verdict (confirmed / refuted / mixed). Conventions drift slowly — a dated entry stays useful for a long time; re-verify only the detail a new decision actually turns on, and add the new date rather than erasing the old one._

_An entry also names the MODEL that wrote it, on one line under its title (ADR 0159): `**Provenance:** <model> · <main session|subagent> · <YYYY-MM-DD>`. A reader weighing a finding needs to know whether a careful pass or a cheap one produced it, and no commit, blame line or index row carries that. The 97 entries that predate the rule wear a frozen sentence saying the model was not recorded; a new entry names its own, and `research-provenance.test.ts` fails the build when one does not._

## Corpus entries

- [The copywriter's day, from first contact to last approval](copywriting-discovery-the-copywriters-day.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [The tools of the copywriting trade, feature by feature](copywriting-discovery-tools-of-the-trade.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [What reviewers check, and what adjacent trades hold that copy does not](copywriting-discovery-reviewers-eye-and-adjacent-trades.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Copywriting in Arabic and the MENA market, in practice and in tooling](copywriting-discovery-arabic-and-mena-market.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [What clients ask for, what sits past the line, and what nobody has built](copywriting-discovery-client-side-edges-and-unbuilt.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Applying a fix from a findings list](fix-from-a-findings-list.md) — what a real tool does when a findings list offers to fix something, and what it refuses to fix (grounds ADR 0176)
- [What happens to a dismissed finding, after the dismissal](dismissed-findings-after-the-dismissal.md) — a DISCOVERY pass on the life of an "ignore"/"dismiss" decision afterwards, across GitHub, SonarQube, Snyk, ESLint and the writing tools; four converging axes. Checked 2026-09-04
- [Arabic operations a writer INVOKES on purpose](arabic-invocable-operations.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [The Deck of Brilliance, and the wider landscape of named idea-generation techniques](idea-generation-methods.md) — the owner pointed at deckofbrilliance.com, so this pass asked what it is and what older techniques its tools correspond to.
- [Handing finished work to a second person who does not use the tool](handing-work-to-a-second-person.md) — a DISCOVERY pass on review links, share objects and what a recipient can actually do.
- [Local-first software and the second person — what actually leaves the machine](local-first-and-the-second-person.md) — collaboration is ideal 4 of the seven that define local-first; six shapes of what leaves the machine. Checked 2026-09-03
- [Holding someone else's unpublished work — what breaks, and what it obliges](holding-someone-elses-unpublished-work.md) — the failure modes of link-sharing are a small closed set, and the review rounds, not the file, are what vanish when a service dies. Checked 2026-09-03
- [What a writer's ideation and thinking surface holds](ideation-and-thinking-tools.md) — a DISCOVERY pass over 18 areas of idea work before writing; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [The software people actually write Arabic in](arabic-writing-software.md) — what Word, Docs, InDesign, Shamela and the keyboards give an Arabic writer, and what Scrivener and Obsidian get wrong. Checked 2026-09-03
- [The standards and the craft of Arabic text itself](arabic-script-standards-and-typography.md) — a DISCOVERY pass on what a text tool can act on in Arabic; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Arabic lexical resources, audited by licence, size and runtime](arabic-lexical-resources-and-licences.md) — an AUDIT pass over seven named Arabic lexicons and morphology projects, each cloned and read on disk, judged against a closed-source, statically bundled browser app. Checked 2026-09-04
- [Arabic editorial style, editing practice, and language technology](arabic-editorial-style-and-language-technology.md) — the DISCOVERY pass on the language side; its summary is at the head of the entry (moved 2026-09-05 to keep this index inside its budget)
- [Arabic read aloud, and handed off](arabic-read-aloud-and-handoff.md) — prompter practice, measured Arabic speaking rates by study, Netflix's Arabic caption spec, and what Arabic survives in hand-off files. Checked 2026-09-03
- [What a studio for copywriters does — the whole feature landscape](copywriting-studio-features.md) — by family (derive, show, check, preview, structure, reuse, compare, hand off):
- [The published copy structures, and Schwartz's two ladders](copy-scaffolds-and-reader-awareness.md) — every persuasive-copy structure the record attests, and Schwartz's awareness and sophistication ladders. Checked 2026-09-04
- [Forbidden and required terms in writing tools, and the brief's mandatories](forbidden-and-required-terms-in-writing-tools.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Superlative and unsupported claims — who rules on them, and whether anyone enumerates words](superlative-and-unsupported-claims.md) — no advertising authority publishes a superlative word list; the UK ASA's per-word guidance is the nearest thing. Checked 2026-09-04
- [Copywriting deliverables and tools — what working copywriters produce, hand off, and use](copywriting-deliverables-and-tools.md) — the hand-off unit is the copy deck (one Word document per project:
- [Naming and taglines — what the trade measures and refuses to measure](naming-and-tagline-craft.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [How published design systems divide UI text, and where they publish a number](ui-text-kinds-and-published-guidance.md) — grounds C4 (ADR 0212): four first-party carvings of UI text that do not match, and no published character limit anywhere. Checked 2026-09-05.
- [Long-form sales pages — what the published record says they are made of](long-form-sales-page-structure.md) — a DISCOVERY pass on the sales letter: the named blocks the trade converges on, and that nobody publishes a length. Grounds C7 (ADR 0216). Checked 2026-09-05.
- [Coverage and exposure views](coverage-and-exposure-views.md) — a discovery pass (checked 2026-08-23) on how real tools show what footage covers what over a runtime, and where coverage is thin; grounds the exposure lane (ADR 0095)
- [Website marketing site — page structure & IA](website-marketing-site.md) — how 13 real comparable tools structure their marketing site
- [Toolbars and formatting controls](toolbars-and-formatting-controls.md) — what Word/Docs/Pages actually put in a formatting toolbar and in what order (it is Docs' order this studio follows, not an industry core)
- [Icon systems](icon-systems.md) — B/I/U letterform icons and who localizes them; how published icon sets take their size (size prop, pixel defaults)
- [Highlight colours in dark mode](highlight-colors-in-dark-mode.md) — why the studio's translucent `color-mix(in srgb, …, transparent)` highlight washes go near-invisible on the Ink theme
- [Disabled controls](disabled-controls.md) — aria-disabled versus the disabled attribute; who keeps greyed controls focusable and why
- [Keyboard and popover contracts](keyboard-and-popover-contracts.md) — the APG Toolbar keyboard pattern in full; menu/popover dismissal (Escape, focus return, outside click)
- [RTL and localization](rtl-and-localization.md) — UI mirrors with the display language, never with the content's direction (Microsoft, Google, Material all agree)
- [RTL/bidi app-chrome hardening — CSS logical properties enforcement, LTR-chrome/Arabic-content correctness, and how real projects test it](rtl-chrome-hardening-and-logical-css.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [View switchers and window chrome](view-switchers-and-window-chrome.md) — where real tools put view/mode switchers; the scope rule that survived scrutiny (the switcher's home matches the scope of what it switches)
- [Startup and project models](startup-and-project-models.md) — whether a one-window-one-project app repeats the project as a tree row (it does not, and Obsidian 1.6.0 removed one)
- [Platform names and trademarks](platform-names-and-trademarks.md) — whether any tool names a project type after a platform (none does bare; platform+medium wins ~4:1 and bare names live only on export/publish surfaces)
- [What video creators make, and the axes behind a project-type set](creator-content-types-and-project-axes.md) — the CONTENT/AUDIENCE half of the project-type question (the naming half is in the entry above, the startup half in the entry below)
- [Containers, inboxes, and migration](containers-inboxes-and-migration.md) — whether a document can live outside a project/library (the reference apps refuse)
- [Export destinations and the one primary action](export-destinations-and-primary-actions.md) — F6's two stated conventions, checked and both held
- [Sub-surfaces, and the way back](sub-surfaces-and-the-way-back.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Menu ordering, dangerous rows, and near-identical command names](menu-ordering-and-command-names.md) — the published *rules* the 2026-08-17 menu survey lacked
- [The fold, and how a panel says "there is more below"](the-fold-and-scroll-cues.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Focus and distraction-free modes](focus-and-distraction-free-modes.md) — the C-048 survey, moved out of a review file into the corpus so a decision can cite it
- [On-screen text (lower thirds) vs quote graphics (quote cards)](on-screen-text-and-quote-graphics.md) — whether the studio's two on-screen-words kinds are a real distinction or an invention
- [Timing: user-set pace, per-part duration, and position along a script](timing-runtime-and-position.md) — a settable words-a-minute is the norm (CONFIRMED) and a per-element time position is a real convention (broadcast rundown front-time columns). Checked 2026-08-20, extended 2026-08-22
- [Pointing at a fact that lives elsewhere](pointing-at-a-fact-that-lives-elsewhere.md) — when the thing a writer wants is not on the surface they are looking at
- [Shot lists, AV scripts, and paper edits](shot-lists-av-scripts-and-paper-edits.md) — checked ADR 0025's own granularity claim against its own cited sources and refuted it
- [Seeded section templates at creation, and per-section "roles"](seeded-section-templates-and-roles.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Derived-content sync models — how real systems keep a copy related to its source](derived-content-sync-models.md) — a DISCOVERY pass on the owner's "it's just a blank newsletter with the script copied to it..
- [Research materials and reference readers](research-materials-and-reference-readers.md) — the owner's eleven-point report on the Materials pane and full material reader (ADR 0031, ADR 0040), checked against Scrivener's Research folder/Copyholder, Notion, Obsidian, Ulysses and Zotero
- [Transcripts, captions, and translation](transcripts-captions-and-translation.md) — weighed the owner's "the script IS the transcript" against the trade and found it **MIXED, not simply true**
- [Editor zoom and type size](editor-zoom-and-type-size.md) — the owner's "no way to increase the reading/writing text size anywhere..
- [Clicking, hovering, and stacking on annotated text](annotated-text-interaction.md) — what happens when a writer clicks, hovers or stacks records on annotated text, against the owner's "click does nothing / show icons on hover" report
- [Tracking position in long documents](tracking-position-in-long-documents.md) — on the owner's "when you scroll past a section nothing happens

- [View headers and standing explainers](view-headers-and-standing-explainers.md) — every deliverables page prints title + "For {document}" + a "How this works" link + a permanent blurb paragraph, flagged as noise by the owner's test pass ("For Start here", "this bullshit")
- [Pronunciation guides](pronunciation-guides.md) — the owner's unspecific "not a genius design either" on the Pronunciation deliverable, audited against the trade's own form
- [Transliteration and romanization](transliteration-and-romanization.md) — checked for LEX-016 whether a "transliteration" field on a pronunciation entry is a real, standard, distinct thing
- [Register and language variety (Arabic), and the add-a-language control](register-and-language-variety.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Translator's notes and do-not-translate marks](translator-notes-and-non-translatables.md) — grounded LEX-036, and recorded standards for LEX-037 (queued next) so the shared entry is not re-bought
- [What lives in the bottom panel, across studios, IDEs, and writing tools](bottom-panels-across-studios.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Editorial time models — instants vs. intervals (markers vs. regions)](editorial-time-models-and-markers.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Jev for the harness](jev-for-the-harness.md) — TypeSafe's classifier: its API, the uses others show, six checks measured on this repo (ADR 0253). Checked 2026-10-09
- [Teleprompter apps and view controls](teleprompter-apps-and-view-controls.md) — grounds the owner-restated **teleprompter view options, "Elgato-style"** ask (OPEN-QUESTIONS §A8, 2026-08-23)
- [Shot-type depiction, and teleprompter font-size controls](shot-type-depiction-and-prompter-font-size.md) — a DISCOVERY pass on two open questions.

- [Derived-value disclosure and command effects](derived-value-disclosure-and-command-effects.md) — grounded P4. How a derived figure discloses its basis (formula + inputs) and how command menus label effects
- [Sourcing, disclosure, and material facts](sourcing-disclosure-and-material-facts.md) — grounded P5. FTC sponsorship/endorsement disclosure (16 CFR 255.5 + .com Disclosures), DACS archival description, First Draft News' five pillars, DAM rights/expiry practice, and the archival "unknown provenance" label
- [Packaging safe-area and crop zones](packaging-safe-area-and-crop-zones.md) — grounded P6. 9:16 safe-zone overlays and crop zones for packaging previews
- [Story spine and message maps](story-spine-and-message-maps.md) — grounded P6. The "message map" — one core idea traced through every asset
- [Broadcast rundowns, status, and delivery marks](broadcast-rundowns-status-and-delivery-marks.md) — grounded P7. Broadcast rundown views and item status, and the typed delivery/breath/emphasis/cue marking convention (NPR Training, DINFOS, teleprompter guides)
- [Archival package manifests and multilingual HTML](archival-package-manifests-and-multilingual-html.md) — grounded P8. Package manifest/index conventions (BagIt, RO-Crate), multilingual HTML `lang`/`dir` (W3C), YouTube chapters-in-description, BBC/Netflix caption headers, InDesign Preflight, and film turnover practice
- [Marker panels and selects reels](marker-panels-and-selects-reels.md) — grounded P11 (ClipsTab/ReelsLens). Final Cut Keyword Collections, Premiere's Markers panel, and the documentary "stringout"/"selects reel"
- [Trash and version-history patterns](trash-and-version-history-patterns.md) — grounded P11 (CutsTab/VersionsTab/VersionComparisonLens)
- [Inspector and properties panels](inspector-and-properties-panels.md) — grounded P11 (PropertiesPanel/InspectorTab). After Effects Properties, Premiere Effect Controls, Figma's Design panel
- [Outline and overview views](outline-and-overview-views.md) — grounded P11 (SkimView). Scrivener Outliner/Corkboard, Google Docs Outline view
- [Empty states and honest absence](empty-states-and-honest-absence.md) — grounded P11 (ProjectNodeView). The standard empty-state convention
- [Settings-window categorization](settings-window-categorization.md) — grounded P11 (PreferencesWindow). Settings-window categorization across Scrivener/Ulysses/VS Code/Premiere (Premiere has 16 categories, correcting a prior note)
- [In-app help browsing patterns](in-app-help-browsing-patterns.md) — grounded P11 (HelpWindow). The search-list-content help-center pattern (correcting an over-attribution to "VS Code")
- [Packaging metadata editor and preview](packaging-metadata-editor-preview.md) — grounded P11 (PackagingView layout). Yoast SEO's snippet-preview pattern for a live metadata editor beside its preview
- [Craft assistant panels](craft-assistant-panels.md) — grounded P11 (CraftTab). Sudowrite's Brainstorm/Story Bible as a partial match
- [Sentence-rhythm visualization](sentence-rhythm-visualization.md) — grounded P11 (RhythmTab). The 2026-08-22 pass found **no real shipped precedent** for the bar-height strip's form (its bottom-panel PLACEMENT still has none, per `bottom-panels-across-studios.md`)
- [Hand-off packet naming conventions](handoff-packet-naming-conventions.md) — grounded the hand-off packet folder/file naming fix (ADR 0086)
- [Film/TV post-production "turnover" — one cut, a different named subset per department](film-post-production-turnover-packages.md) — grounded the per-recipient hand-off packages fix (P8 item 4, FILM-009, ADR 0103)
- [Arabic (MENA) video-production naming conventions, and bilingual hand-off filenames](arabic-video-production-naming-conventions.md) — what an Arabic-speaking production team calls each hand-off artifact, per-term confidence rated
- [RTL path/breadcrumb separators — what glyph, and does bidi mirror it for you?](rtl-path-separator-conventions.md) — a DISCOVERY pass answering ADR 0108's own flagged gap

### Working together (discovery passes, 2026-09-17; the plan is ADR 0234)

- [Several people working on one piece of writing](several-people-on-one-piece-of-writing.md) — eight ways; Final Draft's live session keeps no content on a server; suggesting and editing are one editor with a switch
- [How studio software lets a team into one project](a-team-inside-one-studio-project.md) — seven answers; two IDE tools keep the project on the host's machine; three vendors cap live people at 2, 5 and 4; two makers cut the feature
- [A link that lets a guest work](a-link-that-lets-a-guest-work.md) — Frame.io's link never edits; live work by link runs on a hosted document or on the host's own session; Figma's link cannot be revoked
- [Optional accounts and teams](optional-accounts-and-teams.md) — the account unlocks one named thing, never the software; signing in and uploading are two acts; MENA sign-in evidence is thin
- [Live shared editing in a browser editor](live-shared-editing-in-a-browser-editor.md) — `prosemirror-collab` cannot merge work done apart, by its author's word; Yjs can; nothing covers Arabic typing under remote edits
- [Running live shared editing](running-live-shared-editing.md) — a Durable Object bills by time awake and hibernates; near $0 to 10,000 writers; three of five sync vendors changed hands
- [A guest inside the host's whole project](guest-in-the-hosts-project.md) — Live Share, Code With Me: the whole project, nothing kept, a guest's Save writes the host's file. 2026-09-23
- [Records live between people](live-records-by-id.md) — Figma: ids, the server orders, last value wins per property. 2026-09-23
- [The team shape in Docs, Figma and Notion](team-sharing-in-docs-figma-notion.md) — Share at the top; only the top role reshares; always a way to ask for access; restore adds a version. 2026-09-23
- [Sign-in and accounts on Cloudflare](sign-in-on-cloudflare.md) — Better Auth on Workers and D1 (Vercel-owned since July 2026, still MIT); Cloudflare Email Service sends to anyone. 2026-09-23
- [How real sign-ins behave underneath](sign-in-behaviour-in-real-products.md) — GOV.UK keeps an old code valid; tldraw signs in and up in one flow and clears the device at sign-out. 2026-09-24
- [A project server on Durable Objects](a-project-server-on-durable-objects.md) — the collab server caps steps at 10,000; a tested move silently overwrote a concurrent edit. 2026-09-23
- [A writer's projects kept on their account](projects-kept-on-the-account.md) — ten products at sign-in, sign-out, offline, delete, the limit and account deletion; tldraw and Excalidraw+ move signed-out work in unasked; Word saves by hand only off the account. 2026-09-26
- [Sizing costly numbers to the studio's own budget](sizing-to-the-studios-own-budget.md) — Obsidian and Craft give 1 GB, all counted; files 5 to 25 MB; a month of history; Obsidian's 20 on a vault; Cloudflare bills every row written, 7 a keystroke here. 2026-09-26
- [Sync mechanisms behind projects on the account](../reference/sync-mechanisms-grounding-2026-09-28.md) — Replicache, Zero, Firestore and PowerSync read live off the local store; Stripe's idempotency key; our own project-create has none. 2026-09-28. Part 5 (2026-10-09): how ACCT-5, 7 and 8 work underneath

### Mobile — making the studio native on a phone (discovery passes, 2026-08-25)

_Three discovery passes for ADR 0110, 2026-08-25. The phone's shape is now ADR 0247's, from the 2026-09-25 passes in `../reference/`; the full note is in [the archive](../reference/research-index-archive-2026-09.md)._

- [Mobile app shell and navigation](mobile-app-shell-and-navigation.md) — collapsing a five-panel workspace onto a phone.
- [Touch targets, gestures, and responsive strategy](touch-targets-gestures-and-responsive-strategy.md) — branching phone behaviour without touching desktop
- [Mobile text editing and RTL](mobile-text-editing-and-rtl.md) — the editor on a phone; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Phone app map, bars, alerts, and device-only data](phone-app-map-and-notices.md) — 2026-09-26
- [How phone writing apps lay out the writing screen](phone-writing-screen-precedents.md) — Pages' reading view and opt-in word count, Ulysses' iPhone dashboard, Docs' comments on iPhone, iA's keyboard bar and hiding toolbars, HIG Toolbars; 2026-09-26
- [A project's instruments on a phone](phone-instrument-screens.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md); 2026-09-26

- [Local-first data safety — persistence, PWA installability, automatic backup, storage status, quota resilience](local-first-data-safety.md) — grounds the deployment assessment's own top unknown-unknown (`../reference/deployment-and-potential-assessment-2026-08-23.md` §8/§11)
- [A failed or dropped IndexedDB connection](a-failed-or-dropped-indexeddb-connection.md) — how idb, idb-keyval, Dexie, tldraw, Excalidraw and Firestore treat a failed open, a lost connection, `versionchange` and retry; grounds L13. Checked 2026-10-09
- [Source-available / "closed-but-showable" licensing](source-available-licensing.md) — a DISCOVERY survey of the real licensing landscape for a repo that stays visible for evaluators/hosts while the owner keeps all commercial rights and accepts no obligation to take contributions
- [Font license compliance — SIL OFL self-hosting](font-license-compliance.md) — the OFL 1.1's redistribution rules for self-hosted webfonts, and the four per-family OFL.txt files the studio ships
- [Static hosting a Vite + vite-plugin-pwa app](static-hosting-vite-pwa.md) — vite-plugin-pwa's own Deployment docs transcribed per static host: the Cache-Control split, the SPA fallback, and the `_headers`/`_redirects` convention. Checked 2026-08-26
- [Code-splitting, bundle budgets, and loading states for a router-less Vite + React SPA](code-splitting-and-bundle-budgets.md) — grounds the PERFORMANCE & RESILIENCE phase's Unit 1/4
- [Large-document editor performance — the landscape](editor-large-document-performance.md) — grounds the PERFORMANCE & RESILIENCE phase's Unit 2, a DISCOVERY pass
- [Error boundaries and recovery UI — what real apps ship](error-boundaries-and-recovery-ui.md) — grounds the PERFORMANCE & RESILIENCE phase's Unit 3
- [Repo hygiene and README shape](repo-hygiene-and-readme.md) — the README skeleton real local-first editor repos use, and the standard pattern for untracking already-committed build artifacts. Checked 2026-08-26
- [Dependency update hygiene — Dependabot/Renovate for a pnpm workspace](dependency-update-hygiene.md) — GitHub's own docs on pnpm workspaces, minimal real configs, a Renovate comparison, and `pnpm audit` conventions. Checked 2026-08-26
- [Cross-browser real-driver acceptance — Playwright's three engines, keyboard fidelity, PWA/persistence testing, and ZIP verification](cross-browser-e2e-drivers.md) — grounds the phase's E2E half. **CONFIRMED, and again a real in-repo precedent found**
- [Runtime axe testing — wiring axe-core into fast component tests, and what "clean" actually means](runtime-a11y-testing.md) — grounds the accessibility-hardening phase's per-commit gate

### Owner live-review pass, 2026-08-27 (`reference/owner-feedback-2026-08-27.md`)

- [Keyword and tag systems in writing tools](keyword-and-tag-systems-in-writing-tools.md) — a DISCOVERY pass on the owner's "what are they actually..
- [Alternate versions and takes across tools](alternate-versions-and-takes-across-tools.md) — DISCOVERY + GROUNDING on Takes' four named defects (grows-forever list, full-text labels, section-only grain, focus loss on switch — the owner's own "why not more, why not whole?")
- [Comment review surfaces and the add flow](comment-review-surfaces-and-add-flow.md) — GROUNDING on the Inspector's Comments card (cannot start a comment; no whole-document view)
- [Promises, open loops, and story craft](promises-open-loops-and-story-craft.md) — DISCOVERY grounding ADR 0015's setup/payoff model, which its own text confirms was decided as an engineering shape with no craft citation

- [Inline trigger-character commands — the open landscape](inline-slash-commands.md) — a DISCOVERY pass on why the studio has no Notion-style slash menu
- [Script export to PDF and Word — the real landscape, and the honest browser cost](script-export-pdf-word.md) — a DISCOVERY + implementation-landscape pass. **CONFIRMED PDF is a universal expectation** across every script tool checked (Final Draft, Scrivener, Docs, Word)
- [The episode teaser / announcement post — the open landscape](episode-teaser-and-announcement-assets.md) — a DISCOVERY pass on the owner's "creators make posts with a photo, caption, thumbnail and premiere time." **CONFIRMED two structurally different YouTube mechanisms**, often conflated
- [YouTube's own upload/publish surface, and the wider pre-production checklist](youtube-platform-artifacts-and-upload-surface.md) — a DISCOVERY pass on the owner's "what else on YouTube..
- [Visual identity and brand marks](visual-identity-and-brand-marks.md) — a DISCOVERY pass on the owner's "think of the visual identity of this studio end to end..
- [Interaction craft and polish](interaction-craft-and-polish.md) — a DISCOVERY pass on the owner's "animation and hover..
- [Colour palettes for professional creative tools](color-palettes-for-professional-creative-tools.md) — a DISCOVERY pass on the owner's "the whole studio reads pale or dull" verdict, every earlier design lock revoked
- [Deriving Katib's accent colour — not a preference, a survey against constraints](accent-derivation-for-katib.md) — answers the open question this file's own colour-palettes entry left unresolved
- [Professional .docx typography — English and Arabic, and what this studio ships today](docx-export-typography-standards.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Creator vocabulary for a video's promise](creator-vocabulary-video-promise.md) — a DISCOVERY survey of what the trade calls the title/thumbnail/hook commitment to the viewer (ADR 0024's promise strip, and its naming collision with the setup/payoff feature, OPEN-QUESTIONS §A17)
- [Keyword-filtering presentation — how real tools show "only the parts about X"](keyword-filtering-presentation.md) — a DISCOVERY pass on the FORM of in-document filtering (extends, does not duplicate, `keyword-and-tag-systems-in-writing-tools.md`'s WHAT/WHERE findings)
- [Inline syntax and ghosted markers](inline-syntax-and-ghosted-markers.md) — the precedents under register row 67's inline-layer design (companion: `../reference/inline-syntax-design-2026-08-28.md`), all first-party, fetched 2026-08-28
- [Newsletter and thread tools — what a writer plainly needs](newsletter-and-thread-tools.md) — per-format landscape for the studio's linked-repurposing feature (script → Newsletter / Thread, each format's instrument set declared as DATA, per owner ruling, register row 55)
- [Email sequence planning surfaces](email-sequence-surfaces.md) — a DISCOVERY pass on how real software shows a SEQUENCE of emails: two structurally different families, the per-message fields, and the "Day 0/3/7" planning convention no shipped tool actually uses as a field. Grounds ADR 0205. Checked 2026-09-05
- [In-app identity placement](in-app-identity-placement.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Splitting one text unit into two, and joining two back into one](splitting-and-joining-text-units.md) — a DISCOVERY pass on how real writing/document tools divide a unit of text at a position and put two back together.

- [What a social platform publishes about the length of a post](social-caption-published-limits.md) — three of ten publish it as inspectable source; the rest are search summaries only, which is why the Line sheet's Caption ships no cap (ADR 0214). Checked 2026-09-05.
- [Importing a foreign .docx — what actually happens](docx-import-what-comes-across.md) — a DISCOVERY pass on real importers (mammoth.js, Pandoc, Google Docs, SuperDoc): what a continuous canvas can honestly take from a page-bound file. Grounds ADR 0179. Checked 2026-09-04.
- [When one research item rests on more than one source](many-sources-on-one-research-item.md) — how real tools model several sources on one reference item, where a citation sits relative to a long body (below), and what WCAG 1.4.8 adds on reading width. Grounds ADR 0170
- [Spark, Worry Ledger, constraint family, and the Obvious List](craft-instruments-spark-worry-constraint-obvious.md) — grounds the four remaining craft instruments in what can be attested, names the software forms to transcribe, and the two mechanics no tool anywhere ships. Checked 2026-09-04
- [Mechanical source/target pair checks — the whole landscape](source-target-pair-checks.md) — what shipped software checks across a piece written in two languages, non-scored and mechanical; Weblate read first-party, the rest search-summary only. Grounds ADR 0203. Checked 2026-09-05.
- [Creative brief field names, and document-to-form import](brief-fields-and-document-to-form-import.md) — the canon’s own names for a brief’s fields in both languages, and what real importers do with a passage matching no field. Grounds ADR 0182. Checked 2026-09-04.
- [How to audit a product's interface, and the published numbers to measure it against](ui-audit-method-and-published-measures.md) — the inventory and heuristic method, and published spacing, chrome, line length and target size; no manuscript tool marks a heading with a dash; 2026-09-26
- [How Arabic video creators divide a script, and what they call each part](arabic-video-script-structure.md) — Thmanyah's 28 feeds, 13,736 chapters: «البداية» opens, the middle is titled by content; the owner's structure for ADR 0243; 2026-09-26
- [Arabic words for the studio's on-page strings, a first pass](arabic-on-page-words-first-pass.md) — translated role words, turned down by the owner for Arabic's own structure (ADR 0243); 2026-09-26
- [iPad: platform rules and window widths](ipad-platform-rules-and-window-widths.md) — every window width, the HIG, pointer and keyboard in Safari; 2026-10-09
- [iPad: document apps, screen by screen](ipad-document-apps-real-screens.md) — Pages, Notes, Docs, Word; 2026-10-09
- [iPad: studio apps, screen by screen](ipad-studio-apps-real-screens.md) — Ulysses, Scrivener, Final Cut, Logic, Obsidian; 2026-10-09

## Research kept outside the corpus (listed so it is not re-bought)

- `../reference/menus-terminology-research-2026-08-17.md` — menu-bar structure and writer-facing terms; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- `../reference/ui-craft-audit-2026-08-12.md` — the pro-studio bar audit and its rules.
- ADR 0045 — docked-panel depth across ten published systems; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- ADR 0024 — YouTube packaging limits and what is hard fact versus estimate, with each source named in pack data.
- ADR 0026 — the brief's four fields and the trade names they carry (single-minded proposition, target audience, call to action, angle).
- ADR 0027 — what "Publish/Package/Compile/Hand off" each mean across Obsidian, Notion, Docs, Ulysses, InDesign, Scrivener.
- `../reference/production-run-2026-08-18-review/FIX-PHASES.md` — each fix phase's cited research base; the full row, with which F6 sections moved into the corpus, is in [the archive](../reference/research-index-archive-2026-09.md).
- `../reference/deployment-and-potential-assessment-2026-08-23.md` — business, not UI: hosting and selling costs, market base rates; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- `../reference/repurposing-link-model-2026-08-27.md` — row 50's link model; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Help-viewer typography and the shortcut chip](help-viewer-typography.md) — the Help window's type roles; the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [What a web-app tab actually weighs — measured baselines](web-app-memory-footprints.md) — a MEASUREMENT pass answering "is ~300 MB while typing still a lot?" after ADR 0153
- [React closure-scope retention — the mechanism, and the fix classes](react-closure-scope-retention.md) — grounds the memory-fix phase's Unit 2 (Root 1 of the verified memory investigation: ~6.5 KB retained per keystroke, forever)
- [A destination's published cap, and what counting it honestly requires](destination-caps-and-counting.md) — grounds ADR 0208 (the counted slot); its own summary is in the entry.
- [The Arabic words for a document's section roles](arabic-section-role-words.md) — grounds ADR 0219; what an Arabic professional calls each of the studio's 19 seeded section roles, per-term confidence rated, and the roles no source could name.
- [Ad-Variant Matrix platform contracts](ad-variant-matrix-platforms.md) — whoever rebuilds the ad deliverables (ADR 0201): Google/Microsoft rules, Meta evidence limits, asset entry and bulk handoff precedents. Kept when ADR 0200 was reverted.
- [What a search ad and a feed ad look like where the reader meets them](ad-card-anatomy.md) — grounds C1 (ADR 0233): a Bing ad seen live, Google's own page read live, and what was not reached. Checked 2026-09-12
- [What an ad platform actually publishes about the length of a line](ad-copy-published-limits.md) — grounds ADR 0206: Microsoft first-hand, Google on one transcription, Meta with no cap. Checked 2026-09-05.
- [Landing page copy — its named parts, and what anyone publishes about its lengths](landing-page-copy-conventions.md) — grounds ADR 0211: the trade's own names for a page's parts, and that nobody publishes a length for any of them. Checked 2026-09-05.
- [A writer's own words — dictionaries, style sheets, termbases and glossaries](writers-own-words-dictionaries-and-glossaries.md) — a DISCOVERY pass on where a writer's own correct-but-unlisted names, terms and chosen spellings go, in both languages.
- [Renaming a thing on a surface where ONE press already opens it](rename-on-a-single-click-opens-surface.md) — VS Code's Explorer, pinned at tag 1.108.0: a single-click-opens list binds rename to F2 and a context-menu row, never to a double-click, which already means open-pinned there (ADR 0204)
- [Where-used lists before an edit](where-used-lists-before-an-edit.md) — JetBrains Find Usages and Rename preview, Sanity references: the container and the gesture are published, the row is not; Contentful unreachable (C0 instrument 6, ADR 0224)
- [Scope confirmation and acceptance blocks](scope-confirmation-and-acceptance-blocks.md) — HoneyBook shows the signature and date in place; PandaDoc a one-word status with the who and when in an audit trail; the plainer is HoneyBook's (C0 instrument 1, ADR 0226)
- [The podcast project type: the work, the tools, the hand-off](../reference/podcast-grounding-work-2026-09-25.md) — three discovery passes in `../reference/podcast-grounding-*-2026-09-25.md` (ADR 0238), with six Arabic shows' feeds; checked 2026-09-25
- [What a project could know](../reference/project-awareness-2026-09-25/project-awareness-2026-09-25.md) — 15 items, four web passes beside it; 2026-09-25
- [Phone comments and materials](../reference/phone-comments-and-materials-grounding-2026-09-27.md) — 15 products, job by job; adds `@` mentions and the link to a thread; 2026-09-27
- [Serving a member's file from the origin that holds the session](serving-a-members-file.md) — Google's header set for user data from the application's own origin, GitHub's and Google's live headers, Slack's forced download, R2's metadata; grounds ADR 0254; what a cookieless domain would take. Checked 2026-10-09
- [Skim and Coverage, one columned overview](../reference/skim-and-coverage-merge-grounding-2026-09-27.md) — grounds A2/row 56: Scrivener's Outliner (Mac/Windows/iOS), Final Draft's Navigator 2.0 and Highland 2's Navigator, against the phone's already-shipped Outline (§6.10); 2026-09-27
- [Real briefs and hand-off documents from named agencies and marketing teams](real-briefs-and-hand-offs.md) — the full row is in [the archive](../reference/research-index-archive-2026-09.md).
- [Arabic abbreviations with a full stop](arabic-sentence-abbreviations.md) — AR3, ADR 0251; 2026-10-09
- [Arabic typing in Firefox](arabic-typing-firefox-late-echo.md) — D-B12: our late echo, not Firefox; 2026-10-09
- [Apple Pencil and hardware gestures in Safari](apple-pencil-and-hardware-gestures.md) — 2026-10-09
