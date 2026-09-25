import { existsSync, readFileSync, readdirSync, type Dirent } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import ts from 'typescript'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * ONE SURFACE, ONE NAMED PRECEDENT — the third declared table, beside the words
 * (`vocabulary.test.ts`) and the interactive patterns (`patterns.test.ts`).
 *
 * What it exists to stop, in the owner's own words (2026-08-21): "why the fuck do we
 * need to invent forms — you have the whole internet to get a clean consistent UI."
 * The owner's test pass found surface after surface COMPOSED from taste — a language
 * list no tool ships, a translation box with the source hidden, a selection bar heavier
 * than any precedent — each shipped past a CLAUDE.md whose second working rule has
 * always been "research familiar patterns before designing". The written rule did not
 * hold; in this repository only the executable kind has (ADR 0039, ADR 0046). So the
 * rule becomes a table.
 *
 * THE RULE: a writer-facing surface file carries a `Precedent:` line in its leading
 * comment, naming the real-world form it transcribes and citing the corpus entry
 * (docs/studio/research/) or reference file that checked it. A cited entry must exist
 * on disk. A surface with no stated precedent either gets one (by checking the real
 * thing, not by wishing) or sits in the EXCEPTIONS table below — which says so
 * honestly, and which this test checks for staleness, so an excuse cannot outlive the
 * code it excuses (ADR 0046's own mechanic).
 *
 * STATED LIMIT: this guard proves the CLAIM exists and points at a real file. Only a
 * person looking at the precedent beside the shipped surface can prove the claim is
 * true — that look is the walkthrough's job, and the build brief's job is to pin the
 * form before a line is written. The guard makes silent composition impossible, not
 * bad transcription.
 *
 * THE RULE SINCE 2026-09-24 (ADR 0237, which replaces the rule above in part). The rule
 * above held its form and missed its point: a research entry built from help pages, or an
 * ADR number, let a builder fill every gap with a guess, and the guard passed it. The owner
 * then found the whole account setup made up. So a surface now copies the record of an established pattern,
 * taken from published UI and UX sources, word for word:
 *
 *   · A surface in FROM_PATTERN cites `reference/patterns/<name>.md` in its `Precedent:` line.
 *     The pattern record exists and its head states the pattern, its sources with their
 *     addresses, and the date (`reference/patterns/TEMPLATE.md` is the form).
 *   · Every piece of text the surface file shows is in its pattern record's Elements (the Words
 *     column) or its Differences (the Studio's words column), or the test fails naming the
 *     file, the line and the words. Every Differences row names its element, its words, its
 *     reason and its ruling.
 *   · LEGACY lists the surfaces built before this rule. It is frozen: each row names the
 *     unit that will record the surface's pattern, the list is exactly LEGACY_CEILING long, and the
 *     ceiling is lowered when a row leaves and never raised. A row whose file already cites
 *     a pattern record fails as stale. The old rule (a `Precedent:` line citing research/, a
 *     reference file or an ADR) holds only for LEGACY rows: every census and exception row
 *     must be one.
 *   · A surface in neither FROM_PATTERN nor LEGACY fails.
 *
 * What the file "shows", read with the TypeScript compiler as `standingProse.test.ts` reads
 * its files: JSX text; the attributes `aria-label`, `title`, `placeholder`, `alt` and
 * `label` (ADR 0237's "string labels passed to controls"); string literals inside a JSX
 * expression, with every string a conditional, `&&`, `||` or `??` can show; and string
 * literals passed to `infoNotice(` and `errorNotice(`. Words are
 * compared after collapsing whitespace, and exactly otherwise. A value put in at run time
 * (a `${…}` in a template literal, or `{…}` inside JSX text) matches a bracketed part of
 * the pattern record's words: `We sent a 6-digit code to {email}.` matches
 * `We sent a 6-digit code to [address].` An element holding only a value
 * (`<strong>{name}</strong>`) is that value in its sentence; an element with words of its
 * own splits the sentence, so the text either side of it is two pieces.
 *
 * WHAT THIS PROVES, AND WHAT IT CANNOT: it proves that every word the surface shows traces
 * to a pattern record. It cannot prove that the pattern record is true, or that the surface keeps the
 * pattern record's order; the main session's look in a browser, with the pattern record beside it, does
 * that before a surface lands. It cannot see text held in a variable or a constant, text
 * built in another function, or text passed to a component through any other prop.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const STUDIO_SRC = resolve(HERE, '..')
const REPO_ROOT = resolve(STUDIO_SRC, '../../..')

/**
 * A `Precedent:` statement with a checkable citation within reach of it — the citation
 * may wrap onto following comment lines, so the window is characters, not one line.
 */
const PRECEDENT_LINE = /Precedent:[\s\S]{0,400}?(research\/[a-z0-9-]+\.md|reference\/[a-z0-9._-]+\.md|ADR \d{4})/

/** Cited corpus/reference paths, so each can be checked to exist on disk. */
const CITED_PATHS = /(?:research|reference)\/[a-z0-9._-]+\.md/g

/** A pattern record's path (ADR 0237). The template's capital letters keep it from counting as one. */
const RECORD_PATH = /reference\/patterns\/[a-z0-9._-]+\.md/

/** A `Precedent:` statement citing a pattern record, in the same reach as PRECEDENT_LINE. */
const RECORD_LINE = new RegExp(`Precedent:[\\s\\S]{0,400}?${RECORD_PATH.source}`)

/**
 * Surfaces whose form has been checked against a named precedent. Each file's leading
 * comment must carry the `Precedent:` line; a row here whose file lacks it fails. Since
 * ADR 0237 this is the old rule's table: every row is also a LEGACY row, and a file leaves
 * both in the commit that lands its pattern record.
 */
const CENSUS: readonly string[] = [
  // The translations grid (CAT/subtitle editors' shared form) and the shot list
  // (the trade's numbered scene-grouped table) — both re-grounded by the owner's
  // 2026-08-21 feedback pass with their corpus entries cited in the file head.
  'pages/editor/deliverables/DeliverablesView.tsx',
  // The project-first front door — eleven-tool launch-surface survey (ADR 0049);
  // re-formed as text-only press-anywhere cards by ADR 0138, the citation extended to
  // the corpus's 2026-08-27 (G10) section (Craft's text-only card, Inclusive
  // Components' heading-control card pattern, Figma's bar-less file browser) and to
  // its (G16) section for the corner New control (Figma/Canva/Notion/Craft: "new" is
  // a fixed corner/header control, the type choice a second step — ADR 0138 addendum).
  // ProjectRow.tsx stays outside the suffix net and is covered by this page's citation.
  // Its 2026-08-27 Part C section covers the Trash card this page now carries (ADR 0141).
  // Names and terms (ADR 0186) — the checker's own list-with-a-remove page (Word's Edit
  // Word List, Docs' personal dictionary, ProWritingAid's) carrying the editorial style
  // sheet's word-plus-decision row. The file head cites the entry.
  'pages/editor/terms/TermsView.tsx',
  // The Keywords board (ADR 0229) — Dovetail's tags board in its own documented words
  // (highlight, pick or create a tag, then a separate board that groups and merges),
  // minus the AI clustering and the frequency weights the same finding records and
  // ADR 0004 refuses. Its group is the source reader's own "N keywords in this source"
  // list one level up, and its rows are the jumpable Findings row. The file head cites
  // all three, and says plainly that no drag exists here and why.
  'pages/editor/keywords/KeywordBoardView.tsx',
  'pages/library/LibraryPage.tsx',
  // The Trash — one fixed entry opening a flat list of the deleted things themselves,
  // each with Restore and a permanent-delete action, retention stated only where one
  // exists (Notion's Trash, Figma's Deleted files, Google Drive's Trash), plus the
  // corpus's own already-checked way-back convention (ADR 0141).
  // TrashCard.tsx stays outside the suffix net and is covered by this page's citation.
  'pages/library/TrashPage.tsx',
  // The research reading surface — icon-only Add/Close, one renameable title in the
  // pane, a derived-stamp tooltip, and cutting a duplicate toggle — all transcribed
  // from the owner's 2026-08-21 test-pass audit. Extended by ADR 0170's second citation
  // in the same head comment: the sources LIST below the body (GOV.UK's `add_another`
  // stack, Zotero's Creator-row controls), its placement (HTML's own attribution rule
  // and every major citation style), and the measure following View ▸ Editor width
  // (WCAG 1.4.8's "mechanism", Firefox Reader View, Notion's Full width).
  'pages/editor/materials/MaterialReader.tsx',
  // The script-timed Preview lens (ADR 0074) — its one new surface, the universal
  // video-player control bar, transcribed from the browser-native `<video>` baseline +
  // YouTube's two additions + Video.js's seek-bar, in the video-player corpus entry.
  'pages/editor/PreviewLens.tsx',
  // The teleprompter lens — the in-place prompter over the writer's own script (Descript /
  // SlideModel), now also drawing the pronunciation guide chips it grew in ADR 0073, whose
  // at-first-mention parenthetical form is checked in research/pronunciation-guides.md.
  'pages/editor/TeleprompterLens.tsx',
  // Packaging (P6, ADR 0082) — three additions to the shipped destination-preview form,
  // each grounded rather than composed: a safe-area guide over the existing mock plate
  // (the Shorts safe-zone overlay Google Ads publishes, plus creator-tooling consensus
  // on the rest), the manuscript's own bidi-hazard check reused verbatim over Packaging's
  // text, and a story-spine trace generalising the shipped `PromiseStrip`/`videoPromise`
  // juxtaposition (the PR trade's "message map") to every downstream surface.
  'pages/editor/packaging/PackagingView.tsx',
  // The pre-hand-off readiness checklist (P8 item 1, ADR 0088) — a genuinely new block
  // on the page, transcribed from Adobe InDesign's Preflight panel rather than composed:
  // a plain list of conditions, each with a ready/not-ready state, cited in the file
  // head against `reference/p8-grounding-2026-08-23.md`.
  'pages/editor/publish/PublishView.tsx',
  // The sentence-rhythm bar strip (P11, ADR 0100) — the 2026-08-22 pass's "UNPRECEDENTED"
  // verdict was reversed by fresh discovery: ProWritingAid's Sentence Length Report ships
  // the exact idiom (one bar per sentence, document order, click-to-locate), cited in the
  // corpus's own 2026-08-23 section. Neutral-colour bars stay a deliberate ADR 0004
  // divergence from that report family's colour-as-verdict convention.
  'pages/editor/RhythmTab.tsx',
  // The remaining P11 de-personalization-finish closures (ADR 0100) — the 2026-08-23
  // grounding pass (reference/p11-grounding-2026-08-23.md) re-counted every file the
  // 2026-08-22 pass had already researched, confirmed each corpus entry still exists on
  // disk, and this build added the `Precedent:` line each row below cites in its own
  // file head. Marker panel (Premiere Markers / Final Cut Keyword Collections):
  'pages/editor/ClipsTab.tsx',
  // Per-material used/unused finding, extended to per-section coverage:
  'pages/editor/CoverageView.tsx',
  // Sudowrite's Brainstorm/Story Bible for Method/Ideate — MIXED: Memory's own bookmarks/
  // reading-list precedent (Safari Reading List, Pocket) is named in the corpus entry but
  // not yet independently checked, and the file's own head comment says so honestly.
  'pages/editor/CraftTab.tsx',
  // Notion's Trash — searchable, restorable tray:
  'pages/editor/CutsTab.tsx',
  // ADR 0013's workspace law, with a composite-risk caveat: at 3,600+ lines the shell also
  // houses individually-invented-risk sub-widgets no mechanical guard can see past this
  // file's head comment — a future control-by-control pass, not closed by this line.
  'pages/editor/EditorPage.tsx',
  // VS Code / JetBrains / Visual Studio's jumpable, filterable Problems list:
  'pages/editor/FindingsPanel.tsx',
  // Ideate's own panel, split out of CraftTab.tsx by ADR 0180 so its catalogue could be
  // downloaded on demand. It carries the SAME precedents its parent does, named in its own
  // head: the drawn cards from Sudowrite's Brainstorm panel, and — for the named ways into
  // a subject — the checked FINDING that no software precedent exists to transcribe
  // (research/ideation-and-thinking-tools.md §R, §E), so the form comes from the written
  // traditions themselves, cited per set in `ideaSets.ts`.
  'pages/editor/IdeatePanel.tsx',
  // After Effects' Properties panel / Premiere's Effect Controls (also cited on
  // PropertiesPanel.tsx below — the same convention grounds both docks):
  'pages/editor/InspectorTab.tsx',
  // VS Code / Xcode / Final Cut Pro's dock-chrome and panel-cluster conventions:
  'pages/editor/NavigatorDock.tsx',
  // The honest-absence empty-state card form:
  'pages/editor/ProjectNodeView.tsx',
  'pages/editor/PropertiesPanel.tsx',
  // The editorial "stringout" / "selects reel" (marked moments played continuous, in order):
  'pages/editor/ReelsLens.tsx',
  // Side by side (ADR 0232) — the job's alternatives read against each other. Its FORM is
  // this studio's own translations grid two rows up (`DeliverablesView.tsx`, whose own
  // precedent line cites the CAT/subtitle segment-pair grid): column heads, a banner row
  // per section spanning every column, one read-only cell per column, here generalised
  // from two columns to N and aligned by section ROLE. Its PRACTICE is F5 of
  // `research/copywriting-discovery-client-side-edges-and-unbuilt.md` — "never send one",
  // each direction carrying a one-line reason for existing — which records the practice
  // and NO TOOL, and that is exactly why the form is transcribed from the studio rather
  // than from the trade. Both citations are in the file head.
  'pages/editor/SideBySideLens.tsx',
  // The ad cards (ADR 0233) — the ad set read as the search result or the feed post its
  // reader meets it in. Its FORM is Yoast's snippet preview (the writer's fields drawn
  // into the destination's own chrome, `research/packaging-metadata-editor-preview.md`)
  // as this studio already ships it in `packaging/PackagingPreview.tsx`, whose four
  // frame rules the file head transcribes one by one. What the LINES are comes from
  // `research/ad-card-anatomy.md`: a Bing ad seen live and Google's own page, with what
  // was not seen marked there and in each frame's source sentence. All three citations
  // are in the file head.
  'pages/editor/AdCardLens.tsx',
  // Scrivener's Outliner/Corkboard and Google Docs' Outline:
  'pages/editor/SkimView.tsx',
  // Version history (S-7) — Google Docs' version history panel, with Figma's and Notion's
  // restore that keeps what it replaces, in the Properties dock beside the Inspector; it
  // replaced the Versions tab and the History comparison. The file head cites the
  // grounding's part A §7 and the dock's own corpus entry.
  'pages/editor/VersionHistoryPanel.tsx',
  // The page as it was — Google Docs' picked version shown in place of the document with
  // each editor's changes in their colour, Figma's preview in the viewport, and the HTML
  // `<ins>`/`<del>` convention for a change whose author is not known.
  'pages/editor/VersionLens.tsx',
  // ADR 0026's pack-declared optional-fields brief form:
  'pages/editor/brief/BriefView.tsx',
  // Kit's linear Sequences list — the per-email "days between this email and the one
  // before it" field, and the first email as the only one that starts at nothing
  // (research/email-sequence-surfaces.md, ADR 0205).
  'pages/editor/sequence/SequenceView.tsx',
  // No-per-panel-help-link convention (VS Code's Output/Problems/Terminal, Docs, Sheets,
  // Slides), plus the shot-list/on-screen-text entries covering the views it gathers:
  'pages/editor/deliverables/HandoffView.tsx',
  // The labelled-drawing/slot form (never a finished graphic), extensively confirmed,
  // including the 2026-08-22 ADR 0052 as-shipped record:
  'pages/editor/deliverables/ScreenNotesView.tsx',
  // Notion's Help & Support panel / Intercom/Zendesk's embeddable-widget convention —
  // correcting an earlier over-attribution to "VS Code" specifically:
  'pages/help/HelpWindow.tsx',
  // Confirmed against live Adobe/Literature & Latte/VS Code sources, with one correction
  // folded into the file head: Premiere ships sixteen categories, not fifteen:
  'pages/preferences/PreferencesWindow.tsx',
  // The standard About surface (ADR 0152 part d) — the platform-built identity panel
  // (macOS's own orderFrontStandardAboutPanel, Electron's setAboutPanelOptions),
  // reached as Help ▸ About per the identity-placement corpus entry's first-party
  // findings; the same entry's measured verdict keeps the mark out of the working UI:
  'pages/about/AboutWindow.tsx',
  // Share (S-5) — Google Docs' share dialog, its roles, "Remove access" and its request flow,
  // as the owner passed it (ADR 0236 §1 points 2 and 9); the file head cites the grounding's
  // part A.
  'pages/share/ShareWindow.tsx',
  // The manuscript's persistent toolbar (F5) — outside the suffix net, declared here
  // because ADR 0136 (and its addendum) changed its FORM: Google Docs' own toolbar
  // arrangement for the visible set (toolbars corpus entry), the five action glyphs
  // transcribed from Lucide, and Fluent UI CommandBar's dynamic overflow + PatternFly's
  // Toolbar/Overflow pattern for the narrow-width "More actions" kebab (icon-systems
  // corpus entry, G12 section).
  'pages/editor/canvas/FormattingToolbar.tsx',
  // The "@" menu (ADR 0145) — outside the suffix net, declared here because it is a new
  // writer-facing surface: Google Docs' own caret-anchored `@` list, the one prose-tool
  // instance of this trigger found anywhere, with Notion's confirmed trigger/filter/
  // Escape conventions and the APG combobox-with-listbox contract the same corpus entry
  // names as the only applicable accessibility pattern.
  'pages/editor/canvas/AtMenu.tsx',
  // A comment's replies (S-9) — outside the suffix net, declared because it is a new
  // writer-facing surface: Google Docs' comment thread, replies in order with their author and
  // time and a Reply field at the foot, resolve closing it (ADR 0236 §1 point 10, the
  // checkpoint's screen 14). The file head cites the ADR and the grounding's part A §10.
  'pages/editor/CommentReplies.tsx',
  // The comment's field with "@" for the project's people (S-9) — Google Docs' `@` in a comment,
  // with its offer to share with someone who has no access, on the studio's one caret-hung
  // listbox (`AtMenu`, ADR 0145). The file head cites the grounding's part A §10.
  'pages/editor/MentionField.tsx',
]

/**
 * Surfaces built BEFORE forms were checked against precedents file by file. Each row
 * says what closing it takes — the same sentence for all: when a pass touches the
 * surface, check its form against the real tools, write the corpus entry if it is
 * missing, put the `Precedent:` line in the file head, and move the row to the census.
 * A row whose file has ALREADY gained a `Precedent:` line is stale and fails — delete
 * it and move the file up. Since ADR 0237 a row here is also a LEGACY row, and none is
 * added: a surface is recorded and goes in FROM_PATTERN.
 */
const EXCEPTIONS: readonly string[] = []

/**
 * Surfaces that copy an established pattern's record (ADR 0237). Each file's
 * leading comment carries a `Precedent:` line citing `reference/patterns/<name>.md`; each
 * pattern record exists, states its head, and holds every piece of text the file shows. A
 * surface joins this list in the commit that lands its pattern record, and leaves LEGACY and the
 * census in the same commit.
 */
const FROM_PATTERN: readonly string[] = [
  // The account setup, rebuilt from ADR 0237 C-1's seven pattern records by C-2.
  // Sign in: the emailed code, Google, the dialog over the work, the first-time name.
  'pages/account/SignInWindow.tsx',
  // The code step, outside the suffix net, declared because both windows show it: the
  // sign-in's second step and the change of address.
  'pages/account/EmailCodeStep.tsx',
  // Account settings and, as its section, notification settings.
  'pages/account/AccountWindow.tsx',
  // The account menu, outside the suffix net, with the library's "Sign in".
  'features/account/react/AccountCorner.tsx',
  // Shared projects, rebuilt on the Google Docs model from ADR 0236 S-12's pattern records.
  // A shared project's card in the library, outside the suffix net: its facts, its menu for
  // the person's role, Leave and Move to trash.
  'pages/library/SharedProjectCard.tsx',
  // "You need access", for a link without a role and for access that ended while open.
  'pages/share/NoAccessWindow.tsx',
  // The Trash's rows and Empty trash, outside the suffix net: every project's, the owner's
  // shared projects among them.
  'pages/library/TrashCard.tsx',
  // A shared project's save status in the editor's footer, and the notice once offline work
  // has synced, outside the suffix net.
  'pages/editor/SaveStatus.tsx',
  'features/sharing/offlineNotice.ts',
  // A project's deleted documents, from File ▸ Show deleted documents, each with Restore.
  'pages/share/DeletedDocumentsWindow.tsx',
  // The right-click menu over selected words, rebuilt whole from its record by ADR 0237
  // C-4, outside the suffix net. Its rows' words are the registry's, which this guard
  // cannot read; `contextMenus.test.ts` checks them against the same record.
  'pages/editor/ContextMenu.tsx',
  // S-12b: the owner's Move to trash from the open project, File ▸ Move to trash.
  'pages/share/MoveToTrashWindow.tsx',
  // S-12b: offline changes, the question on signing out with them and their list; and the
  // library's banner for them, outside the suffix net.
  'pages/share/OfflineChangesWindow.tsx',
  'pages/library/OfflineChangesBanner.tsx',
]

interface LegacyRow {
  /** The surface file, relative to `apps/studio/src`. */
  file: string
  /** The unit that will record the surface's pattern and rebuild it from the pattern record. */
  unit: string
}

const NOT_YET = 'not yet scheduled'

/**
 * Surfaces built before ADR 0237, whose precedent is not yet recorded: every row of the
 * census and the exceptions on 2026-09-24, less the account setup C-2 rebuilt. A statement
 * of what is not yet recorded, not an excuse: a row leaves when its unit lands the pattern
 * record, and a row whose file already cites a pattern record fails as stale.
 * No row is ever added. A new surface is recorded first and goes in FROM_PATTERN.
 */
const LEGACY: readonly LegacyRow[] = [
  // Sharing, rebuilt on the Google Docs model. Each of ADR 0236's units S-12 to S-16 begins
  // with its own pattern records; the row names the unit whose line in ADR 0236 names the surface.
  { file: 'pages/share/ShareWindow.tsx', unit: 'ADR 0236 S-12 to S-16' },
  // S-12 rebuilt the library's shared cards (`SharedProjectCard.tsx`) and the Trash's rows
  // (`TrashCard.tsx`) from their records; the launcher's and the Trash page's own chrome (New
  // project, the imports, search, the way back, the empty state) is not yet recorded.
  { file: 'pages/library/LibraryPage.tsx', unit: NOT_YET },
  { file: 'pages/library/TrashPage.tsx', unit: NOT_YET },
  // Version history in Docs' shape.
  { file: 'pages/editor/VersionHistoryPanel.tsx', unit: 'ADR 0236 S-14' },
  { file: 'pages/editor/VersionLens.tsx', unit: 'ADR 0236 S-14' },
  // The comment's replies and its "@" list, whose "Share with" asks for a role.
  { file: 'pages/editor/CommentReplies.tsx', unit: 'ADR 0236 S-15' },
  { file: 'pages/editor/MentionField.tsx', unit: 'ADR 0236 S-15' },
  // The faces and carets: anonymous link visitors, following a person, the dot on Share.
  { file: 'pages/editor/EditorPage.tsx', unit: 'ADR 0236 S-13 and S-16' },
  // Every other surface in the census on 2026-09-24.
  { file: 'pages/editor/deliverables/DeliverablesView.tsx', unit: NOT_YET },
  { file: 'pages/editor/terms/TermsView.tsx', unit: NOT_YET },
  { file: 'pages/editor/keywords/KeywordBoardView.tsx', unit: NOT_YET },
  { file: 'pages/editor/materials/MaterialReader.tsx', unit: NOT_YET },
  { file: 'pages/editor/PreviewLens.tsx', unit: NOT_YET },
  { file: 'pages/editor/TeleprompterLens.tsx', unit: NOT_YET },
  { file: 'pages/editor/packaging/PackagingView.tsx', unit: NOT_YET },
  { file: 'pages/editor/publish/PublishView.tsx', unit: NOT_YET },
  { file: 'pages/editor/RhythmTab.tsx', unit: NOT_YET },
  { file: 'pages/editor/ClipsTab.tsx', unit: NOT_YET },
  { file: 'pages/editor/CoverageView.tsx', unit: NOT_YET },
  { file: 'pages/editor/CraftTab.tsx', unit: NOT_YET },
  { file: 'pages/editor/CutsTab.tsx', unit: NOT_YET },
  { file: 'pages/editor/FindingsPanel.tsx', unit: NOT_YET },
  { file: 'pages/editor/IdeatePanel.tsx', unit: NOT_YET },
  { file: 'pages/editor/InspectorTab.tsx', unit: NOT_YET },
  { file: 'pages/editor/NavigatorDock.tsx', unit: NOT_YET },
  { file: 'pages/editor/ProjectNodeView.tsx', unit: NOT_YET },
  { file: 'pages/editor/PropertiesPanel.tsx', unit: NOT_YET },
  { file: 'pages/editor/ReelsLens.tsx', unit: NOT_YET },
  { file: 'pages/editor/SideBySideLens.tsx', unit: NOT_YET },
  { file: 'pages/editor/AdCardLens.tsx', unit: NOT_YET },
  { file: 'pages/editor/SkimView.tsx', unit: NOT_YET },
  { file: 'pages/editor/brief/BriefView.tsx', unit: NOT_YET },
  { file: 'pages/editor/sequence/SequenceView.tsx', unit: NOT_YET },
  { file: 'pages/editor/deliverables/HandoffView.tsx', unit: NOT_YET },
  { file: 'pages/editor/deliverables/ScreenNotesView.tsx', unit: NOT_YET },
  { file: 'pages/help/HelpWindow.tsx', unit: NOT_YET },
  { file: 'pages/preferences/PreferencesWindow.tsx', unit: NOT_YET },
  { file: 'pages/about/AboutWindow.tsx', unit: NOT_YET },
  { file: 'pages/editor/canvas/FormattingToolbar.tsx', unit: NOT_YET },
  { file: 'pages/editor/canvas/AtMenu.tsx', unit: NOT_YET },
]

/**
 * LEGACY's length: 45 on the day ADR 0237 froze it, 2026-09-24, and 41 once C-2 took the
 * account setup's four rows out (Sign in, Account, Notifications, which C-2 removed, and the
 * account corner); 40 once S-12 rebuilt "You need access" from `access-ended.md`. It is
 * lowered by one for each row a commit takes out, and never raised.
 * LEGACY must be exactly this long: a longer list fails, and so does a shorter one until the
 * ceiling comes down to meet it, so the room a row leaves cannot be filled again.
 */
const LEGACY_CEILING = 40

/** The mechanical net: a file with one of these suffixes is a surface and must be declared. */
const SURFACE_SUFFIX = /(View|Lens|Window|Page|Panel|Dock|Reader|Tab)\.tsx$/

function leadingCommentOf(source: string): string {
  // The first block comment in the file — the surface's own head. 4KB was "plenty"
  // until 2026-08-27, when TeleprompterLens's imports grew and its (cited, correct)
  // head comment closed at byte 4102 — the truncated window then read as "no
  // Precedent line", a false negative. The window only bounds how far we LOOK; a
  // surface with no citation still fails at any width, so widening it loosens nothing.
  const head = source.slice(0, 16384)
  const match = head.match(/\/\*\*[\s\S]*?\*\//)
  return match ? match[0] : ''
}

function leadingComment(file: string): string {
  return leadingCommentOf(readFileSync(join(STUDIO_SRC, file), 'utf8'))
}

/** Every pattern record a comment cites, once each. */
function recordsCitedIn(comment: string): string[] {
  return [...new Set(comment.match(new RegExp(RECORD_PATH.source, 'g')) ?? [])]
}

/** Where the checks read a surface and a pattern record: the disk, or a test's own fixtures. */
interface Files {
  /** A surface's source, by its path under `apps/studio/src`; null when it does not exist. */
  source(file: string): string | null
  /** A pattern record's text, by its path under `docs/studio`; null when it does not exist. */
  record(path: string): string | null
}

function readIfExists(path: string): string | null {
  return existsSync(path) ? readFileSync(path, 'utf8') : null
}

const ON_DISK: Files = {
  source: (file) => readIfExists(join(STUDIO_SRC, file)),
  record: (path) => readIfExists(join(REPO_ROOT, 'docs/studio', path)),
}

// ── What a surface shows ────────────────────────────────────────────────────────────

/** A piece of text: its words, with null where a value is put in at run time. */
type Part = string | null

/** One piece of text the surface shows, ready to compare with a pattern record's words. */
interface Shown {
  /** The words, with […] for each value put in at run time. */
  text: string
  /** Matches a pattern record's words exactly, each value against a bracketed part. */
  pattern: RegExp
  line: number
}

/** The attributes whose value is text on the screen or read aloud. */
const TEXT_ATTRIBUTES = new Set(['aria-label', 'title', 'placeholder', 'alt', 'label'])

/** The calls whose string is the studio's one-line notice. */
const NOTICE_CALLS = new Set(['infoNotice', 'errorNotice'])

/** More variants than this in one sentence and the rest count as values. */
const MOST_VARIANTS = 64

const SLOT = '\u0000'

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  hellip: '…',
  mdash: '—',
  ndash: '–',
}

/** JSX text and JSX attribute strings keep HTML entities in the source; the screen shows the character. */
function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name.startsWith('#x') || name.startsWith('#X')) return String.fromCodePoint(parseInt(name.slice(2), 16))
    if (name.startsWith('#')) return String.fromCodePoint(parseInt(name.slice(1), 10))
    return ENTITIES[name] ?? whole
  })
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Every text an expression can put on the screen: each arm of a conditional is one; a
 *  value the file cannot know is null. `a && b` shows b or nothing. */
