import { describe, expect, it } from 'vitest'
import { listProjectTypes, liveDocumentFormatFor, type ProjectType } from '@katib/packs'
import { NO_LIVE_DOCUMENT_WHY } from '@/shared/commandFacts'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import {
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * THE LIVE DOCUMENT (ADR 0231) — the two claims a table has to hold, in the shape
 * `namesAndTerms.test.ts` set for the same question one record over.
 *
 * 1. IT IS DATA PER PROJECT TYPE. A job that may hold several documents of one Format
 *    has to say which one the assets are cut from and which one is handed over; a job
 *    that holds one of everything has nothing to choose between and says so. CLAUDE.md's
 *    feature-availability rule asks that a capability a type might not want be DECLARED
 *    rather than assumed, so the table below makes a NEW type decide instead of
 *    inheriting: a type that declines writes its reason here, and one that does neither
 *    fails the build.
 *
 * 2. THE THREE ROWS EXIST AND GREY HONESTLY. They are the only route to the act, so a
 *    row that vanished would take the act with it (ADR 0013): every off state is greyed
 *    with a sentence a writer can act on, including the kind of project that has no live
 *    document at all.
 */

/** A type that declares no live document writes its reason here. */
const NO_LIVE_DOCUMENT: readonly { id: string; because: string }[] = [
  { id: 'project.count', because: 'Its documents are counts (ADR 0261). Nothing is cut from one, and each is its own.' },
  { id: 'project.stand-up', because: 'It holds one page of jokes (ADR 0262), and its sets show those jokes and are not made from them.' },
  {
    id: 'project.long-video',
    because:
      'One video’s job holds exactly one Script (ADR 0029), so there is nothing to ' +
      'choose between. The cap is the record, and `oneScript.test.ts` is its proof.',
  },
  {
    id: 'project.tutorial',
    because:
      'A real YouTube video job in every respect (ADR 0196), including its one-Script ' +
      'cap. It declares what that type declares and nothing more.',
  },
  {
    id: 'project.blank',
    because:
      'The resolver’s fallback (ADR 0023 §3). It caps nothing and its documents ' +
      'are cut from nothing, so every document it holds is its own and goes over.',
  },
  {
    id: 'project.home',
    because: 'The Notebook hands nothing off (ADR 0262): a note goes out by itself or moves to a project.',
  },
  {
    id: 'project.podcast',
    because:
      'A show’s episodes stand beside each other and none is an alternative to another ' +
      '(ADR 0238); the hand-off is the episode that is open.',
  },
]

describe('the live document is declared per project type', () => {
  it('every registered type either declares it or says here why it does not', () => {
    const undeclared = listProjectTypes()
      .filter((type: ProjectType) => liveDocumentFormatFor(type) === null)
      .map((type: ProjectType) => type.id)
      .filter((id: string) => !NO_LIVE_DOCUMENT.some((row) => row.id === id))
    expect(
      undeclared,
      'a project type with no live document must say why in NO_LIVE_DOCUMENT',
    ).toEqual([])
  })

  it('no stale excuse — a row here for a type that declares one anyway', () => {
    const stale = NO_LIVE_DOCUMENT.filter((row) =>
      listProjectTypes().some(
        (type: ProjectType) => type.id === row.id && liveDocumentFormatFor(type) !== null,
      ),
    ).map((row) => row.id)
    expect(stale).toEqual([])
  })

  it('every declared id is a Format the type really seeds or offers', () => {
    // A live Format nothing in the job can ever be is a promise rendered as kept — the
    // same rule `formats.ts` keeps for a `repurposeTargets` id with nothing behind it.
    for (const type of listProjectTypes()) {
      const live = liveDocumentFormatFor(type)
      if (live === null) continue
      const reachable =
        type.documents.some((seed) => seed.formatId === live) ||
        (type.standaloneFormatIds ?? []).includes(live)
      expect(reachable, `${type.id} names a live Format it can never hold`).toBe(true)
    }
  })

  it('a type whose Findings read the whole job declares one, because they read it', () => {
    // The job plan's source IS the live document (ADR 0231). A type declaring job-wide
    // observations and no live document would produce a null plan and no findings at
    // all, which is a feature switched off by an omission nobody could see.
    for (const type of listProjectTypes()) {
      if ((type.jobObservations ?? []).length === 0) continue
      expect(liveDocumentFormatFor(type), `${type.id} reads the job but names no source`).not.toBe(
        null,
      )
    }
  })
})

/* ---- the three rows, and the sentence each off state carries ----------------- */

const ROW_IDS = ['document.useInHandoff', 'document.setAside', 'document.bringBack'] as const

function bridge(
  handoff: EditorCommandBridge['handoff'] | undefined,
): EditorCommandBridge {
  return { ...(handoff === undefined ? {} : { handoff }) } as unknown as EditorCommandBridge
}

function ctx(handoff: EditorCommandBridge['handoff'] | undefined): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Message',
    formatLabel: 'Message',
    formatId: 'format.message',
    sourceRoleLabel: 'Message',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Acme bakery launch',
    exportEntries: [],
    editor: bridge(handoff),
    openNewProjectWindow: () => {},
    addDocument: () => {},
    save: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    backupNow: () => {},
    importProject: () => {},
    openBackCatalogueImport: () => {},
    exportFile: () => {},
    addSection: () => {},
    removeSection: () => {},
    addTake: () => {},
    toggleReel: () => {},
    promoteShort: () => {},
    shortPromotion: null,
    saveLine: () => {},
    openPromises: [],
    markPromiseSetup: () => {},
    markPromisePayoff: () => {},
    keepPromiseFromElsewhere: () => {},
    materials: [],
    linkMaterial: () => {},
    removeMaterial: () => {},
    undo: () => {},
    redo: () => {},
    openPalette: () => {},
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    openAbout: () => {},
  } as unknown as CommandContext
}

