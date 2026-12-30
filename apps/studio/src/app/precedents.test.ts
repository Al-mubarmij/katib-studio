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
 * THE STUDIO'S MESSAGES (ADR 0237 C-4). Most messages are raised away from any surface, by
 * the provider, the editor and the sharing hooks, so a second check reads every file under
 * `apps/studio/src` but the tests: the strings passed to `infoNotice(`, `errorNotice(` and
 * `progressNotice(`; a message given as an object (to `showNotice(`, `setNotice(` or
 * `raiseBanner(`, or wherever an object says its `kind`, is built on a message call, or
 * carries an action): its `text` and its action's `label`; a name for a `const` in the same
 * file, and strings joined with `+`; and what each helper in MESSAGE_MAKERS returns or
 * carries (an act wrapped in `useCallback` is read as the function it wraps). Each must be in
 * the words of some pattern record under `reference/patterns/`: an Elements row, a Differences
 * row, or a row of a table headed "The studio's messages" (`notices-that-pass.md` has the
 * studio's own). Words from a helper the table does not name, or held in any other variable,
 * it cannot see; a helper the table names that is gone from its file fails, so the table
 * cannot go stale.
 *
 * WHERE A FAILURE IS SAID (ADR 0237 C-4). A row of "The studio's messages" whose Form begins
 * "inline" is a failure said beside the control that failed, never in a notice. So words
 * given to a notice fail when the only rows of that table that hold them are inline; and a
 * helper the table marks `form: 'inline'` gives the words such a line shows, which must be in
 * an inline row. A helper marked `form: 'either'` (the sharing client's sentences, which the
 * Share dialog says under its controls and the library's cards in a notice) is held only to
 * its words.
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
  // file head.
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
  // S-14: Version history in Google Docs' shape, from `version-history-in-a-document.md`: the
  // list in the dock's place, the picked version's page, File ▸ Version history ▸ Name current
  // version's window, and Last edit's clock in the corner, outside the suffix net.
  'pages/editor/VersionHistoryPanel.tsx',
  'pages/editor/VersionLens.tsx',
  'pages/editor/NameCurrentVersionWindow.tsx',
  'pages/editor/LastEditButton.tsx',
  // S-16: Share, from `the-share-dialog.md` and the request's and the transfer's records; and the
  // faces of who is here with following and the dot on Share, outside the suffix net.
  'pages/share/ShareWindow.tsx',
  // Which pages, and until when (C9-12, ADR 0259 point 10), from `some-pages-until-a-day.md`.
  'pages/share/limits.tsx',
  'pages/editor/PeopleHere.tsx',
  // S-12b: offline changes, the question on signing out with them and their list; and the
  // library's banner for them, outside the suffix net.
  'pages/share/OfflineChangesWindow.tsx',
  'pages/library/OfflineChangesBanner.tsx',
  // A count's page (ADR 0261), from `a-list-brought-in.md`, `one-example-at-a-time.md` and `a-number-and-its-pile.md`.
  'pages/editor/count/CountView.tsx',
  'pages/editor/count/ListPage.tsx',
  'pages/editor/count/AskPage.tsx',
  'pages/editor/count/EndPage.tsx',
  'pages/editor/count/Column.tsx',
  'pages/editor/count/SentenceFoot.tsx',
  'pages/editor/count/AddButton.tsx',
  'pages/editor/writeFromIt/WriteFromIt.tsx',
  'pages/editor/materials/ProofText.tsx',
  // The studio's one passing message, outside the suffix net, rebuilt by ADR 0237 C-4 from
  // `notices-that-pass.md`.
  'shared/NoticeToast.tsx',
  // Comments, rebuilt from `comments-in-a-document.md` (ADR 0237 C-4). The card beside its
  // words and in the Comments tab, outside the suffix net; the margin the cards stand in.
  'pages/editor/comments/CommentCard.tsx',
  'pages/editor/comments/CommentMargin.tsx',
  'pages/editor/comments/CommentComposer.tsx',
  'pages/editor/comments/CommentsTab.tsx',
  // S-17's suggestions, from `suggesting-edits.md`: a suggestion's card in the margin, and the
  // corner's mode button, its menu and the review box, outside the suffix net.
  'pages/editor/comments/SuggestionCard.tsx',
  'app/suggesting.tsx',
  // The comment's field with "@" for the project's people, from `mentioning-someone-without-access.md`.
  'pages/editor/MentionField.tsx',
  // A material, on its own page and in the pane beside the writing, rebuilt by ADR 0244
  // MB-1 from the pane's, the page's, the link's, the file row's and the splitter's
  // pattern records.
  'pages/editor/materials/MaterialReader.tsx',
  // Delete for good (C9-4, ADR 0259), from `deleting-a-material-for-good.md`.
  'pages/editor/materials/ForGoodWindow.tsx',
  // A spreadsheet and a recording somebody sent (C9-3, ADR 0259), from `a-table-read-and-filtered.md`
  // and `a-recording-played-from-its-transcript.md`.
  'pages/editor/materials/TablePage.tsx',
  'pages/editor/materials/ColumnValues.tsx',
  'pages/editor/materials/PhoneTable.tsx',
  'pages/editor/materials/RecordingPlayer.tsx',
  'pages/editor/materials/PlaySource.tsx',
  // The pane beside the writing, its list of every material and its empty state, outside
  // the suffix net (the owner's ruling of 2026-09-26, `a-materials-own-page.md`).
  'pages/editor/materials/ReadBesidePane.tsx',
  // What the reader fetches the first time words are selected in a source, outside the
  // suffix net: the acts at the words and the band a waiting link takes them in; and the
  // Insert button both it and the reader show.
  'pages/editor/materials/actsOnWords.tsx',
  'pages/editor/materials/InsertPassageButton.tsx',
  // A section's heading line on the page, from `a-section-heading-on-the-page.md` (ADR 0242
  // SX-1): its direction, the untitled placeholder and the tool row after the title.
  'pages/editor/canvas/headingLine.ts',
  // The phone and the tablet (ADR 0247 PH-1), each part outside the suffix net, from the
  // phone pattern records of the mobile grounding: the stack's top bar and its history, the
  // sheet and its grabber, a row's long press and swipe, the status readout; the library's
  // screen and rows, its create button and each screen's More; a window's pages; and the
  // editor's screens under 840.
  'shared/phone/TopBar.tsx',
  'shared/phone/historyStack.ts',
  'shared/phone/Sheet.tsx',
  'shared/phone/sheetDrag.tsx',
  'shared/phone/useLongPress.ts',
  'shared/phone/SwipeRow.tsx',
  'shared/phone/StatusReadout.tsx',
  'shared/windowPages.tsx',
  'pages/library/PhoneLibrary.tsx',
  // The Notebook (ADR 0262): its sidebar, and its screen on a phone.
  'pages/library/PhoneNotebook.tsx',
  'pages/library/PhoneNoteRow.tsx',
  'pages/library/PhoneNoteDays.tsx',
  'pages/editor/notes/ChooseDay.tsx',
  'pages/editor/notes/noteDay.tsx',
  'pages/editor/notes/NotebookSidebar.tsx',
  'pages/editor/notes/SeveralBar.tsx',
  'pages/editor/oldLines/Lines.tsx',
  'pages/editor/notes/MoveWindow.tsx',
  // Folders of pages and the filter over the tree, and a page in its other language (ADR 0259 point 12).
  'pages/editor/notes/useNoteFolders.tsx',
  'pages/editor/folders/folderParts.ts',
  'pages/editor/folders/FolderWindows.tsx',
  'pages/editor/folders/AskFolder.tsx',
  'pages/editor/folders/ChooseWindow.tsx',
  'pages/editor/folders/NameWindow.tsx',
  'pages/editor/folders/findPage.tsx',
  'pages/editor/otherLanguage/languageParts.tsx',
  'pages/editor/otherLanguage/PairRows.tsx',
  'pages/editor/otherLanguage/TwoPages.tsx',
  'pages/editor/notes/ReadSeveral.tsx',
  'pages/editor/typeViews/LineByLine.tsx',
  'pages/library/PhoneProjectRow.tsx',
  'pages/phone/CreateButton.tsx',
  'pages/phone/MoreButton.tsx',
  'pages/phone/editorScreens.tsx',
  // The phone's parts, built once (ADR 0247 P0; the phone design's Part 0 and Part 3), each
  // outside the suffix net: the alert, rows and the two list styles, the controls and the
  // segmented control, the search band, and the docked toolbar.
  'shared/phone/Alert.tsx',
  'shared/phone/rows.tsx',
  'shared/phone/controls.tsx',
  'pages/phone/SegmentedControl.tsx',
  'shared/phone/SearchBand.tsx',
  'shared/phone/DockedToolbar.tsx',
  // The New project window (ADR 0243; the owner's ruling of 2026-09-26), from the create
  // button's record, which holds Pages', Xcode's, Android Studio's and Final Cut's New Project.
  'pages/library/NewProjectWindow.tsx',
  // The second round (ADR 0259 point 13), and what went live against what was approved (point 3).
  'pages/library/DuplicateWindow.tsx',
  'pages/editor/cameFrom/FirstRow.tsx',
  'pages/editor/compare/LiveWords.tsx',
  // The Library on a phone (ADR 0247 P1A; the phone design's §4.3 and §4.4): the New project
  // window and Import older writing, each on the phone's window sheet, from the same records.
  'pages/library/PhoneNewProjectWindow.tsx',
  'pages/library/PhoneImportWindow.tsx',
  // The deliverables on a phone (ADR 0247 P3A; the phone design's §7.1, 7.2, 7.5–7.10), each
  // outside the suffix net, from `the-instruments-on-a-phone.md`: the screen's frame (its bar,
  // its More and the removal notice), the list and the caption, teaser and hand-off pages,
  // the shot list and a shot, the pronunciation list and a term, the languages and a language's
  // page, and the Shorts list and a Short.
  'pages/editor/deliverables/phoneInstrument.tsx',
  'pages/editor/deliverables/PhoneDeliverables.tsx',
  'pages/editor/deliverables/PhoneShotList.tsx',
  'pages/editor/deliverables/PhonePronunciation.tsx',
  'pages/editor/deliverables/PhoneTranslations.tsx',
  'pages/editor/deliverables/PhoneShorts.tsx',
  // Comments on a phone (ADR 0247 P2B; the phone design's §6.11, mocks 20, 21 and 22), outside
  // the suffix net, from `a-comment-on-a-phone.md` and the desk's `comments-in-a-document.md`:
  // the list, a thread and the box for a new comment, in one sheet.
  'pages/phone/commentsSheet.tsx',
  // Materials on a phone (ADR 0247 P2G; the phone design's §6.15 and §7.14, mocks 29, 61 to 64),
  // outside the suffix net, from `materials-on-a-phone.md` and the desk's material records: the
  // list, a material's page and its Sources and passages, and the sheet beside the writing.
  'pages/editor/materials/PhoneMaterials.tsx',
  // The Outline (ADR 0250, roadmap row 56): the Skim and Coverage lenses as one table with
  // columns, from `an-outline-with-columns.md` (Scrivener's Outliner, Final Draft's Navigator,
  // the W3C's sortable table).
  'pages/editor/OutlineView.tsx',
  // How a part of an episode is said and its length (ADR 0238, P-1b).
  'pages/editor/podcast/PartCard.tsx',
  // A podcast's Episodes (ADR 0238 P-1c), from `episodes-in-a-table.md`: the table, and, outside
  // the suffix net, a phone's screen of it and an episode's facts on each.
  'pages/editor/podcast/EpisodesView.tsx',
  'pages/editor/podcast/PhoneEpisodes.tsx',
  'pages/editor/podcast/EpisodeFacts.tsx',
  'pages/editor/podcast/PhoneEpisodeFacts.tsx',
  'pages/editor/typeViews/MenuButton.tsx',
  'pages/editor/typeViews/Picker.tsx',
  'pages/editor/podcast/TemplateRows.tsx',
  'pages/editor/podcast/PhoneTemplateRows.tsx',
  // What a sponsor's read must say, and the cue heard as a part starts (P-3a).
  'pages/editor/podcast/MustSayCard.tsx',
  'pages/editor/podcast/soundCue.tsx',
  // The show's questions beside an episode (P-2a), from `a-question-bank.md`, and the menu of the
  // pane's title that it shares with the materials.
  'pages/editor/podcast/QuestionsBeside.tsx',
  // A guest in an episode's rows, their page beside it and the sheet they are sent (P-2b), from
  // `a-guests-sheet.md`; and the pane the questions and a guest's page share.
  'pages/editor/typeViews/BesidePane.tsx',
  'pages/editor/podcast/GuestBeside.tsx',
  'pages/editor/podcast/GuestRow.tsx',
  'pages/editor/podcast/GuestSheet.tsx',
  'pages/editor/materials/PaneSwitch.tsx',
  // The run of show (P-3b), from `a-run-of-show.md`: the desk's table, a phone's sheet, the words
  // both have, and a part's place among those that go first.
  'pages/editor/podcast/RunOfShow.tsx',
  'pages/editor/podcast/PhoneRunOfShow.tsx',
  'pages/editor/podcast/useRun.ts',
  'pages/editor/podcast/CutPlaceRow.tsx',
  // A set of jokes (SU-2, ADR 0262), from `a-set-against-its-minutes.md` and `a-set-on-stage.md`.
  'pages/editor/sets/SetView.tsx',
  'pages/editor/sets/PhoneSet.tsx',
  'pages/editor/sets/SetSidebar.tsx',
  'pages/editor/sets/OnStage.tsx',
  'pages/editor/jokes/CallsCard.tsx',
  // A joke in two languages (SU-4, ADR 0262), from `a-joke-in-two-languages.md`.
  'pages/editor/jokes/OtherLanguageCard.tsx',
  'pages/editor/jokes/JokeBeside.tsx',
  // A gig (SU-3, ADR 0262), from `a-gig-and-what-came-of-it.md`.
  'pages/editor/gigs/GigView.tsx',
  'pages/editor/gigs/PhoneGig.tsx',
  'pages/editor/gigs/NewLines.tsx',
  'pages/editor/gigs/NightsCard.tsx',
  'pages/editor/gigs/SamePlace.tsx',
  'pages/editor/sets/NextGig.tsx',
  // Find in project (C10-6, ADR 0258), from `words-found-across-the-project.md` (Scrivener's Project
  // Search, Visual Studio Code's replace across files): the desk's list, a phone's screen and its sheet.
  'pages/editor/find/FindView.tsx',
  'pages/editor/find/PhoneFind.tsx',
  'pages/editor/find/PlaceRowView.tsx',
  // What a change passed over, words with a last day, and a page that went out (C9-8, ADR 0259 point 8), from
  // `what-a-change-passed-over.md`, `words-with-a-last-day.md` and `an-email-that-was-sent.md`.
  'pages/editor/find/NotChanged.tsx',
  'pages/editor/terms/NotRenamed.tsx',
  'pages/editor/until/UntilControl.tsx',
  'pages/editor/until/UntilWindow.tsx',
  'pages/editor/until/UntilCard.tsx',
  'pages/editor/catchUp/HeldLines.tsx',
  'pages/editor/went/WentFacts.tsx',
  // A Campaign's month of posts (ADR 0258), from `a-month-of-posts.md`: the desk's and a phone's, a
  // post's facts on each, moving one by hand and by the device's date picker, and starting one.
  'pages/editor/calendar/CalendarView.tsx',
  'pages/editor/calendar/DeskCalendar.tsx',
  'pages/editor/calendar/PhoneCalendar.tsx',
  'pages/editor/calendar/PostFacts.tsx',
  'pages/editor/calendar/PhonePostFacts.tsx',
  'pages/editor/calendar/DayField.tsx',
  'pages/editor/calendar/dayDrag.ts',
  'pages/editor/calendar/StartPostRow.tsx',
  // The month one post under another, and one idea on several platforms (C10-9, ADR 0258), from
  // `a-month-in-its-feed.md` and `one-idea-on-several-platforms.md`.
  'pages/editor/calendar/MonthFeed.tsx',
  'pages/editor/calendar/SameIdea.tsx',
  'pages/editor/calendar/IdeaFacts.tsx',
  'pages/editor/calendar/WholePost.tsx',
  // The accounts' bios and the day one changes (C10-9b, ADR 0258), from `a-bio-and-the-day-it-changes.md`.
  'pages/editor/calendar/BioFacts.tsx',
  'pages/editor/calendar/ProfilePane.tsx',
  // Which replies go on their page (C10-9c, ADR 0258), from `replies-ready-to-send.md`.
  'pages/editor/calendar/RepliesChoices.tsx',
  // Which creator's page goes (C10-9d, ADR 0258), from `a-page-for-a-creator.md`.
  'pages/editor/calendar/CreatorChoices.tsx',
  // What goes on a sheet to post from (C10-7, ADR 0258), from `a-sheet-to-post-from.md`.
  'pages/editor/calendar/SheetChoices.tsx',
  // An episode's chapters (P-4a), from `chapters.md`: the desk's table, a time typed in it, its
  // facts, its two windows, the phone's screens and the words they share.
  'pages/editor/podcast/ChaptersView.tsx',
  'pages/editor/podcast/TypedTime.tsx',
  'pages/editor/podcast/ChapterFacts.tsx',
  'pages/editor/podcast/ChapterWindows.tsx',
  'pages/editor/podcast/PhoneChapters.tsx',
  'pages/editor/podcast/useChapters.ts',
  // The studio's windows on a phone (ADR 0247 P1E; the phone design's Part 8), each its own
  // form fetched only there, from the same records: Preferences' categories, Studio help's
  // pages and the account's rows, each pushing its pages inside the window sheet.
  'pages/preferences/PhonePreferencesWindow.tsx',
  'pages/help/PhoneHelpWindow.tsx',
  'pages/account/PhoneAccountWindow.tsx',
  // The Outline on a phone (ADR 0247 P2A; the phone design's §6.10), outside the suffix net,
  // from the long document's record and the touch reorder's record.
  'pages/editor/OutlineSheet.tsx',
  // The same project open twice (T0, ADR 0256), outside the suffix net: the second tab's
  // notice and the question a Save over newer work asks, from `a-project-open-in-two-tabs.md`.
  'features/session/sameProjectTwice.tsx',
  // Send a page (ADR 0235 L-2), opened from Hand off, from `sending-a-page-for-comments.md`
  // (Dropbox Transfer's create and its Sent tab, Frame.io's Shares).
  'pages/editor/publish/SendPageWindow.tsx',
  // Approve and Request a change (C9-5, ADR 0259), outside the suffix net but for the window, from
  // `an-approval.md` (Google Drive's approvals, Figma's Changed and Compare changes, GitHub's
  // Request changes): the window, the card and the lines of who answered, the foot of a phone's
  // page, a picture's, and the pages chosen for one link.
  'pages/editor/answers/RequestChangeWindow.tsx',
  'pages/editor/answers/AnswersCard.tsx',
  'pages/editor/answers/AnsweredBy.tsx',
  'pages/editor/answers/AnswersOver.tsx',
  'pages/editor/answers/PictureAnswers.tsx',
  'pages/editor/answers/SectionAnswers.tsx',
  'pages/editor/answers/SendPages.tsx',
  // Catch up and the line that asks (C9-7, ADR 0259 point 7), from `ask-and-catch-up.md` (Word's
  // Catch up, Procore's questions, Docs' assigned comments): the list, a line's facts, a phone's
  // first lines, the fields For and By, and what is still open before a hand-off.
  'pages/editor/catchUp/CatchUpView.tsx',
  'pages/editor/catchUp/CatchUpFacts.tsx',
  'pages/editor/catchUp/CatchUpTop.tsx',
  'pages/editor/catchUp/AskFields.tsx',
  // Facts (C9-6, ADR 0259 point 5), from `a-fact-and-its-places.md` (Veeva's claims and Where Used, a name's
  // own page): the list and a fact's page, its cards, a phone's screens, the facts sent on a link, the card in
  // Properties, and the acts over words selected in a source.
  'pages/editor/facts/FactsView.tsx',
  'pages/editor/facts/FactFacts.tsx',
  'pages/editor/facts/PhoneFacts.tsx',
  'pages/editor/facts/FactsChoices.tsx',
  'pages/editor/facts/SaidHereCard.tsx',
  'pages/editor/facts/OnSourceWords.tsx',
  // The folder that goes out (C9-11, ADR 0259 point 9), from `what-changed-since.md` (Figma's Compare changes):
  // whom it is for, what changed since, and what is kept of it, for the desk's Hand off and a phone's.
  'pages/editor/publish/Handing.tsx',
  // Ads, and the sheet that came back (C9-11, ADR 0259 point 9), from `an-ad-sheet-out-and-back.md` (Google Ads
  // Editor's import, its Keep and Reject): the list, an ad's facts, the sheet read over the list, a phone's screens.
  'pages/editor/ads/AdsView.tsx',
  'pages/editor/ads/AdFacts.tsx',
  'pages/editor/ads/SheetBack.tsx',
  'pages/editor/ads/PhoneAds.tsx',
  // A page in a search and as a shared link (C9-14, ADR 0259 point 11), from `a-page-in-a-search-and-as-a-link.md`
  // (Yoast's search and social previews, Shopify's search engine listing).
  'pages/editor/sent/LinkPane.tsx',
  'pages/editor/sent/LinkPreview.tsx',
  // Must say, and who owes each line (C9-6, ADR 0259 point 6), from `a-line-and-the-pieces-that-owe-it.md`.
  'pages/editor/brief/MustSayLines.tsx',
  'pages/editor/brief/PhoneMustSay.tsx',
  'pages/editor/brief/OwedBy.tsx',
  // A name's own page and its places (VD-2, ADR 0257), outside the suffix net, from
  // `a-names-own-page.md` (Notion's row opened as a page, Obsidian's aliases and mentions): the
  // desk's page, and the parts of it a phone's record of the name holds.
  'pages/editor/terms/TermPage.tsx',
  'pages/editor/terms/PhoneTermPlaces.tsx',
  // Two names made one, and a spelling split out (VD-3, ADR 0257), from `two-names-into-one.md`
  // (Logseq's rename onto a page that exists, MusicBrainz's split), for the desk and a phone.
  'pages/editor/terms/termActs.tsx',
  // One name in two forms, and the pass over every word (VD-4, ADR 0257), outside the suffix
  // net, from `one-name-in-two-forms.md` (PerfectIt's "Abbreviations in Two Forms", with Google
  // Docs' Change and Change all): a row of the desk's Findings.
  'pages/editor/NameForms.tsx',
  // Read Aloud (VD-7, ADR 0257), from `hearing-the-writing-read-aloud.md` (Word's Read Aloud on
  // the desk and on a phone): the desk's controls over the page, and the phone's at its foot.
  'pages/editor/readAloud/ReadAloudBar.tsx',
  'pages/phone/phoneReadAloud.tsx',
  // Rehearse timings and Your read (VD-8, ADR 0257), from `timing-a-rehearsal.md` (PowerPoint's
  // Rehearse Timings on the studio's Teleprompter): the desk's controls and the phone's, and the
  // kept read in the Inspector and in a phone's Properties.
  'pages/editor/rehearsal/RehearsalBar.tsx',
  'pages/phone/phoneRehearsal.tsx',
  'pages/editor/rehearsal/YourRead.tsx',
  'pages/phone/phoneYourRead.tsx',
  // Record the read (VD-9, ADR 0257), from `recording-a-read.md` (PowerPoint's Record Slide Show on
  // the same rehearsal): the recorder's count, and the recording heard back from a section's facts.
  'pages/editor/rehearsal/Recording.tsx',
  'pages/editor/rehearsal/KeptRecording.tsx',
  'pages/phone/phoneKeptRecording.tsx',
  // The hook's takes in Packaging (VD-12, ADR 0257), from `a-set-of-candidates-to-test.md` (YouTube's
  // intro and its A/B test), outside the suffix net: the desk's group, and the time and way back both
  // screens show.
  'pages/editor/packaging/HookTakes.tsx',
  // Who speaks a shot row (VD-13, ADR 0257), from `who-speaks-a-line.md` (Final Draft's names as one
  // is typed, Descript's New speaker and rename), outside the suffix net: the desk's field and the
  // screens a phone's Speaker row opens.
  'pages/editor/deliverables/SpeakerField.tsx',
  'pages/editor/deliverables/phoneSpeaker.tsx',
  // The dubbing script (VD-14, ADR 0257), from `a-dubbing-script.md` (Netflix's dubbing script, a row
  // for each person's words), outside the suffix net on a phone: the desk's table, and the list and
  // the event a phone has.
  'pages/editor/deliverables/DubbingScriptView.tsx',
  // Copying rules from another project (VD-17, ADR 0257), from `words-to-check.md` (Google Slides'
  // Import slides, Word's Organizer), outside the suffix net: the desk's window and a phone's sheet.
  'pages/editor/CopyRules.tsx',
  'pages/phone/PhoneCopyRules.tsx',
  // The prep sheet (VD-20, ADR 0257), from `a-prep-sheet.md` (Zotero's report of a collection, with
  // Obsidian's unlinked mentions under a name the writer ticks).
  'pages/editor/brief/PrepSheetView.tsx',
  'pages/editor/deliverables/PhoneDubbingScript.tsx',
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
  // S-12 rebuilt the library's shared cards (`SharedProjectCard.tsx`) and the Trash's rows
  // (`TrashCard.tsx`) from their records; the launcher's and the Trash page's own chrome (New
  // project, the imports, search, the way back, the empty state) is not yet recorded.
  { file: 'pages/library/LibraryPage.tsx', unit: NOT_YET },
  { file: 'pages/library/TrashPage.tsx', unit: NOT_YET },
  // The editor's shell. S-13 and S-16 took its shared-project parts out to files of their own
  // (the faces, following and the dot in `PeopleHere.tsx`, the request in `NoAccessWindow.tsx`),
  // each from its records, and S-16 took the tree's faces away; the shell's own chrome is not
  // yet recorded.
  { file: 'pages/editor/EditorPage.tsx', unit: NOT_YET },
  // Every other surface in the census on 2026-09-24.
  { file: 'pages/editor/deliverables/DeliverablesView.tsx', unit: NOT_YET },
  { file: 'pages/editor/terms/TermsView.tsx', unit: NOT_YET },
  { file: 'pages/editor/keywords/KeywordBoardView.tsx', unit: NOT_YET },
  { file: 'pages/editor/PreviewLens.tsx', unit: NOT_YET },
  { file: 'pages/editor/TeleprompterLens.tsx', unit: NOT_YET },
  { file: 'pages/editor/packaging/PackagingView.tsx', unit: NOT_YET },
  { file: 'pages/editor/publish/PublishView.tsx', unit: NOT_YET },
  { file: 'pages/editor/RhythmTab.tsx', unit: NOT_YET },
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
 * account corner); 40 once S-12 rebuilt "You need access" from `access-ended.md`; 38 after
 * C-4's comments; 37 once ADR 0244 MB-1 rebuilt the material reader from its records; 35 once
 * ADR 0250 put the Skim and Coverage lenses into one Outline, recorded in
 * `an-outline-with-columns.md`; 33 once ADR 0236 S-14 rebuilt Version history and its page from
 * `version-history-in-a-document.md`; 32 once S-16 rebuilt Share from `the-share-dialog.md`; 31 once ClipsTab, a surface nothing opened, was deleted. It is lowered by one for each row a commit takes out, and
 * never raised.
 * LEGACY must be exactly this long: a longer list fails, and so does a shorter one until the
 * ceiling comes down to meet it, so the room a row leaves cannot be filled again.
 */
const LEGACY_CEILING = 31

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

/**
 * Whether a head fact is filled. Its value is the rest of its own line, or, when that line
 * is empty, the nested list under it (records with many sources write them one to a
 * line). A nested list that is empty, or holds only the template's `[hint]`, is unfilled.
 */
function headFactFilled(markdown: string, fact: string): boolean {
  const lines = markdown.split('\n')
  const head = new RegExp(`^(\\s*)[-*]\\s+\\*\\*${fact}:\\*\\*(.*)$`)
  const at = lines.findIndex((line) => head.test(line))
  if (at < 0) return false
  const [, indent = '', value = ''] = head.exec(lines[at]!)!
  if (!unfilled(value)) return true
  const nested: string[] = []
  for (const line of lines.slice(at + 1)) {
    const item = /^(\s*)[-*]\s+(.*)$/.exec(line)
    if (!item || item[1]!.length <= indent.length) break
    nested.push(item[2]!)
  }
  return nested.some((item) => !unfilled(item))
}

function parseRecord(markdown: string): PatternRecord {
  const missing = HEAD_FACTS.filter((fact) => !headFactFilled(markdown, fact))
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

// ── The studio's messages, each from a record (ADR 0237 C-4) ─────────────────────────

/** The calls whose string arguments are a message's words. */
const MESSAGE_CALLS = new Set(['infoNotice', 'errorNotice', 'progressNotice'])

/** The calls that take a message as an object, whose `text` and action `label` are words. */
const MESSAGE_SLOTS = new Set(['showNotice', 'setNotice', 'raiseBanner'])

/**
 * The helpers that build a message's words away from the call that shows it. Each names a
 * file and a function, a constant or an object property there; every string it can return
 * or hold is read as a message. A row that says `reads: 'last argument'` names a function
 * whose calls carry the words as their last argument instead. A row whose name is no
 * longer in its file fails, so the table cannot go stale.
 */
interface MessageMaker {
  file: string
  name: string
  reads?: 'last argument'
  /** Where its words are said: in a notice (the default), beside what failed, or either. */
  form?: 'inline' | 'either'
}

const MESSAGE_MAKERS: readonly MessageMaker[] = [
  { file: 'features/sharing/refusals.ts', name: 'refusalText' },
  { file: 'features/session/StudioProvider.tsx', name: 'quotaExceededMessage' },
  // The failures ADR 0237 C-4 moved beside what failed: the rename across the job's two
  // sentences, the search's status line, Version history's restore, the Cuts tray's Restore,
  // a finding's fix or Ignore, and the copy, create and delete of a link in their windows.
  { file: 'features/session/StudioProvider.tsx', name: 'failure', form: 'inline' },
  { file: 'features/session/StudioProvider.tsx', name: 'SEARCH_FAILED', form: 'inline' },
  { file: 'features/session/StudioProvider.tsx', name: 'restoreDocumentWithCuts', form: 'inline' },
  { file: 'features/session/StudioProvider.tsx', name: 'restoreCut', form: 'inline' },
  { file: 'shared/commandFacts.ts', name: 'FINDING_MOVED_ON', form: 'inline' },
  { file: 'pages/share/ShareWindow.tsx', name: 'NOT_COPIED', form: 'inline' },
  { file: 'pages/editor/publish/SendPageWindow.tsx', name: 'NOT_COPIED', form: 'inline' },
  { file: 'pages/editor/publish/SendPageWindow.tsx', name: 'NOT_CREATED', form: 'inline' },
  { file: 'pages/editor/publish/SendPageWindow.tsx', name: 'NOT_DELETED', form: 'inline' },
  { file: 'pages/editor/publish/SendPageWindow.tsx', name: 'NOT_UPDATED', form: 'inline' },
  { file: 'pages/editor/podcast/show.ts', name: 'NOT_READY', form: 'inline' },
  { file: 'pages/editor/podcast/useChapters.ts', name: 'NEEDS_TITLE', form: 'inline' },
  { file: 'pages/editor/podcast/useChapters.ts', name: 'TYPE_A_TIME', form: 'inline' },
  { file: 'pages/editor/podcast/useChapters.ts', name: 'NOT_COPIED', form: 'inline' },
  { file: 'pages/editor/podcast/useChapters.ts', name: 'startsLate', form: 'inline' },
  { file: 'pages/editor/podcast/useChapters.ts', name: 'BEFORE_LAST', form: 'inline' },
  { file: 'pages/editor/podcast/ChapterWindows.tsx', name: 'NO_TIMES', form: 'inline' },
  { file: 'features/session/detachedRecords.ts', name: 'newlyDetachedMessage' },
  { file: 'shared/persistence/takesStore.ts', name: 'lostTakesMessage' },
  { file: 'shared/commandFacts.ts', name: 'arabicOperationDone' },
  { file: 'shared/commandFacts.ts', name: 'arabicOperationFoundNothing' },
  { file: 'shared/commandFacts.ts', name: 'addedToTerms' },
  { file: 'shared/commandFacts.ts', name: 'alreadyInTerms' },
  { file: 'features/sharing/sharingClient.ts', name: 'message', form: 'either' },
  { file: 'features/sharing/sharingClient.ts', name: 'change', reads: 'last argument', form: 'either' },
]

/** Every `const` in a file that holds an expression, by its name, wherever it is declared. */
function constantsIn(tree: ts.SourceFile): Map<string, ts.Expression[]> {
  const found = new Map<string, ts.Expression[]>()
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      ts.isVariableDeclarationList(node.parent) &&
      (node.parent.flags & ts.NodeFlags.Const) !== 0
    )
      found.set(node.name.text, [...(found.get(node.name.text) ?? []), node.initializer])
    ts.forEachChild(node, visit)
  }
  visit(tree)
  return found
}

