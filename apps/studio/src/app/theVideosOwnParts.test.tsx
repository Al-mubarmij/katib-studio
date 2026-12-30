/**
 * THE VIDEO'S OWN PARTS SHOW ONLY ON THE VIDEO TYPE (ADR 0002, ADR 0222 §7; the surface
 * audit of 2026-09-25, "the video type's chrome shows on every project type").
 *
 * The YouTube video is the studio's first project type, never the product (ADR 0154),
 * and its parts reached every kind of project: the pinned promise strip and its empty
 * sentence, the runtime-target signpost on the Brief, the toolbar's screen acts and
 * pronunciation button, the Emphasis mark, and the word "script" in places every writer
 * reads. Each now shows only where the pack declares the part, and every sentence that
 * names the document takes the kind of project's own word.
 *
 * The table below is written out PER REGISTERED TYPE rather than derived, on purpose
 * (`formatScope.test.ts`'s own reason): a derived assertion would restate the
 * implementation and pass whatever it did. This one fails when a type's scope changes,
 * which is exactly when a person should look — and a type added later has to be written
 * in, so it decides rather than inherits.
 *
 * The last block is the guard the brief asked for: no component under `apps/studio/src`
 * names a project type's id to decide what shows. The facts are read from the pack.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyBrief, isSpokenSurface } from '@katib/core'
import {
  LONG_VIDEO_BRIEF_PROFILE,
  briefProfileFor,
  briefProfiles,
  deliverablesProfileFor,
  formatFor,
  formatsOfProjectType,
  listProjectTypes,
  documentWordFor,
  previewFrameFor,
  type ProjectType,
} from '@katib/packs'
import { CAMPAIGN_BRIEF_PROFILE } from '@katib/packs/campaign'
import { PODCAST_BRIEF_PROFILE } from '@katib/packs/podcast'
import { resolveCommands, type CommandContext } from './commands'
import { buildToolbarOverflowMenu, toolbarOverflowCommandIds } from './contextMenus'
import { type EditorCommandBridge } from '@/pages/editor/EditorPage'
import { ProjectBar } from '@/pages/editor/ProjectBar'
import { BriefView } from '@/pages/editor/brief/BriefView'
import { FormatMarkControls } from '@/pages/editor/canvas/FormatMarkControls'
import { RUNTIME_TARGET_SHOW, runtimeTargetHome } from '@/pages/editor/RuntimeTargetPointer'

// The guard at the end reads every file under `src`; that walk takes seconds on a loaded
// machine, and the 5-second limit is for tests of behaviour (`precedents.test.ts`'s note).
vi.setConfig({ testTimeout: 30_000 })

/* ---- what each kind of project has, by the pack's own declarations ------------ */

/** The ten outputs a YouTube video job declares, in the profile's order. */
const VIDEO_NODES = [
  'deliverable.shot-list',
  'deliverable.on-screen-text',
  'deliverable.quote-cards',
  'deliverable.captions',
  'deliverable.translations',
  'deliverable.dubbing-script',
  'deliverable.pronunciation',
  'deliverable.shorts',
  'deliverable.teaser',
  'deliverable.handoff',
] as const

interface TypeRow {
  /** Any Format the job can hold with a spoken read — the gate on Emphasis, breath
   *  marks, pronunciation and the Brief's runtime-target signpost. */
  speaks: boolean
  /** Any Format that can mark a section as a Short. */
  reel: boolean
  /** Any Format read off a prompter. */
  prompter: boolean
  /** Any Format with a frame to preview in — a video frame, or an ad card. */
  frame: boolean
  /** Any Format declaring the Held Beats lane. */
  heldBeats: boolean
  /** Every deliverable node the type declares, unfiltered. */
  nodes: readonly string[]
  /** The brief names a promise line, so the strip exists. */
  pinsPromise: boolean
  /** The type has Packaging, so the empty strip may say where its pieces come from. */
  placeholder: boolean
  /** What a sentence calls the main document. */
  word: string
}

const VIDEO_ROW: TypeRow = {
  speaks: true,
  reel: true,
  prompter: true,
  frame: true,
  heldBeats: true,
  nodes: VIDEO_NODES,
  pinsPromise: true,
  placeholder: true,
  word: 'script',
}