/** The open document is one of several alternatives, in the state the caller names. */
function standing(state: Partial<NonNullable<EditorCommandBridge['handoff']>>) {
  return {
    word: 'Message',
    ofLiveFormat: true,
    live: false,
    aside: false,
    use: () => {},
    setAside: () => {},
    ...state,
  }
}

function row(id: string, context: CommandContext) {
  const found = resolveCommands(context).find((command) => command.id === id)
  if (!found) throw new Error(`${id} is not in the registry`)
  return {
    label: commandLabel(found, context),
    enabled: commandEnabled(found, context),
    why: commandUnavailableReason(found, context),
  }
}

describe('the three rows say the act and coin no noun', () => {
  it('are named after what pressing them does', () => {
    const context = ctx(standing({}))
    expect(ROW_IDS.map((id) => row(id, context).label)).toEqual([
      'Use this one in the hand-off',
      'Set aside',
      'Bring back',
    ])
  })

  it('take the document’s own word from pack data, never a literal', () => {
    // The Format's label rides the bridge, so a second type bringing a second live
    // Format gets its own word with no code change here (ADR 0039, `vocabulary.test.ts`).
    const context = ctx(standing({ ofLiveFormat: false, word: 'Proposal' }))
    expect(row('document.useInHandoff', context).why).toBe(
      'Only a Proposal goes in the hand-off.',
    )
    expect(row('document.setAside', context).why).toBe('Only a Proposal can be set aside.')
  })

  it('offer the two acts on an alternative that is neither live nor set aside', () => {
    const context = ctx(standing({}))
    expect(row('document.useInHandoff', context).enabled).toBe(true)
    expect(row('document.setAside', context).enabled).toBe(true)
    expect(row('document.bringBack', context).enabled).toBe(false)
    expect(row('document.bringBack', context).why).toBe('This one is not set aside.')
  })

  it('refuse to set the one in the hand-off aside, and say which one it is', () => {
    const context = ctx(standing({ live: true }))
    expect(row('document.setAside', context).why).toBe(
      'The one in the hand-off cannot be set aside.',
    )
    expect(row('document.useInHandoff', context).why).toBe('This one is already in the hand-off.')
  })

  it('bring back only what is set aside, and never twice', () => {
    const context = ctx(standing({ aside: true }))
    expect(row('document.bringBack', context).enabled).toBe(true)
    expect(row('document.setAside', context).why).toBe('This one is already set aside.')
    // A set-aside alternative can still be put in the hand-off — that is how it comes
    // back and becomes the one that goes over, in one press rather than two.
    expect(row('document.useInHandoff', context).enabled).toBe(true)
  })

  it('are greyed, never hidden, in a kind of project that has no live document', () => {
    const context = ctx(undefined)
    for (const id of ROW_IDS) {
      expect(row(id, context).enabled, id).toBe(false)
      expect(row(id, context).why, id).toBe(NO_LIVE_DOCUMENT_WHY)
    }
  })

  it('say to open a project first when nothing is open at all', () => {
    const context = { ...ctx(undefined), view: 'library' as const, editor: null }
    for (const id of ROW_IDS) {
      expect(row(id, context).why, id).toBe('Open a project first.')
    }
  })
})