/** What a function gives back: its expression body, or each `return` outside the functions inside it. */
function returnsOf(body: ts.ConciseBody): ts.Expression[] {
  if (!ts.isBlock(body)) return [body]
  const found: ts.Expression[] = []
  const visit = (node: ts.Node) => {
    if (ts.isFunctionLike(node)) return
    if (ts.isReturnStatement(node) && node.expression) found.push(node.expression)
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(body, visit)
  return found
}

/** A message's words: `variantsOf`, reading also a name for a `const` in the same file, a
 *  `+` of strings, and the body of an arrow that gives the words. */
function wordsOf(expression: ts.Expression, constants: Map<string, ts.Expression[]>, seen: ReadonlySet<string> = new Set()): Part[][] {
  if (ts.isIdentifier(expression)) {
    const held = constants.get(expression.text)
    if (!held || seen.has(expression.text)) return [[null]]
    const next = new Set(seen).add(expression.text)
    return held.flatMap((initializer) => wordsOf(initializer, constants, next))
  }
  if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) return wordsOf(expression.expression, constants, seen)
  if (ts.isConditionalExpression(expression))
    return [...wordsOf(expression.whenTrue, constants, seen), ...wordsOf(expression.whenFalse, constants, seen)]
  if (ts.isArrowFunction(expression) || ts.isFunctionExpression(expression))
    return returnsOf(expression.body).flatMap((given) => wordsOf(given, constants, seen))
  // An act the provider keeps in `useCallback` is the function it wraps.
  if (ts.isCallExpression(expression) && ts.isIdentifier(expression.expression) && expression.expression.text === 'useCallback' && expression.arguments[0])
    return wordsOf(expression.arguments[0], constants, seen)
  if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const left = wordsOf(expression.left, constants, seen)
    const right = wordsOf(expression.right, constants, seen)
    if (left.length * right.length > MOST_VARIANTS) return [[null]]
    return left.flatMap((start) => right.map((end) => [...start, ...end]))
  }
  return variantsOf(expression)
}

