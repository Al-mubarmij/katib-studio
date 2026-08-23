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
  // The project-first front door — eleven-tool launch-surface survey (ADR 0049).
  'pages/library/LibraryPage.tsx',
  // The research reading surface — icon-only Add/Close, one renameable title in the
  // pane, a derived-stamp tooltip, and cutting a duplicate toggle — all transcribed
  // from the owner's 2026-08-21 test-pass audit.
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
]

/**
 * Surfaces built BEFORE forms were checked against precedents file by file. Each row
 * says what closing it takes — the same sentence for all: when a pass touches the
 * surface, check its form against the real tools, write the corpus entry if it is
 * missing, put the `Precedent:` line in the file head, and move the row to the census.
 * A row whose file has ALREADY gained a `Precedent:` line is stale and fails — delete
 * it and move the file up.
 */
const EXCEPTIONS: readonly string[] = [
  'pages/editor/ClipsTab.tsx',
  'pages/editor/CoverageView.tsx',
  'pages/editor/CraftTab.tsx',
  'pages/editor/CutsTab.tsx',
  'pages/editor/EditorPage.tsx',
  'pages/editor/FindingsPanel.tsx',
  'pages/editor/InspectorTab.tsx',
  'pages/editor/NavigatorDock.tsx',
  'pages/editor/ProjectNodeView.tsx',
  'pages/editor/PropertiesPanel.tsx',
  'pages/editor/ReelsLens.tsx',
  'pages/editor/RhythmTab.tsx',
  'pages/editor/SkimView.tsx',
  'pages/editor/VersionComparisonLens.tsx',
  'pages/editor/VersionsTab.tsx',
  'pages/editor/brief/BriefView.tsx',
  'pages/editor/deliverables/HandoffView.tsx',
  'pages/editor/deliverables/ScreenNotesView.tsx',
  'pages/help/HelpWindow.tsx',
  'pages/preferences/PreferencesWindow.tsx',
]

/** The mechanical net: a file with one of these suffixes is a surface and must be declared. */
const SURFACE_SUFFIX = /(View|Lens|Window|Page|Panel|Dock|Reader|Tab)\.tsx$/

function leadingComment(file: string): string {
  const source = readFileSync(join(STUDIO_SRC, file), 'utf8')
  // The first block comment in the file — the surface's own head. 4KB is plenty.
  const head = source.slice(0, 4096)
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