const EXPECTED: Record<string, TypeRow> = {
  'project.long-video': VIDEO_ROW,
  // The tutorial is a real YouTube video job in every respect (ADR 0034).
  'project.tutorial': VIDEO_ROW,
  // A campaign is written, never spoken or shot (ADR 0158): no spoken read, no Short, no
  // prompter, no Held Beats. Its ads have a card to preview in (ADR 0233), it is
  // translated (ADR 0213), its brief pins the one idea (ADR 0226), and it has no
  // Packaging for the empty strip's sentence to send anyone to.
  'project.campaign': {
    speaks: false,
    reel: false,
    prompter: false,
    frame: true,
    heldBeats: false,
    nodes: ['deliverable.translations'],
    pinsPromise: true,
    placeholder: false,
    word: 'message',
  },
  // A show is spoken, with its silences held, and read on a prompter; it has no picture and no
  // Short (ADR 0238). Its
  // brief pins what the show is; it has no Packaging, and its hand-off is its last unit's.
  'project.podcast': {
    speaks: true,
    reel: false,
    prompter: true,
    frame: false,
    heldBeats: true,
    nodes: ['deliverable.guests-sheet', 'deliverable.chapters'],
    pinsPromise: true,
    placeholder: false,
    word: 'template',
  },
  // The blank fallback declares nothing, so by the pack it has none of these; a project
  // it resolves to keeps whatever its own documents carry (`EditorPage` adds them).
  'project.blank': {
    speaks: false,
    reel: false,
    prompter: false,
    frame: false,
    heldBeats: false,
    nodes: [],
    pinsPromise: false,
    placeholder: false,
    word: 'script',
  },
  // The Notebook (ADR 0262): a note is words, with nothing of a video's.
  'project.home': {
    speaks: false,
    reel: false,
    prompter: false,
    frame: false,
    heldBeats: false,
    nodes: [],
    pinsPromise: false,
    placeholder: false,
    word: 'note',
  },
  // Jokes are said aloud and timed on the prompter (ADR 0262), and nothing else of a script's is a comic's.
  'project.stand-up': {
    speaks: true,
    reel: false,
    prompter: true,
    frame: false,
    heldBeats: false,
    nodes: [],
    pinsPromise: false,
    placeholder: false,
    word: 'page',
  },
  // A count is asked and answered (ADR 0261): nothing is spoken or shot, and its question is its brief.
  'project.count': {
    speaks: false,
    reel: false,
    prompter: false,
    frame: false,
    heldBeats: false,
    nodes: [],
    pinsPromise: false,
    placeholder: false,
    word: 'count',
  },
}

/** The facts exactly as `EditorPage` resolves them for the bridge and the surfaces. */
function factsOf(type: ProjectType) {
  const formats = formatsOfProjectType(type)
  return {
    speaks: formats.some((format) => isSpokenSurface(format)),
    reel: formats.some((format) => format.reelCapable === true),
    prompter: formats.some((format) => format.previewLenses.includes('preview.teleprompter')),
    frame: formats.some(
      (format) => format.aspectRatio !== undefined || previewFrameFor(format) !== null,
    ),
    heldBeats: formats.some((format) => format.timelineLanes.includes('held-beats')),
    nodes: deliverablesProfileFor(type.deliverablesProfileId)?.nodes.map((node) => node.id) ?? [],
    pinsPromise: briefProfileFor(type.briefProfileId)?.promiseFieldId !== undefined,
    placeholder: type.packagingProfileId !== undefined,
    word: documentWordFor(type),
  }
}

function jobOf(type: ProjectType): NonNullable<EditorCommandBridge['job']> {
  const facts = factsOf(type)
  return {
    spokenSurface: facts.speaks,
    reelCapable: facts.reel,
    prompterDeclared: facts.prompter,
    previewFrameDeclared: facts.frame,
    heldBeatsDeclared: facts.heldBeats,
    deliverableNodeIds: facts.nodes,
  }
}

describe('what each kind of project has, by the pack (ADR 0002)', () => {
  it('every registered project type is written in the table, and nothing else is', () => {
    expect(listProjectTypes().map((type) => type.id).sort()).toEqual(Object.keys(EXPECTED).sort())
  })

  for (const type of listProjectTypes()) {
    it(`${type.label}: the facts the surfaces read are the pack's own`, () => {
      expect(factsOf(type)).toEqual(EXPECTED[type.id])
    })
  }
})

/* ---- the registry: the rows exist only where the job has the part ---------- */