const nameOf = (name: ts.PropertyName | ts.BindingName): string =>
  ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : ''

/** The words in a message given as an object: its `text`, and its action's `label`. */
function wordsInMessageObject(object: ts.ObjectLiteralExpression): ts.Expression[] {
  const found: ts.Expression[] = []
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property)) continue
    const name = nameOf(property.name)
    if (name === 'text') found.push(property.initializer)
    if (name === 'action' && ts.isObjectLiteralExpression(property.initializer))
      for (const inner of property.initializer.properties)
        if (ts.isPropertyAssignment(inner) && nameOf(inner.name) === 'label') found.push(inner.initializer)
  }
  return found
}

/** An object that is a message wherever it stands: it says its kind, or it is built on a
 *  message call, or it carries an action with a label and a run. */
function isMessageObject(object: ts.ObjectLiteralExpression): boolean {
  return object.properties.some((property) => {
    if (ts.isSpreadAssignment(property))
      return ts.isCallExpression(property.expression) && ts.isIdentifier(property.expression.expression) && MESSAGE_CALLS.has(property.expression.expression.text)
    if (!ts.isPropertyAssignment(property)) return false
    const name = nameOf(property.name)
    if (name === 'kind') return ts.isStringLiteral(property.initializer) && ['info', 'error'].includes(property.initializer.text)
    if (name === 'action' && ts.isObjectLiteralExpression(property.initializer)) {
      const inner = property.initializer.properties.map((one) => (one.name ? nameOf(one.name) : ''))
      return inner.includes('label') && inner.includes('run')
    }
    return false
  })
}