function variantsOf(expression: ts.Expression): Part[][] {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) return [[expression.text]]
  if (ts.isTemplateExpression(expression)) {
    const parts: Part[] = [expression.head.text]
    for (const span of expression.templateSpans) parts.push(null, span.literal.text)
    return [parts]
  }
  if (ts.isParenthesizedExpression(expression)) return variantsOf(expression.expression)
  if (ts.isConditionalExpression(expression)) return [...variantsOf(expression.whenTrue), ...variantsOf(expression.whenFalse)]
  if (ts.isBinaryExpression(expression)) {
    const operator = expression.operatorToken.kind
    if (operator === ts.SyntaxKind.AmpersandAmpersandToken) return [...variantsOf(expression.right), []]
    if (operator === ts.SyntaxKind.BarBarToken || operator === ts.SyntaxKind.QuestionQuestionToken)
      return [...variantsOf(expression.left), ...variantsOf(expression.right)]
  }
  return [[null]]
}

const collapse = (text: string) => text.replace(/\s+/g, ' ').trim()

function toShown(parts: Part[], line: number): Shown | null {
  const joined = collapse(parts.map((part) => (part === null ? SLOT : part)).join(''))
  if (collapse(joined.split(SLOT).join('')) === '') return null
  const pieces = joined.split(SLOT)
  return {
    text: pieces.join('[…]'),
    pattern: new RegExp(`^${pieces.map(escapeRegExp).join('\\[[^\\]]+\\]')}$`),
    line,
  }
}

