/**
 * The door to projects on the studio's server (S-6a; ADR 0236 §4, "Each device's copy"). A
 * shared project's documents, its project record, and its takes, cuts and saved lines are read
 * from that project's `SharedProjectClient` and written to it; everything else, and every
 * project that is not open through the server, is the writer's own door's (`own`), untouched.
 * `sharedProjectsDoor.ts` routes to this file by id, once it has been loaded; nothing of it
 * reaches a writer who never opens a shared project.
 *
 * READING is `@katib/core/sharedProject`'s `read.ts`, the exact inverse of the seed S-5 sent,
 * with each manuscript read off the canvas's own document (`ManuscriptCodec.read`, the
 * studio's `snapshotProse`). WRITING goes out at once: record changes for everything beside
 * the manuscript (`read.ts`'s `*Changes`), and for the manuscript either the canvas's own
 * transactions (`LiveManuscript`, the text as it is typed) or, for a change made outside the
 * canvas, the canvas's own patch planner turned into one transaction on the shared state. A
 * section move is never a delete and an insert here: it goes to the server as what the person
 * meant (`moveSection`), and the server's steps bring it back (ADR 0236 §4, "Moves").
 *
 * WHAT ARRIVES from someone else is told to the provider as a `LiveChange`, one per kind of
 * thing it touches (a document, the list of documents, the projects, takes, cuts, saved lines,
 * versions, the saving state, who is here, this person's role), and to the one canvas on a
 * document as the new state.
 *
 * PEOPLE (S-6b; ADR 0236 §1.4, Google Docs' faces and named carets): this studio says where
 * its person is, ten times a second at most; everyone else's caret is drawn on the page by
 * `carets.ts`, shown when they spoke at the version this studio holds and carried over its
 * own typing.
 *
 * SAFETY (S-6b; ADR 0236 §4, "Offline" and "Moves"): when some of this studio's steps could
 * not be merged (the client's dropped count), or work made with the connection down meets
 * someone else's on the way back (S-12), what it had before the merge is kept as a version
 * named "Offline changes, [time]", through this door's versions, so the whole project has it.
 * Once the work made offline has all reached the server, the provider is told (`synced`), with
 * that version to review when there was one (`working-offline-on-a-shared-item.md`, rows 37 to
 * 41). A change the person's role does not allow is
 * never sent (the one table, `mayWriteCollection`); it and the server's refusals a person
 * can cause are told to the provider to say. A document's change time goes out at most once a
 * minute while someone types, and the last one always follows (ADR 0249 point 4).
 *
 * WHAT IT COSTS (COST-1; ADR 0249 points 2 and 3): the client sends typing in batches, at most
 * every 10 seconds while the person is alone in the project and every second while someone
 * else is (`SEND_TYPING_EVERY`), and the caret only while someone else is there. Whatever needs
 * the typing on the server before it goes on (leaving the project, a move to the account,
 * signing out) sends what waits first (`sendNow`).
 *
 * MEMBERS (S-8; ADR 0236 §1 point 9): when the server ends this person's access (they were
 * removed, or the owner deleted the project forever), the project closes here, this device's
 * copy of it goes (S-12: removal only ends access, `access-ended.md`), and the provider is told
 * once (`ended`); a project this studio lets go itself (`release`: leaving) closes without a
 * word. `content` reads the whole project off the server's copy this studio holds, read.ts's
 * inverse of the seed (a Duplicate, S-12).
 *
 * SOME PAGES, UNTIL A DAY (C9-12; ADR 0259 point 10): the server sends somebody with some pages
 * those alone, so what is here is the whole of what they have (`somePages` says so to the studio's
 * commands). Their last day ends here by this device's own timer too, with no connection as well
 * (`watchUntil`), and a page taken from them leaves the page they are on. What they had written and
 * not sent goes to their Notebook (`keepWords`, `unsentWords.ts`).
 *
 * THE DEVICE'S COPY (S-12; ADR 0236 §1 point 2, §4 "Each device's copy"): while a shared
 * project is open, everything its client holds is written to this device's copy of it
 * (`own.sharedCopies`, the client's `snapshot`) a moment after each change, when the project
 * closes, and as the page goes out of sight (`visibilitychange` to hidden, and `pagehide`), when
 * what waits to go is sent too. A project opens from that copy (`restore`) at once,
 * with or without a connection, and joins the server when it can; what was made while the
 * connection was down goes out then. A project of the writer's own that S-5 left linked to the
 * server (its frozen copy, from the moment it was shared) becomes that shared project's copy
 * (`adopt`), so there is one project, never two.
 *
 * Nothing else here is written to the browser's storage but the writer's own view state: which
 * document they last had open in each shared project (`own.viewState`).
 */
import type { Node as PMNode } from 'prosemirror-model'
import { TextSelection, type EditorState, type Plugin, type Transaction } from 'prosemirror-state'
import { getVersion as collabVersion, sendableSteps } from 'prosemirror-collab'
import {
  HOME_CREATE_KEY,
  isDefaultProject,
  isHomeProject,
  isolateAuto,
  wholeOf,
  makeVersion,
  projectIdOf,
  withDefaultProject,
  type CommentAuthor,
  type DocTakes,
  type DocumentSummary,
  type DocumentVersion,
  type Project,
  type SavedLine,
  type StudioDocument,
} from '@katib/core'
import { joinHomes } from '@katib/core/joinHomes'
import { canvasSchema, holdsSuggestion } from '@katib/core/canvasSchema'
import {
  answerText,
  collectionsView,
  commentAuthorId,
  cutsChanges,
  DELETED_MATERIALS_COLLECTION,
  FACT_COMMENTS,
  FACTS_COLLECTION,
  HAND_OVERS_COLLECTION,
  WENT_OUT_COLLECTION,
  PROJECT_MATERIALS_COLLECTION,
  DOCUMENT_COLLECTION,
  documentChanges,
  documentRecordId,
  isChangeTimeOnly,
  may,
  mayEditManuscript,
  mayWriteCollection,
  newClientId,
  newRecordId,
  projectChanges,
  projectContents,
  projectDocumentIds,
  projectEntryChanges,
  readCuts,
  linksHeldInPlace,
  readDocument,
  type RecordsView,
  readProject,
  readProjectContent,
  readSavedLines,
  readTakes,
  readVersions,
  removeDocumentChanges,
  savedLinesChanges,
  sharedProjectRecordId,
  signedOutUserId,
  SEND_TYPING_EVERY,
  SHARED_PROJECT_PROTOCOL,
  SharedProjectClient,
  snapshotHasUnsent,
  takesChanges,
  versionChanges,
  type ClientSnapshot,
  type Manuscript,
  type RecordOp,
  type ReturnedFrame,
  type SharedProjectEvent,
} from '@katib/core/sharedProject'
import { REMOTE_CARETS_META, remoteCaretsPlugin, type RemoteCaretState, type RemoteCaretUpdate } from './carets'
import type { SuggestedEdits, suggestedEdits as SuggestedEditsOf } from './suggestedEdits'
import { suggestionBoard, tellSuggestions, type SuggestionCardItem } from './suggestionBoard'
import { theirPages, refusalText } from './refusals'
import { noLongerShared, offlineChangesSynced, wordsInTheNotebook } from './offlineNotice'
import { unsentWords, notesOfUnsent } from './unsentWords'
import type { FilesSent } from './projectFiles'
import type { InTrash } from './moveProjectToServer'
import type { ProjectTrashRecord } from '@/shared/persistence/projectTrashStore'
import { newestFirst, readableSummary } from '@/shared/persistence/librarySummaries'
import type { Cut } from '@/shared/persistence/cutsStore'
import type {
  AccountMove,
  DeletedDocument,
  LiveChange,
  LiveManuscript,
  LiveOpenOutcome,
  LivePerson,
  LiveRefusal,
  LiveSaveState,
  LiveSuggesting,
  OfflineReview,
  PagesLimit,
  SharedProjectCopy,
  StudioStorage,
  SuggestingMode,
  SuggestionPreview,
} from '@/shared/persistence/studioStorage'
import { copyIsPast, type SharedCopyListing } from '@/shared/persistence/sharedCopiesStore'
import { checkForAppUpdate } from '@/shared/pwa/registerStudioSw'
import { ProjectConnection } from './projectConnection'
import { SERVER_URL } from './sharingClient'
import { STORAGE_TOLD_KEY } from './storageAlerts'
import { TIME, when } from '@/shared/when'

/** One section move, as the server takes it: this section before that one, or at the end. */
export interface SectionMove {
  sectionId: string
  before: string | null
}

/** The canvas's own translation between a document and its manuscript (`pages/share/sharedManuscript.ts`). */
export interface ManuscriptCodec {
  /** A document's manuscript, as the canvas builds it, with no scene markers. */
  toManuscript: (document: StudioDocument) => PMNode
  /** A manuscript's title and sections, as the canvas reads them. */
  read: (doc: PMNode) => Manuscript
  /** The transaction that brings `state` to `document`'s manuscript, and the moves it leaves to the server. */
  patch: (state: EditorState, document: StudioDocument, act?: boolean) => { tr: Transaction | null; moves: readonly SectionMove[] }
}

export interface SharedProjectsEngineOptions {
  codec: ManuscriptCodec
  serverUrl?: string
  WebSocketImpl?: typeof WebSocket
  backoffMs?: (attempt: number) => number
  /** How long typing waits before it goes, alone and with someone else here;
   *  `SEND_TYPING_EVERY` unless a test says. */
  sendEvery?: { readonly alone: number; readonly together: number }
}

/** The parts of the door this file answers for a shared project. */
export type SharedProjectsDoor = Pick<StudioStorage, 'documents' | 'projects' | 'takes' | 'cuts' | 'savedLines' | 'versions'> & {
  live: Omit<StudioStorage['live'], 'subscribe'>
}

const COMMENTS = 'comments'

/** The writer's own view state: the document they last had open in each shared project. */
const LAST_DOCUMENT_KEY = 'katib.sharedProjects.lastDocument'

/** The writer's own projects this device sent to the account itself and has not yet made the
 *  account's (ACCT-2), by the local project's id: the server's copy is the one sent from here,
 *  so whatever was saved here since is newer, and goes to the server (`adoptOpen`). */
const MOVED_HERE_KEY = 'katib.sharedProjects.movedHere'

/** Each project's create key (ACCT-3), by the local project's id: minted before the project is
 *  first sent and kept with the work waiting to move until it has its id on the account, so a
 *  project sent again (its answer lost to a dropped connection or a closed tab) is made once
 *  (`keyedProjectId`, the server's). Every project made on the account is made with one. */
const CREATE_KEYS_KEY = 'katib.moveToAccount.keys'

/** A project of this browser's Trash that reached the account and is not yet let go here
 *  (ACCT-3), by its local id: its id on the account. */
const TRASH_SENT_KEY = 'katib.moveToAccount.trashSent'

/**
 * The project is open here: held for the writer, and not only to keep this device's copy of it
 * (ACCT-6), which no page shows and the studio's own stores do not read. Every "is it open"
 * this file answers asks this, so an act that needs the project open opens it (`open`) rather
 * than finding it half there.
 */
const openHere = (held: Held | undefined): held is Held => held !== undefined && !held.keeping

/** One project of one person's, for the fences where their access ended (`endedHere`). */
const fenceKey = (userId: string, sharedId: string): string => `${userId}\n${sharedId}`

/** How often this person's place goes out at most while they type or move: ten times a
 *  second, the rate the old co-writing link sent it at (ADR 0235, T1-4). */
const PRESENCE_EVERY_MS = 100

/** How often a document's change time goes out at most while someone types (S-6b): once a
 *  minute (ADR 0249 point 4), so another device's "when it changed" can be a minute behind. */
export const STAMP_EVERY_MS = 60_000

/** The studio's caret colours (`sharing.css`, five highlight tokens). */
const CARET_COLOURS = 5

/** A person's colour in the project (`person_color`, S-14) as one of the five: their caret's,
 *  their face's and their suggestions'. */
const colourIndex = (color: number): number => color % CARET_COLOURS

/** How long after a change this device's copy of the project is written (S-12). */
export const COPY_AFTER_MS = 1000

/** How long `adopt` waits for the documents it added to reach the server. */
const ADOPT_SETTLE_MS = 10_000
/** How long a project fetched for this device's copy (ACCT-6) may take to arrive whole before it
 *  is let go, to be fetched at the next list. */
const KEEP_WAIT_MS = 20_000

/** How long `live.sendNow` gives what it sends to be confirmed (signing out asks after it). */
const SEND_NOW_WAITS_MS = 3_000