/** The rows this unit gates on the job, and the fact each one reads. */
const JOB_ROWS: Record<string, (row: TypeRow) => boolean> = {
  'edit.mark.emphasis': (row) => row.speaks,
  'edit.addBreathMark': (row) => row.speaks,
  'edit.addPronunciation': (row) => row.speaks,
  'view.lens.teleprompter': (row) => row.prompter,
  'edit.addHeldBeat': (row) => row.heldBeats,
  'edit.toggleReel': (row) => row.reel,
  'edit.promoteShort': (row) => row.reel,
  'view.lens.reels': (row) => row.reel,
  'view.lens.preview': (row) => row.frame,
  'edit.addOnScreenText': (row) => row.nodes.includes('deliverable.on-screen-text'),
  'edit.addQuoteCard': (row) => row.nodes.includes('deliverable.quote-cards'),
  'view.marks.screenNotes': (row) =>
    row.nodes.includes('deliverable.on-screen-text') || row.nodes.includes('deliverable.quote-cards'),
  'edit.addShotRow': (row) => row.nodes.includes('deliverable.shot-list'),
  'view.marks.shotPassages': (row) => row.nodes.includes('deliverable.shot-list'),
  'edit.addDoNotTranslate': (row) => row.nodes.includes('deliverable.translations'),
  'view.marks.doNotTranslate': (row) => row.nodes.includes('deliverable.translations'),
}

/**
 * A live editor context, the shape `contextMenus.test.ts` builds — with the job's facts
 * and the type's word on the bridge, or neither, for the older-bridge case.
 */
function contextFor(bridge: { job?: EditorCommandBridge['job']; documentWord?: string }): CommandContext {
  const noop = () => {}
  const editor: EditorCommandBridge = {
    selectedSection: { id: 's1', title: 'Hook', hasContent: true, reel: false },
    showSections: true,
    showProperties: true,
    showShelf: false,
    hasSavedLayout: false,
    focusLens: false,
    outlineLens: false,
    reelsLens: false,
    prompterLens: false,
    previewLens: false,
    sideBySideLens: false,
    marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true },
    shotListLabel: 'Shot list',
    setAllMarks: noop,
    toggleMark: noop,
    editorWidth: 'standard',
    setEditorWidth: noop,
    textSize: 'standard',
    setTextSize: noop,
    addSection: noop,
    toggleSections: noop,
    toggleProperties: noop,
    toggleShelf: noop,
    manuscriptOnScreen: true,
    back: { label: 'Library', accessibleName: 'Back to the Library', go: () => {} },
    toggleFocusLens: noop,
    toggleOutlineLens: noop,
    toggleReelsLens: noop,
    togglePrompterLens: noop,
    togglePreviewLens: noop,
    toggleSideBySideLens: noop,
    defaultLayout: noop,
    hidePanels: noop,
    saveLayout: noop,
    restoreLayout: noop,
    rename: noop,
    review: noop,
    versionHistory: noop,
    lockDraft: noop,
    findReplace: noop,
    heldBeatsDeclared: true,
    addHeldBeat: noop,
    canAddComment: true,
    addComment: noop,
    canLinkSourcePassage: true,
    linkSourcePassage: noop,
    readBeside: noop,
    toggleBesidePane: noop,
    besidePaneOpen: false,
    isBeside: () => false,
    addOnScreenText: noop,
    addQuoteCard: noop,
    canAddScreenNote: true,
    addShotRow: noop,
    canAddShotRow: true,
    canPublish: true,
    publish: noop,
    ...(bridge.job ? { job: bridge.job } : {}),
    ...(bridge.documentWord ? { documentWord: bridge.documentWord } : {}),
  }
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Script',
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [{ id: 'format.long-video', label: 'Video script' }],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'A project',
    exportEntries: [],
    editor,
    openNewProjectWindow: noop,
    addDocument: noop,
    save: noop,
    deleteDocument: noop,
    close: noop,
    exportProject: noop,
    backupNow: noop,
    importProject: noop,
    openBackCatalogueImport: noop,
    showDeletedDocuments: noop,
    exportFile: noop,
    addSection: noop,
    removeSection: noop,
    addTake: noop,
    toggleReel: noop,
    promoteShort: noop,
    shortPromotion: null,
    saveLine: noop,
    openPromises: [{ id: 'p1', text: 'A promise' }],
    markPromiseSetup: noop,
    markPromisePayoff: noop,
    keepPromiseFromElsewhere: noop,
    materials: [],
    linkMaterial: noop,
    removeMaterial: noop,
    undo: noop,
    redo: noop,
    openPalette: noop,
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    openAbout: () => {},
    accountsShown: false,
    openShare: () => {},
  }
}

