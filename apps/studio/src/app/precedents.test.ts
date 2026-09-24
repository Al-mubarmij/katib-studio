import { existsSync, readFileSync, readdirSync, type Dirent } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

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

/**
 * Surfaces whose form has been checked against a named precedent. Each file's leading
 * comment must carry the `Precedent:` line; a row here whose file lacks it fails.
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
  // Frame.io's and Google Docs' own share dialog, reduced to what two links with no
  // levels need (ADR 0235, T1-4) — the file head cites the grounding's §A8, which names
  // `StudioWindow` itself as the nearest existing shell.
  'pages/cowriting/CoWritingWindow.tsx',
  // Sign in (S-4) — Google Docs' own account control and sign-in, Notion's and Figma's
  // own account entry, the owner's ruling of 2026-09-23 (ADR 0236 §1 point 1, §5). The
  // file head cites the ADR and the grounding's part B (sign-in on Cloudflare).
  'pages/account/SignInWindow.tsx',
  // Account (S-4) — the same ruling's second screen: Notion's and Figma's own account
  // settings for the name, data export and deletion. The file head cites the same two.
  'pages/account/AccountWindow.tsx',
  // Notifications (S-9) — Google Docs' comment notification settings ("All comments", "Only
  // yours", "None") and Figma's three levels of comment email, as the owner passed them
  // (ADR 0236 §1 point 10, screen 14). The file head cites the grounding's part A §10.
  'pages/account/NotificationsWindow.tsx',
  // Share (S-5) — Google Docs' share dialog, its roles, "Remove access" and its request flow,
  // as the owner passed it (ADR 0236 §1 points 2 and 9); the file head cites the grounding's
  // part A.
  'pages/share/ShareWindow.tsx',
  // You need access (S-5) — Google Docs' "You need access" page with "Request access", and
  // Notion's "No access" state; the file head cites the grounding's part A §3 and §9.
  'pages/share/NoAccessWindow.tsx',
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
 * it and move the file up.
 */
const EXCEPTIONS: readonly string[] = []

/** The mechanical net: a file with one of these suffixes is a surface and must be declared. */
const SURFACE_SUFFIX = /(View|Lens|Window|Page|Panel|Dock|Reader|Tab)\.tsx$/

function leadingComment(file: string): string {
  const source = readFileSync(join(STUDIO_SRC, file), 'utf8')
  // The first block comment in the file — the surface's own head. 4KB was "plenty"
  // until 2026-08-27, when TeleprompterLens's imports grew and its (cited, correct)
  // head comment closed at byte 4102 — the truncated window then read as "no
  // Precedent line", a false negative. The window only bounds how far we LOOK; a
  // surface with no citation still fails at any width, so widening it loosens nothing.
  const head = source.slice(0, 16384)
  const match = head.match(/\/\*\*[\s\S]*?\*\//)
  return match ? match[0] : ''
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
    const declared = new Set([...CENSUS, ...EXCEPTIONS])
    const undeclared: string[] = []
    const walk = (dir: string) => {
      for (const entry of readdirSyncSafe(join(STUDIO_SRC, dir))) {
        const rel = `${dir}/${entry.name}`
        if (entry.isDirectory()) walk(rel)
        else if (
          SURFACE_SUFFIX.test(entry.name) &&
          !entry.name.endsWith('.test.tsx') &&
          !declared.has(rel)
        )
          undeclared.push(rel)
      }
    }
    walk('pages')
    expect(
      undeclared,
      `surface files in neither table — a new surface declares its precedent (census) or its honest lack of one (exceptions): ${undeclared.join(', ')}`,
    ).toEqual([])
  })
})

function readdirSyncSafe(dir: string): Dirent[] {
  try {
    return readdirSync(dir, { withFileTypes: true })
  } catch {
    return []
  }
}