/** An element holding only a value, such as `<strong>{name}</strong>`, is that value in its sentence. */
function holdsOnlyValues(child: ts.JsxChild): boolean {
  if (!ts.isJsxElement(child)) return false
  let values = 0
  for (const inner of child.children) {
    if (ts.isJsxText(inner) && inner.text.trim() === '') continue
    if (!ts.isJsxExpression(inner)) return false
    if (!inner.expression) continue
    if (!variantsOf(inner.expression).every((parts) => parts.every((part) => part === null))) return false
    values += 1
  }
  return values > 0
}

/** Every piece of text a surface file shows, as the header of this file defines it. */
function visibleText(source: string, fileName: string): Shown[] {
  const tree = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found = new Map<string, Shown>()
  const lineAt = (position: number) => tree.getLineAndCharacterOfPosition(position).line + 1
  const add = (parts: Part[], line: number) => {
    const piece = toShown(parts, line)
    if (piece) found.set(`${piece.line}\u0001${piece.text}`, piece)
  }

  // The text between two elements is one piece; a `{…}` inside it is a value, or, when it
  // holds strings, one variant of the sentence per string.
  const children = (list: ts.NodeArray<ts.JsxChild>) => {
    let variants: Part[][] = [[]]
    let line: number | null = null
    const flush = () => {
      for (const parts of variants) add(parts, line ?? 0)
      variants = [[]]
      line = null
    }
    for (const child of list) {
      if (holdsOnlyValues(child)) {
        line ??= lineAt(child.getStart(tree))
        variants = variants.map((parts) => [...parts, null])
      } else if (ts.isJsxText(child)) {
        const text = decodeEntities(child.text)
        if (line === null && text.trim() !== '') line = lineAt(child.pos + (text.length - text.trimStart().length))
        variants = variants.map((parts) => [...parts, text])
      } else if (ts.isJsxExpression(child)) {
        if (!child.expression) continue
        let options = variantsOf(child.expression)
        if (variants.length * options.length > MOST_VARIANTS) options = [[null]]
        line ??= lineAt(child.getStart(tree))
        variants = variants.flatMap((parts) => options.map((option) => [...parts, ...option]))
      } else {
        flush()
      }
    }
    flush()
  }

  const walk = (node: ts.Node): void => {
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      children(node.children)
    } else if (ts.isJsxAttribute(node) && TEXT_ATTRIBUTES.has(node.name.getText(tree))) {
      const value = node.initializer
      const line = lineAt(node.getStart(tree))
      if (value && ts.isStringLiteral(value)) add([decodeEntities(value.text)], line)
      else if (value && ts.isJsxExpression(value) && value.expression)
        for (const parts of variantsOf(value.expression)) add(parts, line)
    } else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && NOTICE_CALLS.has(node.expression.text)) {
      for (const argument of node.arguments)
        for (const parts of variantsOf(argument)) add(parts, lineAt(argument.getStart(tree)))
    }
    ts.forEachChild(node, walk)
  }
  walk(tree)
  return [...found.values()].sort((a, b) => a.line - b.line)
}