const idsOf = (ctx: CommandContext) => new Set(resolveCommands(ctx).map((command) => command.id))

describe('the registry: a row exists only where the job has the part (ADR 0002)', () => {
  for (const type of listProjectTypes()) {
    const row = EXPECTED[type.id]!
    it(`${type.label}: each gated row is there or not, by the pack's facts`, () => {
      const ids = idsOf(contextFor({ job: jobOf(type), documentWord: row.word }))
      for (const [id, has] of Object.entries(JOB_ROWS)) {
        expect({ id, shown: ids.has(id) }).toEqual({ id, shown: has(row) })
      }
    })

    it(`${type.label}: the toolbar's action buttons follow the same rule`, () => {
      const built = buildToolbarOverflowMenu(contextFor({ job: jobOf(type), documentWord: row.word }))
      const shown = built.items.filter((item) => item.kind === 'action').map((item) => item.id)
      // A toolbar row this unit does not gate is always there; one it gates follows the table.
      const expected = toolbarOverflowCommandIds().filter((id) => JOB_ROWS[id]?.(row) ?? true)
      expect(shown).toEqual(expected)
    })
  }

  it('a bridge with no job facts keeps every row — hiding is the exception (ADR 0013)', () => {
    const ids = idsOf(contextFor({}))
    for (const id of Object.keys(JOB_ROWS)) expect(ids.has(id)).toBe(true)
  })

  it('the sentences name the document in the kind of project\'s own word', () => {
    const campaign = resolveCommands(
      contextFor({ job: jobOf(listProjectTypes().find((type) => type.id === 'project.campaign')!), documentWord: 'message' }),
    )
    const keepAsIs = campaign.find((command) => command.id === 'edit.addDoNotTranslate')!
    const ctx = contextFor({ documentWord: 'message' })
    expect(keepAsIs.whyDisabled?.(ctx)).toBe('Select the phrase in the message to keep as-is first.')
    const beside = campaign.find((command) => command.id === 'view.materialsBeside')!
    expect(typeof beside.label === 'function' ? beside.label(ctx) : beside.label).toBe(
      'Materials beside the message',
    )
  })
})

/* ---- the surfaces ------------------------------------------------------------ */

let host: HTMLDivElement | null = null
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mountBar(props: { pinsPromise: boolean; promisePlaceholder: boolean; idea?: string; promiseLabel?: string }) {
  act(() =>
    root!.render(
      <ProjectBar
        projectTitle="A project"
        typeLabel={null}
        back={{ label: 'Library', accessibleName: 'Back to the Library', onBack: () => undefined }}
        handoff={{ available: { enabled: true, whyDisabled: 'unused' }, current: false, onOpen: () => undefined }}
        promise={props.idea ? { idea: props.idea, title: '', hook: '' } : null}
        pinsPromise={props.pinsPromise}
        promiseLabel={props.promiseLabel}
        promisePlaceholder={props.promisePlaceholder}
      />,
    ),
  )
}

const strip = () => host?.querySelector('.promise-strip') ?? null

describe('the pinned line is called what the type\'s brief calls it (`BriefProfile.promiseLabel`)', () => {
  it('a podcast\'s says The show, and every other brief\'s Promise', () => {
    expect(PODCAST_BRIEF_PROFILE.promiseLabel).toBe('The show')
    expect(briefProfiles().filter(({ id, promiseLabel }) => promiseLabel && id !== PODCAST_BRIEF_PROFILE.id)).toEqual([])
    mountBar({ pinsPromise: true, promisePlaceholder: false, idea: 'Cooks, on the work nobody sees', promiseLabel: PODCAST_BRIEF_PROFILE.promiseLabel })
    expect(strip()?.getAttribute('aria-label')).toBe('The show')
    expect(strip()?.textContent).toBe('The showCooks, on the work nobody sees')
    mountBar({ pinsPromise: true, promisePlaceholder: false, idea: 'One idea' })
    expect(strip()?.textContent).toBe('PromiseOne idea')
  })
})

describe('a sentence names the document that is open (ADR 0002)', () => {
  const campaign = listProjectTypes().find((type) => documentWordFor(type) === 'message')!

  it.each([
    ['format.web-page', 'web page'],
    ['format.meta-ad', 'ad'],
    ['format.google-search-ad', 'ad'],
    ['format.microsoft-search-ad', 'ad'],
    ['format.newsletter', 'newsletter'],
    ['format.message', 'message'],
    ['format.short-video', 'short'],
  ])('%s is “%s”', (format, word) => {
    expect(documentWordFor(campaign, formatFor(format))).toBe(word)
  })

  it('a project with none open keeps the word of the document it starts from', () => {
    expect(documentWordFor(campaign, null)).toBe('message')
  })
})