/** A message's words, and where the code says them: in a notice, beside what failed, or either. */
type Said = Shown & { form: 'notice' | 'inline' | 'either' }

/** Every message a source file says, as `visibleText` gives a surface's words. */
function messagesIn(source: string, fileName: string, makers: readonly MessageMaker[] = []): { found: Said[]; missingMakers: string[] } {
  const tree = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const constants = constantsIn(tree)
  const found = new Map<string, Said>()
  const lineAt = (position: number) => tree.getLineAndCharacterOfPosition(position).line + 1
  const formOf = (name: string): Said['form'] => makers.find((row) => row.name === name)?.form ?? 'notice'
  const read = (expression: ts.Expression, form: Said['form'] = 'notice') => {
    for (const parts of wordsOf(expression, constants)) {
      const piece = toShown(parts, lineAt(expression.getStart(tree)))
      if (piece) found.set(`${piece.line}\u0001${piece.text}\u0001${form}`, { ...piece, form })
    }
  }
  const madeHere = new Set<string>()
  const returning = makers.filter((row) => row.reads === undefined).map((row) => row.name)
  const carrying = makers.filter((row) => row.reads === 'last argument').map((row) => row.name)
  const walk = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      if (MESSAGE_CALLS.has(node.expression.text)) node.arguments.forEach((argument) => read(argument))
      const last = node.arguments[node.arguments.length - 1]
      if (carrying.includes(node.expression.text) && last) {
        madeHere.add(node.expression.text)
        read(last, formOf(node.expression.text))
      }
      if (MESSAGE_SLOTS.has(node.expression.text))
        for (const argument of node.arguments) if (ts.isObjectLiteralExpression(argument)) wordsInMessageObject(argument).forEach((words) => read(words))
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && MESSAGE_SLOTS.has(node.expression.name.text))
      for (const argument of node.arguments) if (ts.isObjectLiteralExpression(argument)) wordsInMessageObject(argument).forEach((words) => read(words))
    if (ts.isObjectLiteralExpression(node) && isMessageObject(node)) wordsInMessageObject(node).forEach((words) => read(words))
    const named = ts.isFunctionDeclaration(node) && node.name ? node.name.text : ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node) ? nameOf(node.name) : ''
    if (named && returning.includes(named)) {
      madeHere.add(named)
      const form = formOf(named)
      if (ts.isFunctionDeclaration(node) && node.body) returnsOf(node.body).forEach((given) => read(given, form))
      else if ((ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node)) && node.initializer) read(node.initializer, form)
    }
    ts.forEachChild(node, walk)
  }
  walk(tree)
  return { found: [...found.values()].sort((a, b) => a.line - b.line), missingMakers: makers.map((row) => row.name).filter((name) => !madeHere.has(name)) }
}