// ── What a pattern record holds ────────────────────────────────────────────────────────────

const HEAD_FACTS = ['Pattern', 'Sources', 'Date'] as const

interface PatternRecord {
  /** The head facts that are absent, empty, or still the template's bracketed hint. */
  missing: string[]
  /** Every text the surface may show: the Elements' Words and the Differences' Studio's words. */
  words: string[]
  problems: string[]
}

/** Empty, or still the template's own `[hint]`. */
const unfilled = (value: string) => value.trim() === '' || /^\[[^\]]*\]$/.test(value.trim())

function cellsOf(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replace(/\\\|/g, '|').trim())
}

/** The table under a `## heading`: its column names, lower case, and its rows. */
function tableUnder(markdown: string, heading: string): { columns: string[]; rows: string[][] } | null {
  const lines = markdown.split('\n')
  const start = lines.findIndex((line) => line.trim().toLowerCase() === `## ${heading.toLowerCase()}`)
  if (start < 0) return null
  const table: string[][] = []
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,2}\s/.test(line)) break
    if (!line.trim().startsWith('|') || /^\|[\s:|-]+\|$/.test(line.trim())) continue
    table.push(cellsOf(line))
  }
  const [columns, ...rows] = table
  if (!columns) return null
  return { columns: columns.map((name) => name.toLowerCase().replace(/’/g, "'")), rows }
}