describe('the promise strip is pack data (ADR 0002)', () => {
  for (const type of listProjectTypes()) {
    const row = EXPECTED[type.id]!
    it(`${type.label}: empty, the strip shows only where the type has every place its sentence names`, () => {
      mountBar({ pinsPromise: row.pinsPromise, promisePlaceholder: row.placeholder })
      const shown = strip() !== null
      expect(shown).toBe(row.pinsPromise && row.placeholder)
      if (shown) expect(strip()?.textContent).toContain('set the title in Packaging')
    })

    it(`${type.label}: with an idea written, the strip pins it wherever the brief names a promise line`, () => {
      mountBar({ pinsPromise: row.pinsPromise, promisePlaceholder: row.placeholder, idea: 'One idea' })
      expect(strip() !== null).toBe(row.pinsPromise)
      if (row.pinsPromise) expect(strip()?.textContent).toContain('One idea')
    })
  }
})

describe('the runtime-target signpost on the Brief (ADR 0002)', () => {
  const noop = () => {}
  const pointer = () =>
    [...(host?.querySelectorAll('button') ?? [])].find((button) => button.textContent?.trim() === RUNTIME_TARGET_SHOW) ?? null

  it('a spoken job carries the signpost, in the type\'s word', () => {
    act(() =>
      root!.render(
        <BriefView
          profile={LONG_VIDEO_BRIEF_PROFILE}
          brief={emptyBrief()}
          onEdit={noop}
          onShowRuntimeTarget={noop}
          documentWord="script"
          onImportFile={() => Promise.reject(new Error('not in this test'))}
          readBackConfirmedOn={null}
          onConfirmReadBack={noop}
        />,
      ),
    )
    expect(pointer()).not.toBeNull()
    expect(host?.textContent).toContain(runtimeTargetHome('script'))
  })

  it('a job with nothing spoken in it carries no signpost at all', () => {
    act(() =>
      root!.render(
        <BriefView
          profile={CAMPAIGN_BRIEF_PROFILE}
          brief={emptyBrief()}
          onEdit={noop}
          documentWord="message"
          onImportFile={() => Promise.reject(new Error('not in this test'))}
          readBackConfirmedOn={null}
          onConfirmReadBack={noop}
        />,
      ),
    )
    expect(pointer()).toBeNull()
    expect(host?.textContent).not.toContain('Properties')
  })
})

describe('the Emphasis mark on the toolbar (ADR 0002)', () => {
  const emphasis = () =>
    [...(host?.querySelectorAll('button') ?? [])].find((button) => button.getAttribute('aria-label') === 'Emphasis mark') ?? null

  it('is drawn for a spoken job, and not drawn where nothing in the job is read aloud', () => {
    act(() => root!.render(<FormatMarkControls activeMarks={[]} onToggleMark={() => undefined} emphasisOffered />))
    expect(emphasis()).not.toBeNull()
    act(() =>
      root!.render(<FormatMarkControls activeMarks={[]} onToggleMark={() => undefined} emphasisOffered={false} />),
    )
    expect(emphasis()).toBeNull()
    // The other six marks are every writer's, so the row keeps them.
    expect(host?.querySelectorAll('.pc-format-btn').length).toBe(6)
  })
})

/* ---- the guard: no component names a project type's id ---------------------- */

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      yield* sourceFiles(path)
      continue
    }
    if (!/\.tsx?$/.test(entry.name)) continue
    if (/\.(test|spec)\.tsx?$/.test(entry.name)) continue
    yield path
  }
}

describe('no component under apps/studio/src names a project type\'s id (ADR 0002, ADR 0222 §7)', () => {
  it('every id stays in the packs; the studio reads what a type declares', () => {
    const ids = listProjectTypes().map((type) => type.id.replace(/[.-]/g, '\\$&'))
    const named = new RegExp(`['"\`](?:${ids.join('|')})['"\`]`)
    const offenders: string[] = []
    for (const file of sourceFiles(SRC)) {
      const lines = readFileSync(file, 'utf8').split('\n')
      lines.forEach((line, index) => {
        if (named.test(line)) offenders.push(`${file.slice(SRC.length + 1)}:${index + 1}`)
      })
    }
    expect(offenders).toEqual([])
  })
})