/** Every text some pattern record gives (its Elements, its Differences and its table of the
 *  studio's messages), with the rows of that table split by their Form: said beside what
 *  failed ("inline…"), or in a notice. */
function recordedWords(markdown: string): { all: string[]; inline: string[]; notice: string[] } {
  const messages = tableUnder(markdown, "The studio's messages")
  const at = messages ? messages.columns.indexOf('words') : -1
  const formAt = messages ? messages.columns.indexOf('form') : -1
  const rows = messages && at >= 0 ? messages.rows.map((row) => ({ text: collapse(row[at] ?? ''), inline: /^inline\b/i.test((row[formAt] ?? '').trim()) })) : []
  const listed = rows.filter((row) => row.text !== '' && row.text !== '—')
  return {
    all: [...parseRecord(markdown).words, ...listed.map((row) => row.text)],
    inline: listed.filter((row) => row.inline).map((row) => row.text),
    notice: listed.filter((row) => !row.inline).map((row) => row.text),
  }
}

/** Every message in the given sources that no record holds, or holds in another place;
 *  empty when each is recorded where it is said. */
function messageProblems(sources: ReadonlyMap<string, string>, records: readonly string[], makers: readonly MessageMaker[]): string[] {
  const recorded = records.map(recordedWords)
  const words = recorded.flatMap((one) => one.all)
  const inline = recorded.flatMap((one) => one.inline)
  const notice = recorded.flatMap((one) => one.notice)
  const problems: string[] = []
  for (const row of makers)
    if (!sources.has(row.file)) problems.push(`MESSAGE_MAKERS names ${row.file}, which does not exist`)
  for (const [file, source] of sources) {
    const { found, missingMakers } = messagesIn(source, file, makers.filter((row) => row.file === file))
    for (const name of missingMakers) problems.push(`MESSAGE_MAKERS names ${name} in ${file}, which is not there: take its row out`)
    for (const piece of found) {
      const holds = (list: readonly string[]) => list.some((text) => piece.pattern.test(text))
      if (!holds(words))
        problems.push(
          `${file}:${piece.line} says "${piece.text}", which no pattern record holds. Record its words in "The studio's messages" of reference/patterns/notices-that-pass.md, or in the record of the act that raises it, with each value as a [bracketed] part (ADR 0237 C-4)`,
        )
      else if (piece.form === 'notice' && holds(inline) && !holds(notice))
        problems.push(
          `${file}:${piece.line} says "${piece.text}" in a notice, but "The studio's messages" records it beside what failed (its Form is inline). Say it under the control it was made with, or record the notice too, with its own act (ADR 0237 C-4)`,
        )
      else if (piece.form === 'inline' && !holds(inline))
        problems.push(
          `${file}:${piece.line} gives "${piece.text}" for a line beside what failed, but no row of "The studio's messages" records it there. Give it a row whose Form begins "inline", naming where it shows (ADR 0237 C-4)`,
        )
    }
  }
  return problems
}