function parseRecord(markdown: string): PatternRecord {
  const missing = HEAD_FACTS.filter((fact) => {
    const match = markdown.match(new RegExp(`^\\s*[-*]\\s+\\*\\*${fact}:\\*\\*(.*)$`, 'm'))
    return !match || unfilled(match[1] ?? '')
  })
  const problems: string[] = []
  const words: string[] = []

  const elements = tableUnder(markdown, 'Elements')
  const wordsAt = elements ? elements.columns.indexOf('words') : -1
  if (!elements || wordsAt < 0) problems.push('it has no Elements table with a Words column')
  else for (const row of elements.rows) words.push(row[wordsAt] ?? '')

  const differences = tableUnder(markdown, 'Differences')
  if (differences) {
    const columns = ['element', "studio's words", 'reason', 'ruling'] as const
    const at = columns.map((name) => differences.columns.indexOf(name))
    if (at.some((index) => index < 0)) {
      problems.push("its Differences table lacks one of the columns Element, Studio's words, Reason, Ruling")
    } else {
      for (const row of differences.rows) {
        const empty = columns.filter((_, i) => unfilled(row[at[i]!] ?? ''))
        if (empty.length > 0)
          problems.push(
            `its Differences row "${row.join(' | ')}" has no ${empty.join(', ')}: every difference names its element, the studio's words, the reason and the ruling (ADR 0237)`,
          )
        else words.push(row[at[1]!]!)
      }
    }
  }
  return { missing, words: words.map(collapse).filter((text) => text !== '' && text !== '—'), problems }
}