/** One shared project open through the server. */
interface Held {
  readonly sharedId: string
  readonly userId: string
  readonly client: SharedProjectClient
  readonly connection: ProjectConnection
  readonly joined: Promise<boolean>
  resolveJoined: (joined: boolean) => void
  /** Has joined at least once: its records and documents are the server's. */
  live: boolean
  projectId: string | null
  /** Closed once nothing of this studio's is waiting to reach the server. */
  closing: boolean
  readonly canvasPlugins: Map<string, readonly Plugin[]>
  readonly bindings: Map<string, Binding>
  /** Each document as last written or read, so a field that did not change is passed over. */
  readonly lastWritten: Map<string, StudioDocument>
  /** The documents whose `lastWritten` is still what the project holds: nothing has arrived
   *  for them since, so reading one answers the very value the studio wrote. */
  readonly fresh: Set<string>
  lastProject: Project | undefined
  /** New documents the server has not sent back yet, and the frame that asked for each. */
  readonly pendingAdds: Map<string, StudioDocument>
  readonly addRefs: Map<number, string>
  /** Each document's title as last told to the library. */
  readonly titles: Map<string, string>
  /** Why what is the project's is not this person's to change, where they have some of its pages. */
  readonly pagesLimit: PagesLimit
  unsubscribe: () => void
  /** The person's name, as their account gave it when they opened the project. */
  readonly name: string
  /** Where this person is, and when it last went out (`PRESENCE_EVERY_MS`). */
  place: { documentId: string | null; selection: { anchor: number; head: number } | null }
  placeAt: number
  placeTimer: ReturnType<typeof setTimeout> | null
  /** The carets wait for a quiet moment to be redrawn: never inside a transaction. */
  caretsQueued: boolean
  /** A face was pressed: the page of this document puts the caret at this person's. */
  goTo: { documentId: string; personId: string } | null
  /** The section moves this studio asked for, so a refused one is told apart. */
  readonly moveRefs: Set<number>
  /** A commenter's changes, so a refused one is told apart: a comment someone else wrote. */
  readonly commentRefs: Set<number>
  /** Answers taken out here since the project was opened, which Undo may put back (`answerText`). */
  readonly deletedAnswers: Set<string>
  /** Each document's change time: when it last went out, and the send waiting for the last. */
  readonly stampedAt: Map<string, number>
  readonly stampTimers: Map<string, ReturnType<typeof setTimeout>>
  /** The write of this device's copy waiting for a quiet moment (S-12). */
  copyTimer: ReturnType<typeof setTimeout> | null
  /** This person's last day, waited for (C9-12). */
  untilTimer: ReturnType<typeof setTimeout> | null
  /** Access ended: this device's copy is gone, and nothing more is written to it. */
  forgotten: boolean
  /** How many of the project's materials deleted for good this device has let go of (C9-4). */
  deletedHere: number
  /** Changes this studio has seen, and how many of them this device's copy holds (S-12): the
   *  footer's "Saved to this device" once the two agree. */
  changes: number
  copied: number
  /** Work was made here with the connection down, and has not all reached the server (S-12). */
  offlineWork: boolean
  /** The documents whose offline work met someone else's on the way back, each kept once as a
   *  version, and the one to review first. */
  readonly keptOffline: Set<string>
  review: OfflineReview | null
  /** A change made offline was refused and said (S-6b): the work did not all sync, so the
   *  notice that it did is not said after it. */
  refusedOffline: boolean
  /**
   * The project is moving to the account from this device while a page of it may be open
   * (ACCT-2): until `handOver`, its pages stay the writer's own (no shared manuscript, no saving
   * state, no change told to the page, and the page's own writes kept on the page), so nothing
   * typed while it moves is lost; a Save still reaches the project here.
   */
  handingOver: boolean
  /**
   * Opened only to keep this device's copy of it (ACCT-6): no page shows it and nothing of it is
   * told to the studio, until the writer opens it (`open`), which makes it an ordinary held
   * project; otherwise it closes once its copy holds the project as the server has it.
   */
  keeping: boolean
  /** Opened by someone with the link and no account (S-13): nothing of it is kept on this
   *  device, and the server knows them only by this tab's visit. */
  readonly withoutAccount: boolean
  /** The mode this person picked (S-17), or none yet: their role's first (`modesOf`). */
  mode: SuggestingMode | null
  /** What the page shows of the suggestions: the review box's preview (rows 37 to 40). */
  preview: SuggestionPreview
  /** The suggestions' work (`suggestedEdits.ts`), once someone here suggests. */
  edits: SuggestedEdits | null
}

/**
 * This tab's visit to shared projects without an account (S-13; `a-link-visitor-without-an-account.md`
 * step 3): made when the page loads and held only in memory, so opening the link again in
 * another tab, or after a reload, is a new visitor, as Docs counts someone who opens the file
 * twice. The server keeps only a hash of it, for the visit.
 */
const VISIT_TOKEN = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : null

/** What a canvas's page asks of the rest of this file: who is here, and what a role allows. */
interface BindingHooks {
  /** The carets to draw on a page that is just mounting. */
  carets: (documentId: string) => ReadonlyMap<string, RemoteCaretState>
  /** The page is up: a face pressed for someone in this document takes the caret to theirs. */
  arrived: (documentId: string) => void
  /** The person moved, typed, or left the page (`null`). */
  moved: (documentId: string | null, state: EditorState | null) => void
  /**
   * What the page's transaction becomes (S-17): itself, the same change as a suggestion in
   * Suggesting, or a plain edit in Editing; `null` when this person may not make it, said once.
   */
  rewrite: (tr: Transaction) => Transaction | null
  /** The page's document, or what it shows of its suggestions, may have changed; `arrived` when
   *  the page first shows it or someone else changed it. */
  changed: (documentId: string, arrived?: boolean) => void
  /** The suggestions' drawing, once it has loaded. */
  plugins: () => readonly Plugin[]
  /** Whether the page takes typing now: not while Viewing or previewing. */
  editable: () => boolean
}

/** The manuscript of one document, for the one canvas on it. */
class Binding implements LiveManuscript {
  attached = false
  lastState: EditorState | null = null
  dispatching = false
  /** The mode, modes and preview the studio was last told of (`publish`). */
  published = ''
  /** The canvas's own plugins and the carets', without the suggestions' drawing. */
  private base: readonly Plugin[] = []
  private readonly listeners = new Set<(state: EditorState) => void>()

  constructor(
    private readonly held: Held,
    private readonly documentId: string,
    private readonly remember: (documentId: string) => void,
    private readonly hooks: BindingHooks,
  ) {}

  attach = (plugins: readonly Plugin[]): EditorState => {
    const carets = remoteCaretsPlugin(() => this.hooks.carets(this.documentId))
    this.base = [...plugins, carets]
    this.held.canvasPlugins.set(this.documentId, [...this.base, ...this.hooks.plugins()])
    this.attached = true
    this.remember(this.documentId)
    const state = this.held.client.reconfigure(this.documentId)!
    this.lastState = state
    this.hooks.arrived(this.documentId)
    this.hooks.moved(this.documentId, state)
    this.hooks.changed(this.documentId, true)
    return state
  }

  /** The suggestions' drawing arrived (`loadSuggestedEdits`): the page takes it. */
  replug(): void {
    if (!this.attached) return
    this.held.canvasPlugins.set(this.documentId, [...this.base, ...this.hooks.plugins()])
    this.held.client.reconfigure(this.documentId)
    this.follow()
  }

  dispatch = (tr: Transaction): EditorState => {
    // A change this person may not make changes nothing on the page (S-6b): it stays as it is,
    // and the studio says why. In Suggesting it is made as a suggestion (S-17).
    const made = this.hooks.rewrite(tr)
    if (!made) {
      this.lastState = this.held.client.documentState(this.documentId)!
      return this.lastState
    }
    // The client tells this file what changed while it applies the canvas's own
    // transaction; that is not news to the canvas, which is about to show it.
    this.dispatching = true
    let next: EditorState
    try {
      next = this.held.client.dispatch(this.documentId, made)
    } finally {
      this.dispatching = false
    }
    this.lastState = next
    this.hooks.moved(this.documentId, next)
    if (next.doc !== made.before) this.hooks.changed(this.documentId)
    return next
  }

  editable = (): boolean => this.hooks.editable()

  now = (): EditorState => this.held.client.documentState(this.documentId)!

  show = (tr: Transaction): void => {
    this.held.client.dispatch(this.documentId, tr)
    this.follow()
  }

  subscribe = (listener: (state: EditorState) => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  detach = (): void => {
    this.held.canvasPlugins.delete(this.documentId)
    this.attached = false
    this.lastState = null
    this.held.client.reconfigure(this.documentId)
    this.hooks.moved(null, null)
    this.hooks.changed(this.documentId)
  }

  /** The shared state moved other than by this canvas's own `dispatch`. */
  follow(): void {
    if (!this.attached || this.dispatching) return
    const state = this.held.client.documentState(this.documentId)
    if (!state || state === this.lastState) return
    this.lastState = state
    for (const listener of [...this.listeners]) listener(state)
    this.hooks.changed(this.documentId, true)
  }
}

/** The document a record in one of a document's collections belongs to: its id's first part. */
function documentOfRecord(recordId: string): string {
  const colon = recordId.indexOf(':')
  return colon === -1 ? recordId : recordId.slice(0, colon)
}

/** A change of the project and not of a page in it: nobody with some of its pages makes one. */
const beyondThePages = ({ collection }: RecordOp): boolean => PROJECT_LEVEL.has(collection) || collection === 'projectDocuments'

const PROJECT_LEVEL = new Set(['project', PROJECT_MATERIALS_COLLECTION, DELETED_MATERIALS_COLLECTION, FACTS_COLLECTION, HAND_OVERS_COLLECTION, WENT_OUT_COLLECTION])

/** How a linked local copy's adoption went: `withheld`, a file the account had no room for,
 *  kept on this device only, in the limit's own sentence (`projectFiles.ts`). */
interface Adoption {
  adopted: boolean
  withheld: string | null
}
const NOT_ADOPTED: Adoption = { adopted: false, withheld: null }

export function createSharedProjectsDoor(
  own: StudioStorage,
  tell: (change: LiveChange) => void,
  options: SharedProjectsEngineOptions,
): SharedProjectsDoor {
  const { codec } = options
  /** A document whole, from its writing and its records. */
  const documentIn = (view: RecordsView, id: string, doc: PMNode) => readDocument(view, id, codec.read(doc))
  const helds = new Map<string, Held>()
  /** Where this person's access to a project ended while this studio ran (S-8), by `fenceKey`:
   *  when. The store keeps the same fence across reloads and tabs (`sharedCopies.end`). */
  const endedHere = new Map<string, number>()
  /** Every change to the studio, but a document's own while its project hands over (ACCT-2):
   *  the page shows the writer's own words until it becomes the account's. */
  const emit = (change: LiveChange): void => {
    if (change.kind === 'document' && handingOver(change.documentId)) return
    tell(change)
  }
  /** Every shared project this studio has opened: its record is the server's, never the
   *  writer's own, even after it closes here (S-12, `projects.save`). */
  const opened = new Set<string>()
  const socketBase = (options.serverUrl ?? SERVER_URL).replace(/^http/, 'ws').replace(/\/+$/, '')

  // ---- the writer's own view state --------------------------------------------------------

  function lastDocuments(): Record<string, string> {
    try {
      const parsed = JSON.parse(own.viewState.get(LAST_DOCUMENT_KEY) ?? '{}') as unknown
      return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, string>) : {}
    } catch {
      return {}
    }
  }

  function rememberLast(sharedId: string, documentId: string): void {
    const all = lastDocuments()
    if (all[sharedId] === documentId) return
    own.viewState.set(LAST_DOCUMENT_KEY, JSON.stringify({ ...all, [sharedId]: documentId }))
  }

  /** The document last open in each of these projects is no longer kept; with `null`, in any. */
  function forgetLast(sharedIds: ReadonlySet<string> | null): void {
    const all = lastDocuments()
    const kept = sharedIds === null ? {} : Object.fromEntries(Object.entries(all).filter(([sharedId]) => !sharedIds.has(sharedId)))
    if (Object.keys(kept).length !== Object.keys(all).length) own.viewState.set(LAST_DOCUMENT_KEY, JSON.stringify(kept))
  }

  function movedHere(): string[] {
    try {
      const parsed = JSON.parse(own.viewState.get(MOVED_HERE_KEY) ?? '[]') as unknown
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
    } catch {
      return []
    }
  }

  function markMovedHere(projectId: string, moved: boolean): void {
    const all = movedHere().filter((id) => id !== projectId)
    own.viewState.set(MOVED_HERE_KEY, JSON.stringify(moved ? [...all, projectId] : all))
  }

  // ---- which shared project holds what -----------------------------------------------------

  function liveHelds(): Held[] {
    return [...helds.values()].filter((held) => held.live && openHere(held))
  }

  function inProject(held: Held, documentId: string): boolean {
    return held.pendingAdds.has(documentId) || projectDocumentIds(held.client).includes(documentId)
  }

  /** The shared project that knows this document: in it, on its way into it, or taken out of it. */
  function holderOfId(documentId: string): Held | null {
    for (const held of liveHelds()) {
      if (held.pendingAdds.has(documentId) || held.client.documentState(documentId) || inProject(held, documentId)) return held
    }
    return null
  }

  function holderOfDocument(document: StudioDocument): Held | null {
    return holderOfId(document.id) ?? liveHelds().find((held) => held.projectId !== null && held.projectId === document.projectId) ?? null
  }

  /** The document is in a project still handing over to the account (ACCT-2). */
  function handingOver(documentId: string): boolean {
    return holderOfId(documentId)?.handingOver === true
  }

  function holderOfProject(projectId: string): Held | null {
    return liveHelds().find((held) => held.projectId === projectId) ?? null
  }