/** Every source file under `apps/studio/src`, tests left out, by its path there. */
function studioSources(): Map<string, string> {
  const found = new Map<string, string>()
  const walk = (dir: string) => {
    for (const entry of readdirSyncSafe(join(STUDIO_SRC, dir))) {
      const rel = dir === '' ? entry.name : `${dir}/${entry.name}`
      if (entry.isDirectory()) walk(rel)
      else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts'))
        found.set(rel, readFileSync(join(STUDIO_SRC, rel), 'utf8'))
    }
  }
  walk('')
  return found
}

/** Every pattern record on disk, the templates left out. */
function patternRecords(): string[] {
  const found: string[] = []
  const walk = (dir: string) => {
    for (const entry of readdirSyncSafe(dir)) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.md') && entry.name !== 'TEMPLATE.md') found.push(readFileSync(full, 'utf8'))
    }
  }
  walk(join(REPO_ROOT, 'docs/studio/reference/patterns'))
  return found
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

  it('a head fact written as a nested list, one source to a line, is filled', () => {
    const nested = RECORD.replace(
      '- **Sources:** https://example.com/patterns/sign-in\n',
      '- **Sources:**\n  - Example, Sign in, https://example.com/patterns/sign-in\n  - Example, Codes, https://example.com/patterns/codes\n',
    )
    expect(recordedProblems(SURFACE_FILE, fixtures(SURFACE, nested))).toEqual([])
  })

  it('break 2b: an empty nested list, or one holding only the template\'s hint, stays unfilled', () => {
    const empty = RECORD.replace('- **Sources:** https://example.com/patterns/sign-in\n', '- **Sources:**\n- **Other:** a fact of its own\n')
    expect(recordedProblems(SURFACE_FILE, fixtures(SURFACE, empty))).toEqual([
      `${RECORD_FILE} has no Sources in its head: a pattern record states the pattern, its sources with their addresses, and the date (ADR 0237)`,
    ])
    const hint = RECORD.replace(
      '- **Sources:** https://example.com/patterns/sign-in\n',
      '- **Sources:**\n  - [each source\'s name and address]\n',
    )
    expect(recordedProblems(SURFACE_FILE, fixtures(SURFACE, hint))[0]).toContain('has no Sources in its head')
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

describe("the studio's messages come from a record (ADR 0237 C-4)", () => {
  it('every message the studio says, anywhere under apps/studio/src, is in a pattern record', () => {
    expect(messageProblems(studioSources(), patternRecords(), MESSAGE_MAKERS)).toEqual([])
  })
})

describe("the messages guard fails where it should (ADR 0237 C-4, proved by breaking)", () => {
  const FILE = 'features/fixture/fixtureActs.ts'
  const MAKERS: readonly MessageMaker[] = [
    { file: FILE, name: 'countMoved' },
    { file: FILE, name: 'send', reads: 'last argument' },
    { file: FILE, name: 'restoreFixture', form: 'inline' },
  ]

  const SOURCE = `const FULL = 'Sorry, the fixture store is full, ' + 'so nothing was kept.'
export function moveToTrash(title: string) {
  setNotice({ ...infoNotice(\`Moved "\${title}" to Trash\`), action: { label: 'Undo', run: () => undefined } })
}
export function save(failed: boolean) {
  if (failed) raiseBanner('save', { ...errorNotice(FULL), action: { label: 'Try again', run: () => undefined } })
  else studio.showNotice({ kind: 'info', text: 'Line saved.' })
}
export function countMoved(count: number): string {
  return count === 1 ? 'One fixture moved.' : \`\${count} fixtures moved.\`
}
export function leave() {
  return send('POST', '/leave', 'You could not leave the fixture.')
}
const restoreFixture = useCallback((id: string): string | null => {
  if (id === '') return 'This fixture was not restored.'
  return null
}, [])
`

  const RECORD = `# The fixture's messages

- **Pattern:** A fixture
- **Sources:** https://example.com/patterns/messages
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Undo | Takes the act back |
| 2 | button | Try again | Runs it again |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| Moved "[title]" to Trash | toast with Undo | Move to Trash | fixture |
| Sorry, the fixture store is full, so nothing was kept. | banner with Try again | Save | fixture |
| Line saved. | toast | Save | fixture |
| One fixture moved. | toast | Move | fixture |
| [n] fixtures moved. | toast | Move | fixture |
| You could not leave the fixture. | stays | Leave | fixture |
| This fixture was not restored. | inline, under the fixture's row | Restore | fixture |
`

  const run = (source: string, record = RECORD, makers = MAKERS) => messageProblems(new Map([[FILE, source]]), [record], makers)

  it('reads a call, an object, a joined constant, a helper and a carried argument, each against its recorded words', () => {
    expect(messagesIn(SOURCE, FILE, MAKERS).found.map((piece) => `${piece.line} ${piece.text}`).sort()).toEqual([
      '10 One fixture moved.',
      '10 […] fixtures moved.',
      '13 You could not leave the fixture.',
      '15 This fixture was not restored.',
      '3 Moved "[…]" to Trash',
      '3 Undo',
      '6 Sorry, the fixture store is full, so nothing was kept.',
      '6 Try again',
      '7 Line saved.',
    ])
    expect(run(SOURCE)).toEqual([])
  })

  it('break 1: a message whose words are in no record fails, naming the file, the line and the words', () => {
    const problems = run(SOURCE.replace("text: 'Line saved.'", "text: 'Line kept for later.'"))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain(`${FILE}:7 says "Line kept for later."`)
  })

  it('break 2: an action whose label is in no record fails', () => {
    const problems = run(SOURCE.replace("label: 'Undo'", "label: 'Put it back'"))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('says "Put it back"')
  })

  it('break 3: words a helper returns, or carries to its call, fail when no record holds them', () => {
    expect(run(SOURCE.replace("'One fixture moved.'", "'A fixture moved.'"))[0]).toContain('says "A fixture moved."')
    expect(run(SOURCE.replace("'You could not leave the fixture.'", "'Leaving failed.'"))[0]).toContain('says "Leaving failed."')
  })

  it('break 5: words recorded beside what failed fail when a notice says them', () => {
    const problems = run(SOURCE.replace("text: 'Line saved.'", "text: 'This fixture was not restored.'"))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain(`${FILE}:7 says "This fixture was not restored." in a notice`)
  })

  it('break 6: a line beside what failed fails when its words are recorded only as a notice', () => {
    const problems = run(SOURCE, RECORD.replace("| inline, under the fixture's row |", '| stays |'))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('gives "This fixture was not restored." for a line beside what failed')
  })

  it('break 4: a helper the table names that is no longer in its file fails, so the table cannot go stale', () => {
    expect(run(SOURCE, RECORD, [...MAKERS, { file: FILE, name: 'gone' }])).toEqual([
      `MESSAGE_MAKERS names gone in ${FILE}, which is not there: take its row out`,
    ])
  })
})

function readdirSyncSafe(dir: string): Dirent[] {
  try {
    return readdirSync(dir, { withFileTypes: true })
  } catch {
    return []
  }
}