// ── The checks, each returning its failures ─────────────────────────────────────────

/** Every way one FROM_PATTERN surface fails; empty when it holds. */
function recordedProblems(file: string, files: Files): string[] {
  const source = files.source(file)
  if (source === null) return [`${file} is in FROM_PATTERN but does not exist`]
  const comment = leadingCommentOf(source)
  const cited = recordsCitedIn(comment)
  if (!RECORD_LINE.test(comment) || cited.length === 0)
    return [
      `${file} is in FROM_PATTERN, but its "Precedent:" line cites no reference/patterns/<name>.md. Write the pattern record from its published sources, using reference/patterns/TEMPLATE.md, and cite it (ADR 0237)`,
    ]
  const problems: string[] = []
  const words: string[] = []
  for (const path of cited) {
    const markdown = files.record(path)
    if (markdown === null) {
      problems.push(`${file} cites ${path}, which does not exist`)
      continue
    }
    const rec = parseRecord(markdown)
    for (const fact of rec.missing)
      problems.push(`${path} has no ${fact} in its head: a pattern record states the pattern, its sources with their addresses, and the date (ADR 0237)`)
    for (const problem of rec.problems) problems.push(`${path}: ${problem}`)
    words.push(...rec.words)
  }
  for (const piece of visibleText(source, file)) {
    if (!words.some((text) => piece.pattern.test(text)))
      problems.push(
        `${file}:${piece.line} shows "${piece.text}", which is in neither the Elements nor the Differences of ${cited.join(', ')}. Copy the pattern record's words, or add a Differences row with its reason and ruling (ADR 0237)`,
      )
  }
  return problems
}