  function heldDocumentIds(): Set<string> {
    const ids = new Set<string>()
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) ids.add(id)
      for (const id of held.client.documentIds()) ids.add(id)
      for (const id of held.pendingAdds.keys()) ids.add(id)
    }
    return ids
  }

  function newKey(held: Held): () => string {
    return () => newRecordId(held.client.clientId)
  }

  /** Tells the provider, once, that the server would not take a change of this person's. */
  function refuse(held: Held, reason: LiveRefusal, documentId?: string): void {
    if (held.offlineWork) held.refusedOffline = true
    // What was changed of the project here stands as the server has it.
    if (reason === 'not-allowed') emit({ kind: 'projects' })
    emit({ kind: 'refused', reason, text: refusalText(reason, held.client.role(), held.client.limits()?.somePages === true), ...(documentId === undefined ? {} : { documentId }) })
  }

  /**
   * Sends the changes this person's role allows (`mayWriteCollection`, the one table the
   * server checks too), and answers whether all of them were: a change the role does not
   * allow is never sent, and is said once. A document's change time on its own is no change
   * of the person's (it rides on a comment as on typing), so it is left out without a word.
   */
  function send(held: Held, ops: readonly RecordOp[]): boolean {
    const role = held.client.role()
    const some = held.client.limits()?.somePages === true
    const allowed = ops.filter((op) => mayWriteCollection(role, op.collection) && !(some && beyondThePages(op)))
    if (allowed.length > 0) {
      const ref = held.client.changeRecords(allowed)
      // A commenter's change the server refuses is a comment someone else wrote.
      if (!mayEditManuscript(role)) held.commentRefs.add(ref)
    }
    const withheld = ops.some((op) => !allowed.includes(op) && !isChangeTimeOnly(op))
    if (withheld) refuse(held, 'not-allowed')
    return !withheld
  }

  // ---- reading -----------------------------------------------------------------------------

  function read(held: Held, documentId: string): StudioDocument | null {
    const pending = held.pendingAdds.get(documentId)
    if (pending) return pending
    const state = held.client.documentState(documentId)
    if (!state || !inProject(held, documentId)) return null
    const written = held.lastWritten.get(documentId)
    if (written && held.fresh.has(documentId)) return written
    const arrived = documentIn(held.client, documentId, state.doc)
    const inPlace = arrived && linksHeldInPlace(written, arrived)
    // One that names no project is in the one it was read from, never in the reader's Notebook.
    const document = inPlace && held.projectId !== null && isDefaultProject(projectIdOf(inPlace)) ? { ...inPlace, projectId: held.projectId } : inPlace
    if (document) {
      held.lastWritten.set(documentId, document)
      held.fresh.add(documentId)
    }
    return document
  }

  function summaries(held: Held): DocumentSummary[] {
    const ids = [...projectDocumentIds(held.client), ...[...held.pendingAdds.keys()]]
    const out: DocumentSummary[] = []
    for (const id of new Set(ids)) {
      // One document that cannot be read is left out of the list, never the reason the whole
      // library goes unread (`librarySummaries.ts`; L13).
      let row: DocumentSummary | null = null
      try {
        row = readableSummary(read(held, id))
      } catch (error) {
        console.error('A shared document could not be read for the list', id, error)
      }
      if (!row) continue
      held.titles.set(id, row.title)
      out.push(row)
    }
    return out
  }

  function projectOf(held: Held): Project | null {
    const project = readProject(held.client, held.sharedId)
    if (project) held.lastProject = project
    return project
  }

  // ---- writing -----------------------------------------------------------------------------

  /** Asks the server to move a section, when this person's role may. */
  function moveSection(held: Held, documentId: string, sectionId: string, before: string | null): void {
    if (!mayEditManuscript(held.client.role())) {
      refuse(held, 'not-allowed')
      return
    }
    held.moveRefs.add(held.client.moveSection(documentId, sectionId, before))
  }

  /** Brings a document's shared manuscript to `document`: moves as intents, the rest as steps.
   *  Answers false when this person's role kept a change of the text back. */
  function patchManuscript(held: Held, document: StudioDocument, act?: boolean): boolean {
    const state = held.client.documentState(document.id)
    if (!state) return true
    const { tr, moves } = codec.patch(state, document, act)
    if ((tr || moves.length > 0) && !mayEditManuscript(held.client.role())) {
      refuse(held, 'not-allowed')
      return false
    }
    for (const move of moves) moveSection(held, document.id, move.sectionId, move.before)
    if (tr) {
      held.client.dispatch(document.id, tr)
      follow(held, document.id)
    }
    return true
  }

  /**
   * Holds back a document's change time while someone types (S-6b): it goes out at most once
   * every `STAMP_EVERY_MS`, and the last one always follows, on its own, when the time is up.
   */
  function throttleStamp(held: Held, documentId: string, ops: RecordOp[]): RecordOp[] {
    const index = ops.findIndex((op) => op.op === 'set' && op.collection === DOCUMENT_COLLECTION && op.id === documentId && 'updatedAt' in op.properties)
    if (index === -1) return ops
    const now = Date.now()
    const last = held.stampedAt.get(documentId)
    const every = STAMP_EVERY_MS
    if (last === undefined || now - last >= every) {
      held.stampedAt.set(documentId, now)
      return ops
    }
    const op = ops[index]!
    if (op.op !== 'set') return ops
    const { updatedAt: _held, ...rest } = op.properties
    const out = [...ops]
    if (Object.keys(rest).length > 0) out[index] = { ...op, properties: rest }
    else out.splice(index, 1)
    if (!held.stampTimers.has(documentId)) {
      held.stampTimers.set(documentId, setTimeout(() => sendStamp(held, documentId), last + every - now))
    }
    return out
  }

  /** The last change time held back, sent now if the server does not have it. */
  function sendStamp(held: Held, documentId: string): void {
    const timer = held.stampTimers.get(documentId)
    if (timer !== undefined) clearTimeout(timer)
    held.stampTimers.delete(documentId)
    if (helds.get(held.sharedId) !== held) return
    const written = held.lastWritten.get(documentId)
    const current = held.client.record(DOCUMENT_COLLECTION, documentId)
    held.stampedAt.set(documentId, Date.now())
    if (!written || !current || current.updatedAt === written.updatedAt) return
    send(held, [{ op: 'set', collection: DOCUMENT_COLLECTION, id: documentId, properties: { updatedAt: written.updatedAt } }])
  }

  function sendStamps(held: Held): void {
    for (const documentId of [...held.stampTimers.keys()]) sendStamp(held, documentId)
  }

  /** Everything of this studio's that waits to go, sent now: the typing waiting for its batch
   *  (ADR 0249 point 2) and the change time held back. */
  function sendNow(held: Held): void {
    sendStamps(held)
    held.client.sendNow()
  }

  /**
   * A document joins a shared project through this door (an import, a document put back
   * from the Trash): if this machine held it in another project of the writer's own, it
   * leaves that one, so it is in one project, not two.
   */
  function leaveOwnProject(document: StudioDocument): void {
    void own.documents
      .get(document.id)
      .then((mine) => (mine && mine.projectId !== document.projectId ? own.documents.delete(document.id) : undefined))
      .catch(() => {})
  }

  /**
   * The answers among these changes that the server would refuse (`mayWriteRecord`): somebody
   * else's, given in another project. A page brought from there comes without those yeses, and what
   * they asked for is a comment. One deleted here is known, so Undo brings it back.
   */
  function answersOfOthers({ client, userId, deletedAnswers }: Held, ops: readonly RecordOp[]): Set<unknown> {
    const others = new Set<unknown>()
    for (const op of ops) {
      if (op.collection !== COMMENTS || op.op === 'set') continue
      const answer = answerText(op.op === 'delete' ? client.record(COMMENTS, op.id) : op.properties)
      if (!answer) continue
      if (op.op === 'delete') deletedAnswers.add(answer)
      else if (!op.properties.fromSentPage && commentAuthorId(op.properties) !== userId && !deletedAnswers.has(answer) && !client.recordIds(COMMENTS).some((id) => answerText(client.record(COMMENTS, id)) === answer))
        others.add(op.properties.id)
    }
    return others
  }

  function write(written: StudioDocument, options: { manuscript: boolean; act?: boolean }): boolean {
    const held = holderOfDocument(written)
    if (!held) return false
    const { client } = held
    // Writing made before projects existed moved to the account under its own project's id there
    // (ACCT-3, `moveOnce`): a page or a copy still naming the default project writes into the
    // project it now belongs to.
    const document =
      held.projectId !== null && isDefaultProject(projectIdOf(written)) && inProject(held, written.id) ? { ...written, projectId: held.projectId } : written
    // Out of the shared project, into another: not through here. The document would leave
    // the project on the server for everyone in it, which nobody but its owner may decide
    // and no act of the studio's does today (ADR 0135 cut Move to; S-8 builds the owner's).
    if (held.projectId !== null && document.projectId !== held.projectId && inProject(held, document.id)) {
      refuse(held, 'stays-in-project')
      reread(held, document.id)
      return true
    }
    let kept = true
    if (held.pendingAdds.has(document.id)) {
      held.pendingAdds.set(document.id, document)
    } else if (!client.documentState(document.id)) {
      if (!mayEditManuscript(client.role()) || client.limits()?.somePages) {
        refuse(held, 'not-allowed')
        return true
      }
      held.addRefs.set(client.addDocument(document.id, codec.toManuscript(document)), document.id)
      held.pendingAdds.set(document.id, document)
      leaveOwnProject(document)
    } else if (options.manuscript || !held.bindings.get(document.id)?.attached) {
      kept = patchManuscript(held, document, options.act)
    }
    let changes = documentChanges(client, document, newKey(held), held.lastWritten.get(document.id))
    const others = answersOfOthers(held, changes)
    if (others.size > 0) {
      kept = false
      // A yes with nothing written beside it is nothing more; a request's words are a comment.
      const comments = document.comments?.flatMap(({ verdict, ...comment }) => (!others.has(comment.id) ? [{ ...comment, ...(verdict && { verdict }) }] : verdict?.said === 'approved' && !comment.replies ? [] : [comment]))
      const allowed = { ...document, comments }
      if (held.pendingAdds.has(document.id)) held.pendingAdds.set(document.id, allowed)
      changes = documentChanges(client, allowed, newKey(held), held.lastWritten.get(document.id))
    }
    const ops = throttleStamp(held, document.id, changes)
    if (document.projectId === held.projectId) ops.push(...projectEntryChanges(client, document.id, newKey(held)))
    if (send(held, ops) && kept) {
      held.lastWritten.set(document.id, document)
      held.fresh.add(document.id)
    } else {
      // What the role kept back is taken off the page again: the document as the project has it.
      reread(held, document.id)
    }
    return true
  }

  // ---- what arrives ------------------------------------------------------------------------

  function followAll(held: Held): void {
    for (const binding of held.bindings.values()) binding.follow()
  }

  /** The studio reads a document again, as the project has it now. */
  function reread(held: Held, documentId: string): void {
    held.fresh.delete(documentId)
    emit({ kind: 'document', documentId })
  }

  /** The page on a document, if one is up, shows the shared state as it is now. */
  function follow(held: Held, documentId: string): void {
    held.bindings.get(documentId)?.follow()
  }

  function onDocumentArrived(held: Held, documentId: string): void {
    const pending = held.pendingAdds.get(documentId)
    if (!pending) return
    held.pendingAdds.delete(documentId)
    for (const [ref, id] of [...held.addRefs]) if (id === documentId) held.addRefs.delete(ref)
    // What was typed while the document was on its way goes after it.
    patchManuscript(held, pending)
    emit({ kind: 'documents' })
  }

  function onRecords(held: Held, changed: readonly { collection: string; id: string }[]): void {
    if (changed.length === 0) {
      held.fresh.clear()
      emit({ kind: 'projects' })
      emit({ kind: 'documents' })
      emit({ kind: 'savedLines' })
      for (const documentId of projectDocumentIds(held.client)) {
        emit({ kind: 'document', documentId })
        emit({ kind: 'takes', documentId })
        emit({ kind: 'cuts', documentId })
        emit({ kind: 'versions', documentId })
      }
      return
    }
    const documents = new Set<string>()
    const takes = new Set<string>()
    const cuts = new Set<string>()
    const versions = new Set<string>()
    let projects = false
    let list = false
    let savedLines = false
    for (const { collection, id } of changed) {
      // What was answered or asked about a fact is the project's, as the fact is.
      if (PROJECT_LEVEL.has(collection) || (collection === 'comments' && documentOfRecord(id) === FACT_COMMENTS)) projects = true
      else if (collection === 'projectDocuments') {
        projects = true
        list = true
      } else if (collection === 'document') {
        documents.add(id)
        list = true
      } else if (collection === 'takes') takes.add(documentOfRecord(id))
      else if (collection === 'cuts') cuts.add(documentOfRecord(id))
      else if (collection === 'savedLines') savedLines = true
      else if (collection === 'versions') versions.add(documentOfRecord(id))
      else documents.add(documentOfRecord(id))
    }
    if (projects) emit({ kind: 'projects' })
    if (list) emit({ kind: 'documents' })
    if (savedLines) emit({ kind: 'savedLines' })
    for (const documentId of documents) reread(held, documentId)
    for (const documentId of takes) emit({ kind: 'takes', documentId })
    for (const documentId of cuts) emit({ kind: 'cuts', documentId })
    for (const documentId of versions) emit({ kind: 'versions', documentId })
  }

  // ---- who is here -------------------------------------------------------------------------

  /** Where this person is goes out at most every `PRESENCE_EVERY_MS`; the last place always
   *  follows. The client sends it only while the page has nothing unconfirmed. */
  function moved(held: Held, documentId: string | null, state: EditorState | null): void {
    held.place = { documentId, selection: documentId !== null && state ? { anchor: state.selection.anchor, head: state.selection.head } : null }
    const wait = PRESENCE_EVERY_MS - (Date.now() - held.placeAt)
    if (documentId === null || wait <= 0) {
      sendPlace(held)
      return
    }
    held.placeTimer ??= setTimeout(() => sendPlace(held), wait)
  }

  function sendPlace(held: Held): void {
    if (held.placeTimer !== null) clearTimeout(held.placeTimer)
    held.placeTimer = null
    held.placeAt = Date.now()
    held.client.setPresence(held.place.documentId, held.place.selection)
  }

  /**
   * The other people's carets on this document, as this studio can place them now: someone
   * who spoke at the version this page holds is shown where they said, carried over this
   * page's own unconfirmed typing; someone who spoke at another version keeps the caret they
   * have (the plugin carries it through every change) until they speak again, as the old
   * co-writing link's session did (ADR 0235, T1-4).
   */
  function caretsFor(held: Held, documentId: string, state: EditorState): Map<string, RemoteCaretState | 'keep'> {
    const out = new Map<string, RemoteCaretState | 'keep'>()
    const version = collabVersion(state)
    const unconfirmed = sendableSteps(state)?.steps ?? []
    const size = state.doc.content.size
    for (const person of held.client.people()) {
      if (person.id === held.client.clientId || person.documentId !== documentId || person.anchor === null || person.head === null) continue
      if (person.version !== version) {
        out.set(person.id, 'keep')
        continue
      }
      let { anchor, head } = person
      for (const step of unconfirmed) {
        const map = step.getMap()
        anchor = map.map(anchor)
        head = map.map(head)
      }
      out.set(person.id, {
        name: person.name,
        colorIndex: colourIndex(person.color),
        anchor: Math.max(0, Math.min(anchor, size)),
        head: Math.max(0, Math.min(head, size)),
      })
    }
    return out
  }

  function caretsNow(held: Held, documentId: string): ReadonlyMap<string, RemoteCaretState> {
    const state = held.client.documentState(documentId)
    const out = new Map<string, RemoteCaretState>()
    if (!state) return out
    for (const [peer, caret] of caretsFor(held, documentId, state)) if (caret !== 'keep') out.set(peer, caret)
    return out
  }

  /** Redraws the carets on every open page, at the next quiet moment: never from inside a
   *  transaction the page or the client is still applying. */
  function queueCarets(held: Held): void {
    if (held.caretsQueued) return
    held.caretsQueued = true
    queueMicrotask(() => {
      held.caretsQueued = false
      if (helds.get(held.sharedId) !== held) return
      for (const [documentId, found] of held.bindings) if (found.attached) drawCarets(held, documentId, found)
    })
  }

  function drawCarets(held: Held, documentId: string, found: Binding): void {
    let state = held.client.documentState(documentId)
    if (!state || found.dispatching) return
    const shown = REMOTE_CARETS_META.getState(state) ?? new Map<string, RemoteCaretState>()
    const wanted = caretsFor(held, documentId, state)
    const updates: RemoteCaretUpdate[] = []
    for (const [peer, caret] of wanted) {
      if (caret === 'keep') continue
      const now = shown.get(peer)
      if (!now || now.anchor !== caret.anchor || now.head !== caret.head || now.name !== caret.name || now.colorIndex !== caret.colorIndex) {
        updates.push({ kind: 'set', peer, state: caret })
      }
    }
    for (const peer of shown.keys()) if (!wanted.has(peer)) updates.push({ kind: 'remove', peer })
    if (updates.length === 0) return
    for (const update of updates) state = held.client.dispatch(documentId, state.tr.setMeta(REMOTE_CARETS_META, update))
    found.follow()
  }

  /** Where a face's person is on this page, or `null` when this studio cannot place them. */
  function placeOf(held: Held, documentId: string, personId: string, state: EditorState): number | null {
    const shown = REMOTE_CARETS_META.getState(state)?.get(personId)
    if (shown) return shown.head
    const caret = caretsFor(held, documentId, state).get(personId)
    return caret && caret !== 'keep' ? caret.head : null
  }

  /** Puts this studio's caret at a face's person's, in view, on a page that is up. */
  function placeAt(held: Held, documentId: string, personId: string): void {
    const state = held.client.documentState(documentId)
    const found = held.bindings.get(documentId)
    if (!state || !found?.attached || helds.get(held.sharedId) !== held) return
    const head = placeOf(held, documentId, personId, state)
    if (head === null) return
    // The view scrolls to a selection a newer state asks for (`scrollIntoView`).
    held.client.dispatch(documentId, state.tr.setSelection(TextSelection.near(state.doc.resolve(head))).scrollIntoView())
    found.follow()
  }

  /** The page of this document is up: a face pressed for someone in it takes the caret to
   *  theirs once the page has settled, after the caret a page lands with (`useProseCanvas`). */
  function arrived(held: Held, documentId: string): void {
    const target = held.goTo
    if (target === null || target.documentId !== documentId) return
    held.goTo = null
    setTimeout(() => placeAt(held, documentId, target.personId), 0)
  }

  function goTo(personId: string): string | null {
    for (const held of liveHelds()) {
      const person = held.client.people().find((candidate) => candidate.id === personId)
      if (!person) continue
      const { documentId } = person
      if (documentId === null) return null
      if (held.bindings.get(documentId)?.attached) placeAt(held, documentId, personId)
      else held.goTo = { documentId, personId }
      return documentId
    }
    return null
  }

  /** Everyone else here, one each (a person with two tabs open is one face), in the order they came. */
  function peopleOf(held: Held): LivePerson[] {
    const seen = new Map<string, number>([[held.userId, -1]])
    const out: LivePerson[] = []
    for (const person of held.client.people()) {
      const at = seen.get(person.userId)
      // A person with two tabs open is away only when every one of them is (S-16).
      if (at !== undefined) {
        if (at >= 0 && !person.away && out[at]!.away) out[at] = { ...out[at]!, away: false }
        continue
      }
      seen.set(person.userId, out.length)
      out.push({
        id: person.id,
        userId: person.userId,
        name: person.name,
        color: colourIndex(person.color),
        documentId: person.documentId,
        animal: person.animal,
        picture: person.picture,
        away: person.away,
      })
    }
    return out
  }

  function me(held: Held): CommentAuthor {
    const self = held.client.people().find((person) => person.id === held.client.clientId)
    // Someone in by the link alone shows to the others as an animal, and still comments under
    // their own name (`a-link-visitor-without-an-account.md` step 5).
    return { id: held.userId, name: (self?.animal ? held.name : self?.name) || held.name || self?.name || '' }
  }

  // ---- documents deleted inside a shared project (S-12) -------------------------------------

  /**
   * A document deleted inside a shared project leaves the project's list for everyone, and
   * stays on the server with its records (`removeDocumentChanges`), as Notion keeps a deleted
   * page in its Trash (`restoring-a-deleted-page-inside-a-shared-item.md`): these are they,
   * each with when it was deleted (S-12b: `deletedAt` on its own record, written as it goes)
   * and its contents, to read.
   */
  function deletedDocuments(projectId: string): DeletedDocument[] | null {
    const held = holderOfProject(projectId)
    if (!held) return null
    const listed = new Set(projectDocumentIds(held.client))
    const out: DeletedDocument[] = []
    for (const id of held.client.documentIds()) {
      if (listed.has(id) || held.pendingAdds.has(id)) continue
      const state = held.client.documentState(id)
      const document = state ? documentIn(held.client, id, state.doc) : null
      const deletedAt = held.client.record(DOCUMENT_COLLECTION, id)?.deletedAt
      if (document) out.push({ id, title: document.title, deletedAt: typeof deletedAt === 'string' ? deletedAt : '', document })
    }
    return out
  }

  /** An editor puts a deleted document back where it was, for everyone. */
  function restoreDeleted(documentId: string): boolean {
    const held = holderOfId(documentId)
    if (!held || inProject(held, documentId) || !held.client.documentState(documentId)) return false
    if (!mayWriteCollection(held.client.role(), 'projectDocuments')) {
      refuse(held, 'not-allowed')
      return false
    }
    // Back in the project: no longer deleted (S-12b).
    const back: RecordOp[] = [...projectEntryChanges(held.client, documentId, newKey(held)), { op: 'set', collection: DOCUMENT_COLLECTION, id: documentId, properties: { deletedAt: null } }]
    if (!send(held, back)) return false
    held.fresh.delete(documentId)
    emit({ kind: 'projects' })
    emit({ kind: 'documents' })
    return true
  }

  // ---- offline work that did not merge ---------------------------------------------------------

  /**
   * Some of this studio's steps could not be merged (ADR 0236 §4, "Offline"; the client's
   * dropped count): what the document held before the merge is kept as a version, through
   * this door, so it is in the project's history for everyone, and the provider says so.
   * A role that may not keep versions has written no text to lose. The client carries its id to
   * the server with the steps (`keptOffline`), so a return begun again after the studio closed
   * keeps no second one, and the person whose words went can open it (C9-1).
   */
  function keepUnmerged(held: Held, documentId: string, before: PMNode): void {
    if (held.keptOffline.has(documentId)) return
    held.keptOffline.add(documentId)
    // Said once the work is all on the server (`settleOffline`), and said even when there is no
    // version to show: the work met someone else's.
    held.offlineWork = true
    const already = held.client.offlineSteps(documentId)?.kept
    if (already) {
      held.review ??= { documentId, versionId: already, before: null }
      return
    }
    if (!mayWriteCollection(held.client.role(), 'versions')) return
    const document = documentIn(held.client, documentId, before)
    if (!document) return
    const at = new Date()
    const name = me(held).name.trim()
    const label = `Offline changes${name && ` by ${isolateAuto(name)}`}, ${when(at, TIME)}`
    const version = makeVersion(document, at.toISOString(), label)
    send(held, versionChanges(documentId, version))
    emit({ kind: 'versions', documentId })
    held.client.keptOffline(documentId, version.id)
    held.review ??= { documentId, versionId: version.id, before: null }
  }

  /**
   * The server kept a page before somebody's offline changes, because they took out words
   * somebody else had written since (C9-1). The returning person is told once their work is all on
   * the server, as ever (`settleOffline`), or now when it already is; the person whose words went
   * is told now, whose changes they were.
   */
  function onReturned(held: Held, { documentId, by, name, before, kept }: ReturnedFrame): void {
    const review: OfflineReview = { documentId, versionId: kept, before }
    if (by !== held.userId) synced(true, review, name)
    else if (!held.offlineWork) synced(true, review)
    else if (!held.review?.before) held.review = review
  }

  /** The provider is told, with the notice that says it: this person's work, or `by`'s. */
  function synced(conflicts: boolean, review: OfflineReview | null, by?: string): void {
    emit({ kind: 'synced', conflicts, review, notice: (open) => offlineChangesSynced(conflicts, open, by) })
  }

  /** The work made offline has all reached the server: the provider is told, once, with the
   *  version to review if some of it met someone else's (`working-offline-on-a-shared-item.md`). */
  function settleOffline(held: Held): void {
    if (!held.offlineWork || held.client.status() !== 'live' || held.client.unconfirmed() > 0 || held.pendingAdds.size > 0) return
    const review = held.review
    const conflicts = held.keptOffline.size > 0 || review !== null
    const refused = held.refusedOffline
    held.offlineWork = false
    held.review = null
    held.refusedOffline = false
    held.keptOffline.clear()
    if (!refused) synced(conflicts, review)
  }

  // ---- this device's copy (S-12) ----------------------------------------------------------

  /** Writes this device's copy a moment after a change, once the project's content is here. */
  function copySoon(held: Held): void {
    if (held.copyTimer !== null || held.forgotten) return
    held.copyTimer = setTimeout(() => {
      held.copyTimer = null
      void writeCopy(held)
    }, COPY_AFTER_MS)
  }

  /** Everything the client holds, as this device's copy; a failure keeps the copy it had. */
  async function writeCopy(held: Held): Promise<void> {
    if (held.copyTimer !== null) clearTimeout(held.copyTimer)
    held.copyTimer = null
    // Checked as the copy is written, not only when the work that writes it began: access to the
    // project may have ended meanwhile (`ended`), and the store refuses the write if it has.
    if (!held.live || held.forgotten || held.withoutAccount || endedHere.has(fenceKey(held.userId, held.sharedId))) return
    const snapshot = held.client.snapshot()
    if (!snapshot) return
    const upTo = held.changes
    try {
      // With what it holds, for its card in the library (ACCT-3), which reads the copy live.
      if (!(await own.sharedCopies.update(held.userId, held.sharedId, { snapshot, personName: held.name, contents: projectContents(held.client) }, true))) return
    } catch {
      // The browser's storage refused (full, or blocked): the copy stays as it was.
      return
    }
    if (upTo > held.copied) {
      held.copied = upTo
      emit({ kind: 'saveState' })
    }
    await takeOutDeleted(held)
  }

  /** What the project deleted for good leaves this device too (C9-4): the bytes of its files, and
   *  what the writer's own stores kept of the project from before it moved to the account. */
  async function takeOutDeleted(held: Held): Promise<void> {
    const project = readProject(held.client, held.sharedId)
    const deleted = project?.deletedMaterials ?? []
    if (!project || deleted.length === held.deletedHere) return
    try {
      const { takeOutOfStores } = await import('../session/deletedMaterials')
      await takeOutOfStores(own, project.id, deleted)
      held.deletedHere = deleted.length
    } catch {
      // Tried again at the next copy.
    }
  }

  /** Whose unsent words have gone to the Notebook, by the copy they were in (`removeFromDevice`). */
  const wordsOut = new Set<string>()

  /**
   * These projects of `userId`'s leave this browser, or with `null` every one of theirs: each one
   * open here closes with nothing more written for it, and its copy, the document last open in it,
   * and the takes and cuts of its documents in the writer's own stores go, and its recorded reads
   * (ADR 0257 VD-9). A document the writer's own library still holds keeps its takes and cuts: it
   * is theirs, not the account's. The one way
   * a project goes from this browser: the person signed out (`leaveDevice`), let its work go
   * (`forget`), or lost access to it (`ended`), when `endedAt` says when and each copy's fence
   * takes its row.
   */
  async function removeFromDevice(userId: string, only: ReadonlySet<string> | null, endedAt?: number, keep = false): Promise<void> {
    const sharedIds = new Set(only ?? [])
    const documentIds = new Set<string>()
    const unsent = new Map<string, { snapshot: ClientSnapshot | null; title: string }>()
    // Closed at once, before anything is read: nothing more is written for them.
    for (const held of [...helds.values()]) {
      if (held.userId !== userId || (only !== null && !only.has(held.sharedId))) continue
      sharedIds.add(held.sharedId)
      for (const id of projectDocumentIds(held.client)) documentIds.add(id)
      held.forgotten = true
      if (held.copyTimer !== null) clearTimeout(held.copyTimer)
      held.copyTimer = null
      // One open here holds more than its copy does, which is a moment behind.
      if (keep) unsent.set(held.sharedId, { snapshot: held.client.snapshot(), title: held.lastProject?.title ?? '' })
      close(held)
    }
    const copies = (await own.sharedCopies.list(userId).catch(() => [])).filter((copy) => only === null || only.has(copy.sharedId))
    for (const copy of copies) {
      sharedIds.add(copy.sharedId)
      if (!copy.snapshot) continue
      for (const id of projectDocumentIds(collectionsView(copy.snapshot.records.collections))) documentIds.add(id)
      if (keep && !unsent.has(copy.sharedId)) unsent.set(copy.sharedId, { snapshot: copy.snapshot, title: copy.listing?.name ?? '' })
    }
    // Before any copy goes: what this person wrote and had not sent (ADR 0259 point 1).
    for (const { snapshot, title } of unsent.values()) {
      // Once: another tab's news of the same end may come while these are being put away.
      if (!snapshot?.clientId.startsWith(`${userId}:`) || wordsOut.has(snapshot.clientId)) continue
      wordsOut.add(snapshot.clientId)
      await keepWords(snapshot, title).catch((error: unknown) => console.error('Unsent words could not be kept', error))
    }
    if (only === null) await own.sharedCopies.removeAll(userId).catch(() => {})
    else if (endedAt !== undefined) for (const sharedId of sharedIds) await own.sharedCopies.end(userId, sharedId, endedAt).catch(() => {})
    else for (const sharedId of sharedIds) await own.sharedCopies.remove(userId, sharedId).catch(() => {})
    // Signed out, no one's last document is kept: the next person here starts from none.
    forgetLast(only === null ? null : sharedIds)
    // Nor which storage alert the person was shown (ACCT-7).
    if (only === null && own.viewState.get(STORAGE_TOLD_KEY)) own.viewState.set(STORAGE_TOLD_KEY, '')
    const ownList = await own.documents.list().catch(() => null)
    const ownDocuments = new Set(ownList?.map((summary) => summary.id))
    for (const id of documentIds) {
      if (ownDocuments.has(id)) continue
      own.takes.clearTakes(id)
      own.cuts.clearCuts(id)
    }
    // Signed out, every recording but those of the writer's own documents, and of their Trash,
    // goes: a document may have left the project, or its copy, since it was read.
    const mine = new Set([...ownDocuments, ...own.trash.trashSummaries().map((summary) => summary.id)])
    await own.recordings
      .open()
      .then((kept) =>
        kept.remove(({ documentId, sharedId }) =>
          !mine.has(documentId) && ((only === null && ownList !== null) || documentIds.has(documentId) || (sharedId !== null && sharedIds.has(sharedId)))),
      )
      .catch(() => {})
  }

  /**
   * The person signed out here (ACCT-4; ADR 0248 point 8): as tldraw deletes the account's data
   * kept in the browser at sign-out, nothing of their projects stays.
   */
  function leaveDevice(userId: string): Promise<void> {
    if (keepNext?.userId === userId) keepNext = null
    keepRun += 1
    for (const fenced of [...endedHere.keys()]) if (fenced.startsWith(`${userId}\n`)) endedHere.delete(fenced)
    return removeFromDevice(userId, null)
  }

  // ---- every project on this device (ACCT-6) -----------------------------------------------

  /** The list to keep next, when one arrives while another is being kept. */
  let keepNext: { userId: string; name: string; listings: readonly SharedCopyListing[]; listedAt: number } | null = null
  let keeper: Promise<void> | null = null
  /** Moves on at sign-out: a list being kept for the person who left stops. */
  let keepRun = 0

  /** The door's `live.keepEvery` (`studioStorage.ts`). */
  function keepEvery(userId: string, name: string, listings: readonly SharedCopyListing[], listedAt: number): void {
    keepNext = { userId, name, listings, listedAt }
    keeper ??= (async () => {
      while (keepNext) {
        const next: { userId: string; name: string; listings: readonly SharedCopyListing[]; listedAt: number } = keepNext
        keepNext = null
        const run = keepRun
        for (const listing of next.listings) {
          // Signed out, or a newer list to keep instead: what is kept already is not fetched again.
          if (run !== keepRun || keepNext) break
          await keepOne(next.userId, next.name, listing, next.listedAt).catch(() => {})
        }
      }
    })().finally(() => {
      keeper = null
    })
  }

  /**
   * One project of the list kept in this device's copy, fetched only when its change time moved
   * since the copy was last brought up to it. It is opened through the server for this alone and
   * let go once it holds the project as the server has it; the copy then names the list's time.
   *
   * Where this person's access to the project ended here, a list asked for before it ended
   * (`listedAt`) names what is no longer theirs, and keeps nothing; one asked for after it that
   * names the project says it is theirs again, and its fence goes (the grounding's Part 2 B).
   */
  async function keepOne(userId: string, name: string, listing: SharedCopyListing, listedAt: number): Promise<void> {
    if (listing.trashedAt !== null) return
    const fenced = endedHere.get(fenceKey(userId, listing.id)) ?? (await own.sharedCopies.endedAt(userId, listing.id).catch(() => null))
    if (fenced !== null) {
      if (listedAt <= fenced) return
      reopenHere(userId, listing.id)
    }
    const copy = await own.sharedCopies.get(userId, listing.id).catch(() => undefined)
    if (copy?.snapshot && (copy.keptAt ?? -1) >= listing.updatedAt) {
      // A copy kept before its card read what it holds (ACCT-3) is read here, with no fetching.
      if (!copy.contents) await own.sharedCopies.update(userId, listing.id, { contents: projectContents(collectionsView(copy.snapshot.records.collections)) }, false).catch(() => {})
      return
    }
    const found = helds.get(listing.id)
    if (found && !found.keeping) {
      // Open here: its copy keeps step with it as it changes.
      if (found.userId === userId) await own.sharedCopies.update(userId, listing.id, { listing, keptAt: listing.updatedAt }, false)
      return
    }
    // Work made here and not yet sent goes when the writer opens the project (S-12b's banner).
    if (found || (copy?.snapshot && snapshotHasUnsent(copy.snapshot))) return
    const held = start(listing.id, userId, name || copy?.personName || '', copy?.snapshot ?? null)
    held.keeping = true
    const whole = await arrivedWhole(held)
    // The writer opened it meanwhile: it is theirs now, and its copy is kept as it changes.
    if (!keptOnly(held)) return
    if (whole) {
      await writeCopy(held)
      await own.sharedCopies.update(userId, listing.id, { listing, keptAt: listing.updatedAt }, false)
    }
    // Asked again: the writer may have opened it while its copy was being written.
    if (keptOnly(held)) close(held)
  }

  /**
   * Still held only to keep this device's copy (ACCT-6). The writer may open the project at any
   * wait of the keeper's (`open`), and from then it is theirs: the keeper lets go only a project
   * it still keeps.
   */
  function keptOnly(held: Held): boolean {
    return helds.get(held.sharedId) === held && held.keeping
  }

  /** The project has arrived from the server whole (`caughtUp`), within `KEEP_WAIT_MS`. */
  async function arrivedWhole(held: Held): Promise<boolean> {
    for (let waited = 0; ; waited += 50) {
      if (!keptOnly(held)) return false
      if (held.client.caughtUp()) return true
      if (waited >= KEEP_WAIT_MS) return false
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }

  /**
   * The page went out of sight, the last moment a browser promises (ACCT-5; the grounding's
   * Part 5, 5.1 B: Chrome's Page Lifecycle and MDN): what waits to go is sent now and every open
   * project's copy is written now, neither waited on. `pagehide` stays for a browser that tells
   * only that; a phone closed from the app switcher never fires it.
   */
  function flushAsThePageHides(): void {
    for (const held of helds.values()) {
      sendNow(held)
      void writeCopy(held)
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flushAsThePageHides)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushAsThePageHides()
      // S-16: the others' face of this person fades while this studio is out of sight.
      for (const held of helds.values()) held.client.setAway(document.visibilityState === 'hidden')
    })
  }

  function onEvent(held: Held, event: SharedProjectEvent): void {
    // A project fetched only for this device's copy (ACCT-6) tells the studio nothing, and its
    // copy is written once it has arrived whole (`keepOne`).
    // The server let this person in: the project is theirs now, whatever ended before.
    if (event.type === 'status' && event.status === 'live' && !held.forgotten && !held.withoutAccount) reopenHere(held.userId, held.sharedId)
    if (held.keeping) {
      if (event.type === 'status' && event.status === 'live' && !held.live) {
        held.live = true
        held.projectId = sharedProjectRecordId(held.client)
        held.resolveJoined(true)
      }
      return
    }
    if (event.type !== 'presence' && event.type !== 'late' && event.type !== 'requests' && event.type !== 'returned') {
      held.changes += 1
      copySoon(held)
    }
    // Work made with the connection down (S-12): said once it has all reached the server.
    if (held.client.status() !== 'live' && held.client.unconfirmed() > 0) held.offlineWork = true
    switch (event.type) {
      case 'status':
        if (event.status === 'live' && !held.live) {
          held.live = true
          held.projectId = sharedProjectRecordId(held.client)
          held.resolveJoined(true)
        }
        emit({ kind: 'saveState' })
        if (event.status === 'offline') emit({ kind: 'people' })
        settleOffline(held)
        return
      case 'project':
        held.fresh.clear()
        held.projectId = sharedProjectRecordId(held.client)
        for (const documentId of [...held.pendingAdds.keys()]) if (held.client.documentState(documentId)) onDocumentArrived(held, documentId)
        followAll(held)
        queueCarets(held)
        emit({ kind: 'role' })
        publishAll(held)
        watchUntil(held)
        return
      case 'pages-gone':
        onPagesGone(held, event.documentIds, event.unsent)
        return
      case 'document': {
        held.fresh.delete(event.documentId)
        onDocumentArrived(held, event.documentId)
        follow(held, event.documentId)
        // Work of this studio's that met someone else's: some of it did not merge (S-6b), or it
        // was made offline and others changed the document meanwhile (S-12).
        if (event.before && (event.dropped > 0 || held.offlineWork)) keepUnmerged(held, event.documentId, event.before)
        emit({ kind: 'document', documentId: event.documentId })
        const title = held.titles.get(event.documentId)
        const now = read(held, event.documentId)?.title
        if (title === undefined || now !== title) emit({ kind: 'documents' })
        queueCarets(held)
        return
      }
      case 'document-removed':
        held.fresh.delete(event.documentId)
        emit({ kind: 'documents' })
        emit({ kind: 'document', documentId: event.documentId })
        return
      case 'records':
        if (event.remote) onRecords(held, event.changed)
        return
      case 'unconfirmed':
        followAll(held)
        emit({ kind: 'saveState' })
        queueCarets(held)
        settleOffline(held)
        if (event.count === 0 && held.closing) close(held)
        return
      case 'presence':
        emit({ kind: 'people' })
        queueCarets(held)
        return
      case 'late':
        emit({ kind: 'saveState' })
        return
      case 'role':
        emit({ kind: 'role' })
        publishAll(held)
        return
      case 'returned':
        onReturned(held, event.returned)
        return
      case 'requests':
        emit({ kind: 'requests', sharedId: held.sharedId, waiting: event.waiting })
        return
      case 'refused': {
        const documentId = event.ref === null ? undefined : held.addRefs.get(event.ref)
        if (documentId !== undefined) {
          held.addRefs.delete(event.ref!)
          held.pendingAdds.delete(documentId)
          emit({ kind: 'documents' })
        }
        const move = event.ref !== null && held.moveRefs.delete(event.ref)
        const comment = event.ref !== null && held.commentRefs.delete(event.ref)
        // The refusals a person can cause are said (S-6b): their role, or a comment someone
        // else wrote; a section that is gone by the time their move arrives, which leaves
        // the page as it is; a change too large to keep.
        if (event.reason === 'not-allowed') refuse(held, comment ? 'others-comment' : 'not-allowed')
        // G-2: the owner's projects hold all the room they may; the new document is not added.
        else if (event.reason === 'too-large' || event.reason === 'storage-full' || (event.reason === 'gone' && move)) refuse(held, event.reason, documentId)
        return
      }
      case 'moved':
        held.moveRefs.delete(event.ref)
        return
      default:
        return
    }
  }

  // ---- opening and closing -----------------------------------------------------------------

  /**
   * `copy`: this device's copy of the project (S-12). A copy with work not yet sent is taken
   * back under its own client id, so the server knows what it already has of it; one with
   * nothing to send is taken under a new id, since a second tab may hold the old one.
   */
  function start(sharedId: string, userId: string, name: string, copy: ClientSnapshot | null = null, visit: string | null = null): Held {
    let resolveJoined: (joined: boolean) => void = () => {}
    const joined = new Promise<boolean>((resolve) => {
      resolveJoined = resolve
    })
    const canvasPlugins = new Map<string, readonly Plugin[]>()
    const unsent = copy !== null && snapshotHasUnsent(copy) && copy.clientId.startsWith(`${userId}:`)
    const client = new SharedProjectClient({
      clientId: unsent ? copy.clientId : newClientId(userId),
      plugins: (documentId) => canvasPlugins.get(documentId) ?? [],
      sendEvery: options.sendEvery ?? SEND_TYPING_EVERY,
    })
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') client.setAway(true)
    if (copy) {
      try {
        client.restore(copy)
      } catch {
        // A copy this studio cannot read: the project comes whole from the server instead.
      }
    }
    const held: Held = {
      sharedId,
      userId,
      client,
      connection: new ProjectConnection({
        // The protocol this studio speaks (G-1): a server that cannot serve it says why.
        url: `${socketBase}/api/projects/${encodeURIComponent(sharedId)}/live?protocol=${SHARED_PROJECT_PROTOCOL}${visit === null ? '' : `&visitor=${visit}`}`,
        client,
        WebSocketImpl: options.WebSocketImpl,
        backoffMs: options.backoffMs,
        checkForUpdate: checkForAppUpdate,
        onClose: ({ accessEnded }) => {
          if (!held.live) held.resolveJoined(false)
          // A studio too old for the server (`updateRequired`) stays open, offline: its changes
          // wait in this device's copy and go out after the reload (S-12).
          emit({ kind: 'saveState' })
          if (accessEnded) ended(held)
        },
      }),
      joined,
      resolveJoined: (value) => resolveJoined(value),
      live: false,
      projectId: null,
      closing: false,
      canvasPlugins,
      bindings: new Map(),
      lastWritten: new Map(),
      fresh: new Set(),
      lastProject: undefined,
      pendingAdds: new Map(),
      addRefs: new Map(),
      titles: new Map(),
      pagesLimit: theirPages((id) => client.recordIds(PROJECT_MATERIALS_COLLECTION).some((record) => client.record(PROJECT_MATERIALS_COLLECTION, record)?.id === id)),
      unsubscribe: () => {},
      name,
      place: { documentId: null, selection: null },
      placeAt: 0,
      placeTimer: null,
      caretsQueued: false,
      goTo: null,
      moveRefs: new Set(),
      commentRefs: new Set(),
      deletedAnswers: new Set(),
      stampedAt: new Map(),
      stampTimers: new Map(),
      copyTimer: null,
      untilTimer: null,
      forgotten: false,
      deletedHere: 0,
      changes: 0,
      copied: 0,
      offlineWork: unsent,
      keptOffline: new Set(),
      review: null,
      refusedOffline: false,
      handingOver: false,
      keeping: false,
      withoutAccount: visit !== null,
      mode: null,
      preview: 'show',
      edits: null,
    }
    held.unsubscribe = client.subscribe((event) => onEvent(held, event))
    helds.set(sharedId, held)
    opened.add(sharedId)
    // Opened from this device's copy: its content is here now, before the server answers.
    const restored = copy !== null ? sharedProjectRecordId(client) : null
    if (restored !== null) {
      held.live = true
      held.projectId = restored
      held.resolveJoined(true)
    }
    held.connection.connect()
    watchUntil(held)
    return held
  }

  // ---- some pages, until a day (C9-12) ---------------------------------------------------------

  /** A timer waits no longer than this; a last day further off is looked at again. */
  const LONGEST_WAIT_MS = 86_400_000
  /** How long before the end what is typed goes at once (`SEND_TYPING_EVERY` holds it up to ten seconds). */
  const LAST_WORDS_MS = 3_000

  /** Somebody's last day passes here at its own moment, whether the server can be reached or not. The
   *  server refuses them by its own clock whatever happens here. */
  function watchUntil(held: Held): void {
    if (held.untilTimer !== null) clearTimeout(held.untilTimer)
    held.untilTimer = null
    const until = held.client.limits()?.until ?? null
    if (until === null || helds.get(held.sharedId) !== held) return
    const left = until - Date.now()
    // What was typed in the last moments goes while the server still takes it.
    const wait = left > LAST_WORDS_MS ? left - LAST_WORDS_MS : left
    held.untilTimer = setTimeout(() => {
      if (Date.now() >= until) return ended(held)
      if (until - Date.now() <= LAST_WORDS_MS) sendNow(held)
      watchUntil(held)
    }, Math.max(0, Math.min(wait, LONGEST_WAIT_MS)))
  }

  /** Pages were taken from this person while they were here, or away: the one they are on closes. */
  function onPagesGone(held: Held, documentIds: readonly string[], unsent: ClientSnapshot | null): void {
    const title = held.place.documentId !== null && documentIds.includes(held.place.documentId) ? held.titles.get(held.place.documentId) : undefined
    // From somebody on the whole project no page is taken: one that is gone was deleted.
    if (title !== undefined && held.client.limits()?.somePages) emit({ kind: 'synced', conflicts: true, review: null, notice: () => noLongerShared(title) })
    for (const documentId of documentIds) {
      held.lastWritten.delete(documentId)
      held.titles.delete(documentId)
      emit({ kind: 'refused', reason: 'stays-in-project', text: null, documentId })
    }
    if (unsent) void keepWords(unsent, held.lastProject?.title ?? '')
  }

  /**
   * What this person wrote that can no longer be sent goes to their own Notebook, and they are told
   * (ADR 0259 point 1). Answers once it is kept: only then may the copy that held it go.
   */
  async function keepWords(snapshot: ClientSnapshot | null, project: string): Promise<void> {
    if (!snapshot || !snapshotHasUnsent(snapshot)) return
    const notes = notesOfUnsent(unsentWords(snapshot), project, new Date().toISOString())
    for (const note of notes) await own.documents.save(note)
    const [first] = notes
    if (!first) return
    emit({ kind: 'documents' })
    emit({ kind: 'synced', conflicts: true, review: { documentId: first.id, versionId: null, before: null }, notice: (open) => wordsInTheNotebook(project, open) })
  }

  function close(held: Held): void {
    if (helds.get(held.sharedId) !== held) return
    helds.delete(held.sharedId)
    held.unsubscribe()
    held.connection.close()
    held.resolveJoined(false)
    if (held.untilTimer !== null) clearTimeout(held.untilTimer)
    if (held.placeTimer !== null) clearTimeout(held.placeTimer)
    for (const timer of held.stampTimers.values()) clearTimeout(timer)
    held.stampTimers.clear()
    // The copy as the project closes: what is still on its way waits there for next time.
    if (held.copyTimer !== null || held.client.unconfirmed() > 0) void writeCopy(held)
    if (held.live && !held.keeping) {
      emit({ kind: 'projects' })
      emit({ kind: 'documents' })
      emit({ kind: 'saveState' })
      emit({ kind: 'people' })
    }
  }

  /**
   * The server ended this person's access (S-8): they were removed, or the owner deleted the
   * project forever. This device's copy goes with the access (S-12, `access-ended.md`: the
   * person "can't open or edit the file"; nothing is kept for them), the provider hears it
   * while the project is still here to be closed on the page, and then the project closes. A
   * project this studio let go (`release`) is no longer held, so nothing is said.
   */
  function ended(held: Held): void {
    if (helds.get(held.sharedId) !== held) return
    const project = held.live ? (held.lastProject ?? projectOf(held)) : null
    // Fenced before anything else runs: no work of this studio's, begun before or after, writes
    // the copy again until the project is theirs again (`keepOne`, `writeCopy`).
    const at = Date.now()
    endedHere.set(fenceKey(held.userId, held.sharedId), at)
    held.forgotten = true
    if (held.copyTimer !== null) clearTimeout(held.copyTimer)
    held.copyTimer = null
    if (project && !held.keeping) emit({ kind: 'ended', sharedId: held.sharedId, projectId: project.id, title: project.title })
    void removeFromDevice(held.userId, new Set([held.sharedId]), at, true)
  }

  /** The project is this person's again: a list asked for after its access ended names it, or
   *  the server let them in. Its fence goes, here and in the store. */
  function reopenHere(userId: string, sharedId: string): void {
    endedHere.delete(fenceKey(userId, sharedId))
    void own.sharedCopies.reopen(userId, sharedId).catch(() => {})
  }

  /** The writing of a document, to tell a local copy from the server's: its title and each
   *  section's words, in order. */
  function writingOf(document: StudioDocument): string {
    return JSON.stringify([document.title, document.sections.map((section) => [section.id, section.title, section.body])])
  }

  /** Every change of this studio's to the project has reached the server, within `ms`. */
  async function settled(held: Held, ms: number): Promise<boolean> {
    sendNow(held)
    for (let waited = 0; ; waited += 50) {
      if (helds.get(held.sharedId) !== held) return false
      if (held.client.status() === 'live' && held.client.unconfirmed() === 0 && held.pendingAdds.size === 0) return true
      if (waited >= ms) return false
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }

  /** Each project being adopted, so the library's migration and a move never run it twice. */
  const adopting = new Map<string, Promise<Adoption>>()

  /** The migration of a linked local copy (the door's `live.adopt`, `studioStorage.ts`). */
  function adopt(project: Project, userId: string, name: string): Promise<boolean> {
    return adoption(project, userId, name).then((outcome) => outcome.adopted)
  }

  function adoption(project: Project, userId: string, name: string): Promise<Adoption> {
    let running = adopting.get(project.id)
    if (!running) {
      running = adoptOnce(project, userId, name).finally(() => adopting.delete(project.id))
      adopting.set(project.id, running)
    }
    return running
  }

  async function adoptOnce(project: Project, userId: string, name: string): Promise<Adoption> {
    const sharedId = project.sharedId
    if (sharedId === undefined) return NOT_ADOPTED
    // Only a project of the writer's own still linked here is adopted; the shared project's own
    // record (which carries the same id while it is open) has nothing local to bring.
    const linked = (await own.projects.list()).some((candidate) => candidate.id === project.id && candidate.sharedId === sharedId)
    if (!linked) return { adopted: true, withheld: null }
    // Opened here for the migration alone, it is let go again once it is done; one the person
    // already has open stays open.
    const wasOpen = openHere(helds.get(sharedId))
    const adopted = await adoptOpen(project, sharedId, userId, name)
    const held = helds.get(sharedId)
    if (!wasOpen && held) {
      held.closing = true
      sendNow(held)
      if (held.client.unconfirmed() === 0) close(held)
    }
    return adopted
  }

  /**
   * The files the local project's materials keep, sent to the project's own place on the server
   * (the server keeps each project's files under its id, so a moved project or a duplicate has
   * none there until a device that holds them sends them), before anything of the local copy is
   * let go. Only a role that may add files sends them. `ok: false` while the server cannot be
   * reached: the adoption waits, and the same files sent again are kept once.
   */
  async function sendKeptFiles(project: Project, held: Held, trashed?: ProjectTrashRecord): Promise<FilesSent> {
    const role = held.client.role()
    if (role === null || !may(role, 'edit')) return { ok: true, withheld: null }
    const { fileKeysHere, projectDocumentIdsHere } = await import('./moveProjectToServer')
    const keys = trashed
      ? await fileKeysHere(project, trashed.documentIds, own, Date.now(), inTrashOf(trashed))
      : await fileKeysHere(project, await projectDocumentIdsHere(project, own), own)
    if (keys.length === 0) return { ok: true, withheld: null }
    const { sendFilesToServer } = await import('./projectFiles')
    return sendFilesToServer(held.sharedId, keys, own.materialFiles)
  }

  async function adoptOpen(project: Project, sharedId: string, userId: string, name: string): Promise<Adoption> {
    const outcome = await open(sharedId, userId, name)
    const held = helds.get(sharedId)
    if (!outcome.ok || !held) return NOT_ADOPTED
    const files = await sendKeptFiles(project, held)
    if (!files.ok || helds.get(sharedId) !== held) return NOT_ADOPTED
    const local: StudioDocument[] = []
    for (const summary of await own.documents.list()) {
      if (projectIdOf(summary) !== project.id) continue
      const document = await own.documents.get(summary.id)
      if (document) local.push(document)
    }
    const there = isDefaultProject(project.id) ? projectOf(held) : null
    const home = there && isHomeProject(there) ? there : null
    // A project this device sent itself (ACCT-2): the server holds what was sent, so a
    // document saved here since is newer, and goes to the server whole.
    const sentFromHere = movedHere().includes(project.id)
    for (const document of local) {
      const server = read(held, document.id)
      if (server && sentFromHere) {
        if (writingOf(server) !== writingOf(document) || server.updatedAt !== document.updatedAt) write(document, { manuscript: true })
      } else if (server) {
        // The server's writing wins; the local copy's, where it differs, is kept as a version
        // of the document on this device, which its history lists beside the server's.
        if (writingOf(server) !== writingOf(document)) own.versions.appendVersion(makeVersion(document, document.updatedAt))
      } else if (held.projectId !== null && (held.projectId === project.id || home) && mayEditManuscript(held.client.role())) {
        // Written on this machine and never on the server: it joins the shared project. The
        // Notebook's has another id there, and another device may have begun it (ADR 0262).
        write({ ...document, projectId: held.projectId }, { manuscript: true })
      } else {
        return NOT_ADOPTED
      }
    }
    if (home && mayEditManuscript(held.client.role())) {
      const joined = joinHomes(home, project)
      if (joined !== home) {
        send(held, projectChanges(held.client, joined, newKey(held), held.lastProject))
        held.lastProject = joined
      }
    }
    if (!(await settled(held, ADOPT_SETTLE_MS))) return NOT_ADOPTED
    for (const document of local) await own.documents.delete(document.id)
    await own.projects.delete(project.id)
    markMovedHere(project.id, false)
    leaveWhatCameAlong(held)
    emit({ kind: 'projects' })
    emit({ kind: 'documents' })
    return { adopted: true, withheld: files.withheld }
  }

  /**
   * What the project brought to the server that this browser still kept apart (ACCT-1's seed):
   * a saved version the project now holds as its own, and a document of this browser's Trash
   * the project now holds as a deleted one. Each goes from the writer's own stores, so Version
   * history and the Trash show it once.
   */
  function leaveWhatCameAlong(held: Held): void {
    const deleted = new Set((deletedDocuments(held.projectId ?? '') ?? []).map((document) => document.id))
    for (const record of own.trash.listTrash()) if (deleted.has(record.document.id)) own.trash.eraseTrashPermanently(record.id)
    for (const documentId of projectDocumentIds(held.client)) {
      const kept = new Set(readVersions<DocumentVersion>(held.client, documentId).map((version) => version.id))
      const mine = own.versions.listVersions(documentId)
      if (mine.some((version) => kept.has(version.id))) own.versions.replaceVersionsVerified(documentId, mine.filter((version) => !kept.has(version.id)))
    }
  }

  // ---- the one mover (ACCT-2) ----------------------------------------------------------------

  /** Each project on its way to the account, so a second call waits for the first. */
  const moving = new Map<string, Promise<AccountMove>>()
  /** Each project that arrived on the account from here, by its id here: Share, asked for a
   *  project the move at sign-in has just taken (ACCT-3), finds it there, never "gone". */
  const movedFromHere = new Map<string, string>()

  /** The door's `live.moveToAccount` (`studioStorage.ts`). */
  function moveToAccount(projectId: string, person: { id: string; name: string }): Promise<AccountMove> {
    let running = moving.get(projectId)
    if (!running) {
      running = moveOnce(projectId, person).finally(() => moving.delete(projectId))
      moving.set(projectId, running)
    }
    return running
  }

  function readMap(key: string): Record<string, string> {
    try {
      const parsed = JSON.parse(own.viewState.get(key) ?? '{}') as unknown
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? (parsed as Record<string, string>) : {}
    } catch {
      return {}
    }
  }

  function setInMap(key: string, id: string, value: string | null): void {
    const { [id]: _was, ...others } = readMap(key)
    own.viewState.set(key, JSON.stringify(value === null ? others : { ...others, [id]: value }))
  }

  /** The project's create key (`CREATE_KEYS_KEY`), minted and kept the first time it is asked for. */
  function createKeyOf(projectId: string): string {
    const kept = readMap(CREATE_KEYS_KEY)[projectId]
    if (kept !== undefined) return kept
    const minted = crypto.randomUUID()
    setInMap(CREATE_KEYS_KEY, projectId, minted)
    return minted
  }

  function inTrashOf(record: ProjectTrashRecord): InTrash {
    return { deletedAt: record.deletedAt, keptInTrashIds: record.keptInTrashIds }
  }

  async function moveOnce(projectId: string, person: { id: string; name: string }): Promise<AccountMove> {
    const failed = 'The project could not be shared. Try again.'
    // The default project, home of writing made before projects existed, is one of them too.
    const project = withDefaultProject(await own.projects.list().catch((): Project[] => [])).find((candidate) => candidate.id === projectId)
    if (!project) {
      const trashed = own.projectTrash.listProjectTrash().find((record) => record.id === projectId && record.state === 'trashed')
      if (trashed) return moveTrashed(trashed, person)
      const there = movedFromHere.get(projectId)
      return there === undefined ? { ok: false, reason: 'gone', message: failed } : { ok: true, sharedId: there }
    }
    let sharedId = project.sharedId
    if (sharedId === undefined) {
      // The seed's code is fetched the first time a project moves, as the first share's was.
      const { moveProjectToServer, projectDocumentIdsHere } = await import('./moveProjectToServer')
      // ONE NOTEBOOK A PERSON (ADR 0262): its key is the same on every device, so the first to send
      // it makes it, and each that comes after finds it and adds what it holds (`adoptOpen`).
      const createKey = isDefaultProject(project.id) ? HOME_CREATE_KEY : createKeyOf(project.id)
      const sent = await moveProjectToServer(project, await projectDocumentIdsHere(project, own), own, {
        toManuscript: (document): unknown => codec.toManuscript(document).toJSON(),
        sharer: person,
        createKey,
        // The default project's id means the fallback wherever the studio meets it, so it takes
        // its key as its id on the account.
        ...(isDefaultProject(project.id) ? { asProjectId: createKey } : {}),
      })
      if (!sent.ok) return { ok: false, reason: sent.reason, message: sent.message }
      sharedId = sent.value
      markMovedHere(project.id, true)
      await own.projects.save({ ...project, sharedId })
      setInMap(CREATE_KEYS_KEY, project.id, null)
      emit({ kind: 'projects' })
      emit({ kind: 'listed' })
    }
    // Held before it is live, so no page of it becomes the account's before `handOver`.
    let held = helds.get(sharedId)
    if (held && held.userId !== person.id) {
      close(held)
      held = undefined
    }
    held ??= start(sharedId, person.id, person.name)
    held.handingOver = true
    const adopted = await adoption({ ...project, sharedId }, person.id, person.name)
    if (!adopted.adopted) {
      held.handingOver = false
      emit({ kind: 'saveState' })
      return { ok: false, reason: 'unreachable', message: failed }
    }
    movedFromHere.set(project.id, sharedId)
    return adopted.withheld === null ? { ok: true, sharedId } : { ok: true, sharedId, withheld: adopted.withheld }
  }

  /**
   * A project of this browser's Trash to the account (ACCT-3; ADR 0248 point 4): sent with the
   * documents that went to the Trash with it and those already there, it arrives in its owner's
   * Trash with its time. It is fetched back for this alone, never shown, and let go here only once
   * every document it sent is on the server with the writing it had; its files go first.
   */
  async function moveTrashed(record: ProjectTrashRecord, person: { id: string; name: string }): Promise<AccountMove> {
    const failed = 'The project could not be shared. Try again.'
    let sharedId = readMap(TRASH_SENT_KEY)[record.id]
    if (sharedId === undefined) {
      const { moveProjectToServer } = await import('./moveProjectToServer')
      const sent = await moveProjectToServer(record.project, record.documentIds, own, {
        toManuscript: (document): unknown => codec.toManuscript(document).toJSON(),
        sharer: person,
        createKey: createKeyOf(record.id),
        inTrash: inTrashOf(record),
      })
      if (!sent.ok) return { ok: false, reason: sent.reason, message: sent.message }
      sharedId = sent.value
      setInMap(TRASH_SENT_KEY, record.id, sharedId)
      setInMap(CREATE_KEYS_KEY, record.id, null)
      emit({ kind: 'listed' })
    }
    if (helds.has(sharedId)) return { ok: false, reason: 'unreachable', message: failed }
    const held = start(sharedId, person.id, person.name)
    held.keeping = true
    let whole = await arrivedWhole(held)
    if (whole && helds.get(sharedId) === held) {
      const files = await sendKeptFiles(record.project, held, record)
      const trashed = new Map(own.trash.listTrash().map((kept) => [kept.document.id, kept.document]))
      whole =
        files.ok &&
        [...record.documentIds, ...record.keptInTrashIds].every((id) => {
          const sentHere = trashed.get(id)
          const state = held.client.documentState(id)
          const there = state ? documentIn(held.client, id, state.doc) : null
          return sentHere === undefined || (there !== null && writingOf(there) === writingOf(sentHere))
        })
    }
    if (keptOnly(held)) close(held)
    if (!whole) return { ok: false, reason: 'unreachable', message: failed }
    own.projectTrash.eraseProjectPermanently(record.id)
    setInMap(TRASH_SENT_KEY, record.id, null)
    emit({ kind: 'documents' })
    return { ok: true, sharedId }
  }

  /** The door's `live.handOver`: the project's pages become the account's. */
  function handOver(sharedId: string): void {
    const held = helds.get(sharedId)
    if (!held?.handingOver) return
    held.handingOver = false
    emit({ kind: 'saveState' })
  }

  /** Everything of an open shared project, as `read.ts` reads it back (S-8). */
  function content(sharedId: string): SharedProjectCopy | null {
    const held = helds.get(sharedId)
    if (!openHere(held) || !held.live) return null
    const found = readProjectContent(held.client, (documentId) => {
      const state = held.client.documentState(documentId)
      return state ? codec.read(state.doc) : null
    })
    if (!found) return null
    const versions: Record<string, DocumentVersion[]> = {}
    for (const document of found.documents) versions[document.id] = readVersions<DocumentVersion>(held.client, document.id)
    return { ...found, cuts: found.cuts as Record<string, readonly Cut[]>, versions }
  }

  async function open(sharedId: string, userId: string, name = '', visit: string | null = null): Promise<LiveOpenOutcome> {
    let held = helds.get(sharedId)
    let past = false
    if (held && held.userId !== userId) {
      // Signing in from a visit (S-13) sends what the visitor typed before the project reopens
      // under the account.
      if (held.withoutAccount) sendNow(held)
      close(held)
      held = undefined
    }
    if (!held && visit !== null) {
      held = start(sharedId, userId, '', null, visit)
    } else if (!held) {
      // This device's copy first (S-12): the project opens from it, with or without a connection.
      let copy = await own.sharedCopies.get(userId, sharedId).catch(() => undefined)
      // Their last day passed while the studio was closed: the copy goes, and the server is asked.
      if (copy && copyIsPast(copy)) {
        past = true
        await removeFromDevice(userId, new Set([sharedId]), undefined, true)
        copy = undefined
      }
      held = helds.get(sharedId) ?? start(sharedId, userId, name || copy?.personName || '', copy?.snapshot ?? null)
    }
    held.closing = false
    // Being kept for this device's copy (ACCT-6), it is the writer's now: its copy is kept as it
    // changes, and the studio hears of it from here on.
    if (held.keeping) {
      held.keeping = false
      held.changes += 1
      copySoon(held)
    }
    const joined = await held.joined
    const projectId = joined ? sharedProjectRecordId(held.client) : null
    if (!joined || projectId === null) {
      close(held)
      if (!past) return { ok: false, reason: 'failed' }
      emit({ kind: 'ended', sharedId, projectId: '', title: '', opening: true })
      return { ok: false, reason: 'ended' }
    }
    emit({ kind: 'projects' })
    emit({ kind: 'documents' })
    emit({ kind: 'savedLines' })
    const ids = projectDocumentIds(held.client)
    const last = lastDocuments()[sharedId]
    return { ok: true, projectId, documentId: last !== undefined && ids.includes(last) ? last : (ids[0] ?? null) }
  }

  function keepOnly(sharedId: string | null): void {
    for (const held of [...helds.values()]) {
      if (held.sharedId === sharedId || held.keeping) continue
      held.closing = true
      // What waits to go goes with it: the typing and the last change time held back.
      sendNow(held)
      if (held.client.unconfirmed() === 0) close(held)
    }
  }

  // ---- the door ----------------------------------------------------------------------------

  /** What the footer says (S-12, as COST-1 amends it): "Syncing" only while a change is late,
   *  still not on the server one window after it was due to go; a batch waiting for its turn
   *  is expected, and this device's copy holds it within a second (`COPY_AFTER_MS`). */
  function saveState(documentId: string): LiveSaveState | null {
    const held = holderOfId(documentId)
    if (!held || held.handingOver) return null
    if (held.client.status() !== 'live') return 'offline'
    return held.client.late() ? 'saving' : 'saved'
  }

  /** The server's own id for the shared project `documentId` is open in (MB-3; ADR 0244 §1):
   *  `held.sharedId`, the id every `/api/projects/:id/…` call needs — never `document.projectId`,
   *  the writer's own local grouping, which a shared document's record still carries and means
   *  something else entirely. `null` for a document that is not (or no longer) shared. */
  function sharedIdOf(documentId: string): string | null {
    const held = holderOfId(documentId)
    return held && !held.handingOver ? held.sharedId : null
  }

  /** What the footer says beside the saving state (S-12): how many changes wait to be sent, and
   *  whether this device's copy holds every change seen. */
  function saveDetail(documentId: string): { waiting: number; onDevice: boolean } | null {
    const held = holderOfId(documentId)
    if (!held || held.handingOver) return null
    return { waiting: held.client.unconfirmed() + held.pendingAdds.size, onDevice: !held.withoutAccount && held.copied >= held.changes }
  }

  // ---- suggestions (S-17; `reference/patterns/suggesting-edits.md`) -----------------------
  // The modes and what the page shows are here; the work itself is `suggestedEdits.ts`, fetched
  // once someone here suggests: a commenter, a document that holds a suggestion, an editor who
  // picks Suggesting.

  /** The modes this person may pick (rows 1 to 7; Steps 2 and 3): a commenter stays out of
   *  Editing, a viewer only views. A suggestion carries its suggester's name, so with no account
   *  (S-13) there is no Suggesting, as there is no commenting. The first is the one a person
   *  starts in. */
  function modesOf(held: Held): SuggestingMode[] {
    const role = held.client.role()
    const modes: SuggestingMode[] = mayEditManuscript(role) ? ['editing'] : []
    if (may(role, 'suggest') && !held.withoutAccount) modes.push('suggesting')
    modes.push('viewing')
    return modes
  }

  function modeOf(held: Held): SuggestingMode {
    const modes = modesOf(held)
    return held.mode !== null && modes.includes(held.mode) ? held.mode : modes[0]!
  }

  let suggestedEditsModule: Promise<{ suggestedEdits: typeof SuggestedEditsOf }> | null = null

  /** Fetches the suggestions' work for this project, once, and gives its pages their drawing. */
  function loadSuggestedEdits(held: Held): void {
    if (held.edits) return
    suggestedEditsModule ??= import('./suggestedEdits')
    void suggestedEditsModule.then(({ suggestedEdits }) => {
      if (held.edits || helds.get(held.sharedId) !== held) return
      held.edits = suggestedEdits({
        userId: held.userId,
        name: held.name,
        client: held.client,
        colourIndex,
        follow: (documentId) => follow(held, documentId),
        reread: (documentId) => {
          reread(held, documentId)
          follow(held, documentId)
        },
        read: (documentId) => read(held, documentId),
        writeRecords: (document) => {
          if (write(document, { manuscript: false })) emit({ kind: 'document', documentId: document.id })
        },
        newId: newKey(held),
      })
      for (const found of held.bindings.values()) found.replug()
      publishAll(held, true)
    })
  }

  /** A commenter suggests from the start; anyone else once the page holds a suggestion. */
  function wantsSuggestedEdits(held: Held, documentId: string): void {
    if (held.edits) return
    let holds = modesOf(held)[0] === 'suggesting'
    held.client.documentState(documentId)?.doc.descendants((node) => !(holds ||= holdsSuggestion(node)))
    if (holds) loadSuggestedEdits(held)
  }

  /** The page's transaction in this person's mode (`BindingHooks.rewrite`), on a page that takes
   *  it (`editable`). Until the work has loaded, only an editor in Editing changes the page,
   *  which then holds no suggestion. */
  function rewrite(held: Held, documentId: string, tr: Transaction): Transaction | null {
    if (!tr.docChanged) return tr
    const made = !editable(held) ? null : held.edits ? held.edits.rewrite(documentId, tr, modeOf(held) === 'suggesting') : tr
    if (!made) refuse(held, 'not-allowed')
    return made
  }

  /** Whether the page takes typing (`BindingHooks.editable`): never in Viewing or a preview,
   *  and in Suggesting only once its work has loaded, so no keystroke is refused meanwhile.
   *  Editing is only ever the mode of someone who may edit (`modesOf`). */
  function editable(held: Held): boolean {
    const mode = modeOf(held)
    return mode !== 'viewing' && held.preview === 'show' && (held.edits !== null || mode === 'editing')
  }

  /** The page shows its suggestions anew: a mode or a preview chosen. */
  function redraw(held: Held, documentId: string): void {
    const state = held.client.documentState(documentId)
    if (state) held.client.dispatch(documentId, state.tr.setMeta('addToHistory', false))
    follow(held, documentId)
    publish(held, documentId)
  }

  const nothing = (): null => null
  const NO_CARDS: readonly SuggestionCardItem[] = []
  const IDLE: Pick<LiveSuggesting, 'settleLimit' | 'settle' | 'atCaret' | 'step' | 'startThread'> = {
    settleLimit: nothing,
    settle: nothing,
    atCaret: nothing,
    step: nothing,
    startThread: nothing,
  }

  /** The page that is up tells the studio its suggestions (`suggestionBoard.ts`): only when they
   *  (`SuggestedEdits.cards`, the same list while they are the same), the mode or the preview
   *  changed, so a keystroke elsewhere redraws nothing. */
  function publish(held: Held, documentId: string, again = false): void {
    const found = held.bindings.get(documentId)
    const state = found && found.attached ? held.client.documentState(documentId) : undefined
    const current = suggestionBoard()
    const here = current !== null && current.documentId === documentId
    if (!found || !state) {
      if (here) tellSuggestions(null)
      return
    }
    const mode = modeOf(held)
    const modes = modesOf(held)
    const told = `${mode} ${modes.join()} ${held.preview}`
    const cards = held.edits ? held.edits.cards(state.doc) : NO_CARDS
    if (!again && here && found.published === told && current.cards === cards) return
    found.published = told
    const suggesting: LiveSuggesting = {
      mode,
      modes,
      preview: held.preview,
      // A mode this person may not pick is never theirs (`modeOf`).
      setMode: (next) => {
        held.mode = next
        held.preview = 'show'
        if (next === 'suggesting') loadSuggestedEdits(held)
        redraw(held, documentId)
      },
      setPreview: (next) => {
        held.preview = next
        redraw(held, documentId)
      },
      ...(held.edits ? held.edits.live(documentId) : IDLE),
    }
    // The corner's rows stay while the page does (`app/suggesting.tsx`).
    tellSuggestions({ documentId, suggesting, cards, commands: current?.commands })
  }

  function publishAll(held: Held, again = false): void {
    for (const [documentId, found] of held.bindings) {
      if (!found.attached) continue
      wantsSuggestedEdits(held, documentId)
      publish(held, documentId, again)
    }
  }

  function binding(documentId: string): LiveManuscript | null {
    const held = holderOfId(documentId)
    if (!held || held.handingOver || !held.client.documentState(documentId) || !inProject(held, documentId)) return null
    let found = held.bindings.get(documentId)
    if (!found) {
      found = new Binding(held, documentId, (id) => rememberLast(held.sharedId, id), {
        carets: (id) => caretsNow(held, id),
        arrived: (id) => arrived(held, id),
        moved: (id, state) => moved(held, id, state),
        rewrite: (tr) => rewrite(held, documentId, tr),
        changed: (id, arrived) => {
          if (arrived) wantsSuggestedEdits(held, id)
          publish(held, id)
          // The page's words moved: the document as last written is not what the state holds now.
          held.fresh.delete(id)
        },
        // Viewing shows the text without the suggestions (row 6).
        plugins: () => (held.edits ? [held.edits.plugin(() => (modeOf(held) === 'viewing' ? 'reject' : held.preview))] : []),
        editable: () => editable(held),
      })
      held.bindings.set(documentId, found)
    }
    return found
  }

  /** Every held document's takes (or cuts), by document, beside the writer's own. */
  function heldTakes(): Record<string, DocTakes> {
    const out: Record<string, DocTakes> = {}
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) {
        const filed = readTakes(held.client, id)
        if (filed.anchors.length > 0 || filed.takes.length > 0) out[id] = filed
      }
    }
    return out
  }

  function heldCuts(): Record<string, Cut[]> {
    const out: Record<string, Cut[]> = {}
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) {
        const list = readCuts<Cut>(held.client, id)
        if (list.length > 0) out[id] = list
      }
    }
    return out
  }

  /** The writer's own entries for the documents a shared project now answers for, kept as they are. */
  function ownPart<T>(state: Record<string, T>, held: ReadonlySet<string>, mine: Record<string, T>): Record<string, T> {
    const out: Record<string, T> = {}
    for (const [id, value] of Object.entries(state)) if (held.has(id)) out[id] = value
    for (const [id, value] of Object.entries(mine)) if (!held.has(id)) out[id] = value
    return out
  }

  function writeTakes(documentId: string, filed: DocTakes): boolean {
    const held = holderOfId(documentId)
    if (!held) return false
    // What the role kept back is taken off the page again, as a document's change is.
    if (!send(held, takesChanges(held.client, documentId, filed, newKey(held)))) emit({ kind: 'takes', documentId })
    return true
  }

  function writeCuts(documentId: string, list: readonly Cut[]): boolean {
    const held = holderOfId(documentId)
    if (!held) return false
    send(held, cutsChanges(held.client, documentId, list, newKey(held)))
    return true
  }

  function listCuts(documentId: string): Cut[] | null {
    const held = holderOfId(documentId)
    return held ? readCuts<Cut>(held.client, documentId) : null
  }

  function removeCutFromShared(cutId: string): boolean {
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) {
        const list = readCuts<Cut>(held.client, id)
        if (!list.some((cut) => cut.id === cutId)) continue
        send(held, cutsChanges(held.client, id, list.filter((cut) => cut.id !== cutId), newKey(held)))
        return true
      }
    }
    return false
  }

  /** Every version the shared projects hold, with the project that holds each. */
  function heldVersions(): { held: Held; version: DocumentVersion }[] {
    return liveHelds().flatMap((held) =>
      projectDocumentIds(held.client).flatMap((documentId) => readVersions<DocumentVersion>(held.client, documentId).map((version) => ({ held, version }))),
    )
  }

  /** A shared version's name or note, changed; `false` for a version this machine keeps. */
  function changeVersion(id: string, properties: Partial<Pick<DocumentVersion, 'label' | 'note'>>): boolean {
    const found = heldVersions().find(({ version }) => version.id === id)
    if (!found) return false
    const { held, version } = found
    send(held, [{ op: 'set', collection: 'versions', id: documentRecordId(version.docId, version.id), properties }])
    emit({ kind: 'versions', documentId: version.docId })
    return true
  }

  function heldSavedLines(): SavedLine[] {
    return liveHelds().flatMap((held) => readSavedLines(held.client))
  }

  function writeSavedLines(lines: readonly SavedLine[], ownWrite: (lines: readonly SavedLine[]) => void): void {
    const held = heldDocumentIds()
    for (const project of liveHelds()) {
      const ops = projectDocumentIds(project.client).flatMap((id) => savedLinesChanges(project.client, id, lines, newKey(project)))
      send(project, ops)
    }
    const kept = own.savedLines.readSavedLines().filter((line) => held.has(line.docId))
    ownWrite([...lines.filter((line) => !held.has(line.docId)), ...kept])
  }

  return {
    documents: {
      async list() {
        const mine = await own.documents.list()
        const shared = liveHelds()
        if (shared.length === 0) return mine
        const ids = heldDocumentIds()
        const projects = new Set(shared.map((held) => held.projectId))
        const kept = mine.filter((summary) => !ids.has(summary.id) && !(summary.projectId !== undefined && projects.has(summary.projectId)))
        return [...kept, ...shared.flatMap(summaries)].sort(newestFirst)
      },
      async whole() {
        const mine = await wholeOf(own.documents)
        const shared = liveHelds()
        if (shared.length === 0) return mine
        const ids = heldDocumentIds()
        const projects = new Set(shared.map((held) => held.projectId))
        const kept = mine.filter(({ id, projectId }) => !ids.has(id) && !(projectId !== undefined && projects.has(projectId)))
        return [...kept, ...shared.flatMap((held) => projectDocumentIds(held.client).flatMap((id) => read(held, id) ?? []))]
      },
      async get(id) {
        const held = holderOfId(id)
        if (!held) return own.documents.get(id)
        return read(held, id) ?? undefined
      },
      async save(document) {
        if (write(document, { manuscript: true })) return
        await own.documents.save(document)
      },
      async delete(id) {
        const held = holderOfId(id)
        if (!held) return own.documents.delete(id)
        held.pendingAdds.delete(id)
        // When it went, on its own record, for the project's Trash (S-12b).
        send(held, [...removeDocumentChanges(held.client, id), { op: 'set', collection: DOCUMENT_COLLECTION, id, properties: { deletedAt: new Date().toISOString() } }])
        emit({ kind: 'documents' })
      },
    },
    projects: {
      async list() {
        const mine = await own.projects.list()
        const shared = liveHelds()
        if (shared.length === 0) return mine
        const projects = shared.map(projectOf).filter((project): project is Project => project !== null)
        const ids = new Set(projects.map((project) => project.id))
        return [...mine.filter((project) => !ids.has(project.id)), ...projects]
      },
      async save(project) {
        const held = holderOfProject(project.id)
        if (held) {
          send(held, projectChanges(held.client, project, newKey(held), held.lastProject))
          held.lastProject = project
          return
        }
        // One project, never two (S-12): the record of a shared project this studio has had
        // open, saved after it closed (the provider's lists reconciled a moment late), is the
        // server's, and never becomes a project of the writer's own on this device.
        if (project.sharedId !== undefined && opened.has(project.sharedId)) return
        return own.projects.save(project)
      },
      async delete(id) {
        if (!holderOfProject(id)) return own.projects.delete(id)
        throw new Error('A shared project is not deleted from here.')
      },
    },
    takes: {
      readTakes: (docId) => {
        const held = holderOfId(docId)
        return held ? readTakes(held.client, docId) : own.takes.readTakes(docId)
      },
      writeTakes: (docId, filed) => {
        if (!writeTakes(docId, filed)) own.takes.writeTakes(docId, filed)
      },
      clearTakes: (docId) => {
        if (!writeTakes(docId, { anchors: [], takes: [] })) own.takes.clearTakes(docId)
      },
      readTakesState: () => ({ ...own.takes.readTakesState(), ...heldTakes() }),
      writeTakesStateVerified: (state) => {
        const held = heldDocumentIds()
        for (const [docId, filed] of Object.entries(state)) if (held.has(docId)) writeTakes(docId, filed)
        own.takes.writeTakesStateVerified(ownPart(own.takes.readTakesState(), held, state))
      },
      writeTakesVerified: (docId, filed) => {
        if (!writeTakes(docId, filed)) own.takes.writeTakesVerified(docId, filed)
      },
    },
    cuts: {
      appendCut: (cut) => {
        const list = listCuts(cut.docId)
        if (!list || !writeCuts(cut.docId, [cut, ...list])) own.cuts.appendCut(cut)
      },
      appendCutVerified: (cut) => {
        const list = listCuts(cut.docId)
        if (!list || !writeCuts(cut.docId, [cut, ...list])) own.cuts.appendCutVerified(cut)
      },
      listCuts: (docId) => listCuts(docId) ?? own.cuts.listCuts(docId),
      removeCut: (cutId) => {
        if (!removeCutFromShared(cutId)) own.cuts.removeCut(cutId)
      },
      removeCutVerified: (cutId) => {
        if (!removeCutFromShared(cutId)) own.cuts.removeCutVerified(cutId)
      },
      clearCuts: (docId) => {
        if (!writeCuts(docId, [])) own.cuts.clearCuts(docId)
      },
      readCutsState: () => ({ ...own.cuts.readCutsState(), ...heldCuts() }),
      writeCutsStateVerified: (state) => {
        const held = heldDocumentIds()
        for (const [docId, list] of Object.entries(state)) if (held.has(docId)) writeCuts(docId, list)
        own.cuts.writeCutsStateVerified(ownPart(own.cuts.readCutsState(), held, state))
      },
      replaceCutsVerified: (docId, list) => {
        if (!writeCuts(docId, list)) own.cuts.replaceCutsVerified(docId, list)
      },
      replaceCutsVerifiedAtomic: (docId, list) => {
        if (!writeCuts(docId, list)) own.cuts.replaceCutsVerifiedAtomic(docId, list)
      },
    },
    savedLines: {
      readSavedLines: () => {
        const held = heldDocumentIds()
        if (held.size === 0) return own.savedLines.readSavedLines()
        return [...own.savedLines.readSavedLines().filter((line) => !held.has(line.docId)), ...heldSavedLines()]
      },
      writeSavedLines: (lines) => writeSavedLines(lines, (kept) => own.savedLines.writeSavedLines(kept)),
      writeSavedLinesVerified: (lines) => writeSavedLines(lines, (kept) => own.savedLines.writeSavedLinesVerified(kept)),
    },
    versions: {
      appendVersion(version) {
        const held = holderOfId(version.docId)
        if (!held) return own.versions.appendVersion(version)
        send(held, versionChanges(version.docId, version))
        emit({ kind: 'versions', documentId: version.docId })
      },
      // A shared document's versions are the project's, then any this machine kept of it
      // before it was shared (S-5 moved the project, not its history), and any a migrated
      // local copy's differing writing became (S-12, `adopt`).
      listVersions: (docId) => {
        const held = holderOfId(docId)
        const mine = own.versions.listVersions(docId)
        return held ? [...readVersions<DocumentVersion>(held.client, docId), ...mine] : mine
      },
      listAllVersions: () => [...own.versions.listAllVersions(), ...heldVersions().map(({ version }) => version)],
      getVersion: (id) => heldVersions().find(({ version }) => version.id === id)?.version ?? own.versions.getVersion(id),
      updateVersionNote(id, note) {
        if (!changeVersion(id, { note: note.trim() })) own.versions.updateVersionNote(id, note)
      },
      updateVersionLabel(id, label) {
        if (!changeVersion(id, { label })) own.versions.updateVersionLabel(id, label)
      },
      // A shared document's versions stay with its records, as its document record does, so
      // a document put back from the Trash comes back with them.
      clearVersions: (docId) => own.versions.clearVersions(docId),
      readVersionsState: () => own.versions.readVersionsState(),
      writeVersionsStateVerified: (state) => own.versions.writeVersionsStateVerified(state),
      replaceVersionsVerified: (docId, versions) => own.versions.replaceVersionsVerified(docId, versions),
    },
    live: {
      saveState,
      sharedIdOf,
      saveDetail,
      hasUnsent: () => [...helds.values()].some((held) => held.client.unconfirmed() > 0 || held.pendingAdds.size > 0),
      async sendNow() {
        // What can reach the server now goes, and is given a moment to be confirmed; the
        // device's copy is written then, so it no longer holds it as unsent.
        const live = [...helds.values()].filter((held) => held.client.status() === 'live')
        await Promise.all(
          live.map(async (held) => {
            if (await settled(held, SEND_NOW_WAITS_MS)) await writeCopy(held)
          }),
        )
      },
      deletedDocuments,
      restoreDocument: restoreDeleted,
      // A page still the writer's own while its project hands over keeps its words (ACCT-2).
      write: (document, options) => (holderOfDocument(document)?.handingOver === true ? false : write(document, options)),
      moveSection(documentId, sectionId, before) {
        const held = holderOfId(documentId)
        if (!held || !held.client.documentState(documentId)) return false
        moveSection(held, documentId, sectionId, before)
        return true
      },
      manuscript: binding,
      readProject(projectId) {
        const held = holderOfProject(projectId)
        return held ? projectOf(held) : null
      },
      read(documentId) {
        const held = holderOfId(documentId)
        return held ? read(held, documentId) : null
      },
      async open(sharedId, userId, name) {
        if (userId !== null) return open(sharedId, userId, name)
        if (VISIT_TOKEN === null) return { ok: false, reason: 'failed' }
        return open(sharedId, await signedOutUserId(VISIT_TOKEN), '', VISIT_TOKEN)
      },
      withoutAccount: (documentId) => holderOfId(documentId)?.withoutAccount === true,
      keepOnly,
      content,
      release(sharedId) {
        const held = helds.get(sharedId)
        if (!held) return
        sendNow(held)
        close(held)
      },
      async copiedDocuments(userId) {
        const out: { sharedId: string; project: Project; document: StudioDocument }[] = []
        for (const copy of await own.sharedCopies.list(userId).catch(() => [])) {
          const held = helds.get(copy.sharedId)
          if (held?.live) {
            const project = readProject(held.client, copy.sharedId)
            for (const id of project ? projectDocumentIds(held.client) : []) {
              const document = read(held, id)
              if (document) out.push({ sharedId: copy.sharedId, project: project!, document })
            }
            continue
          }
          if (!copy.snapshot || copyIsPast(copy)) continue
          const view = collectionsView(copy.snapshot.records.collections)
          const project = readProject(view, copy.sharedId)
          for (const id of project ? projectDocumentIds(view) : []) {
            const entry = copy.snapshot.documents.find((candidate) => candidate.documentId === id)
            if (!entry) continue
            try {
              const document = documentIn(view, id, canvasSchema.nodeFromJSON(entry.doc))
              if (document) out.push({ sharedId: copy.sharedId, project: project!, document })
            } catch {
              // A document this schema cannot read is left out of the search, not the project.
            }
          }
        }
        return out
      },
      forget: (sharedId, userId, keep) => removeFromDevice(userId, new Set([sharedId]), undefined, keep),
      leaveDevice,
      keepEvery,
      adopt,
      moveToAccount,
      handOver,
      role: (documentId) => holderOfId(documentId)?.client.role() ?? null,
      pagesLimit: (documentId) => {
        const held = holderOfId(documentId)
        return held?.client.limits()?.somePages ? held.pagesLimit : null
      },
      me(documentId) {
        const held = holderOfId(documentId)
        return held ? me(held) : null
      },
      people(documentId) {
        const held = holderOfId(documentId)
        return held ? peopleOf(held) : []
      },
      goTo,
    },
  }
}