/** LEGACY is exactly as long as its ceiling. */
function ceilingProblems(rows: readonly LegacyRow[], ceiling: number): string[] {
  if (rows.length > ceiling)
    return [
      `LEGACY has ${rows.length} rows, over its ceiling of ${ceiling}. The list only shrinks: a new surface is recorded first and goes in FROM_PATTERN (ADR 0237)`,
    ]
  if (rows.length < ceiling)
    return [
      `LEGACY has ${rows.length} rows but its ceiling is still ${ceiling}. Lower LEGACY_CEILING to ${rows.length} in the commit that took the row out, so the room cannot be filled again (ADR 0237)`,
    ]
  return []
}

/** A LEGACY row is stale once its file cites a pattern record, or once the file is gone. */
function staleLegacy(rows: readonly LegacyRow[], files: Files): string[] {
  const stale: string[] = []
  for (const row of rows) {
    const source = files.source(row.file)
    if (source === null)
      stale.push(`${row.file} is in LEGACY but no longer exists: delete its row and lower LEGACY_CEILING`)
    else if (recordsCitedIn(leadingCommentOf(source)).length > 0)
      stale.push(
        `${row.file} cites a pattern record but still sits in LEGACY. The row is stale: delete it, lower LEGACY_CEILING, take the file out of the census, and add it to FROM_PATTERN`,
      )
  }
  return stale
}

/** Every file the suffix net catches under `pages/`. */
function surfaceFiles(): string[] {
  const found: string[] = []
  const walk = (dir: string) => {
    for (const entry of readdirSyncSafe(join(STUDIO_SRC, dir))) {
      const rel = `${dir}/${entry.name}`
      if (entry.isDirectory()) walk(rel)
      else if (SURFACE_SUFFIX.test(entry.name) && !entry.name.endsWith('.test.tsx')) found.push(rel)
    }
  }
  walk('pages')
  return found
}

describe('one surface, one named precedent', () => {
  it('every census surface states its precedent, and every citation exists on disk', () => {
    for (const file of CENSUS) {
      const comment = leadingComment(file)
      expect(
        PRECEDENT_LINE.test(comment),
        `${file} is in the census but its leading comment has no "Precedent:" line citing a corpus entry — state the form it transcribes, or move it to the exceptions with the honest reason`,
      ).toBe(true)
      for (const cited of comment.match(CITED_PATHS) ?? []) {
        const full = join(REPO_ROOT, 'docs/studio', cited)
        expect(
          existsSync(full),
          `${file} cites ${cited}, which does not exist — a precedent claim must point at a real, checkable entry`,
        ).toBe(true)
      }
    }
  })

  it('an exception is still an exception — a file that gained its precedent moves up', () => {
    for (const file of EXCEPTIONS) {
      const comment = leadingComment(file)
      expect(
        PRECEDENT_LINE.test(comment),
        `${file} carries a "Precedent:" line but still sits in the exceptions table — the excuse is stale; DELETE its exception row and add it to the census`,
      ).toBe(false)
    }
  })

  it('no surface escapes the tables — the net is the suffix, the tables are the law', () => {
    const declared = new Set([...CENSUS, ...EXCEPTIONS, ...FROM_PATTERN])
    const undeclared = surfaceFiles().filter((file) => !declared.has(file))
    expect(
      undeclared,
      `surface files in no table — a new surface is recorded and goes in FROM_PATTERN (ADR 0237): ${undeclared.join(', ')}`,
    ).toEqual([])
  })
})

describe('a surface copies the record of an established pattern, word for word (ADR 0237)', () => {
  it('every recorded surface cites a pattern record with its head, and shows only the words in it', () => {
    expect(FROM_PATTERN.flatMap((file) => recordedProblems(file, ON_DISK))).toEqual([])
  })

  it('every surface is in FROM_PATTERN or LEGACY', () => {
    const known = new Set([...FROM_PATTERN, ...LEGACY.map((row) => row.file)])
    const loose = [...new Set([...surfaceFiles(), ...CENSUS, ...EXCEPTIONS])].filter((file) => !known.has(file))
    expect(
      loose,
      'surfaces in neither FROM_PATTERN nor LEGACY. A surface is recorded before it is built or changed (ADR 0237): write ' +
        "reference/patterns/<pattern>.md from its published sources, using reference/patterns/TEMPLATE.md, cite it in the file's " +
        '"Precedent:" line, and add the file to FROM_PATTERN. LEGACY is frozen and takes no new rows:\n  ' +
        loose.join('\n  '),
    ).toEqual([])
  })

  it('the old citation rule holds only for LEGACY rows: every census and exception row is one', () => {
    const legacy = new Set(LEGACY.map((row) => row.file))
    const outside = [...CENSUS, ...EXCEPTIONS].filter((file) => !legacy.has(file))
    expect(
      outside,
      'a census or exception row that is not in LEGACY. Citing research/ or an ADR proves nothing for a new surface; it cites a pattern record and goes in FROM_PATTERN (ADR 0237)',
    ).toEqual([])
  })

  it('LEGACY only shrinks: it is exactly as long as its ceiling', () => {
    expect(ceilingProblems(LEGACY, LEGACY_CEILING)).toEqual([])
  })

  it('a LEGACY row is stale once its file cites a pattern record', () => {
    expect(staleLegacy(LEGACY, ON_DISK)).toEqual([])
  })

  it('every LEGACY row names the unit that will record its pattern, once, and no file is in both lists', () => {
    expect(LEGACY.filter((row) => row.unit.trim() === '').map((row) => row.file)).toEqual([])
    const files = LEGACY.map((row) => row.file)
    expect(files).toEqual([...new Set(files)])
    expect(FROM_PATTERN).toEqual([...new Set(FROM_PATTERN)])
    expect(FROM_PATTERN.filter((file) => files.includes(file))).toEqual([])
  })
})

describe('the pattern record guard fails where it should (ADR 0237, proved by breaking)', () => {
  const SURFACE_FILE = 'pages/fixture/FixtureWindow.tsx'
  const RECORD_FILE = 'reference/patterns/example-sign-in-with-a-code.md'

  const SURFACE = `/**
 * A fixture, never on disk.
 *
 * Precedent: Example's sign-in, copied from \`${RECORD_FILE}\`.
 */
export function FixtureWindow({ email, busy, error }: { email: string; busy: boolean; error: string | null }) {
  return (
    <StudioWindow title="Sign in">
      <h3>Check your email</h3>
      <p>We sent a 6-digit code to {email}.</p>
      <input aria-label="Code" placeholder="6-digit code" />
      <button onClick={() => showNotice(infoNotice('The code was sent again.'))}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      <img alt={\`Signed in as \${email}\`} src="" />
      <p>Make <strong>{email}</strong> the owner?</p>
      {error && <p role="alert">{error}</p>}
    </StudioWindow>
  )
}
`

  const RECORD = `# Example, sign-in

- **Pattern:** Example, sign-in with an emailed code
- **Sources:** https://example.com/patterns/sign-in
- **Date:** 2026-09-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Sign in | Names the screen |
| 2 | heading | Check your email | Says where the code went |
| 3 | text | We sent a 6-digit code to [address]. | Names the address |
| 4 | field | Code | Takes the code |
| 5 | field | 6-digit code | The field's hint |
| 6 | button | Sign in | Signs the person in |
| 7 | text | Signed in as [address] | The picture's text |
| 8 | text | The code was sent again. | Says a new code went |
| 9 | text | Make [name] the owner? | Asks before the owner changes |

## Steps

1. The person types the code and presses Sign in. The screen closes.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 6 | Signing in… | The button says what it is doing while the request runs | ADR 0236 |
`

  const fixtures = (surface: string, record: string): Files => ({
    source: (file) => (file === SURFACE_FILE ? surface : null),
    record: (path) => (path === RECORD_FILE ? record : null),
  })

  it('a surface whose every word is in its pattern record passes, values against bracketed parts', () => {
    expect(visibleText(SURFACE, SURFACE_FILE).map((piece) => piece.text)).toEqual([
      'Sign in',
      'Check your email',
      'We sent a 6-digit code to […].',
      'Code',
      '6-digit code',
      'The code was sent again.',
      'Signing in…',
      'Sign in',
      'Signed in as […]',
      'Make […] the owner?',
    ])
    expect(recordedProblems(SURFACE_FILE, fixtures(SURFACE, RECORD))).toEqual([])
  })

  it('break 1: a word the pattern record lacks fails, naming the file and the word', () => {
    const surface = SURFACE.replace('<h3>Check your email</h3>', '<h3>Check your email</h3>\n      <a href="/help">Trouble signing in?</a>')
    const problems = recordedProblems(SURFACE_FILE, fixtures(surface, RECORD))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain(`${SURFACE_FILE}:10 shows "Trouble signing in?"`)
  })

  it('break 2: a pattern record missing one head fact fails, naming the fact', () => {
    const record = RECORD.replace('- **Sources:** https://example.com/patterns/sign-in\n', '')
    expect(recordedProblems(SURFACE_FILE, fixtures(SURFACE, record))).toEqual([
      `${RECORD_FILE} has no Sources in its head: a pattern record states the pattern, its sources with their addresses, and the date (ADR 0237)`,
    ])
    const hint = RECORD.replace('- **Date:** 2026-09-24', '- **Date:** [the day it was seen, as YYYY-MM-DD]')
    expect(recordedProblems(SURFACE_FILE, fixtures(SURFACE, hint))[0]).toContain('has no Date in its head')
  })

  it('break 3: LEGACY over its ceiling fails', () => {
    const grown = [...LEGACY, { file: 'pages/fixture/NewWindow.tsx', unit: NOT_YET }]
    const problems = ceilingProblems(grown, LEGACY_CEILING)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain(`LEGACY has ${LEGACY_CEILING + 1} rows, over its ceiling of ${LEGACY_CEILING}`)
    expect(ceilingProblems(LEGACY.slice(1), LEGACY_CEILING)[0]).toContain(`Lower LEGACY_CEILING to ${LEGACY_CEILING - 1}`)
  })

  it('a LEGACY row whose file cites a pattern record fails as stale', () => {
    const problems = staleLegacy([{ file: SURFACE_FILE, unit: 'ADR 0237 C-2' }], fixtures(SURFACE, RECORD))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain(`${SURFACE_FILE} cites a pattern record but still sits in LEGACY`)
  })

  it('a Differences row with no reason fails, so a word cannot hide there', () => {
    const record = RECORD.replace('| 6 | Signing in… | The button says what it is doing while the request runs | ADR 0236 |', '| 6 | Signing in… | | ADR 0236 |')
    const problems = recordedProblems(SURFACE_FILE, fixtures(SURFACE, record))
    expect(problems.some((problem) => problem.includes('has no reason'))).toBe(true)
    expect(problems.some((problem) => problem.includes('shows "Signing in…"'))).toBe(true)
  })
})

function readdirSyncSafe(dir: string): Dirent[] {
  try {
    return readdirSync(dir, { withFileTypes: true })
  } catch {
    return []
  }
}
