/**
 * StudioProvider — the state hub for the walking skeleton (ADR 0005). Every screen
 * plugs into `useStudio()`; the storage backend is injected as a `DocumentRepository`
 * (ADR 0011), so the UI never knows or cares whether it is localStorage or IndexedDB.
 *
 * Model of work (ADR 0003 non-modal, DEV-D-025 explicit save):
 *  - Editing mutates the active document IN MEMORY and marks it `dirty`.
 *  - Reversible moves (reorder) happen immediately, no Accept/Reject ceremony.
 *  - A durable checkpoint happens only on explicit `save()`.
 *  - Between saves, a debounced crash-backup to localStorage means nothing is lost.
 */
import {
  Suspense,
  createContext,
  lazy,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { PhoneVersions } from './phoneSaving'
import type { JobWideChange } from './jobWideActs'
import type { PieceFrom } from './startProject'
import {
  addHeldBeat as addHeldBeatPure,
  addRangeComment as addRangeCommentPure,
  addMaterialPassageLink as addMaterialPassageLinkPure,
  addMaterial as addMaterialPure,
  addMaterialSource as addMaterialSourcePure,
  blankMaterialSource,
  addPromiseSetup,
  addSavedLine as addSavedLinePure,
  addTakeForSection,
  anchorForSection,
  blankMaterial,
  blankSection,
  chooseTakeForSection,
  clockTempos,
  createDocument,
  disambiguateDocumentTitle,
  type DocumentSeedContent,
  createProject as createProjectPure,
  backCatalogueFailureMessage,
  type ExportPresetId,
  formatClockWpm,
  cutTake as cutTakePure,
  documentLinks,
  documentPlayableRuntimeMinutes,
  documentTwoClocks,
  documentWordCount,
  emptyTakes,
  fileDocumentInProject,
  formatHeldSeconds,
  hasLink,
  insertSectionAt,
  DEFAULT_PROJECT_ID,
  isDefaultProject,
  isHomeProject,
  wholeOf,
  named,
  namedByFirstLine,
  isolateAuto,
  keptTakesFor,
  linkMaterialToSection,
  setSectionRole as setSectionRolePure,
  setSectionStage as setSectionStagePure,
  linksForSection,
  matchPastedText,
  createScreenNote as createScreenNotePure,
  deleteScreenNote as deleteScreenNotePure,
  createShotRow as createShotRowPure,
  editShotRow as editShotRowPure,
  deleteShotRow as deleteShotRowPure,
  createDoNotTranslate as createDoNotTranslatePure,
  deleteDoNotTranslate as deleteDoNotTranslatePure,
  createPronunciationAnchor as createPronunciationAnchorPure,
  detachPronunciationAnchor as detachPronunciationAnchorPure,
  createBreathMark as createBreathMarkPure,
  removeBreathMark as removeBreathMarkPure,
  breathMarksForSection,
  removeBreathMarksForSection,
  restoreBreathMarks,
  deliverablesOf,
  repurposeTargetsFor,
  deliverablesSliceForSection,
  removeDeliverablesForSection,
  removeSectionLink,
  restoreDeliverables,
  editScreenNote as editScreenNotePure,
  setScreenNoteHoldSeconds as setScreenNoteHoldSecondsPure,
  pullScreenNoteSourceQuote as pullScreenNoteSourceQuotePure,
  isDefaultPackaging,
  briefOf,
  emptyBrief,
  isBriefEmpty,
  projectBriefOf,
  projectLexiconOf,
  readBackConfirmation,
  resolveProjectBrief,
  liveDocumentRecordOf,
  resolveLiveDocument,
  withDocumentReason,
  withDocumentSetAside,
  withLiveDocument,
  withProjectBrief,
  withProjectLanguages,
  withProjectLexicon,
  withReadBackConfirmation,
  packagingOf,
  runtimeTargetOf,
  setPronunciationField,
  withDeliverables,
  withRuntimeTarget,
  makeSavedLine,
  makeVersion,
  openPromises,
  markPromisePayoff as markPromisePayoffPure,
  keepForeignPromise as keepForeignPromisePure,
  dropKeptPromise as dropKeptPromisePure,
  type ForeignPromise,
  migrateLegacyMaterials,
  migrateLegacyNotes,
  groupDocumentsByProject,
  migrateDocTakes,
  projectIdOf,
  projectTypeIdOf,
  reconcileProjectDocumentOrder,
  reorderProjectDocuments,
  reanchorTakes,
  translationsOf,
  withTranslations,
  addTranslation as addTranslationPure,
  removeTranslation as removeTranslationPure,
  setTranslationLanguage as setTranslationLanguagePure,
  setTranslationRegister as setTranslationRegisterPure,
  setTranslationNumerals as setTranslationNumeralsPure,
  setTranslationSection as setTranslationSectionPure,
  markTranslationSectionReviewed as markTranslationSectionReviewedPure,
  translatorNotesOf,
  withTranslatorNotes,
  setTranslationNote as setTranslationNotePure,
  setTranslatorNote as setTranslatorNotePure,
  type ParagraphDirectionSpan,
  type TextMark,
  heldBeatIntegrity,
  heldBeatsForSection,
  rangeCommentsForSection,
  reanchorDurableTextRange,
  passageLinksForSection,
  moveMaterialSource as moveMaterialSourcePure,
  removeMaterialSource as removeMaterialSourcePure,
  removePromise as removePromisePure,
  removeSavedLine as removeSavedLinePure,
  removeSection as removeSectionPure,
  splitSectionAt as splitSectionAtPure,
  removeHeldBeat as removeHeldBeatPure,
  removeHeldBeatsForSection,
  removeRangeComment as removeRangeCommentPure,
  addCommentReply as addCommentReplyPure,
  updateCommentReply as updateCommentReplyPure,
  removeCommentReply as removeCommentReplyPure,
  removeRangeCommentsForSection,
  removeLinksForSection,
  removePassageLinksForSection,
  removeMaterialPassageLink as removeMaterialPassageLinkPure,
  markPassage as markPassagePure,
  unmarkPassage as unmarkPassagePure,
  renameProject as renameProjectPure,
  withProjectNamed,
  reopenPromise as reopenPromisePure,
  reopenRangeComment as reopenRangeCommentPure,
  resolveRangeComment as resolveRangeCommentPure,
  moveUnit,
  outsideRows,
  unitAt,
  unitTitle,
  reorderHeldBeat as reorderHeldBeatPure,
  restoreHeldBeats,
  restoreRangeComments,
  restoreLinks,
  restorePassageLinks,
  labelTake as labelTakePure,
  restoreTake as restoreTakePure,
  searchDocuments,
  type BriefImportField,
  setSceneCard as setSceneCardPure,
  setHandoffNote as setHandoffNotePure,
  toggleBeat as toggleBeatPure,
  toggleScaffoldStep as toggleScaffoldStepPure,
  parkWorry as parkWorryPure,
  removeWorry as removeWorryPure,
  setConstraint as setConstraintPure,
  setSequenceStep as setSequenceStepPure,
  setObviousTake as setObviousTakePure,
  setSpark as setSparkPure,
  setWorrySettled as setWorrySettledPure,
  type ActiveConstraint,
  type ConstraintId,
  type ConstraintValue,
  resolveJobConstraints,
  setConstraintIn,
  withProjectConstraints,
  withReviewList,
  toggleSectionReel,
  unlinkFromDocument,
  reattachMaterialPassageEndpoint as reattachMaterialPassageEndpointPure,
  updateMaterial as updateMaterialPure,
  updateMaterialSource as updateMaterialSourcePure,
  updateSection,
  updateHeldBeat as updateHeldBeatPure,
  updateRangeComment as updateRangeCommentPure,
  withDefaultProject,
  withProjectType,
  type DocStatus,
  type DocTakes,
  type DocumentSummary,
  type DocumentVersion,
  type Format,
  type Brief,
  type Deliverables,
  type Packaging,
  type RuntimeTarget,
  type ScreenNoteKind,
  type ShotRowField,
  type LexiconEntry,
  type JobKeywordRow,
  type TermRenameInput,
  type TermRenamePlace,
  type TermRenameResult,
  type Project,
  type RangeComment,
  type RangeCommentStamp,
  type CommentAuthor,
  type CommentReply,
  type SavedLine,
  type SceneCard,
  type SearchHit,
  type Section,
  type StudioDocument,
  type Take,
  type TwoClocks,
  type MaterialItem,
  type insertPassageIntoSection as InsertPassageIntoSection,
  withAnswersOf,
  withStatus,
} from '@katib/core'
import {
  fetchTypeData,
  formatFor,
  listFormats,
  liveDocumentFormatFor,
  projectLanguageChoiceById,
  projectLanguageChoiceFor,
  projectTypeFor,
  type ProjectLanguageChoice,
} from '@katib/packs'
// T1-8 (ADR 0235 §4/§5): every store below is now reached through the one storage
// door (`storage.<member>.<fn>`, destructured once near the top of `StudioProvider`
// itself) instead of a top-level import — see `shared/persistence/studioStorage.ts`.
// The functions that do no I/O stay directly imported here, unchanged, exactly as
// `storageDoor.test.ts` (the door's guard) expects.
import { cutsOffThePage } from '@/shared/cutsOffThePage'
import { cutsByRow, makeCut, type Cut } from '@/shared/persistence/cutsStore'
import { lostTakesMessage } from '@/shared/persistence/takesStore'
import type { BackupDirectoryHandle, BackupFolderStatus } from '@/shared/persistence/backupFolderStore'
import { type StoragePersistedStatus } from '@/shared/persistence/storagePersistence'
import { type TrashSummary } from '@/shared/persistence/trashStore'
import { type ProjectTrashSummary } from '@/shared/persistence/projectTrashStore'
import type { PhoneAlertWords } from './phoneSaving'
import type { SaveCheck } from './sameProjectTwice'
import { oneAtATime, StudioStorageContext, type AccountMove, type DeletedDocument, type LivePerson, type LiveRefusal, type LiveSaveState, type OfflineReview, type StoreChange, type StudioStorage } from '@/shared/persistence/studioStorage'
import type { PageChange } from '@katib/core/projectPlaces'
import { may, type ProjectRole } from '@katib/core/sharedProject/roles'
import { OWN_COMMENTS_ONLY, roleLimit } from '@/features/sharing/roleLimits'
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import { joinHere } from './joinHere'
import type { JoinArranged } from './joinSections'
import { rebaseChange } from './ownChange'
import type { BackCatalogueFileResult, readBriefFile } from '@/shared/fileImports'
import { registerStudioSw } from '@/shared/pwa/registerStudioSw'
import { newlyDetachedMessage } from './detachedRecords'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { errorNotice, partNotLoaded, infoNotice, type Notice } from './notice'
import { loadFailureNotice, newVersionNotice } from './loadFailure'
import { hearDimmedReasons } from '@/shared/dimmedReason'
import type { MaterialFileSeam } from './materialFileActs'
import type { MaterialRemovalSeam } from './materialRemoval'

/** What the on-demand acts on materials need from the studio: their files, their removal. */
export type MaterialSeam = MaterialFileSeam & MaterialRemovalSeam
import { NoticeToast } from '@/shared/NoticeToast'
import { useCompactShell } from '@/shared/useCompactShell'
import type { PagesActed } from './pagesAct'
import { savesInTurn } from './savesInTurn'
import { flushSync } from 'react-dom'
import {
  readCanvasHistory,
  routeRedo,
  routeUndo,
  undoPosition,
  type CanvasHistory,
} from './undoRoute'
import {
  emptyUndoStack,
  recordEdit,
  redo as redoStep,
  undo as undoStep,
  type UndoStack,
} from './undoStack'

import { openPages, stepsOfThePage, type OpenPage } from './openPages'
import { readableSummary } from '@/shared/persistence/librarySummaries'

export type { Notice } from './notice'
export type { CanvasHistory } from './undoRoute'

export type StudioView = 'library' | 'editor'

/** What the provider asks of the account's mover (`features/sharing/moveToAccount.ts`). */
export interface AccountMoverHandle {
  made: (projectId: string) => void
  move: (projectId: string) => Promise<AccountMove>
  /** The writer's Notebook on the account, opened from this device's copy: whether it was not open. */
  home: () => Promise<boolean>
}

/** A search of the library: what it found, and the sentence its status line says when the
 *  documents could not be read (ADR 0237 C-4), or null. */
export interface LibrarySearch {
  hits: SearchHit[]
  failure: string | null
}

/** The longest unsaved work waits for its safety copy while the writer does not stop, in ms. */
const BACKUP_AT_MOST = 3000
/** The search results' status line when the documents could not be read. */
const SEARCH_FAILED = 'Sorry, your documents could not be searched.'

/** A change to the project's own names and terms, as `editProjectTerms` takes it. */
export type NamesEdit = (entries: readonly LexiconEntry[]) => readonly LexiconEntry[]

/** Finishes a document just made, before it is saved and opened (`createDocument`). */
export type DocumentShape = (made: StudioDocument) => StudioDocument | Promise<StudioDocument>

/** What one act does to the documents of a job: the ones it changed, changed. */
export type ChangeEveryDocument = (documents: readonly TermRenameInput[]) => TermRenameResult[]

/** What a rename across the job did: one row per document that changed, and the sentence for
 *  the line under the row it was run from when part or all of it could not be done, or null. */
export interface JobWideOutcome {
  changed: TermRenamePlace[]
  failure: string | null
}

/** Share's sentence when the project cannot reach the account from here. */
const NOT_MOVED: AccountMove = { ok: false, reason: 'unreachable', message: 'The project could not be shared. Try again.' }

export interface CrashRestore {
  available: boolean
  backedUpAt: string | null
  onRestore: () => void
  onDismiss: () => void
}

/** What one older file did on import: `fileImports.ts`, beside the import that makes it. */
export type { BackCatalogueFileResult }

/**
 * What one brief file did (ADR 0182). Never a boolean: the writer has to be able to see
 * which of their fields the file filled and, just as importantly, which of its passages
 * this studio's brief had no field for.
 */
export type BriefFileImportOutcome =
  | {
      ok: true
      placed: readonly { fieldId: string; heading: string }[]
      unplaced: readonly { heading: string; text: string; reason: 'no-matching-field' | 'field-already-written' }[]
      left: readonly string[]
    }
  | { ok: false; reason: string }

/**
 * Whether an unknown catch value is the browser's own "storage is full" error — a
 * DOMException named `QuotaExceededError`, checked by NAME rather than by message text
 * (Excalidraw's own real, shipped precedent, `local-first-data-safety.md` §5). Every
 * save path that can hit browser storage checks this the same way, so the writer is
 * never told the generic "could not be saved" when the honest, actionable answer is
 * "this browser's storage is full" (ADR 0112, extended to the project-save path by
 * ADR 0128).
 */
function isQuotaExceededError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'QuotaExceededError'
}

/**
 * What a banner is about (ADR 0237 C-4), so each comes down on its own fix: the open
 * document's save, the project's own record, the safety copy of what is on screen, the
 * backup folder, and the copy a browser without one is asked to download.
 */
type BannerKey = 'save' | 'project-save' | 'protect' | 'backup-folder'

/**
 * The ONE quota-specific message every save failure surfaces it with — written once so
 * the document-save path (`save()`, below) and the project-save path (`writeProject`,
 * below) can never say it two different ways. Unchanged from the text ADR 0112/0114
 * already shipped for the document-save case.
 */
const quotaExceededMessage = (what: string) =>
  `Sorry, this browser's storage for Katib Studio is full, so ${what} ` +
  'did not save. Your work is still here. Use File > "Download a copy ' +
  '(.ktb)…" to protect it, then free up space or try a different browser.'

/** No one else here: the writer's own project, or a shared one with nobody else in it. */
const NO_PEOPLE: readonly LivePerson[] = []

/**
 * Why a save runs, which decides whether it keeps a version. A Save the writer presses keeps
 * one every time (ADR 0011), and so does a phone's save on the way out of a document; a
 * phone's save after a pause waits for its version by the shared project's rule
 * (`phoneSaving.tsx`).
 */
type SaveReason = 'pressed' | 'pause' | 'leaving'

/** A phone's saving and its versions, fetched under 600px only (`phoneSaving.tsx`). */
const PhoneSaving = lazy(() => import('./phoneSaving'))
/** The same project open twice (T0, ADR 0256): fetched when a project kept on this device opens. */
const SameProjectTwice = lazy(() => import('./sameProjectTwice'))
const CleanPages = lazy(() => import('./cleanPages'))

/**
 * The one sentence for a change a shared project's server would not take (S-6b), or null
 * when nothing is said. What the person's role allows and their own comments only are greyed
 * on the control that asks (`shared/projectLimit.ts`); a change that still gets here, from a
 * control that forgot or from a role taken away while it was on its way, goes back with the
 * same sentence, never with no word (ADR 0236 §1.8).
 */
function refusalText(reason: LiveRefusal, role: ProjectRole | null): string | null {
  switch (reason) {
    case 'gone':
      return "That section is gone, so it wasn't moved."
    case 'too-large':
      return 'That change is too large to save to the project.'
    // G-2: a new document at the owner's storage limit (`a-limit-on-use.md`), the number the
    // server counts.
    case 'storage-full':
      return `Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`
    case 'not-allowed':
      return roleLimit(role, 'edit')
    case 'others-comment':
      return OWN_COMMENTS_ONLY
    case 'stays-in-project':
      return null
  }
}

/**
 * A request to show one of a document's saves compared with another, or with the page as it
 * is now. Raised by a derived document's stale line (ADR 0038) and by the offline notice's
 * Compare (S-6b), and satisfied by the editor page, which opens Version history on it (S-7).
 * Read-only from end to end: nothing on this path writes.
 */
export interface PendingComparison {
  documentId: string
  /** `null`: only the page the server kept is to be shown (`serverVersion`). */
  beforeVersionId: string | null
  /** `null`: the page as it is now (S-6b, the offline notice's Compare). */
  afterVersionId: string | null
  /** The page the server kept before somebody's offline changes (C9-1), shown beside
   *  `beforeVersionId`, the page as they had it. */
  serverVersion?: OfflineReview['before']
  /** The versions as Version history shows them (`VersionView`): a page since this person last
   *  opened it (C9-7). */
  view?: unknown
}

/** A comment a link asked to open on (S-9: a comment email's Reply and Open). */
export interface PendingComment {
  documentId: string
  commentId: string
  /** Reply: the comment's Reply field takes the caret. */
  reply: boolean
}

export interface StudioValue {
  // Library
  documents: DocumentSummary[]
  /** Trash rows carry `deletedAt` on top of the ordinary summary (see `TrashSummary`). */
  trashedDocuments: TrashSummary[]
  loadingLibrary: boolean
  refreshLibrary: () => Promise<void>
  /** Re-read the projects (S-8: after a shared project is kept on this machine or forgotten). */
  refreshProjects: () => Promise<void>
  /**
   * Make a document IN A PROJECT. `projectId` is required on purpose (ADR 0049 §2):
   * a document is never born outside a project, and the compiler is what enforces it.
   * `shape` finishes it before it is saved and opened: an episode's parts from the show's
   * template, an idea's notes as its first topic (ADR 0238).
   */
  createDocument: (formatId: string, projectId: string, title?: string, shape?: DocumentShape) => Promise<void>
  /** The Notebook (ADR 0262): a new note on the page, the place itself, and whether a phone shows its list. */
  startNote: () => Promise<void>
  openHome: () => Promise<void>
  /** The account's Notebook, opened behind the Library: its list and what was deleted from it. */
  reachHome: () => Promise<void>
  homeShown: boolean
  closeHome: () => void
  /** On a phone, the Notebook's list stands under the note about to open. */
  showHomeUnder: () => void
  /** A note just started and not typed in yet: its page opens with the caret in it, on a phone too. */
  freshNote: () => string | null
  showHome: (shown: boolean) => void
  /**
   * Cut one marked short out into its own Short document, in the same project
   * (ADR 0037 §4). Nothing is removed from the script; the mark and its plan stay.
   */
  promoteShort: (sectionId: string) => Promise<void>
  /**
   * The Formats the OPEN document declares it turns into — its Format's own
   * `repurposeTargets`, resolved against the registry (ADR 0038). Empty for a document
   * whose Format declares none, which is what greys the whole `File ▸ Add document from Script`
   * group rather than hiding it.
   */
  repurposeTargets: Format[]
  /**
   * Make a new document of `targetFormatId` from the OPEN one, in the same project, stamped
   * with where it came from (ADR 0038): its sections copied once, or none of them where its
   * Format's documents start empty (ADR 0258), under the lane of `sectionId`, the section the
   * writer is in. The source is not touched and the two never fall back into step.
   */
  newFromScript: (targetFormatId: string, sectionId?: string | null) => Promise<void>
  /**
   * Open a document with two of its versions already chosen for comparison: the SOURCE of a
   * derived document with the two its stale line names, or a page since this person last
   * opened it (C9-7). It only ever READS: the comparison lens is read-only and this writes
   * nothing anywhere.
   */
  showComparison: (asked: PendingComparison) => Promise<void>
  /** The comparison a jump has asked for, until the editor page has opened it. */
  pendingComparison: PendingComparison | null
  clearPendingComparison: () => void
  /** Opens a document on one of its comments (S-9: a comment email's link), which the editor
   *  page selects once the document is open; `reply` puts the caret in its Reply field. */
  openComment: (documentId: string, commentId: string, reply?: boolean) => Promise<void>
  /** The comment a link asked for, until the editor page has selected it. */
  pendingComment: PendingComment | null
  clearPendingComment: () => void
  /** A shared project whose access ended while it was here (S-12): the shell shows "You need
   *  access" for it (`access-ended.md`), until `clearAccessEnded`. */
  accessEndedFor: string | null
  clearAccessEnded: () => void
  openDocument: (id: string) => Promise<void>
  /** Move a document and its owned working state to durable Trash. */
  requestDeleteDocument: (id: string) => void
  /** The same durable Trash transition used by menus and keyboard commands, of one or of several of a
   *  project's. `said` is what is told in place of its own notice, with the way to bring them all back. */
  deleteDocument: (which: string | readonly string[], said?: (undo: () => Promise<void>) => Notice | null) => Promise<void>
  restoreDocument: (id: string) => Promise<void>
  /**
   * The documents deleted from this project, for File ▸ Show deleted documents (S-12,
   * `restoring-a-deleted-page-inside-a-shared-item.md`): a shared project's, kept on the server
   * for any editor; the writer's own project's, in their Trash.
   */
  deletedDocumentsOf: (projectId: string) => DeletedDocument[]
  /** Puts a deleted document back in its project: through the server for a shared one. */
  restoreDeletedDocument: (which: string | readonly string[], quiet?: boolean) => Promise<void>
  /** Permanently erase a record that is already inside Trash. */
  eraseDocumentPermanently: (id: string) => void
  renameDocument: (id: string, title: string) => Promise<void>
  /**
   * Set part of one document's place in its job's sequence (ADR 0205) — the days after
   * the step before it, and why it is there. Takes a document ID because the Sequence
   * view edits a whole JOB, most of whose documents are not the one open.
   */
  setSequenceStep: (
    id: string,
    patch: { gapDays?: number | null; reason?: string | null },
  ) => Promise<void>
  /**
   * Change one document of the project, open or not: a stage chosen in a list of episodes. The
   * open one takes it as an edit, one step of Undo; another is read, changed and saved. False
   * when it could not be, for the control to say beside itself.
   */
  changeDocument: (id: string, change: (doc: StudioDocument) => StudioDocument, coalesceKey?: string) => Promise<boolean>
  /** A version of a document as it is given, under a name; `id` where two people's studios may both keep it,
   *  and it is one version. */
  keepVersion: (doc: StudioDocument, label: string, id?: string) => void
  /** One act on several pages of the project and its Brief at once: one Undo takes it back (`pagesAct.ts`). */
  actOnPages: (changes: readonly PageChange[], turned?: (stands: boolean) => void) => Promise<PagesActed>
  /** Move a document to where another stands in the project's order, one step of Undo. */
  moveDocument: (id: string, toId: string) => void
  /** Search every document's text ("have I written this before?"). Never rejects: a read that
   *  fails answers with no hits and the sentence the search results say in their status line. */
  searchLibrary: (query: string) => Promise<LibrarySearch>
  /** Save one selected Project and its related state as a portable `.ktb` copy. */
  exportProject: (projectId?: string) => Promise<void>
  /**
   * One document, one file, for another program to read — every route (ADR 0143).
   * Async because two of the three are: the Word encoder is downloaded on demand, and
   * the print dialog is the browser's. Never rejects; a failure becomes a notice.
   */
  exportActiveDocument: (preset: ExportPresetId) => Promise<void>
  /** Add one picked `.ktb` Project as a fresh, identity-reminted copy. */
  importProject: () => Promise<void>
  /**
   * Make a copy of one of the writer's own projects beside it, with its documents, by the
   * same copy a `.ktb` file carries (the shared project's own Duplicate, S-12; the
   * library journey's row 5, ADR 0247 point 4). The copy keeps the name.
   */
  duplicateProject: (id: string) => Promise<void>
  /** Open the Library-only TXT/Markdown back-catalogue import work area. */
  openBackCatalogueImport: () => void
  closeBackCatalogueImport: () => void
  backCatalogueImportOpen: boolean
  /** Read and persist files one at a time; each success is read-back verified. */
  importBackCatalogue: (
    files: readonly File[],
    choice: { formatId: string; projectId: string },
  ) => Promise<BackCatalogueFileResult[]>

  // Projects — one level of grouping above documents, never nested (ADR 0012, surface
  // brief 003). Every document belongs to exactly one; anything never filed belongs to
  // the default project, which always exists and can never be deleted.
  /**
   * Every project, the default one first. There is ALWAYS at least one — so a library
   * that has never made a project reads as a single group, which is what lets the
   * screen show no project chrome at all until a second one exists.
   */
  projects: Project[]
  /**
   * Make a new project. Answers with its id (or null if it could not be created).
   * `typeId` records the production kind (ADR 0023); omitting it makes a plain project,
   * exactly as before types existed.
   */
  createProject: (title?: string, typeId?: string, languageId?: string) => Promise<string | null>
  /**
   * The New project window's Create — make a typed project, seed the documents its type
   * declares, and land in the one you write first (ADR 0023). `languageId` is the window's
   * Language (a `PROJECT_LANGUAGE_CHOICES` id): the project is made in it, its documents
   * seeded in that language's own parts. Omitted, it is Automatic, as the tutorial is made.
   * `from` makes one the writer already has into that type (Write from it, `startProject.ts`).
   */
  createProjectOfType: (typeId: string, languageId?: string, from?: PieceFrom) => Promise<void>
  /**
   * The New project window (the owner's ruling of 2026-09-26: Pages' template chooser):
   * the library's New project button, the phone's create button and File ▸ New project…
   * open it, over the library or a project alike.
   */
  newProjectWindowOpen: boolean
  openNewProjectWindow: () => void
  closeNewProjectWindow: () => void
  /** Open a project: go INSIDE it and land on its first document (ADR 0023). */
  openProject: (projectId: string, documentId?: string) => Promise<void>
  /** Was the document on the page opened by opening its project (`ProjectType.opensOn`)? */
  openedAsProject: () => boolean
  /**
   * The project the open document belongs to, resolved through `projectIdOf` — so an
   * unfiled document reads as the default project rather than as nothing. Null in the
   * library, where no one project is open.
   */
  activeProject: Project | null
  renameProject: (id: string, title: string) => Promise<void>
  /**
   * Keep the id the server gave a project when it was first shared (S-5, ADR 0236 §1 point
   * 2): the one field that links this machine's copy to the shared project (`sharedId`). It is
   * written through the door like a rename, and changes nothing else, not even the project's
   * time: sharing is not an edit to the writing. `null` takes the link away (S-8: the project
   * came back from the server and a step after it failed).
   */
  linkProjectToServer: (id: string, sharedId: string | null) => Promise<void>
  /**
   * THE ONE MOVER (ACCT-2; ADR 0248 point 5): signed in, the account's mover
   * (`features/sharing/react/useAccountMover.ts`) is set here, and every project made in this
   * studio (New project, the tutorial, an import, a duplicate) goes to it; `null` signed out,
   * when nothing moves.
   */
  setAccountMover: (mover: AccountMoverHandle | null) => void
  /** Share: the project goes to the account now; its id there, or why not in Share's words. */
  moveToAccount: (projectId: string) => Promise<AccountMove>
  /** A project just made outside this provider (a shared project's Duplicate) goes to the
   *  account, as one made here does; nothing signed out. */
  keepOnAccount: (projectId: string) => void
  /**
   * A project moved to the account (ACCT-2): if a page of it is open, what was typed since it
   * last saved goes into the account's copy and the page becomes the account's in the same
   * moment, so no keystroke falls between the two; otherwise the project is let go here.
   */
  pageToAccount: (projectId: string, sharedId: string) => void
  /** Goes up each time a project reaches the person's list from here: the library reads it again. */
  accountListRead: number
  /**
   * This browser's own projects the account would not take (ACCT-3, ADR 0248 point 4), which the
   * library lists under "On this device" while the person is signed in; none signed out.
   */
  projectsOnThisDevice: readonly string[]
  /** The mover says which projects could not move (`features/sharing/moveToAccount.ts`). */
  setProjectsOnThisDevice: (projectIds: readonly string[]) => void
  /**
   * Move a project to durable Trash, with the work inside it (ADR 0141). It succeeds on
   * a project that still holds documents — that is the whole point — and never on the
   * default project, which has nowhere for its contents to go.
   */
  deleteProject: (id: string) => Promise<void>
  /** Projects in Trash, newest first — the other half of the one Trash page. */
  trashedProjects: ProjectTrashSummary[]
  /** Put a trashed project back, with the documents that went to Trash with it. */
  restoreProject: (id: string) => Promise<void>
  /** Erase a trashed project and every document of its own still in Trash. */
  eraseProjectPermanently: (id: string) => Promise<void>
  /**
   * The project just made, so the library can open its name for editing straight away
   * (the Finder "New Folder" move). Read it once and clear it.
   */
  justCreatedProjectId: string | null
  clearJustCreatedProject: () => void

  // A one-line, non-blocking status message (e.g. an import result, or a failure the
  // writer must see). Null when clear. See `notice.ts` for what each field means.
  notice: Notice | null
  dismissNotice: () => void
  /**
   * The banner above the page, or null (ADR 0237 C-4; `notices-that-pass.md` step 6): a
   * failure that puts the work at risk, or a function that stopped, kept until its problem
   * is solved. Its own slot, never the toast's, so no passing message replaces it.
   */
  banner: Notice | null
  /**
   * Put a notice up from a SCREEN rather than from an act in here (F6, C-046).
   *
   * The provider already posts its own for everything it does, and that stays the normal
   * case. This exists for the shape `promoteShort` above is the model of: an act that
   * deliberately leaves the writer exactly where they are and offers the way to what it
   * made — where the *way to it* is a piece of screen state (which view fills the middle)
   * that only the screen can know. Without it a screen's only route was to let the
   * provider post one sentence and then immediately overwrite it, which is two writes to
   * one slot in one tick.
   *
   * It is not a second toast: it is the same `notice` slot, the same one timer, the same
   * one `NoticeToast` (C-027).
   */
  showNotice: (notice: Notice) => void
  /**
   * The foot of the one notice region, once it is in the page: where a page draws a row of
   * its own under the toast with a portal (the library's offline banner, S-12b). Null until
   * the region mounts.
   */
  noticeFoot: HTMLElement | null

  // Navigation (non-modal: this is which screen is shown, not a capability gate)
  view: StudioView
  closeDocument: () => void

  // Active document
  activeDocument: StudioDocument | null
  activeFormat: Format | null

  // Editing (in memory; dirty until saved)
  editSection: (
    sectionId: string,
    patch: {
      title?: string
      body?: string
      threads?: string[]
      marks?: readonly TextMark[]
      paragraphDirections?: readonly ParagraphDirectionSpan[]
    },
    options?: EditOptions,
  ) => void
  /**
   * Run ONE operation over the whole open document, as one undo step (ADR 0174).
   *
   * `editSection` is the door for a patch to one section; this is the door for a change
   * that computes the WHOLE next document in core and hands it back — an Arabic
   * clean-up sweeping every section, and anything later of the same shape. It exists
   * because the alternative, replaying the result section by section through
   * `editSection`, would hand `updateSection` one enormous "everything between the first
   * and last change" edit per section and detach the writer's comments and links; the
   * core operation has already walked the funnel one small edit at a time and its
   * document is the one to keep. Marks dirty, records one ⌘Z step, and speaks up if
   * anything detached, exactly as `editSection` does.
   */
  // Named `applyProseOperation` when ADR 0174 added it, and renamed here (ADR 0176) by
  // its second caller: a finding's fix can land in a Packaging title, which is
  // writer-typed text the same checks judge but is not prose in the manuscript. The door
  // was always about the whole DOCUMENT, and the narrower name would have misled the
  // next reader.
  applyDocumentOperation: (run: (doc: StudioDocument) => StudioDocument, options?: { coalesceKey?: string; record?: boolean }) => void
  /** Set a section's threads (the named lanes it belongs to) — tagging from the manuscript. */
  setSectionThreads: (sectionId: string, threads: string[]) => void
  /** Say what a section IS, from the Format's own roles — or take the role off (`null`). */
  setSectionRole: (sectionId: string, role: string | null) => void
  /**
   * Say which reader a section is written FOR, from the rungs of the ladder its Format
   * declares — or take the mark off (`null`). The sibling of `setSectionRole` above, on
   * the question `role` does not answer (ADR 0216).
   */
  setSectionStage: (sectionId: string, stage: string | null) => void
  /**
   * Mark a section for a reel, or take the mark off again (surface brief 002). The mark
   * is part of the document, so it goes through the same door as every other edit: one
   * ⌘Z step, dirty until saved.
   */
  toggleReel: (sectionId: string) => void
  /**
   * Mark a section as a SETUP — "this section promises something" (ADR 0015). The
   * promise is open until a payoff is marked. Document data, so it goes through the
   * same door as every other edit: one ⌘Z step, dirty until saved.
   */
  markPromiseSetup: (sectionId: string) => void
  /** Mark a section as the PAYOFF that keeps an open promise. */
  markPromisePayoff: (promiseId: string, sectionId: string) => void
  /** Take the payoff mark off again — the promise goes back to open. */
  reopenPromise: (promiseId: string) => void
  /** Take a promise mark off the piece entirely. */
  removePromise: (promiseId: string) => void
  /**
   * Open promises made in the OTHER documents of this job that nothing there keeps
   * (ADR 0193). Read from the store when the open document changes, so the Inspector and
   * the Markers menu read one list rather than each building their own. Empty for a
   * project type that declares no cross-document payoff.
   */
  jobPromises: readonly ForeignPromise[]
  /**
   * This document's own open promises that another document of the job has taken as its
   * payoff, with the document that took it. Read alongside `jobPromises` and for the same
   * reason: without it a promise reads as open here and as kept there.
   */
  promisesKeptElsewhere: readonly { promiseId: string; byTitle: string }[]
  /** Mark the given section as the payoff for a promise made in another document. */
  keepPromiseFromElsewhere: (promise: ForeignPromise, sectionId: string) => void
  /** Take that mark off — the promise goes open again across the job. */
  dropKeptPromise: (id: string) => void
  /** Add measured silence associated with a Section. */
  addHeldBeat: (sectionId: string, durationSeconds: number, intention: string) => void
  editHeldBeat: (
    beatId: string,
    patch: { durationSeconds?: number; intention?: string },
  ) => void
  reorderHeldBeat: (beatId: string, toBeatId: string) => void
  removeHeldBeat: (beatId: string) => void
  /** `mentions`: the members of a shared project the text names with `@` (S-9). */
  addRangeComment: (sectionId: string, start: number, end: number, body: string, mentions?: readonly CommentAuthor[], asked?: RangeCommentStamp['asked']) => void
  editRangeComment: (id: string, body: string) => void
  resolveRangeComment: (id: string) => void
  reopenRangeComment: (id: string) => void
  removeRangeComment: (id: string) => void
  /** A reply under a comment (S-9), in the signed-in person's name in a shared project. */
  addCommentReply: (commentId: string, body: string, mentions?: readonly CommentAuthor[]) => void
  /**
   * The addresses a comment or a reply just posted named after `@` that are not in the shared
   * project, when the person may share it (S-15, `features/sharing/askToShare.ts`): the shell
   * opens Share in its invite view with them. `null` when nothing is asked.
   */
  shareAsk: readonly string[] | null
  /** The ask answered: Share closed, whatever was pressed in it. */
  clearShareAsk: () => void
  editCommentReply: (commentId: string, replyId: string, body: string) => void
  removeCommentReply: (commentId: string, replyId: string) => void
  reorderSections: (fromId: string, toId: string) => void
  /**
   * Add a blank section after `afterId` (or at the end), and hand back its id so the
   * screen can reveal it — null when there was no document to add to. `role` is the job it
   * is added to do, from a row that names one (a break).
   */
  addSection: (afterId?: string, role?: string) => string | null
  /**
   * Divide the section the writer is in at a body offset, and hand back the new
   * section's id so the screen can reveal it — null when the place is not a real one
   * (ADR 0166). The first half keeps the section's identity and everything anchored to
   * it; the second half is a new section immediately after.
   */
  splitSection: (sectionId: string, at: number, options?: SplitOptions) => string | null
  /** Put a section back together with the one after it (ADR 0166, ADR 0242 §4) — the
   *  inverse of `splitSection`, and one undo step like every other edit. Hands back the
   *  body offset where the two met, so the screen can put the caret there; null when
   *  there was nothing after it to join. */
  joinSectionWithNext: (sectionId: string, arrange?: JoinArranged) => Promise<number | null>
  /** Remove a section by id. */
  /** Several go as one: into Cuts together, and back together. */
  removeSection: (ids: string | readonly string[]) => void
  /** Re-insert a removed section at an index (for undo). */
  restoreSection: (section: Section, atIndex: number) => void
  setStatus: (status: DocStatus) => void
  renameActive: (title: string, options?: EditOptions) => void
  /**
   * Change the open document's packaging (ADR 0024). One door for the whole record:
   * the caller passes a pure `@katib/core` helper, so the product rules stay in core
   * and this stays a transport.
   *
   * `coalesceKey` names the field being typed into (`packaging:description`,
   * `packaging:title:<optionId>`) so a run of typing is ONE undo step, exactly as a
   * section body or a material field is. Leave it off for a structural move — adding
   * a candidate, moving the primary mark — so it cuts its own step.
   */
  editPackaging: (updater: (packaging: Packaging) => Packaging, coalesceKey?: string) => void
  /**
   * Change the open document's deliverables (ADR 0025). One door for the whole record,
   * exactly like `editPackaging`. `coalesceKey` names the field being typed into
   * (`deliverables:shot:<sectionId>:visual`) so a run of typing is ONE undo step.
   */
  editDeliverables: (updater: (deliverables: Deliverables) => Deliverables, coalesceKey?: string) => void
  /**
   * Change the open document's runtime goal (`targets.ts`). The same one-door shape as
   * the two above, for the same reason — and `undefined` in or out means "no target",
   * which is how the goal is cleared without ever storing a zero.
   */
  editTarget: (
    updater: (target: RuntimeTarget | undefined) => RuntimeTarget | undefined,
    coalesceKey?: string,
  ) => void
  /**
   * Change the open document's brief (ADR 0026). The same one door again — and
   * `coalesceKey` names the FIELD being typed into (`brief:key-message`) so a run of
   * typing into one field is one undo step and does not swallow the next field's.
   */
  editBrief: (updater: (brief: Brief) => Brief, coalesceKey?: string) => void
  /**
   * The JOB's brief — one idea for the whole project, inherited by everything cut from
   * the script (ADR 0037 §1). `editBrief` above still exists and still edits the
   * DOCUMENT's own record: it is what a project made before the move reads forward
   * from, and nothing writes to it any more.
   */
  editProjectBrief: (updater: (brief: Brief) => Brief, coalesceKey?: string) => void
  /**
   * Fill this job's brief from a file it arrived as (ADR 0182). The FIELDS come from
   * the caller, which reads them off the project type's own profile — so every project
   * type that has a brief has this, in its own words, and none of them is named here.
   * One undoable step, and it never overwrites a field the writer has written.
   */
  importProjectBrief: (file: File, fields: readonly BriefImportField[]) => Promise<BriefFileImportOutcome>
  /**
   * Change this project's own names and terms (ADR 0186). Rides the same edit ledger the
   * brief does, so ⌘Z in one of its fields undoes THAT field.
   */
  editProjectTerms: (
    updater: (entries: readonly LexiconEntry[]) => readonly LexiconEntry[],
    coalesceKey?: string,
  ) => void
  /**
   * Change one of this project's own words everywhere in the job (ADR 0225). Exact
   * match, the case included: the open document changes through the edit ledger so ⌘Z
   * takes it back, and every other document in the job is saved.
   *
   * Answers with one row per document that changed. Nothing is stored — the rows are
   * for the writer to walk, and they go when the view does. It never rejects: a
   * document that will not load or will not save is left out, and the sentence that says
   * so comes back with the rows, for the line under the row the rename was run from.
   *
   * `names`, given where the rename also merges two names (ADR 0257 VD-3), changes the project's
   * list with the open document, on one undo step; nothing when the job could not be read.
   *
   * `exact`, given by a name's page to change one of its forms and no other (ADR 0257 VD-4), is
   * what is done to the documents in place of the rename.
   */
  renameTermEverywhere: (from: string, to: string, names?: NamesEdit, exact?: ChangeEveryDocument) => Promise<JobWideOutcome>
  /**
   * Change one keyword to another everywhere in the job, which is also how two keywords
   * become one (ADR 0229). Exact match, the case included, and the same durability as
   * the rename above: ⌘Z reaches the open document and History reaches the rest.
   *
   * A keyword is carried by a section and by a marked passage, never by the prose, so
   * nothing the writer typed changes. Answers with one row per document that changed.
   */
  renameKeywordEverywhere: (from: string, to: string) => Promise<JobWideOutcome>
  /**
   * Every keyword in the job with the places that carry it (ADR 0229), read on demand
   * because the job's other documents are in the store and not in memory. Answers with
   * an empty list rather than rejecting when nothing can be read.
   */
  readJobKeywords: () => Promise<JobKeywordRow[]>
  /**
   * Every document of the job, whole, the open one as it stands: what a name's own page
   * finds its places in (ADR 0257 VD-2), the same load the rename makes. It changes when
   * the job's list of documents does, which is when the page reads again.
   */
  loadTheJob: () => Promise<TermRenameInput[]>
  /**
   * The resolved brief for the job the open document belongs to — the project's own, or
   * the one still on a document from before the move. Always a record, never null: a
   * job always has a brief, even when every line of it is blank.
   */
  projectBrief: Brief
  /**
   * Mark the read-back confirmed, dated today (ADR 0226) — the writer's own press, on the
   * text they pass in. An empty read-back marks nothing: there is nothing to have agreed
   * to. One undoable step, like every other project-level fact.
   */
  confirmReadBack: (text: string) => void
  /**
   * WHICH ALTERNATIVE IS LIVE, AND WHICH ARE SET ASIDE (ADR 0231) — one resolved fact
   * for the four surfaces that need it (the tree's words, the File menu's three rows,
   * the job plan's source, the reach card), so they cannot answer it four ways.
   *
   * `formatId` is the project type's own declaration (`liveDocumentFormatFor`); null
   * means this kind of job has no live document and every document it holds goes in the
   * hand-off. `id` is the resolved one — the writer's choice when it still names a
   * document of that Format, and otherwise the first of them the writer has not set
   * aside.
   */
  liveDocument: {
    formatId: string | null
    id: string | null
    setAsideIds: readonly string[]
    /**
     * The one line of why per document id (ADR 0232), read off the same record. Empty
     * for a job nobody has written a line on.
     */
    reasons: Readonly<Record<string, string>>
  }
  /**
   * Put this document in the hand-off (ADR 0231). One undoable step on the project
   * record, like every other project-level fact; a document of another Format, or one
   * already live, changes nothing.
   */
  useDocumentInHandoff: (id: string) => void
  /**
   * Set this document aside, or bring it back (ADR 0231). The one in the hand-off is
   * refused: the writer puts another one in the hand-off first.
   */
  setDocumentAside: (id: string, aside: boolean) => void
  /**
   * THE LANGUAGE THE OPEN PROJECT IS WRITTEN IN (ADR 0243 §1): the choice in force, from
   * File ▸ Language or the status bar. Automatic, the default, stores nothing and leaves
   * the writing to decide, as it always has.
   */
  projectLanguage: ProjectLanguageChoice
  /**
   * Set the open project's language to the choice with this id. One undoable step on the
   * project record, like every other project-level fact; an unknown id changes nothing.
   */
  setProjectLanguage: (choiceId: string) => void
  /** One change to the open project's own record, and one step of Undo; the same project back is
   *  no change. A key folds a run of typing into that one step. */
  changeProject: (change: (project: Project) => Project, coalesceKey?: string) => void
  /**
   * The one line of why on this document (ADR 0232) — typed, so it coalesces into one
   * undo step per document the way every other field in this studio does. Emptying it
   * takes the line off, leaving the project as it was before any line was written.
   */
  setDocumentReason: (id: string, text: string) => void
  /** This project's own names and terms. Empty for a project that has never had any. */
  projectTerms: readonly LexiconEntry[]
  /**
   * The constraints the whole JOB runs under (ADR 0227) — the wording rules written on
   * the project, or the ones its project type seeds while the writer has written none.
   * Empty for a job with neither.
   */
  jobConstraints: readonly ActiveConstraint[]
  /**
   * Set one of the job's constraints, or let it go (`value` of null). The document's own
   * are `setConstraint` above; this one writes the PROJECT, so the rule holds in every
   * document of the job.
   */
  setJobConstraint: (id: ConstraintId, value: ConstraintValue | null) => void
  /**
   * Read one stored document in full, by id. Used where a surface genuinely needs the
   * BODY of a document that is not open — Hand off's chosen scope (ADR 0037 §3), which
   * has to serialize every document the writer ticked. It never opens, never mutates
   * and never touches the active document; a document that will not load reads as
   * `undefined` rather than throwing.
   */
  readDocument: (id: string) => Promise<StudioDocument | undefined>
  /** What was typed in a document and never saved, as it was left (ADR 0011's crash backup). */
  readBackup: StudioStorage['crashBackup']['readBackup']
  /** The script's per-section translations (de-personalization #6). Since LANG-011 the
   *  language is CHOSEN from the pack list: `addTranslation` takes the BCP 47 code + name. */
  addTranslation: (code: string, language: string) => string
  removeTranslation: (id: string) => void
  setTranslationLanguage: (id: string, language: string) => void
  /** Tag an Arabic translation's register/variety, or numeral display family (LANG-011,
   *  LEX-015). Residue-free; core stores but never interprets them. */
  setTranslationRegister: (id: string, register: string) => void
  setTranslationNumerals: (id: string, numerals: string) => void
  /** `sourceBody` is the section's current source text, captured as this section's
   *  staleness fingerprint (LEX-035) — the writer just translated against it. */
  setTranslationSection: (id: string, sectionId: string, text: string, sourceBody: string) => void
  /** "Mark reviewed" (LEX-035): re-capture a section's fingerprint against the current
   *  source without touching its translated text — clears "Source changed — re-check". */
  markTranslationReviewed: (id: string, sectionId: string, sourceBody: string) => void
  /** A note for the translator, one per section (LEX-036) — document-owned, not per
   *  language, so it shows regardless of which translation is selected. A blank note
   *  clears it (residue-free). */
  setTranslationNote: (translationId: string, sectionId: string, text: string) => void
  setTranslatorNote: (sectionId: string, text: string) => void
  /** Start an on-screen-text note or quote card over a live manuscript body selection.
   *  `text`, when given, lands in the note's primary field in the SAME undoable step —
   *  the inline entry flow's route (ADR 0145 addendum 3); every other caller leaves the
   *  field for the card, exactly as before. */
  addScreenNote: (
    sectionId: string,
    start: number,
    end: number,
    kind: ScreenNoteKind,
    text?: string,
  ) => string | null
  editScreenNote: (id: string, field: 'primary' | 'secondary' | 'quoteText', value: string) => void
  /**
   * Copy a linked source Material's exact words into a quote card's text — the "pull"
   * (de-personalization #5). Its own action rather than a `field`, because it must be
   * ONE undo step, not a coalesced run.
   */
  pullScreenNoteSourceQuote: (id: string) => void
  /** Set (or clear, with null) a screen note's authored hold in seconds (ADR 0078). */
  setScreenNoteHold: (id: string, holdSeconds: number | null) => void
  removeScreenNote: (id: string) => void
  /** Start a shot-list row over a live manuscript body selection (ADR 0025 addendum). */
  addShotRow: (sectionId: string, start: number, end: number) => string | null
  /** Patch one shot row's hand-typed fields, by its own id — `delivery` among them
   *  (`FR-U264`, on the row per ADR 0058). */
  editShotRow: (id: string, field: ShotRowField, value: string) => void
  removeShotRow: (id: string) => void
  /** Mark a live manuscript body selection "keep as-is (do not translate)" (LEX-037, ADR 0072). */
  addDoNotTranslate: (sectionId: string, start: number, end: number) => string | null
  removeDoNotTranslate: (id: string) => void
  /** Place a pronunciation guide at a live manuscript selection's first mention (ADR 0073),
   *  creating a new anchored term; returns the term's id, or null on an invalid selection.
   *  `respelling`, when given, fills the term's respelling in the SAME undoable step —
   *  the inline entry flow's route (ADR 0145 addendum 3). */
  addPronunciationAnchor: (
    sectionId: string,
    start: number,
    end: number,
    respelling?: string,
  ) => string | null
  /** Take the first-mention anchor off a pronunciation term, keeping the term (ADR 0073). */
  detachPronunciationAnchor: (termId: string) => void
  /** Place a breath mark at a caret position (ADR 0091 piece 2); returns the new mark's
   *  id, or null on an invalid position. */
  addBreathMark: (sectionId: string, position: number) => string | null
  /** Remove a breath mark by id. */
  removeBreathMark: (id: string) => void
  /**
   * Add a research material (a linked sibling of the draft, not the manuscript): a blank
   * one for pasted text, or, with `{ address }`, one kept as a link to a web page (ADR 0244
   * §2). Returns the new material's id, or `null` with no project open.
   */
  addMaterial: (seed?: { address: string }) => string | null
  /**
   * What the acts on a material's kept file need from the studio (ADR 0244 §1): adding a
   * material from a file, replacing the file, opening it and saving it back. The acts are
   * in `materialFileActs.ts`, which the editor fetches the first time one runs, so none of
   * them is in the studio's start (ADR 0129).
   */
  materialSeam: MaterialSeam
  /**
   * Patch a material's title, body or web address. Its sources have their own four
   * actions below.
   */
  editMaterial: (id: string, patch: { title?: string; body?: string; address?: string }) => void
  /**
   * Remove a material by id. It always acts (ADR 0244 §6): the writing's passage links to
   * it detach, its section links and marked passages go with it, and ⌘Z brings all of it
   * back. Settles once the removal has run (`materialRemoval.ts` is fetched with the first),
   * with whether the material went.
   */
  removeMaterial: (id: string) => Promise<boolean>
  /**
   * A material's sources — as many as the work rests on (ADR 0170). Four acts rather
   * than one "write the whole array" call, so each lands its own undo step and each
   * carries its own coalesce key: typing in one row coalesces with itself, and adding,
   * removing or moving a row never coalesces with anything.
   */
  addMaterialSource: (materialId: string) => void
  editMaterialSource: (materialId: string, sourceId: string, text: string) => void
  removeMaterialSource: (materialId: string, sourceId: string) => void
  /** Move one source row by `delta` places — −1 up, +1 down. Clamped at both ends. */
  moveMaterialSource: (materialId: string, sourceId: string, delta: number) => void

  // Sources — which material a section rests on (lineage.ts). Writer language: a
  // section is "linked" to a "source"; the Outline's Source column reads it (ADR 0250).
  /** Say that this section rests on this material. Linking the same pair twice is a no-op. */
  linkMaterial: (materialId: string, sectionId: string) => void
  /** Take one link back off. Nothing else changes — the words on both ends stay put. */
  unlinkMaterial: (linkId: string) => void
  /**
   * Something was pasted into a section: if its text cautiously matches one of this
   * document's own Materials, record that Material↔Section association — no dialog.
   * Nothing recognised, nothing recorded; this does not establish clipboard origin.
   */
  capturePaste: (sectionId: string, pasted: string) => void
  /** Record one explicit Material passage ↔ manuscript body range pointer. */
  linkMaterialPassage: (
    materialId: string,
    materialStart: number,
    materialEnd: number,
    sectionId: string,
    manuscriptStart: number,
    manuscriptEnd: number,
  ) => string | null
  unlinkMaterialPassage: (linkId: string) => void
  /**
   * Put a keyword on a passage of one Material (ADR 0228). No manuscript range: the
   * writer marks the interviews before there is a draft to link them to.
   */
  markMaterialPassage: (materialId: string, start: number, end: number, keyword: string) => void
  /** Take one keyword off a marked passage; the last one takes the mark with it. */
  unmarkMaterialPassage: (passageId: string, keyword: string) => void
  /**
   * Put a Material's own words into one Section of the writing, cited (ADR 0230). The
   * words and the link land in ONE commit, so ⌘Z takes both back; `replaceTo` given, the
   * body between `at` and it is replaced. Returns where the words landed, or `null` when
   * core refused and said so.
   */
  insertMaterialPassage: (
    materialId: string,
    start: number,
    end: number,
    target: { sectionId: string; at: number; replaceTo?: number },
    insert: typeof InsertPassageIntoSection,
  ) => { sectionId: string; start: number; end: number } | null
  reattachMaterialPassage: (
    linkId: string,
    endpoint: 'material' | 'manuscript',
    ownerId: string,
    start: number,
    end: number,
  ) => void

  // Undo / redo — ONE timeline for the writer, kept in two ledgers (ADR 0014 stage 3,
  // and see `undoRoute.ts` for the whole story). This stack covers every move that does
  // NOT pass through the writing canvas; the canvas's own history covers what was typed
  // in it. ⌘Z always takes back the last thing that happened, whichever ledger holds it,
  // and `canUndo`/`canRedo` answer for both — so the Edit menu never greys out a row
  // that would in fact do something.
  //
  // History belongs to the open document and is emptied when one is opened or closed.
  /** Step back one edit. Silently does nothing when `canUndo` is false. */
  undo: () => void
  /** Put back an edit that was taken away. Silently does nothing when `canRedo` is false. */
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  /**
   * The writing canvas hands its history up here while it is mounted (and null on the
   * way out), so ⌘Z can reach it. The studio never reaches INTO the editor: it is handed
   * two depth readings and three orders (`CanvasHistory`), and that is the whole seam.
   */
  registerCanvasHistory: (handle: CanvasHistory | null) => void
  /** The canvas's page of a document that was left open, for the canvas to take back. */
  keptPage: (documentId: string) => unknown

  // Save
  /** The open document has words that wait for Save. */
  dirty: boolean
  /** Every page of the project with words that wait for Save, by its document's id: the open one,
   *  and each left open for another (`openPages.ts`). Save saves them all. */
  unsaved: ReadonlySet<string>
  saving: boolean
  save: () => Promise<void>
  lastSavedAt: string | null
  /**
   * Whether the open document saves as it changes, with nothing for Save to do: a shared
   * project's always (ADR 0236 §1 point 5), and a writer's own on a phone (ADR 0247 point 7).
   */
  savesAsItChanges: boolean
  /** Someone is signed in: their projects are kept on their account (ADR 0248), so what guards
   *  work kept in this browser alone, the backup folder and its pane, is not offered (ACCT-5). */
  signedIn: boolean
  /**
   * For a document in a shared project, which saves as it changes (ADR 0236 §1 point 5):
   * whether its changes have reached the server. `null` for the writer's own, which waits
   * for Save (ADR 0011) and is never both.
   */
  liveSaveState: LiveSaveState | null
  /** Beside it (S-12): how many changes wait to be sent, and whether this device's copy holds
   *  every change made; `null` for the writer's own. */
  liveSaveDetail: { waiting: number; onDevice: boolean } | null
  /**
   * This person's role in the shared project the open document is in (ADR 0236 §1.8), or
   * `null` for the writer's own, where there are no roles. A viewer reads; a commenter reads
   * and comments; an editor and the owner do everything inside the project.
   */
  liveRole: ProjectRole | null
  /**
   * The open shared project was opened by its link with no account (S-13): the role is the
   * link's, and a comment asks the person to sign in first, as Canva, Notion and tldraw ask
   * (`reference/patterns/a-link-visitor-without-an-account.md` row 9).
   */
  liveWithoutAccount: boolean
  /** Everyone else in the open shared project, one face each (S-6b); empty for the writer's own. */
  livePeople: readonly LivePerson[]
  /** Goes to where this person is: their document, and their place in it (S-6b). */
  goToPerson: (personId: string) => void
  /**
   * Whether this person may change this comment (S-6b): anyone may on their own project; in a
   * shared project an editor and the owner may change any, a commenter only their own, and a
   * viewer none, as in Google Docs.
   */
  mayChangeComment: (comment: RangeComment) => boolean
  /** The same for a reply (S-9): a commenter changes only their own, whoever's comment it is under. */
  mayChangeReply: (reply: CommentReply) => boolean
  /** The signed-in person in the open shared project (S-9: whom the "@" menu leaves out), or `null`. */
  liveMe: CommentAuthor | null
  /**
   * Counts EXPLICIT saves that wrote (⌘S / File ▸ Save) — never an open, a
   * document-creating act or a crash backup, all of which also move `lastSavedAt`. The
   * editor watches it to ask an unnamed project for its name at the moment Word, Pages
   * and TextEdit ask.
   */
  savedTick: number
  /**
   * The writer answered the name question: with these words, or by keeping the ones
   * they were shown. ONE write either way — a rename and a "they have answered" flag
   * written separately would race and the last one would win.
   */
  nameProject: (id: string, title: string) => Promise<void>

  // Version history (a snapshot recorded on each explicit save)
  /** Restorable snapshots for a document, newest first. */
  versions: (docId: string) => DocumentVersion[]
  /** Load a past version's snapshot as the working doc (dirty until saved). Answers with what
   *  stopped it, for Version history's line where Restore was pressed, or null. */
  restoreVersion: (versionId: string) => string | null
  /** Snapshot the current state as a NAMED milestone (File ▸ Version history ▸ Name current version) — no save needed. */
  lockDraft: (label: string) => void
  /** Rename a stored version's label (naming a milestone). */
  renameVersion: (versionId: string, label: string) => void
  /** Write (or clear) one version's own account of what changed (ADR 0198). */
  describeVersion: (versionId: string, note: string) => void

  // Cuts tray (removed sections, kept so nothing is lost — the PERSISTENT layer
  // beyond the 6-second undo toast; the two coexist). Browse/search/restore from
  // the Properties panel.
  /** Removed sections for a document, newest first. */
  cuts: (docId: string) => Cut[]
  /** Re-insert a cut section at the end of the active doc, then drop it from the tray. Answers
   *  with why it was not restored, for the line under the cut's row, or null. */
  restoreCut: (cutId: string) => string | null

  // Takes — the stacked alternate versions of a section (surface brief 001). The LIVE
  // take is the section's own body; everything below is the alternates stacked under
  // it. Every action here is one undoable step, and every one of them keeps the words:
  // switching parks the outgoing body as a take, removing one only flags it.
  /** Everything filed against the open document: its alternates and where each is pinned. */
  takes: DocTakes
  /** The alternates for one section, newest first. The live body is NOT among them. */
  takesForSection: (sectionId: string) => Take[]
  /** Keep the section's current body as an alternate and carry on writing in the live one. */
  addTake: (sectionId: string) => void
  /** Make an alternate live. The body it replaces becomes an alternate in its place. */
  chooseTake: (sectionId: string, takeId: string) => void
  /** Take an alternate out of the list. It is kept, not deleted. */
  removeTake: (takeId: string) => void
  /** Put a removed alternate back in its list. */
  restoreTake: (takeId: string) => void
  /**
   * Give an alternate the writer's own name, or the reason it exists (ADR 0194). Either
   * half alone is a legitimate call; both are free text. A removed alternate can be
   * named too — the killed line is the one whose reason goes missing.
   */
  labelTake: (takeId: string, patch: { name?: string; note?: string }) => void

  // The craft drawer (roadmap Phase 3) — optional, pull-only, post-hoc (Charter
  // principle 6). None of this leads: nothing below runs, appears or changes a word
  // until the writer opens the drawer and asks for it.
  /**
   * Tick a beat off the 15-beat sheet, or untick it. A document edit like any other:
   * one ⌘Z step, dirty until saved.
   */
  toggleBeat: (beatId: string) => void
  /**
   * Tick a step off one of the craft drawer's copy scaffolds, or untick it (ADR 0192).
   * The same document edit `toggleBeat` is — one ⌘Z step, dirty until saved.
   *
   * It is handed the sheet's OWN step order because the catalogue those steps come from
   * is deliberately not reachable from here: this provider is in the first file a
   * writer downloads, and importing a lookup would bring every credit and step note
   * with it (`scaffoldSheets.ts`'s own header states the measurement). The drawer that
   * ticks a step already has the sheet in its hand.
   */
  toggleScaffoldStep: (scaffoldId: string, stepId: string, stepIds: readonly string[]) => void
  /** Write a section's scene card ("who wants what" / "what blocks it"). */
  setSceneCard: (sectionId: string, patch: Partial<SceneCard>) => void
  /**
   * Write the note that goes out with a section — what the next person needs to build
   * this piece of copy (ADR 0195). A document edit like any other: one ⌘Z step per
   * phrase, dirty until saved. Blanking it deletes the record.
   */
  setHandoffNote: (sectionId: string, note: string) => void
  /**
   * The lines the writer has kept, newest first. LIBRARY-WIDE, not per document —
   * a line is only worth resurfacing once you are working on something else.
   */
  savedLines: SavedLine[]
  /**
   * Keep a line. Pass the words; the open document and the section supply the rest.
   * Saying nothing (an empty selection) is answered with a plain message, never a
   * silent no-op and never a guess at what was meant.
   */
  saveLine: (text: string, sectionId?: string | null) => void
  /** Take a line back out of the memory. Reversible from the notice it leaves. */
  forgetSavedLine: (id: string) => void

  // The four reclaimed craft instruments (ADR 0187). Same door as the two above them:
  // each is an ordinary document edit — one ⌘Z step, dirty until an explicit save.
  /** Write "why you started", or blank it. The founding date is kept across a rewrite. */
  setSpark: (text: string) => void
  /** Park a worry in one line. Empty text is a no-op, so a mis-hit shortcut costs nothing. */
  parkWorry: (text: string) => void
  /** Tick a parked worry as settled, or un-tick it. */
  setWorrySettled: (id: string, settled: boolean) => void
  /** Let a parked worry go. */
  removeWorry: (id: string) => void
  /** Write one of the five obvious-take slots. */
  setObviousTake: (index: number, text: string) => void
  /** Pull a constraint on, change what it is set to, or let it go (`null`). */
  setConstraint: (id: ConstraintId, value: { number?: number; words?: string[] } | null) => void

  // Crash recovery
  crashRestore: CrashRestore

  /**
   * Whether THIS origin's storage is protected from browser storage-pressure eviction
   * (ADR 0112 — `navigator.storage.persisted()`). `null` until the silent boot-time
   * check resolves; `'unsupported'` when the browser has no Storage Manager API at
   * all — never conflated with `false` (checked, and best-effort/denied). Populated
   * on mount, and again after the one gesture-tied `persist()` request `save()` makes
   * on the writer's first successful explicit Save.
   */
  storagePersisted: StoragePersistedStatus

  /**
   * The automatic `.ktb` safety copy's own connection state (ADR 0115): whether
   * this browser can offer a folder at all, whether one is remembered, and whether
   * writing to it is currently permitted. Populated on mount (the same seam ADR
   * 0112's boot check uses) and again after `chooseBackupFolder`/
   * `disconnectBackupFolder`/`reconnectBackupFolder`.
   */
  backupFolderStatus: BackupFolderStatus
  /**
   * Open the native folder picker (`showDirectoryPicker`) and remember the choice.
   * Chromium only — callers check `backupFolderStatus.kind !== 'unsupported'`
   * first. Always from inside a real click handler.
   */
  chooseBackupFolder: () => Promise<void>
  /** Forget the remembered folder — "Stop backing up" in Preferences. Nothing on
   *  disk is touched; only the studio's own memory of it is cleared. */
  disconnectBackupFolder: () => Promise<void>
  /** Re-request permission on the ALREADY remembered folder — the reconnect
   *  notice's action, and Preferences' own "Reconnect…" when paused. Always from
   *  inside a real click handler. */
  reconnectBackupFolder: () => Promise<void>
  /**
   * `File ▸ Back up now` (ADR 0115): a connected folder backs up the open
   * project immediately; an unconnected, capable browser opens the chooser first;
   * an incapable browser runs the existing manual export instead — one shared
   * code path, no duplicated writer.
   */
  backupNow: () => Promise<void>

  // Derived readouts (honest proxies — ADR 0004)
  wordCount: number
  runtimeMinutes: number
  /**
   * The SAME runtime proxy at both paces — how long the piece takes to read and how
   * long it takes to say (ADR 0015). Nothing new is computed: these are the two
   * numbers the app already had, handed out together so a screen can show them side
   * by side and "reads short, plays long" is visible at a glance.
   */
  twoClocks: TwoClocks
}

const StudioContext = createContext<StudioValue | null>(null)

const nowIso = () => new Date().toISOString()

/**
 * Keep a writer-authored Section title intact inside an English plain-text notice.
 * Promoted to packages/core/src/bidiIsolate.ts's isolateAuto (P10 item 3, ADR 0094) -
 * this local name stays so nothing else in this file has to change; the behaviour is
 * byte-for-byte the same FSI/PDI wrap this function used to carry inline.
 */
const isolateNoticeText = isolateAuto

const heldBeatSectionTitle = (doc: StudioDocument, sectionId: string): string => {
  const title = doc.sections.find((section) => section.id === sectionId)?.title.trim()
  return isolateNoticeText(title || 'Untitled Section')
}

/** The clock + id source the pure takes operations ask for (they mint nothing themselves). */
const takeStamp = () => ({ now: nowIso(), mint: () => crypto.randomUUID() })

/**
 * What ONE undo step restores. The document is the obvious half; the takes filed
 * against it are the other, because "keep this version" and "use that one instead"
 * are edits a writer expects ⌘Z to take back exactly like any other. They travel
 * together in one snapshot so a single step can never leave the two disagreeing —
 * e.g. an undone swap putting the old body back but leaving it filed as a take too.
 *
 * Both halves are shared immutable references, so a step still costs two pointers.
 */
export interface EditSnapshot {
  doc: StudioDocument
  takes: DocTakes
  /** Durable Cuts side state travels with structural undo so identities never duplicate. */
  cuts: Cut[]
  /**
   * The PROJECT record, when a step changed it — today that is the brief and nothing
   * else (ADR 0037 §1).
   *
   * The brief moved up to the project because a job has one idea, and the moment it did,
   * ADR 0024's warning applied to it: the shell claims ⌘Z inside every text field the
   * writer types into, so a record edited in a field and kept OUT of this ledger would
   * make ⌘Z in the brief undo an unrelated manuscript edit. That is the exact failure
   * ADR 0024 chose document-ownership to avoid, so rather than re-taking that decision
   * the ledger was widened: the project half rides here beside the document half, with
   * the same shared-reference cost and the same "only what moved is put back" rule.
   *
   * Project state is written THROUGH immediately, like the takes and the Cuts tray
   * beside it and like every other project write in this file (rename, order, shared
   * materials). It does not mark the manuscript dirty, because it is not the
   * manuscript. ADR 0011's explicit-save contract for the WRITING is untouched.
   */
  project: Project | null
  /**
   * Where the writing canvas's own history stood before this step, and after it — the two
   * numbers that let the two ledgers be read as one timeline (see `undoRoute.ts`).
   */
  pmBefore: number
  pmAfter: number
  /** What the same act did to the project's other pages and its Brief, taken back and made again
   *  with this step (`pagesAct.ts`). */
  also?: (back: boolean) => void
}

/** A snapshot as the callers build it; its place in the timeline is stamped on at commit time. */
type SnapshotInput = Omit<EditSnapshot, 'pmBefore' | 'pmAfter' | 'cuts' | 'project'> & {
  cuts?: Cut[]
  project?: Project | null
}

/** How one in-memory change is recorded. */
interface CommitOptions {
  /**
   * Names the logical field being typed into, e.g. `section:<id>:body`, so a run of
   * typing folds into one step. Leave off for anything structural.
   */
  coalesceKey?: string
  /**
   * Default true. FALSE means "somebody else is already remembering this one" — the
   * change still lands (dirty, crash-backup, save all behave normally) but no undo step
   * is pushed here. The writing canvas passes it, because its own history already holds
   * the keystroke at text grain; recording it here as well would mean two stacks holding
   * the same edit and a ⌘Z that undoes twice (ADR 0014 stage 3).
   */
  record?: boolean
  /**
   * The canvas is moving through its existing history, not creating a new edit. Its
   * document change must not erase the provider's redo pile, though it still ends any
   * provider-side typing run.
   */
  historyNavigation?: boolean
  /** What a shared document's step moved. The document itself is unchanged: the server moves it. */
  move?: SectionMoved
  /** See `EditSnapshot.also`. */
  also?: EditSnapshot['also']
}

/** What moved in a shared document, one part or a row's parts, and what it stood before and stands
 *  before now. */
type SectionMoved = readonly [ids: readonly string[], was: string | null, now: string | null]

/** How a part is divided: with an empty section between the halves, or as its row of a table is, whose
 *  own code arranges the division (`tableRows.ts`). */
interface SplitOptions {
  blankBetween?: boolean
  arrange?: (divided: StudioDocument, newId: string) => StudioDocument
}

/** What a caller may say about an edit it is making. */
export interface EditOptions {
  /** See `CommitOptions.record`. Only the writing canvas passes this. */
  record?: boolean
  /** See `CommitOptions.historyNavigation`. Only the writing canvas passes this. */
  historyNavigation?: boolean
}

/** The wording rules a project has: its own, or the ones its type seeds while it has none. */
const constraintsOf = (project: Project): readonly ActiveConstraint[] =>
  resolveJobConstraints(project, projectTypeFor(projectTypeIdOf(project)).constraints ?? [])

export function StudioProvider({
  storage,
  children,
}: {
  /** The one storage door (T1-8, ADR 0235 §4) — handed in the way `repository` used
   *  to be, before every OTHER store this component touches moved behind the same
   *  seam. See `shared/persistence/studioStorage.ts` for the door's own shape. */
  storage: StudioStorage
  children: ReactNode
}) {
  // The writer's own pace (N6). The provider sits INSIDE the preferences provider, so
  // the two clocks it publishes to the status bar and the Inspector count at the pace
  // the writer set rather than only at the Format's own.
  const { pace } = usePreferences()
  // Every store this component touches, reached through the one door instead of a
  // top-level import (ADR 0235 §4/§5) — each local name below is exactly the name the
  // removed import used to bind, so every call site elsewhere in this file is
  // unchanged text. `storage` is stable for the app's whole lifetime (created once in
  // `main.tsx`), so these locals are exactly as stable across renders as the old
  // `repository` prop and module-level imports were.
  // The documents as the writer last wrote them, saved or not (`openPages.ts`); Save alone writes
  // to `storage.documents`.
  const [leftOpen, setLeftOpen] = useState<OpenPage[]>([])
  const [pages] = useState(() => openPages(storage, setLeftOpen))
  const { repository } = pages
  const door = useMemo(() => ({ ...storage, documents: repository }), [storage, repository])
  const projectsRepo = storage.projects
  const { readTakes, writeTakes } = storage.takes
  const { appendCutVerified, listCuts, replaceCutsVerifiedAtomic } = storage.cuts
  const { appendVersion, clearVersions, getVersion, listVersions, updateVersionLabel, updateVersionNote } =
    storage.versions
  const { readSavedLines, writeSavedLines } = storage.savedLines
  const { eraseTrashPermanently, listTrash, moveToTrash, recoverTrash, restoreFromTrash, trashSummaries } =
    storage.trash
  const {
    eraseProjectPermanently: eraseProjectFromTrash,
    moveProjectToTrash,
    projectTrashSummaries,
    recoverProjectTrash,
    restoreProjectFromTrash,
  } = storage.projectTrash
  const { clearBackup, readBackup, writeBackup } = storage.crashBackup
  const { hasPendingKtbImport } = storage.importJournal
  const {
    clearBackupHandle,
    hasDirectoryPickerSupport,
    loadBackupHandle,
    pickBackupDirectory,
    queryBackupPermission,
    recordBackupFailure,
    recordBackupSuccess,
    requestBackupPermission,
    storeBackupHandle,
    writeAndRotateBackup,
  } = storage.backupFolder
  const { persistWithoutPrompting, requestPersistOnce } = storage.persistence
  // Projects on the studio's server (S-6a, ADR 0236 §4): what a shared project needs beyond
  // the stores. The door answers every question for the writer's own documents with "not
  // one of those", so nothing below changes for them.
  const live = storage.live
  const materialFiles = storage.materialFiles
  const [documents, setDocuments] = useState<DocumentSummary[]>([])
  const [trashedDocuments, setTrashedDocuments] = useState<TrashSummary[]>([])
  /** Projects in Trash — the second half of one Trash home (ADR 0141). */
  const [trashedProjects, setTrashedProjects] = useState<ProjectTrashSummary[]>([])
  // There is always at least the default project, from the very first render — a
  // momentarily EMPTY list would make the library think it had no home for anything.
  const [projects, setProjects] = useState<Project[]>(() => withDefaultProject([]))
  const [justCreatedProjectId, setJustCreatedProjectId] = useState<string | null>(null)
  const [loadingLibrary, setLoadingLibrary] = useState(true)
  const [activeDocument, setActiveDocument] = useState<StudioDocument | null>(null)
  const [view, setView] = useState<StudioView>('library')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const lastSavedAtRef = useRef(lastSavedAt)
  lastSavedAtRef.current = lastSavedAt
  const [savedTick, setSavedTick] = useState(0)
  const [backup, setBackup] = useState<{ backedUpAt: string } | null>(null)
  // ADR 0112 — null until the silent boot-time persisted() check resolves.
  const [storagePersisted, setStoragePersisted] = useState<StoragePersistedStatus>(null)
  // THE BANNERS (ADR 0237 C-4; `notices-that-pass.md` step 6). A failure that puts the work
  // at risk, or a function the writer relies on having stopped, is not a passing toast: it
  // stays in a banner above the page until its problem is solved, and its owner here takes
  // it down then. Each is keyed by its problem, so each clears on its own fix; the newest
  // shows (GOV.UK: one banner); and it lives apart from `notice`, so a toast never covers or
  // replaces it.
  const [signedIn, setSignedIn] = useState(false)
  // What a phone's alert says, once, when a save fails or a guard refuses (`phoneSaving.tsx`).
  const [phoneAlert, setPhoneAlert] = useState<PhoneAlertWords | null>(null)
  const phoneSaveFailedRef = useRef(false)
  const dismissPhoneAlert = useCallback(() => setPhoneAlert(null), [])
  // Save's check for work another tab saved since (T0, `sameProjectTwice.tsx`), while it is drawn.
  const sameProjectCheck = useRef<SaveCheck>(null)
  const [banners, setBanners] = useState<readonly { key: BannerKey; banner: Notice }[]>([])
  const raiseBanner = useCallback((key: BannerKey, raised: Notice) => {
    setBanners((cur) => [...cur.filter((one) => one.key !== key), { key, banner: raised }])
  }, [])
  const clearBanner = useCallback((key: BannerKey) => {
    setBanners((cur) => (cur.some((one) => one.key === key) ? cur.filter((one) => one.key !== key) : cur))
  }, [])
  // Signed in, no backup folder is kept (ADR 0248 point 7), so its paused notice is not shown.
  const banner = banners.findLast((raised) => !signedIn || raised.key !== 'backup-folder')?.banner ?? null
  // ADR 0115 — 'none' until the boot-time load resolves (no folder remembered yet is
  // the correct default, unlike storagePersisted's 'not yet checked' null: there is
  // nothing dishonest about "none" before the check, since "none" IS the fresh-install
  // truth for almost every writer).
  const [backupFolderStatus, setBackupFolderStatusState] = useState<BackupFolderStatus>({ kind: 'none' })
  // The real handle, kept OUT of state (it is not itself a rendered fact — only
  // `backupFolderStatus`'s name/kind are) and read fresh by the engine and the
  // reconnect action alike, the same ref idiom `saveRef` already uses.
  const backupHandleRef = useRef<BackupDirectoryHandle | null>(null)
  // Mirrored SYNCHRONOUSLY (never through a separate effect, which would only catch
  // up on the NEXT render) so `backupNow` can read the true-as-of-this-await status
  // right after `chooseBackupFolder`/`reconnectBackupFolder` change it, inside the
  // same async function — the same reason `saveRef`/`activeDocRef` are set directly
  // at the point of change rather than mirrored later.
  const backupFolderStatusRef = useRef<BackupFolderStatus>(backupFolderStatus)
  const setBackupFolderStatus = useCallback((status: BackupFolderStatus) => {
    backupFolderStatusRef.current = status
    setBackupFolderStatusState(status)
    // Backups that run again, or a folder let go, end "Backups are paused".
    if (status.kind !== 'paused') clearBanner('backup-folder')
  }, [clearBanner])
  // ONE reconnect notice and ONE export reminder per app session (this component's own
  // lifetime — a full reload starts a fresh session, which is the same granularity
  // `registerStudioSw`'s update notice already uses for "posted once, not renewed").
  const reconnectNoticeShownRef = useRef(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [noticeFoot, setNoticeFoot] = useState<HTMLDivElement | null>(null)
  // A dimmed act on a phone's bar, tapped, says why as the notice (`shared/dimmedReason.ts`).
  useEffect(() => hearDimmedReasons((dimmedWhy) => setNotice(infoNotice(dimmedWhy))), [])
  const [backCatalogueImportOpen, setBackCatalogueImportOpen] = useState(false)
  const [cutsRev, setCutsRev] = useState(0)
  const bumpCuts = useCallback(() => setCutsRev((n) => n + 1), [])

  // The takes filed against the OPEN document (alternates + where each is pinned).
  // Like the document itself it is held in state for rendering and mirrored into a ref
  // so an action can read the very latest value synchronously.
  const [takes, setTakes] = useState<DocTakes>(emptyTakes)
  const takesRef = useRef<DocTakes>(takes)

  // The craft drawer's memory — the lines the writer chose to keep. Read ONCE at
  // start-up and held in state from then on: it is library-wide (not per document),
  // so it must survive closing one piece and opening another.
  const [savedLines, setSavedLines] = useState<SavedLine[]>(() => readSavedLines())

  // A ref to the latest active doc, so save()/delete() can read it without being
  // re-created on every keystroke (which would re-bind every editor handler).
  const activeDocRef = useRef<StudioDocument | null>(null)
  useEffect(() => {
    activeDocRef.current = activeDocument
  }, [activeDocument])
  // THE ONE MOVER (ACCT-2): set while someone is signed in (`useAccountMover`); every project
  // made here goes to it.
  const accountMoverRef = useRef<AccountMoverHandle | null>(null)
  /** A note opened and not typed in (ADR 0262). It is in no store, so leaving it leaves nothing behind. */
  const untouchedRef = useRef<string | null>(null)

  // The same trick for the library list, so the delete flow can read a document's
  // title without being re-created every time the list changes.
  const documentsRef = useRef<DocumentSummary[]>([])
  useEffect(() => {
    documentsRef.current = documents
  }, [documents])

  // Same trick for the projects, so a move can name the shelf it landed on (and an
  // Undo can name the one it came from) without re-binding on every list change.
  const projectsRef = useRef<Project[]>(projects)
  useEffect(() => {
    projectsRef.current = projects
  }, [projects])

  /**
   * A project's documents, in the order the PROJECT itself lists them — the answer to
   * "which document does this project land on?".
   *
   * BOTH HALVES OF MEMBERSHIP, from core's one function. `groupDocumentsByProject`
   * buckets by `projectIdOf` AND resolves an id no project answers to into the fallback,
   * then orders each bucket by `project.documentIds` with anything unlisted falling to
   * the end. Doing it any other way is what the front door's counts got wrong: a
   * hand-written `projectIdOf(doc) === projectId` filter here would say the fallback
   * project holds nothing while its own row on the front door says "1 document", and the
   * row would refuse to open. Found exactly that way, live, restoring a document whose
   * project had been deleted.
   *
   * `openProject` had the ordering comparator written out inline; `deleteDocument` needs
   * the same answer, and two copies of "which one is first" is how two surfaces start
   * disagreeing about it. Defined here, ahead of every document-creating action, so a
   * fresh document's own title can be checked against its project's siblings before it
   * is ever saved (`disambiguateDocumentTitle`, G14).
   */
  const documentsInProjectOrder = useCallback(
    (projectId: string, exclude?: string): DocumentSummary[] => {
      const groups = groupDocumentsByProject(
        documentsRef.current.filter((doc) => doc.id !== exclude),
        projectsRef.current,
      )
      return (
        groups.find((group) => group.project.id === projectId)?.documents ??
        // An id no record answers to means the same here as it means for a document:
        // the fallback. `deleteDocument` reaches this when the document it just trashed
        // named a project that has since been deleted.
        groups.find((group) => isDefaultProject(group.project.id))?.documents ??
        []
      )
    },
    [],
  )

  /* ---- the JOB's own record, as the edit ledger needs to see it (ADR 0037) -------
   *
   * The brief lives on the project now, and the writer types into it, so the project
   * record has to move through the same three doors every document edit moves through:
   * read the current one, commit a new one, put the old one back on undo. These three
   * helpers are those doors and nothing more — no other project field goes through
   * them, and rename/order/delete keep their own async actions unchanged.
   */

  /** The project the open document belongs to. `projectIdOf` is the one membership rule. */
  const projectOf = useCallback((doc: StudioDocument): Project | null => {
    const id = projectIdOf(doc)
    return projectsRef.current.find((candidate) => candidate.id === id) ?? null
  }, [])

  /**
   * The brief a project INHERITS from its documents — the read-forward half of the move
   * (ADR 0037 §1), resolved once per project and never written back.
   *
   * It is a real load rather than a look at the library summaries, and that is
   * load-bearing: a summary carries no brief, so resolving from summaries would read
   * "empty" for a project whose Script has one, and the writer's first keystroke would
   * then lift that empty record over the top of it. A brief is a handful of short
   * strings on at most a handful of documents, so the read is cheap and happens once
   * when the project changes.
   *
   * Null means "not resolved yet"; `emptyBrief()` means "resolved, and there was none".
   */
  const [inheritedBrief, setInheritedBrief] = useState<Brief | null>(null)

  /* ---- the JOB's brief, resolved (ADR 0037 §1) ---------------------------------
   *
   * One value, two sources, and the order between them IS the migration: the project's
   * own record if it has one, otherwise the one still sitting on a document from before
   * the brief moved up. Nothing is written by reading — a project whose Brief is never
   * opened is never touched, exactly as ADR 0023 promised for the project TYPE.
   */
  const activeProjectId = activeDocument ? projectIdOf(activeDocument) : null
  const activeProjectRecord =
    activeProjectId === null ? null : (projects.find((p) => p.id === activeProjectId) ?? null)
  const storedProjectBrief = activeProjectRecord ? projectBriefOf(activeProjectRecord) : null
  // Extracted so the dependency below is a plain value the linter can check: the effect
  // only cares WHETHER the project has its own brief, never what is in it.
  const hasStoredProjectBrief = storedProjectBrief !== null
  // Which documents the job holds, as one string. The read-forward answer can only
  // change when the MEMBERSHIP changes, so this is the dependency rather than the
  // library list itself — which changes on every save and would re-read every time.
  const projectMemberKey =
    activeProjectId === null
      ? ''
      : documents
          .filter((doc) => projectIdOf(doc) === activeProjectId)
          .map((doc) => doc.id)
          .sort()
          .join(',')
  useEffect(() => {
    if (!activeProjectId) {
      setInheritedBrief(null)
      return
    }
    // The project has its own; there is nothing to inherit and nothing to load. The Notebook has
    // none to have, and may hold a thousand notes.
    if (projectsRef.current.some((p) => p.id === activeProjectId && (projectBriefOf(p) !== null || isHomeProject(p)))) {
      setInheritedBrief(null)
      return
    }
    let cancelled = false
    void (async () => {
      const project = projectsRef.current.find((p) => p.id === activeProjectId)
      if (!project) return
      const members = documentsRef.current.filter((doc) => projectIdOf(doc) === project.id)
      const ordered = [...members].sort(
        (left, right) =>
          project.documentIds.indexOf(left.id) - project.documentIds.indexOf(right.id),
      )
      const loaded: StudioDocument[] = []
      for (const summary of ordered) {
        const live = activeDocRef.current
        if (live && live.id === summary.id) {
          loaded.push(live)
          continue
        }
        try {
          const full = await repository.get(summary.id)
          if (full) loaded.push(full)
        } catch {
          // A document that will not load is not a reason for the Brief to fail: the
          // rest of the project still resolves, and the load is a read-forward
          // convenience, never the record itself.
        }
      }
      if (!cancelled) setInheritedBrief(resolveProjectBrief(project, loaded))
    })()
    return () => {
      cancelled = true
    }
    // `activeProjectId` and the STORED record are the only two things that can change
    // the answer. Depending on the project OBJECT would re-run this on every keystroke.
  }, [activeProjectId, projectMemberKey, hasStoredProjectBrief, repository])

  /**
   * This project's own names and terms (ADR 0186). Read straight off the project record —
   * there is no read-forward here and no migration, because unlike the brief this record
   * never lived anywhere else: a project with no stored list has no words of its own,
   * which is the true answer for every project on disk.
   */
  const projectTerms = useMemo(
    () => (activeProjectRecord ? projectLexiconOf(activeProjectRecord) : []),
    [activeProjectRecord],
  )
  /**
   * WHICH DOCUMENT OF THIS JOB GOES IN THE HAND-OFF (ADR 0231), resolved once here.
   *
   * Two facts meet: the project TYPE names the Format (pack data, `liveDocumentFormatFor`)
   * and the PROJECT names the document (its own record). Resolving it in one place is the
   * point — the tree's words, the File menu's three rows, the job plan's source and the
   * reach card all read this, and four resolutions of one fact is how two surfaces start
   * disagreeing about which Message the findings were about.
   *
   * It reads the library SUMMARIES through `documentsInProjectOrder`, so it costs no
   * document load, and it is the project's own order because that is the order the writer
   * can see and rearrange. `documents` is the dependency rather than the ref the helper
   * reads, so adding or removing a document re-answers it.
   */
  const liveDocument = useMemo(() => {
    const none = {
      formatId: null,
      id: null,
      setAsideIds: [] as readonly string[],
      reasons: {} as Readonly<Record<string, string>>,
    }
    if (!activeProjectRecord) return none
    const formatId = liveDocumentFormatFor(projectTypeFor(projectTypeIdOf(activeProjectRecord)))
    if (formatId === null) return none
    const members =
      groupDocumentsByProject(documents, projects).find(
        (group) => group.project.id === activeProjectRecord.id,
      )?.documents ?? []
    const record = liveDocumentRecordOf(activeProjectRecord)
    return {
      formatId,
      id: resolveLiveDocument(activeProjectRecord, members, formatId),
      setAsideIds: record?.setAsideIds ?? [],
      reasons: record?.reasons ?? {},
    }
  }, [activeProjectRecord, documents, projects])
  /**
   * The resolved live id as a ref: the
   * set-aside act runs long after the callback that offered it was built, and it must
   * refuse against the live document as it stands NOW, not as it stood at that render.
   */
  const liveDocumentRef = useRef<string | null>(liveDocument.id)
  useEffect(() => {
    liveDocumentRef.current = liveDocument.id
  }, [liveDocument.id])
  /**
   * The constraints the whole job runs under (ADR 0227): the wording rules written on
   * the project, or the ones its project type seeds while the writer has written none.
   *
   * The type is read here because the seed is pack data and core holds no packs — the
   * same hand-over `runChecks` takes for a Format and for the brief's words. A project
   * with no stored list and a type that seeds nothing runs under no constraints at all,
   * which is every project on disk today.
   */
  const jobConstraints = useMemo(() => (activeProjectRecord ? constraintsOf(activeProjectRecord) : []), [activeProjectRecord])

  /** The one brief the whole job is decided by — what every reader here is handed. */
  const projectBrief = useMemo(
    () => storedProjectBrief ?? inheritedBrief ?? emptyBrief(),
    [storedProjectBrief, inheritedBrief],
  )
  const projectBriefRef = useRef<Brief>(projectBrief)
  useEffect(() => {
    projectBriefRef.current = projectBrief
  }, [projectBrief])

  /**
   * Put a changed project into memory and into the store, in that order.
   *
   * Project state has always been written THROUGH immediately in this studio — a
   * rename, a reorder, a move — and this is the same write, so it needs no new
   * persistence model and changes nothing about ADR 0011's explicit save for the
   * WRITING. The in-memory half is set first and synchronously so the next read (the
   * next keystroke's `projectOf`) sees it; the store write is announced only when it
   * fails, which is the same posture every other async action in this file takes.
   */
  const readDocument = useCallback(
    async (id: string): Promise<StudioDocument | undefined> => {
      try {
        return await repository.get(id)
      } catch {
        return undefined
      }
    },
    [repository],
  )

  const writeProject = useCallback(
    (project: Project) => {
      projectsRef.current = projectsRef.current.map((candidate) =>
        candidate.id === project.id ? project : candidate,
      )
      setProjects(projectsRef.current)
      // A full-storage failure (ADR 0112) gets the SAME honest, actionable text the
      // document-save path below already shows — this write is silent otherwise
      // (ADR 0128: it used to tell a quota failure apart from nothing at all, the one
      // background save path that did not).
      // It is a banner until a later write of the project works (record step 6).
      void projectsRepo.save(project).then(
        () => clearBanner('project-save'),
        (err: unknown) => {
          raiseBanner(
            'project-save',
            errorNotice(
              isQuotaExceededError(err)
                ? quotaExceededMessage('this change')
                : 'Sorry, that change to the project could not be saved.',
            ),
          )
        },
      )
    },
    [projectsRepo, raiseBanner, clearBanner],
  )

  // Late-bound handles to `deleteDocument`/`save`, so a timer that fires minutes later
  // (and a Try again button) always run the CURRENT version, and so `save` can be offered
  // as its own retry action without referring to itself before it exists.
  const saveRef = useRef<() => Promise<void>>(() => Promise.resolve())
  // The same, for a save a phone makes on its own, with its reason (`SaveReason`).
  const saveForRef = useRef<(reason: SaveReason) => Promise<void>>(() => Promise.resolve())
  // What a phone's saving (`phoneSaving.tsx`) hands the provider while it is drawn.
  const phoneVersionsRef = useRef<PhoneVersions | null>(null)
  // Late-bound, for the same reason `saveRef` is: a notice's action runs long after the
  // callback that offered it was built, and must run the CURRENT open (ADR 0037 §4).
  const openDocumentRef = useRef<(id: string) => Promise<void>>(() => Promise.resolve())
  const lifecycleRecoveryRef = useRef<Promise<void> | null>(null)
  const recoverLifecycle = useCallback((): Promise<void> => {
    if (lifecycleRecoveryRef.current) return lifecycleRecoveryRef.current
    const recovery = (async () => {
      // An interrupted Add-a-Copy is rare, and the code that rolls one back is the
      // whole `.ktb` archive. So the journal answers first (one localStorage key) and
      // the archive is fetched only when there is genuinely something to undo.
      if (hasPendingKtbImport()) {
        const { recoverPendingKtbImport } = await import('@/shared/persistence/ktbArchive')
        await recoverPendingKtbImport(repository, storage, projectsRepo)
      }
      await recoverTrash(repository)
      // The project half of the same job (ADR 0141) — it finishes an interrupted
      // project delete forward, and does nothing at all when there is none.
      await recoverProjectTrash(projectsRepo)
      if (storage.viewState.get('katib.deletingMaterials')) await (await import('./deletedMaterials')).finishDeleting(storage)
    })()
    lifecycleRecoveryRef.current = recovery
    // A recovery that failed is not kept: the next read of the library runs it again (L13).
    recovery.catch(() => {
      if (lifecycleRecoveryRef.current === recovery) lifecycleRecoveryRef.current = null
    })
    return recovery
  }, [repository, projectsRepo, hasPendingKtbImport, recoverProjectTrash, recoverTrash, storage])
  /**
   * The recovery, before a read of the library or the projects. One that fails does not stop
   * the read (L13): what it reads first is the browser's `localStorage`, which a browser may
   * refuse, and a database that cannot be reached fails the read itself, which says so.
   */
  const recoverBeforeReading = useCallback(async (): Promise<void> => {
    try {
      await recoverLifecycle()
    } catch (error) {
      console.error('An interrupted change could not be finished', error)
    }
  }, [recoverLifecycle])
  /**
   * The records of a project's type, and of the Formats its documents are in, brought before
   * any of it is on the page (`lateTypes.ts`): undefined when they are all here, so what needs
   * nothing goes on in the same turn. The studio reads a type at once in some sixty places;
   * waiting here, in the few places a project comes on screen or grows, is what keeps every one
   * of them from meeting a "Blank project" or a "Video script" that is neither.
   */
  const typeDataOf = useCallback(
    (project: Project | null | undefined, documents: readonly { formatId: string }[] = []) =>
      fetchTypeData([project ? projectTypeIdOf(project) : null, ...documents.map((document) => document.formatId)]),
    [],
  )
  /** The same for a list just read, while a project is open: only that project's own. */
  const typeDataHere = useCallback(
    (list: readonly DocumentSummary[], projects: readonly Project[] = projectsRef.current) => {
      const open = activeDocRef.current
      if (!open) return undefined
      const id = projectIdOf(open)
      return typeDataOf(projects.find((project) => project.id === id), list.filter((summary) => projectIdOf(summary) === id))
    },
    [typeDataOf],
  )
  // The reload a new version's notice offers, once the service worker has one waiting (ADR 0113).
  const updateStudioRef = useRef<(() => void) | null>(null)
  /** Tells a failed read of the library or the projects, when the writer can act on it. */
  const tellLoadFailure = useCallback((error: unknown, failed: Notice, retry: () => void) => {
    const notice = loadFailureNotice(error, failed, retry, () => (updateStudioRef.current ?? (() => window.location.reload()))())
    if (notice) setNotice(notice)
  }, [])
  const refreshLibraryRef = useRef<() => Promise<void>>(() => Promise.resolve())
  const refreshProjectsRef = useRef<() => Promise<void>>(() => Promise.resolve())

  // `dirty` in a ref beside its state, so close/unload handlers read it at once and without
  // being re-created, and a monotonic edit counter so save() can tell whether the user
  // typed DURING an in-flight save (and therefore must not be marked clean).
  const dirtyRef = useRef(false)
  const markDirty = useCallback((unsaved: boolean) => {
    dirtyRef.current = unsaved
    setDirty(unsaved)
  }, [])
  /**
   * A PHONE SAVES AS IT CHANGES (ADR 0247 point 7; the owner, 2026-09-26: "Save
   * automatically"). Under 600px a writer's own project saves itself a moment after the
   * writing stops, through the same save as ⌘S, as a shared project already saves as it
   * changes (ADR 0236); the desk and the tablet keep the Save the writer presses and its
   * crash backup (ADR 0011). Leaving the document, or the page going out of sight (the phone
   * locked, another app in front), saves at once. Its versions follow the shared project's
   * rule, not one per save. The timers are `phoneSaving.tsx`'s, drawn with the provider's
   * children under 600px.
   */
  const phone = useCompactShell()
  const phoneRef = useRef(phone)
  phoneRef.current = phone
  /** THE NOTEBOOK SAVES AS IT CHANGES AT EVERY WIDTH, by the same save (ADR 0262 point 3). */
  const inHome = !!activeProjectRecord && isHomeProject(activeProjectRecord)
  const savesOnItsOwn = phone || inHome
  const savesOnItsOwnRef = useRef(savesOnItsOwn)
  useEffect(() => {
    savesOnItsOwnRef.current = savesOnItsOwn
  }, [savesOnItsOwn])
  /**
   * On the way out of a document, or out of sight: a phone saves what was written in the last
   * moment, and whatever it saved since its last version is kept as one.
   */
  const saveOnTheWayOut = useCallback(() => {
    if (savesOnItsOwnRef.current && dirtyRef.current) void saveForRef.current('leaving')
    else phoneVersionsRef.current?.keepWaiting()
  }, [])
  const editSeqRef = useRef(0)

  /** The shared preflight for every lifecycle action that can hide or replace work. */
  const protectVisibleWork = useCallback((action: string): boolean => {
    const document = activeDocRef.current
    if (!document || !dirtyRef.current || writeBackup(document, document.updatedAt)) {
      clearBanner('protect')
      return true
    }
    // On a phone the same refusal is an alert, in the desk's words (the phone design's Part 9).
    if (phoneRef.current) {
      setPhoneAlert({
        title: `Could not ${action}`,
        message: 'Your visible changes could not be protected. Your work is still here.',
        buttons: [{ label: 'OK' }],
      })
      return false
    }
    raiseBanner(
      'protect',
      errorNotice(
        `Could not ${action} because your visible changes could not be protected. Your work is still here.`,
      ),
    )
    return false
  }, [writeBackup, raiseBanner, clearBanner])

  // Undo history for the OPEN document. The stack itself lives in a ref because every
  // edit must read the very latest one synchronously (two edits can land in one tick,
  // before React has re-rendered); only the two booleans the UI actually needs are
  // mirrored into state, and only when they flip — so typing does not re-render the
  // menu bar on every keystroke.
  const undoRef = useRef<UndoStack<EditSnapshot>>(emptyUndoStack())
  // In a shared document a step takes back only its own change (S-6b; ADR 0236 §4): for each
  // snapshot on either pile, the change a move landing on it makes, from one state to the
  // other (`ownChange.ts`). Kept beside the piles so `undoStack.ts` stays plain data. A section
  // moved is asked of the server, so its undo asks for the way back in the same way.
  const ownChangesRef = useRef(new WeakMap<EditSnapshot, { from: EditSnapshot; to: EditSnapshot; move?: SectionMoved }>())
  // The writing canvas's own history, while one is mounted (ADR 0014 stage 3). Read
  // live — its depth changes on every history event, and asking it costs nothing.
  const canvasHistoryRef = useRef<CanvasHistory | null>(null)
  // A page left open and shown again, until the canvas has taken its page back.
  const shownAgainRef = useRef<OpenPage | null>(null)
  const keptPage = useCallback((documentId: string) => (shownAgainRef.current?.doc.id === documentId ? shownAgainRef.current.canvas : null), [])
  const [undoFlags, setUndoFlags] = useState({ canUndo: false, canRedo: false })
  /** The studio's next step back (or forward), and which ledger holds the one to take. */
  const nextStep = useCallback((back: boolean) => {
    const canvas = readCanvasHistory(canvasHistoryRef.current)
    const step = undoRef.current[back ? 'past' : 'future'].at(-1)
    return { step, route: back ? routeUndo(canvas, step?.pmAfter ?? null) : routeRedo(canvas, step?.pmBefore ?? null) }
  }, [])
  const syncUndoFlags = useCallback(() => {
    const canUndo = nextStep(true).route !== 'none'
    const canRedo = nextStep(false).route !== 'none'
    setUndoFlags((cur) => (cur.canUndo === canUndo && cur.canRedo === canRedo ? cur : { canUndo, canRedo }))
  }, [nextStep])

  /**
   * The canvas registering (or letting go of) its history. It calls this again whenever
   * its depth changes, which is how the Edit menu's greying stays honest while typing.
   */
  const registerCanvasHistory = useCallback(
    (handle: CanvasHistory | null) => {
      canvasHistoryRef.current = handle
      if (handle) shownAgainRef.current = null
      syncUndoFlags()
    },
    [syncUndoFlags],
  )

  /** Where the canvas's history stands right now, or stood when there was last a page. */
  const canvasAt = useCallback(() => {
    const canvas = readCanvasHistory(canvasHistoryRef.current)
    return canvas ? undoPosition(canvas) : Math.max(undoRef.current.past.at(-1)?.pmAfter ?? 0, shownAgainRef.current?.at ?? 0)
  }, [])

  /**
   * The open page's words stay as they are while another page shows (`openPages.ts`). Run at the
   * moment the page changes, so what was typed while the next one was read is kept too. A shared
   * project is never dirty, so its pages never come here.
   */
  const leavePage = useCallback(() => {
    const doc = activeDocRef.current
    if (!doc || !dirtyRef.current) return
    pages.leave({
      doc,
      savedAt: lastSavedAtRef.current,
      versionId: currentVersionIdRef.current,
      undo: stepsOfThePage(undoRef.current, { doc, takes: takesRef.current }),
      at: canvasAt(),
      canvas: canvasHistoryRef.current?.keep(),
    })
    const row = readableSummary(doc)
    if (row) setDocuments((list) => list.map((summary) => (summary.id === row.id ? row : summary)))
  }, [pages, canvasAt])

  // Opening, closing, creating or duplicating a document starts a clean history: undo
  // must never reach back across documents into work that is no longer on screen.
  // A page left open comes back with its own.
  const resetHistory = useCallback((steps: UndoStack<EditSnapshot> = emptyUndoStack()) => {
    undoRef.current = steps
    syncUndoFlags()
  }, [syncUndoFlags])

  /**
   * The ONE door every in-memory change goes through — document, takes, or both:
   * record the outgoing snapshot in the undo history, move to the new one, and tell
   * the rest of the studio what actually moved.
   *
   * It writes `activeDocRef` / `takesRef` synchronously as well as setting state,
   * because two edits can land in the same tick (a remove followed by its restore, a
   * fast key repeat) and the second must see what the first did — the ref-sync effect
   * only runs after render.
   *
   * Two deliberate asymmetries between the halves:
   *  - Only a DOCUMENT change marks the manuscript dirty and bumps the edit counter.
   *    Takes have their own durable store and are written through below, so filing one
   *    does not put an "Unsaved changes" badge on prose nobody touched.
   *  - Takes are persisted immediately (like the Cuts tray), because "nothing is lost"
   *    must not depend on remembering to save.
   */
  const commitSnapshot = useCallback(
    (before: SnapshotInput, given: SnapshotInput, options: CommitOptions = {}) => {
      const { coalesceKey, record = true, historyNavigation = false, move, also } = options
      // A note's name is its first line, whatever changed it; the page writes it for what is typed there.
      const next = record && given.doc !== before.doc && namedByFirstLine(formatFor(given.doc.formatId), projectOf(given.doc)) ? { ...given, doc: named(given.doc, formatFor(given.doc.formatId)) } : given
      const earlier = undoRef.current.past.at(-1)
      let top: EditSnapshot | undefined
      if (record) {
        const at = canvasAt()
        undoRef.current = recordEdit(
          undoRef.current,
          {
            ...before,
            cuts: before.cuts ?? listCuts(before.doc.id),
            project: before.project ?? projectOf(before.doc),
            pmBefore: at,
            pmAfter: at,
            also,
          },
          { coalesceKey },
        )
        top = undoRef.current.past.at(-1)
        // A studio-side move is a boundary in the writer's one visible history: close the
        // canvas's current typing group and abandon any canvas redo branch, so typing before
        // this step and the step itself cannot collapse into one ProseMirror event.
        if (top !== earlier) canvasHistoryRef.current?.startBranch()
        // A shared document's step remembers what it moved to, so its undo can set back only
        // that (a run of typing folded into one step moves to its latest).
        if (top && live.saveState(next.doc.id) !== null) {
          ownChangesRef.current.set(top, {
            from: { ...top, ...next, cuts: next.cuts ?? listCuts(next.doc.id), project: next.project ?? projectOf(next.doc) },
            to: top,
            move,
          })
        }
      } else {
        // The canvas is remembering this one. A genuinely NEW canvas edit starts a new
        // branch, so the provider redo pile goes. Undo/redo is different: it is only
        // NAVIGATING the existing history, so that forward path must survive. Both end
        // any provider typing run, preventing a later studio edit from folding into a
        // step that predates the canvas change.
        const stack = undoRef.current
        if ((!historyNavigation && stack.future.length > 0) || stack.lastKey !== null) {
          undoRef.current = {
            ...stack,
            future: historyNavigation ? stack.future : [],
            lastKey: null,
            lastAt: 0,
          }
        }
      }
      if (next.doc !== before.doc) {
        activeDocRef.current = next.doc
        untouchedRef.current = null
        editSeqRef.current += 1
        setActiveDocument(next.doc)
        // A document in a shared project saves as it changes (ADR 0236 §1 point 5) and is
        // never dirty; the canvas has already sent what it typed (`record: false`).
        if (!live.write(next.doc, { manuscript: record, act: record })) {
          markDirty(true)
          if (record) canvasHistoryRef.current?.land(next.doc, true)
        }
        if (top) top.pmAfter = canvasAt()
      }
      if (next.takes !== before.takes) {
        takesRef.current = next.takes
        setTakes(next.takes)
        writeTakes(next.doc.id, next.takes)
      }
      // The project half moves the same way and by the same rule — only if it actually
      // moved. It never touches `dirty`: the manuscript did not change.
      if (next.project !== undefined && next.project !== null && next.project !== before.project) {
        writeProject(next.project)
      }
      syncUndoFlags()
    },
    [syncUndoFlags, canvasAt, projectOf, writeProject, listCuts, writeTakes, live, markDirty],
  )

  /** The document-only door — the shape almost every edit uses. */
  const commitEdit = useCallback(
    (before: StudioDocument, next: StudioDocument, options?: CommitOptions) => {
      const filed = takesRef.current
      commitSnapshot({ doc: before, takes: filed }, { doc: next, takes: filed }, options)
    },
    [commitSnapshot],
  )

  /** The project-only door: one change to the open project's record, and one step of Undo. */
  const changeProject = useCallback(
    (change: (project: Project) => Project, coalesceKey?: string) => {
      const doc = activeDocRef.current
      if (!doc) return
      const project = projectOf(doc)
      if (!project) return
      const nextProject = change(project)
      if (nextProject === project) return
      const filed = takesRef.current
      commitSnapshot({ doc, takes: filed, project }, { doc, takes: filed, project: nextProject }, { coalesceKey })
    },
    [commitSnapshot, projectOf],
  )

  /**
   * The one door for the JOB'S brief (ADR 0037 §1).
   *
   * It is deliberately the same shape as `editPackaging` and its four siblings, and it
   * lands in the same ledger — only the half it moves is different. Two things happen
   * on the first edit of a project that has never had one, and both are the migration:
   * the brief it reads is the RESOLVED one (the project's own, or the one still sitting
   * on a document from before the move), so nothing the writer wrote is lost; and the
   * result is written to the PROJECT, which is what makes the project authoritative
   * from then on. The document's own `brief` key is left exactly where it is — inert,
   * lossless, and one deletion away from undoing the whole move.
   */
  const editProjectBrief = useCallback(
    (updater: (brief: Brief) => Brief, coalesceKey?: string) =>
      changeProject((project) => {
        const current = projectBriefOf(project) ?? projectBriefRef.current
        const next = updater(current)
        return next === current ? project : withProjectBrief(project, next)
      }, coalesceKey),
    [changeProject],
  )

  /**
   * Mark the read-back confirmed, dated today (ADR 0226) — `editProjectBrief`'s sibling,
   * and deliberately the same three lines, because it moves the same half: the PROJECT.
   *
   * It writes on one explicit press of a named control, not on a keystroke, so ADR 0011's
   * rule holds in the shape that rule is about: nothing here is an autosave burying a
   * checkpoint. It rides the same ledger as every project fact, so ⌘Z takes the mark back
   * the way it takes back a typed line, and the store write goes through `writeProject`
   * without touching `dirty` — the manuscript did not change.
   */
  const confirmReadBack = useCallback(
    (text: string) => {
      if (text.trim() !== '') changeProject((project) => withReadBackConfirmation(project, readBackConfirmation(text, new Date())))
    },
    [changeProject],
  )

  /**
   * THE TWO CULL ACTS (ADR 0231) — `confirmReadBack`'s siblings, and deliberately its
   * same three lines, because they move the same half: the PROJECT.
   *
   * Each is one explicit press on a named menu row, never a keystroke, so ADR 0011's
   * rule holds in the shape that rule is about — nothing here is an autosave burying a
   * checkpoint. They ride the same ledger, so ⌘Z takes the choice back the way it takes
   * back a typed line, and the store write goes through `writeProject` without touching
   * `dirty`, because no document changed.
   *
   * Neither asks anything the menu row has not already answered: `commands.ts` greys the
   * rows with their reasons, and the pure helpers refuse the rest (a document of the
   * wrong Format, the live one set aside) by returning the same project.
   */
  const useDocumentInHandoff = useCallback(
    (id: string) => changeProject((project) => withLiveDocument(project, id)),
    [changeProject],
  )

  const setDocumentAside = useCallback(
    (id: string, aside: boolean) => changeProject((project) => withDocumentSetAside(project, id, aside, liveDocumentRef.current)),
    [changeProject],
  )

  /**
   * SET THE PROJECT'S LANGUAGE (ADR 0243 §1) — the cull acts' sibling, and the same three
   * lines, because it moves the same half: the PROJECT. One explicit press on a named row
   * (File ▸ Language, or the status bar's choice), never a keystroke, so it rides the one
   * ledger and ⌘Z takes it back; the store write goes through `writeProject` without
   * touching `dirty`. A shared project's record carries it to everyone in the project.
   *
   * THE OPEN DOCUMENT FOLLOWS IN THE SAME STEP (ADR 0243 §2), as `projectLanguageAct.ts`
   * says: a script still as the studio seeded it takes the chosen language's own
   * structure, and the document's name follows where it is still the seed's. It is an edit
   * of the open document, so it goes dirty and saves when the writer saves, and the one ⌘Z
   * takes both halves back. A title the writer typed is never touched. The project's other
   * documents keep theirs; each is changed by hand.
   *
   * That half loads the first time a writer sets a language (ADR 0129's method), so the
   * step lands once it has; the document and project are read again then.
   */
  const applyProjectLanguage = useCallback(
    async (choiceId: string) => {
      const choice = projectLanguageChoiceById(choiceId)
      if (!choice) return
      const before = activeDocRef.current
      const owner = before ? projectOf(before) : undefined
      if (!owner || withProjectLanguages(owner, choice.codes) === owner) return
      const { documentInProjectLanguage } = await import('./projectLanguageAct')
      const doc = activeDocRef.current
      if (!doc) return
      const project = projectOf(doc)
      if (!project) return
      const nextProject = withProjectLanguages(project, choice.codes)
      if (nextProject === project) return
      const nextDoc = documentInProjectLanguage(doc, project, choice.language)
      const filed = takesRef.current
      commitSnapshot({ doc, takes: filed, project }, { doc: nextDoc, takes: filed, project: nextProject })
    },
    [commitSnapshot, projectOf],
  )
  const setProjectLanguage = useCallback(
    (choiceId: string) => {
      void applyProjectLanguage(choiceId).catch(() => setNotice(partNotLoaded()))
    },
    [applyProjectLanguage],
  )

  /**
   * THE ONE LINE OF WHY (ADR 0232) — the two acts above with one difference, and it is
   * the difference that matters: this one is TYPED, so it carries a coalesce key.
   *
   * The key names the document being written about (`handoff-reason:<id>`), which is the
   * shape every other typed field in this studio uses (`section:<id>:body`,
   * `brief:<field>`, `handoff-note:<id>`): a run of keystrokes about ONE document folds
   * into one ⌘Z step, and moving to the next document's line cuts a new one. Without it
   * every letter would be its own undo step, which is the defect `commitSnapshot`'s
   * coalesce parameter exists to prevent.
   *
   * Everything else is the cull acts': the project record's own door, no `dirty`, no
   * `updatedAt` — the manuscript did not change (ADR 0226 §4).
   */
  const setDocumentReason = useCallback(
    (id: string, text: string) => changeProject((project) => withDocumentReason(project, id, text), `handoff-reason:${id}`),
    [changeProject],
  )

  /**
   * Fill the brief from a file (ADR 0182). The reader is lazy for the same reason the
   * Word one is, and the whole fill is ONE `editProjectBrief` call, so ⌘Z takes the
   * import back in a single step exactly as it takes back a typed line.
   */
  const importProjectBrief = useCallback(
    async (file: File, fields: readonly BriefImportField[]): Promise<BriefFileImportOutcome> => {
      let reading: Awaited<ReturnType<typeof readBriefFile>>
      try {
        const { readBriefFile: read } = await import('@/shared/fileImports')
        reading = await read(file, fields)
      } catch {
        return { ok: false, reason: 'That file could not be read. It takes .txt, Markdown and Word (.docx) files.' }
      }
      const result = reading.fill(projectBriefRef.current)
      if (result.placed.length > 0) editProjectBrief(() => result.brief)
      return { ok: true, placed: result.placed, unplaced: result.unplaced, left: reading.left }
    },
    [editProjectBrief],
  )

  /**
   * Change this project's own names and terms (ADR 0186) — `editProjectBrief`'s twin, and
   * deliberately the same three lines: read the project the open document belongs to, run
   * the updater, and commit the changed PROJECT beside the document on one undo step. The
   * list is a fact about the project, so it is written through exactly as a rename and a
   * reorder already are.
   */
  const editProjectTerms = useCallback(
    (
      updater: (entries: readonly LexiconEntry[]) => readonly LexiconEntry[],
      coalesceKey?: string,
    ) =>
      changeProject((project) => {
        const current = projectLexiconOf(project)
        const next = updater(current)
        return next === current ? project : withProjectLexicon(project, next)
      }, coalesceKey),
    [changeProject],
  )

  /**
   * Set one of the JOB'S constraints (ADR 0227): a wording rule is a fact about the project,
   * so it is written through the project beside the document on one undo step. The words to
   * check (ADR 0257 VD-17) have a key of their own, and writing them lifts no seed.
   *
   * The list it edits is the RESOLVED one, so the writer's first change to a rule their
   * project type seeded stores the whole list and the seed stops being consulted — the
   * lift `editProjectBrief` performs, for the same reason: nothing the writer sees may
   * disappear because they touched it.
   */
  const setJobConstraint = useCallback(
    (id: ConstraintId, value: ConstraintValue | null) =>
      changeProject(
        (project) => (id === 'review-list' ? withReviewList(project, value?.rules ?? []) : withProjectConstraints(project, setConstraintIn(constraintsOf(project), id, value))),
        `craft:job-constraint:${id}`,
      ),
    [changeProject],
  )

  // The version this document is currently sitting on — the parent for the NEXT saved
  // snapshot. It starts null (a fresh save is a root), advances to each new save, and
  // is reset to a past version when one is restored — so saving after a restore
  // BRANCHES from that node instead of continuing the old line (the version graph).
  const currentVersionIdRef = useRef<string | null>(null)
  // A plain counter bumped when the versions store changes WITHOUT a document-state
  // change (Name current version, rename). Feeding it into the context value forces the Versions
  // tab to re-read the store; ordinary saves already re-render via document state.
  const [versionsRev, setVersionsRev] = useState(0)
  const bumpVersions = useCallback(() => setVersionsRev((n) => n + 1), [])

  /** Keep `doc` as a version on top of `parentId`, the one it was saved over. */
  const keepVersionOf = useCallback(
    (doc: StudioDocument, parentId: string | null) => {
      const version = makeVersion(doc, doc.updatedAt, undefined, parentId ?? undefined)
      appendVersion(version)
      if (activeDocRef.current?.id === doc.id) currentVersionIdRef.current = version.id
      // A phone's saved changes waiting for their version have it now.
      phoneVersionsRef.current?.forget(doc.id)
    },
    [appendVersion],
  )
  /**
   * A phone's waiting changes kept as a version (`phoneSaving.tsx`), on the one their document
   * sits on; and either copy a Save over newer work keeps (`sameProjectTwice.tsx`).
   */
  const keepPhoneVersion = useCallback(
    (doc: StudioDocument) => {
      keepVersionOf(doc, activeDocRef.current?.id === doc.id ? currentVersionIdRef.current : null)
      bumpVersions()
    },
    [keepVersionOf, bumpVersions],
  )
  const registerPhoneVersions = useCallback((versions: PhoneVersions | null) => {
    phoneVersionsRef.current = versions
  }, [])

  /**
   * Re-pin every take to a section and say so when one could not be placed. Run on
   * document OPEN and on SAVE — the two moments the stored takes meet a document that
   * may have moved on (ADR 0008/0011, the one-way door).
   *
   * This is a NORMALIZATION, not an edit: it does not mark the document dirty and it
   * does not land an undo step (the same posture as `migrateLegacyNotes` on open). It
   * writes the settled takes straight to their store and hands them back for the caller
   * to put on screen.
   *
   * NEVER SILENT: alternates that lost their section this time round produce a line
   * naming how many, and they stay listed (flagged) in the Takes group — nothing is
   * deleted and nothing is quietly re-pinned somewhere else. Nothing failed and nothing
   * is lost, so the line passes like any other (ADR 0237 C-4).
   *
   * BEFORE re-pinning, `migrateDocTakes` brings a pre-stable-slot-rebuild save forward
   * (ADR 0140 addendum): data written before `currentId` existed has kept takes with no
   * pointer at all, and this is the one place the document's own live sections are
   * already in hand to mint one from. It is idempotent, so running it on every open
   * costs nothing once a document has already been migrated once.
   *
   * Someone who may not change a shared project has them settled on their screen only: filing
   * them is a change, which the server refuses, and an editor's next open files them.
   */
  const settleTakes = useCallback((doc: StudioDocument, filed: DocTakes): DocTakes => {
    const migrated = migrateDocTakes(filed, doc.sections, takeStamp())
    const result = reanchorTakes(migrated, doc.sections, () => crypto.randomUUID())
    if (roleLimit(live.role(doc.id), 'edit') !== null) return result.next
    if (result.next !== filed) writeTakes(doc.id, result.next)
    if (result.lostTakeCount > 0) {
      setNotice(infoNotice(lostTakesMessage(result.lostTakeCount)))
    }
    return result.next
  }, [live, writeTakes])

  /**
   * Malformed local state is preserved and arithmetic safely excludes it. The Inspector's
   * Held Beats card says so in place, so the act that meets it raises no notice of its own
   * (`notices-that-pass.md`; the audit's section 3).
   */
  const reportHeldBeatIntegrity = useCallback((doc: StudioDocument): boolean => heldBeatIntegrity(doc).length === 0, [])

  // Warn before a tab close while there are unsaved edits, and flush a crash-backup
  // so even a hard close is recoverable ("nothing is lost" — Charter). A shared project with
  // changes not yet on the server asks the same way (S-12, `working-offline-on-a-shared-item.md`
  // rows 21 to 23: the browser's own warning, whose words the page cannot set); this device's
  // copy keeps them either way.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      const left = pages.all()
      if (!dirtyRef.current && left.length === 0 && !live.hasUnsent()) return
      const doc = activeDocRef.current
      if (dirtyRef.current && doc) writeBackup(doc, doc.updatedAt)
      for (const page of left) writeBackup(page.doc, page.doc.updatedAt)
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [writeBackup, live, pages])

  // Every async action below follows the same two rules, because a storage call CAN
  // fail (a full disk, a blocked or evicted database) and the writer must never be
  // left with a spinner that never stops or a button that silently does nothing:
  //  1. the loading flag is settled in `finally`, so it always comes back down;
  //  2. the failure becomes a visible notice, never an unhandled rejection.
  // None of them reject, so callers can safely `void` them.
  // A step's gap and reason typed and not saved yet, by its document (`setSequenceStep`).
  const typedSteps = useRef(new Map<string, Pick<DocumentSummary, 'sequenceStep'>>())
  const withTyped = useCallback(
    (list: DocumentSummary[]) => (typedSteps.current.size === 0 ? list : list.map((doc) => (typedSteps.current.has(doc.id) ? { ...doc, sequenceStep: typedSteps.current.get(doc.id)!.sequenceStep } : doc))),
    [],
  )
  const refreshLibrary = useCallback(async () => {
    setLoadingLibrary(true)
    try {
      await recoverBeforeReading()
      const list = await repository.list()
      await typeDataHere(list)
      setDocuments(withTyped(list))
    } catch (error) {
      // Told only when the writer can act on it (the owner, 2026-09-28: an invitee saw the bare
      // sentence on a shared project with nothing to act on; `loadFailure.ts`, L13).
      console.error('The library could not be read', error)
      tellLoadFailure(error, errorNotice('Sorry, your documents could not be loaded.'), () => void refreshLibraryRef.current())
    } finally {
      setLoadingLibrary(false)
    }
    // The Trash's two lists are the browser's `localStorage`, which a browser may refuse: a
    // Trash that cannot be read never fails the library's own read (L13).
    try {
      setTrashedDocuments(trashSummaries())
      setTrashedProjects(projectTrashSummaries())
    } catch (error) {
      console.error('The Trash could not be read', error)
    }
  }, [repository, recoverBeforeReading, tellLoadFailure, projectTrashSummaries, trashSummaries, typeDataHere, withTyped])
  useEffect(() => {
    refreshLibraryRef.current = refreshLibrary
  }, [refreshLibrary])

  useEffect(() => {
    void refreshLibrary()
  }, [refreshLibrary])

  // Whether this browser keeps the studio's storage (ADR 0112, ADR 0114), asked for at each
  // start where the browser decides it without a prompt (ACCT-5; ADR 0248; the phone design's
  // Part 9: `persistWithoutPrompting`, Dexie's pattern). The one request that can prompt
  // (Firefox) waits for the writer's first Save, in `save()` below, never here.
  //
  // The answer can change while the tab is open: Chrome grants on its own criteria (site
  // engagement, the site installed or bookmarked, the notifications permission;
  // `research/local-first-data-safety.md` §1), and a refusal read once at start left "Storage
  // at risk" on screen after the grant had come (the owner, 2026-09-03). So it is asked again
  // when the page is seen again and at `appinstalled`, the moment one of those criteria flips.
  useEffect(() => {
    let cancelled = false
    const read = () => {
      void persistWithoutPrompting().then((result) => {
        if (!cancelled) setStoragePersisted(result)
      })
    }
    read()
    const onVisible = () => {
      if (document.visibilityState === 'visible') read()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('appinstalled', read)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('appinstalled', read)
    }
  }, [persistWithoutPrompting])

  // ADR 0113 — register the service worker (vite-plugin-pwa, `registerType:
  // 'prompt'`) once, on mount. This lives HERE rather than in `main.tsx` for the
  // same reason ADR 0112's boot check does: `main.tsx` has no test today, while a
  // mount-time effect inside `StudioProvider` is reachable from the same headless
  // provider harness every other provider behavior already uses. A new version
  // never replaces itself silently (ADR 0003/ADR 0011) — it waits, and this posts
  // ONE sticky notice through the studio's own notice slot, offering the reload as
  // the writer's own action rather than taking it for them.
  useEffect(() => {
    registerStudioSw({
      onNeedRefresh: (update) => {
        // No notice on a phone: the new version takes over at the next open (Part 9).
        if (phoneRef.current) return
        updateStudioRef.current = update
        setNotice(newVersionNotice(update))
      },
      onRegisterError: (error) => {
        // Console-only: the studio works with no service worker at all, so a
        // registration failure (an unsupported browser, an offline first load, a
        // blocked worker) is never a writer-facing error.
        console.error('Service worker registration failed', error)
      },
    })
  }, [])

  // ADR 0115 — re-request permission on the ALREADY remembered folder. Defined
  // before the boot effect below (which calls it from the reconnect notice's
  // action) and used again by Preferences' own "Reconnect…" — both are real click
  // handlers, which is the one rule `requestPermission()` itself enforces.
  const reconnectBackupFolder = useCallback(async () => {
    const handle = backupHandleRef.current
    if (!handle) return
    const result = await requestBackupPermission(handle)
    setBackupFolderStatus(
      result === 'granted'
        ? { kind: 'active', name: handle.name }
        : { kind: 'paused', name: handle.name, reason: result === 'prompt' ? 'prompt' : 'denied' },
    )
  }, [setBackupFolderStatus, requestBackupPermission])

  // ADR 0115 — the SAME mount-time seam ADR 0112's boot check and ADR 0113's SW
  // registration use: load whatever folder was remembered, and re-check permission
  // silently (never prompting on its own — `queryPermission` never does). A
  // `'prompt'` grant gets ONE non-nagging notice this session, offering the
  // reconnect as the writer's own action; `'denied'`/missing state plainly in
  // Preferences, with no notice at all (a denial is not something to keep asking
  // about, the same posture ADR 0112 already takes for `persist()`).
  useEffect(() => {
    let cancelled = false
    void (async () => {
      if (!hasDirectoryPickerSupport()) {
        if (!cancelled) setBackupFolderStatus({ kind: 'unsupported' })
        return
      }
      const stored = await loadBackupHandle()
      if (cancelled) return
      if (!stored) {
        setBackupFolderStatus({ kind: 'none' })
        return
      }
      const handle = stored.handle as unknown as BackupDirectoryHandle
      backupHandleRef.current = handle
      const permission = await queryBackupPermission(handle)
      if (cancelled) return
      if (permission === 'granted') {
        setBackupFolderStatus({ kind: 'active', name: handle.name })
        return
      }
      setBackupFolderStatus({
        kind: 'paused',
        name: handle.name,
        reason: permission === 'prompt' ? 'prompt' : 'denied',
      })
      if (permission === 'prompt' && !reconnectNoticeShownRef.current) {
        reconnectNoticeShownRef.current = true
        raiseBanner('backup-folder', {
          kind: 'info',
          text: `Backups are paused until you reconnect “${isolateNoticeText(handle.name)}”.`,
          action: { label: 'Reconnect backup folder', run: () => void reconnectBackupFolder() },
        })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [reconnectBackupFolder, setBackupFolderStatus, hasDirectoryPickerSupport, loadBackupHandle, queryBackupPermission, raiseBanner])

  // ADR 0115 — "Choose a backup folder…" / "Change…" in Preferences. Chromium
  // only; the caller checks `backupFolderStatus.kind !== 'unsupported'` first. A
  // dismissed picker is a quiet no-op, exactly like `saveKtb()`'s own Save dialog.
  const chooseBackupFolder = useCallback(async () => {
    const picked = await pickBackupDirectory()
    if (picked === 'unsupported') {
      setBackupFolderStatus({ kind: 'unsupported' })
      return
    }
    if (picked === 'cancelled') return
    await storeBackupHandle(picked, nowIso())
    backupHandleRef.current = picked
    setBackupFolderStatus({ kind: 'active', name: picked.name })
  }, [setBackupFolderStatus, pickBackupDirectory, storeBackupHandle])

  // ADR 0115 — "Stop backing up". Only the studio's OWN memory of the folder is
  // cleared; nothing already written to it is touched or removed.
  const disconnectBackupFolder = useCallback(async () => {
    backupHandleRef.current = null
    setBackupFolderStatus({ kind: 'none' })
    await clearBackupHandle()
  }, [setBackupFolderStatus, clearBackupHandle])

  /**
   * Re-read the projects. `withDefaultProject` supplies the default when the store has
   * never been written to, so a library that has never heard of projects still reads
   * as exactly one — and NOTHING is written on load. That is the whole migration: old
   * documents carry no project and are read as belonging to the default one.
   *
   * A store that cannot be read is not a reason to lose the library: we fall back to
   * the default-only list (every document still shows, ungrouped), and say so when the
   * writer can act on it (`loadFailure.ts`).
   */
  const refreshProjects = useCallback(async () => {
    try {
      await recoverBeforeReading()
      const stored = await projectsRepo.list()
      const summaries = await repository.list()
      const supplied = withDefaultProject(stored, nowIso())
      const reconciled = reconcileProjectDocumentOrder(supplied, summaries)
      for (let index = 0; index < reconciled.length; index += 1) {
        if (reconciled[index] !== supplied[index]) await projectsRepo.save(reconciled[index]!)
      }
      await typeDataHere(summaries, reconciled)
      setProjects(reconciled)
    } catch (error) {
      setProjects(withDefaultProject([], nowIso()))
      console.error('The projects could not be read', error)
      tellLoadFailure(error, errorNotice('Sorry, your projects could not be loaded.'), () => void refreshProjectsRef.current())
    }
  }, [projectsRepo, repository, recoverBeforeReading, tellLoadFailure, typeDataHere])
  useEffect(() => {
    refreshProjectsRef.current = refreshProjects
  }, [refreshProjects])

  useEffect(() => {
    void refreshProjects()
  }, [refreshProjects])

  // What arrives in a shared project from someone else (S-6a, ADR 0236 §4). Each kind is
  // read again through the door, the way the studio reads back its own change of it: the
  // open document, the library's lists, the projects, the takes, the cuts and the saved
  // lines; and the saving state, for the footer. Nothing arrives for a writer's own.
  const [liveTick, setLiveTick] = useState(0)
  const [accountListRead, setAccountListRead] = useState(0)
  const [projectsOnThisDevice, setOnThisDeviceState] = useState<readonly string[]>([])
  const setProjectsOnThisDevice = useCallback((projectIds: readonly string[]) => {
    setOnThisDeviceState((known) => (known.length === projectIds.length && known.every((id, index) => id === projectIds[index]) ? known : [...projectIds]))
  }, [])
  const [accessEndedFor, setAccessEndedFor] = useState<string | null>(null)
  // Closing the open document (declared further down), for a project whose access ended (S-8).
  const closeActiveRef = useRef<() => void>(() => {})
  // The page of a document that is gone: the project's next opens, as after the open one is moved to
  // Trash (`deleteDocument`), and only a project with nothing else sends the writer out.
  const leaveGone = useCallback(
    (open: StudioDocument) => {
      const next = documentsInProjectOrder(projectIdOf(open), open.id)[0]
      activeDocRef.current = null
      markDirty(false)
      setBackup(null)
      if (!next) return closeActiveRef.current()
      void openDocumentRef.current(next.id).then(() => {
        if (!activeDocRef.current) closeActiveRef.current()
      })
    },
    [documentsInProjectOrder, markDirty],
  )
  useEffect(
    () =>
      live.subscribe((change) => {
        switch (change.kind) {
          case 'document': {
            if (activeDocRef.current?.id !== change.documentId) return
            const next = live.read(change.documentId)
            if (!next) return
            activeDocRef.current = next
            setActiveDocument(next)
            return
          }
          case 'documents': {
            // A note thrown away on the writer's other device leaves this one's page too (ADR 0262).
            const open = activeDocRef.current
            const there = open && projectsRef.current.find(({ id }) => id === projectIdOf(open))
            if (open && there?.sharedId && isHomeProject(there) && untouchedRef.current !== open.id && !live.read(open.id)) leaveGone(open)
            void refreshLibrary()
            return
          }
          case 'projects':
            void refreshProjects()
            return
          case 'takes': {
            if (activeDocRef.current?.id !== change.documentId) return
            takesRef.current = readTakes(change.documentId)
            setTakes(takesRef.current)
            return
          }
          case 'cuts':
            bumpCuts()
            return
          case 'savedLines':
            setSavedLines(readSavedLines())
            return
          case 'saveState':
          case 'people':
          case 'role':
            setLiveTick((tick) => tick + 1)
            return
          case 'versions':
            bumpVersions()
            return
          // The work made with the connection down, all on the server now (S-12,
          // `working-offline-on-a-shared-item.md`): said once, and when some of it met someone
          // else's, with Review, which opens Version history on the version it was kept as.
          case 'synced': {
            const { review } = change
            // On a phone "Offline" leaving the bar says it; only conflicts are told (Part 9).
            if (phoneRef.current && !change.conflicts) return
            setNotice(change.notice(review && (() => void compareWithPageRef.current(review))))
            return
          }
          // A real failure, and stays (`notices-that-pass.md` step 6).
          case 'refused': {
            const text = refusalText(change.reason, change.role)
            if (text) setNotice(errorNotice(text))
            // A new document the server did not add is gone from the project again (G-2).
            const open = activeDocRef.current
            if (change.documentId !== undefined && open?.id === change.documentId) leaveGone(open)
            return
          }
          // The server ended this person's access (S-8): removed, or the project deleted
          // forever. Removal only ends access (S-12, `access-ended.md`): if it is open here,
          // the studio closes it and shows "You need access", the page the precedents show
          // for an item that no longer opens; either way it leaves the lists, and the door has
          // already let this device's copy go.
          case 'ended': {
            const open = activeDocRef.current
            const wasOpen = open !== null && projectIdOf(open) === change.projectId
            if (wasOpen) {
              closeActiveRef.current()
              setAccessEndedFor(change.sharedId)
            }
            void refreshLibrary()
            void refreshProjects()
            return
          }
          case 'listed':
            setAccountListRead((read) => read + 1)
            return
        }
      }),
    [live, refreshLibrary, refreshProjects, readTakes, readSavedLines, bumpCuts, bumpVersions, leaveGone],
  )
  // Read on every render (a change of the saving state makes one): questions the door
  // answers from what it holds, with no I/O.
  const liveSaveState = activeDocument ? live.saveState(activeDocument.id) : null
  // One object while its two facts hold, so the provider's value does not change every render.
  const liveDetailNow = activeDocument ? live.saveDetail(activeDocument.id) : null
  const liveWaiting = liveDetailNow?.waiting ?? null
  const liveOnDevice = liveDetailNow?.onDevice ?? false
  const liveSaveDetail = useMemo(() => (liveWaiting === null ? null : { waiting: liveWaiting, onDevice: liveOnDevice }), [liveWaiting, liveOnDevice])
  const liveRole = activeDocument ? live.role(activeDocument.id) : null
  const liveWithoutAccount = activeDocument ? live.withoutAccount(activeDocument.id) : false
  const livePeople = useMemo(
    () => (activeDocument ? live.people(activeDocument.id) : NO_PEOPLE),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- liveTick is the door's own change signal
    [live, activeDocument?.id, liveTick],
  )
  // The comparison the offline notice opens: that version beside the page, or beside the one the
  // server kept (the ref, because
  // the pending comparison is declared further down).
  const compareWithPageRef = useRef<(review: OfflineReview) => Promise<void>>(() => Promise.resolve())

  // Debounced crash-backup: whenever the active doc changes while dirty, back it up.
  // Cleanup cancels a pending write when dirty flips false (e.g. after save). Somebody who never
  // stops, a press or a letter sooner than each pause ends, is backed up every BACKUP_AT_MOST all the
  // same (ADR 0261).
  const backedUpAt = useRef(0)
  useEffect(() => {
    if (!activeDocument || !dirty) {
      backedUpAt.current = 0
      return
    }
    const doc = activeDocument
    backedUpAt.current ||= Date.now()
    const timer = setTimeout(() => {
      backedUpAt.current = Date.now()
      // A safety copy that lands again ends "could not be protected" (record step 6).
      if (writeBackup(doc, doc.updatedAt)) clearBanner('protect')
    }, Math.min(400, Math.max(0, backedUpAt.current + BACKUP_AT_MOST - Date.now())))
    return () => clearTimeout(timer)
  }, [activeDocument, dirty, writeBackup, clearBanner])

  /**
   * Make a document — and it is BORN IN A PROJECT (ADR 0049 §2).
   *
   * `projectId` used to default to `DEFAULT_PROJECT_ID`, and that default was the only
   * way a document was ever born unfiled: every caller that simply forgot to name a
   * project silently got the invisible fallback. Removing the default is the whole of
   * the enforcement — a caller with no project in scope no longer compiles, which is a
   * stronger guard than any test, and it is why `File ▸ New ▸ <format>` (the last
   * loose-document create) went with it rather than being papered over with a fallback.
   *
   * The read-time resolver is untouched and stays forever: `projectIdOf` still answers
   * `DEFAULT_PROJECT_ID` for every document written before projects existed, so nothing
   * on disk is rewritten and nothing already stored becomes unreachable (ADR 0023 §3).
   * What changed is only where NEW work can land.
   */
  const makeDocument = useCallback(
    async (
      formatId: string,
      projectId: string,
      title?: string,
      // Real content the new document is born holding, from a project type's own seed
      // (N6). Absent for every ordinary New — a fresh Script starts empty as it always
      // has, and the option exists so the tutorial project can be a REAL project.
      content?: DocumentSeedContent,
      shape?: DocumentShape,
      keep = true,
    ): Promise<StudioDocument> => {
      const owner = projectsRef.current.find((candidate) => candidate.id === projectId)
      await typeDataOf(owner, [{ formatId }])
      const format = formatFor(formatId)
      // The project's language picks the structure a document starts from, that
      // language's own where the pack declares one (ADR 0243 §2); a project that never
      // chose starts from the pack's own, as it always has.
      const created = createDocument(format, {
        now: nowIso(),
        ...(content ? { content } : {}),
        language: projectLanguageChoiceFor(owner).language,
      })
      // A project type may name the document it seeds ("Script"), so the tree reads
      // as the production rather than as three "Untitled"s. A blank New still uses
      // the format's own default title — this only overrides when a name is given.
      const named = title?.trim() ? { ...created, title: title.trim() } : created
      // A second document of the same type, made before either is renamed, would
      // otherwise collide on the same "Untitled <Format>" default — the tree's own
      // naming rule gives it a numeral suffix instead (G14, build-wave grounding
      // 2026-08-27; ADR 0063 addendum).
      const siblingTitles = documentsInProjectOrder(projectId).map((sibling) => sibling.title)
      const deduped = {
        ...named,
        title: named.title && disambiguateDocumentTitle(named.title, format.label, siblingTitles),
      }
      const filed = fileDocumentInProject(deduped, projectId)
      const doc = shape ? await shape(filed) : filed
      if (keep) await repository.save(doc)
      return doc
    },
    [repository, documentsInProjectOrder, typeDataOf],
  )
  /** The document a project was opened on, or 'new' for the one a new project is about to be. */
  const openedAsProjectRef = useRef<string | null>(null)
  /** A document just made, put on the page: nothing to undo, and its first save is a root. */
  const showNewDocument = useCallback(
    (doc: StudioDocument) => {
      saveOnTheWayOut()
      leavePage()
      currentVersionIdRef.current = null
      resetHistory()
      takesRef.current = emptyTakes()
      setTakes(takesRef.current)
      activeDocRef.current = doc
      setActiveDocument(doc)
      setLastSavedAt(doc.updatedAt)
      markDirty(false)
      setBackup(null)
      setView('editor')
    },
    [resetHistory, leavePage, markDirty, saveOnTheWayOut],
  )
  /** What the project of `doc` says of a document made from it (`madeFromDocument.ts`). */
  const madeIn = useCallback(
    (doc: StudioDocument) => ({
      project: projectOf(doc),
      siblingTitles: documentsInProjectOrder(projectIdOf(doc)).map((sibling) => sibling.title),
      now: nowIso(),
    }),
    [projectOf, documentsInProjectOrder],
  )
  const createDocumentAction = useCallback(
    async (formatId: string, projectId: string, title?: string, shape?: DocumentShape, content?: DocumentSeedContent) => {
      if (!protectVisibleWork('start a new document')) return
      try {
        const doc = await makeDocument(formatId, projectId, title, content, shape)
        openedAsProjectRef.current = openedAsProjectRef.current === 'new' ? doc.id : null
        showNewDocument(doc)
      } catch {
        // Nothing was opened, so say so rather than leaving a dead "New" tile.
        setNotice(errorNotice('Sorry, a new document could not be created.'))
        return
      }
      await refreshLibrary()
      await refreshProjects()
    },
    [makeDocument, refreshLibrary, refreshProjects, showNewDocument, protectVisibleWork],
  )

  /* ---- the Notebook (ADR 0262) ------------------------------------------------- */
  /** On a phone, its list stands over the Library; a note goes back to it. */
  const [homeShown, showHome] = useState(false)
  const closeHome = useCallback(() => showHome(false), [])
  const showHomeUnder = useCallback(() => {
    if (phoneRef.current) showHome(true)
  }, [])
  const freshNote = useCallback(() => untouchedRef.current, [])
  /** The account's, opened where there is one, so what is written goes in it and the list has all of it. */
  const reachHome = useCallback(async () => {
    if (!(await accountMoverRef.current?.home().catch(() => false))) return
    await refreshProjects()
    await refreshLibrary()
    // Read by the press under way, before the page is drawn again.
    projectsRef.current = withDefaultProject(await projectsRepo.list())
    documentsRef.current = await repository.list()
  }, [refreshProjects, refreshLibrary, projectsRepo, repository])
  // Its list is up when the account answers: what is there joins it.
  useEffect(() => {
    if (homeShown && signedIn) void reachHome()
  }, [homeShown, signedIn, reachHome])
  /** A new note, empty, on the page. */
  const startNote = useCallback(async () => {
    if (!protectVisibleWork('start a new note')) return
    const { startANote } = await import('./notes')
    await reachHome()
    const doc = await startANote(projectsRef.current, makeDocument)
    if (!doc) return setNotice(partNotLoaded())
    untouchedRef.current = doc.id
    if (phoneRef.current) showHome(true)
    showNewDocument(doc)
  }, [makeDocument, showNewDocument, protectVisibleWork, reachHome])
  /** The Notebook: its list on a phone, and wider the note last written in, its list beside it. */
  const openHome = useCallback(async () => {
    if (phoneRef.current) return showHome(true)
    const { newestNote } = await import('./notes')
    await reachHome()
    const last = newestNote(documentsRef.current, projectsRef.current)
    await (last ? openDocumentRef.current(last.id) : startNote())
  }, [startNote, reachHome])

  /**
   * Promote a marked short into its own Short DOCUMENT (ADR 0037 §4).
   *
   * ADR 0023 logged it as deferred and ADR 0029 sequenced it here. It is a COPY made
   * once, on purpose: the marked section stays marked, its plan stays written, and the
   * script is not touched at all. The new document lands in the SAME project, because a
   * project is one video's job and a short cut from the script is part of that job
   * (ADR 0029) — the job caps only its Script at one, and a Short was never capped
   * (which is also why the Short is the one Format the File menu still adds from
   * scratch, ADR 0135).
   *
   * Everything about WHICH Format it becomes is pack DATA
   * (`deliverablesProfile.shortDocument`), so nothing here knows the id
   * `format.short-video` by name. A profile that declares none simply cannot promote.
   *
   * IT DOES NOT LEAVE THE DOCUMENT YOU ARE IN, and that is deliberate rather than
   * incidental. Every other "make a document" act in this file lands you in the new one,
   * but this one READS the document you are looking at — its marked section, its short
   * plan — and a writer making three shorts in a row does not want to be thrown into
   * each one. Landing elsewhere would also mean leaving unsaved script edits behind a
   * crash backup for no reason the writer asked for (found in the N8 walkthrough).
   * The new document appears in the tree, and the notice offers the way to it.
   */
  const promoteShortAction = useCallback(
    async (sectionId: string) => {
      const doc = activeDocRef.current
      if (!doc) return
      try {
        const { shortFrom } = await import('./madeFromDocument')
        const made = shortFrom(doc, sectionId, madeIn(doc))
        if (!made) return
        await repository.save(made)
        // The new document is in the project tree too, so the way to it passes with the
        // toast (`notices-that-pass.md` rows 5 and step 4); pressing it closes the toast.
        setNotice({
          ...infoNotice(`“${isolateNoticeText(made.title)}” is now its own document in this project.`),
          action: { label: 'View document', run: () => void openDocumentRef.current(made.id) },
        })
      } catch {
        setNotice(errorNotice('Sorry, that Short could not be made into a document.'))
        return
      }
      await refreshLibrary()
      await refreshProjects()
    },
    [repository, refreshLibrary, refreshProjects, madeIn],
  )

  /**
   * NEW FROM SCRIPT (N9, ADR 0038) — one script, many outputs.
   *
   * Make a new document of a Format the open document's own Format declares it turns into,
   * stamp where it came from, file it in the same project, and open it
   * (`madeFromDocument.ts`): with the source's words, or empty under the lane the writer is
   * in, as the source's Format says (ADR 0258). Everything the writer then does to it is
   * theirs; nothing here ever runs again on that document.
   *
   * TWO THINGS ARE DELIBERATE.
   *
   *  · **The target list is pack DATA, read from the SOURCE's Format**
   *    (`repurposeTargets`). This function knows no Format id by name, so adding a target
   *    is adding an id to a pack. A request for a Format the source does not declare is
   *    refused here as well as greyed in the menu, because a command context can go stale
   *    between the two.
   *  · **It lands you in the new document**, unlike promoting a Short above. The two acts
   *    have opposite shapes: a writer promotes three shorts in a row and wants to stay in
   *    the script, and a writer who asks for the newsletter is going to go and write it.
   */
  const newFromScriptAction = useCallback(
    async (targetFormatId: string, sectionId: string | null = null) => {
      const doc = activeDocRef.current
      if (!doc) return
      const target = repurposeTargetsFor(formatFor(doc.formatId), listFormats()).find((candidate) => candidate.id === targetFormatId)
      if (!target) return
      if (!protectVisibleWork('start the new document')) return
      let made: StudioDocument
      try {
        const { documentFrom } = await import('./madeFromDocument')
        // Newest first, which is what `listVersions` promises.
        made = documentFrom(doc, target, sectionId, listVersions(doc.id)[0], madeIn(doc))
        await repository.save(made)
      } catch {
        setNotice(errorNotice(`Sorry, a ${target.label} could not be made from this document.`))
        return
      }
      showNewDocument(made)
      // The source is named by the document's OWN title (ADR 0167), in one line
      // (`notices-that-pass.md` row 2).
      setNotice(infoNotice(`Started from “${isolateNoticeText(doc.title)}”.`))
      await refreshLibrary()
      await refreshProjects()
    },
    [repository, refreshLibrary, refreshProjects, showNewDocument, protectVisibleWork, madeIn, listVersions],
  )

  /**
   * THE STALE GUARD'S ONE JUMP. It opens the source and asks the editor page to show the
   * newer of the two named saves in Version history, compared with the older (`FR-U177`,
   * S-7).
   *
   * A pending REQUEST rather than a direct call, because the lens lives inside the editor
   * page's own state and the source may not even be the open document yet. The page picks
   * it up once that document is really open and clears it; a request nobody could satisfy
   * simply expires with the next one.
   */
  const [pendingComparison, setPendingComparison] = useState<PendingComparison | null>(null)
  const clearPendingComparison = useCallback(() => setPendingComparison(null), [])
  const showComparison = useCallback(async (asked: PendingComparison) => {
    setPendingComparison(asked)
    if (activeDocRef.current?.id !== asked.documentId) await openDocumentRef.current(asked.documentId)
  }, [])
  compareWithPageRef.current = ({ documentId, versionId, before }: OfflineReview) =>
    showComparison({ documentId, beforeVersionId: versionId, afterVersionId: null, serverVersion: before })
  // A comment a link names (S-9), a pending request for the same reason as the comparison's:
  // the Inspector that shows it is the editor page's own.
  const [pendingComment, setPendingComment] = useState<PendingComment | null>(null)
  const clearPendingComment = useCallback(() => setPendingComment(null), [])
  const clearAccessEnded = useCallback(() => setAccessEndedFor(null), [])
  const openComment = useCallback(async (documentId: string, commentId: string, reply = false) => {
    setPendingComment({ documentId, commentId, reply })
    if (activeDocRef.current?.id !== documentId) await openDocumentRef.current(documentId)
  }, [])

  /** A document read from the door, put on the page (`openDocument`, `pageToAccount`): as it was
   *  left, when it was left open. */
  const showDocument = useCallback(
    (loaded: StudioDocument) => {
      const { id } = loaded
      if (activeDocRef.current?.id !== id) leavePage()
      const page = pages.take(id)
      if (openedAsProjectRef.current !== id) openedAsProjectRef.current = null
      // Fold any legacy freeform notes into the Materials model, and any legacy single
      // `source` line plus the retired Sourcing/Rights facts into each material's
      // sources list (ADR 0170), on open — both lossless and idempotent. These are
      // normalizations, not edits: neither marks dirty and neither touches updatedAt,
      // so an old document re-saves in the new shape only once the writer really edits
      // it, and nothing on disk is rewritten behind their back.
      const doc = page?.doc ?? migrateLegacyMaterials(migrateLegacyNotes(loaded))
      reportHeldBeatIntegrity(doc)
      // Never lose work: if a crash-backup is newer than the saved doc, offer restore.
      const found = readBackup(id)
      // Continue this document's own line: the next save chains from its newest version.
      currentVersionIdRef.current = page ? page.versionId : (listVersions(id)[0]?.id ?? null)
      shownAgainRef.current = page ?? null
      resetHistory(page?.undo)
      // Re-pin the stored takes to the sections as they are NOW. Anything that could
      // not be placed says so out loud (and is still listed) rather than disappearing.
      const filed = settleTakes(doc, readTakes(id))
      takesRef.current = filed
      setTakes(filed)
      activeDocRef.current = doc
      setActiveDocument(doc)
      setLastSavedAt(page ? page.savedAt : doc.updatedAt)
      markDirty(page !== undefined)
      // A shared project keeps no crash backup (ADR 0236 §1 point 5): a backup under the
      // same id is this machine's own copy from before it was shared, never newer work.
      setBackup(!page && found && found.backedUpAt > doc.updatedAt && live.saveState(id) === null ? { backedUpAt: found.backedUpAt } : null)
      setView('editor')
    },
    [resetHistory, settleTakes, reportHeldBeatIntegrity, listVersions, readBackup, readTakes, live, pages, leavePage, markDirty],
  )

  const openDocument = useCallback(
    async (id: string) => {
      // On the page already, with words that wait for Save: it is not read again over them.
      if (dirtyRef.current && activeDocRef.current?.id === id) return setView('editor')
      if (!protectVisibleWork('open another document')) return
      saveOnTheWayOut()
      let loaded: StudioDocument | undefined
      try {
        loaded = await repository.get(id)
      } catch {
        setNotice(errorNotice('Sorry, that document could not be opened.'))
        return
      }
      if (!loaded) {
        // A click that does nothing is worse than bad news: say what happened, and
        // re-read the library so the card for the missing document goes away.
        setNotice(errorNotice('Sorry, that document could not be opened.'))
        await refreshLibrary()
        return
      }
      try {
        const inProject = documentsInProjectOrder(projectIdOf(loaded))
        await typeDataOf(projectOf(loaded) ?? (await projectsRepo.list()).find(({ id: own }) => own === projectIdOf(loaded)), [loaded, ...inProject])
      } catch {
        setNotice(partNotLoaded())
        return
      }
      showDocument(loaded)
    },
    [repository, refreshLibrary, protectVisibleWork, saveOnTheWayOut, showDocument, documentsInProjectOrder, projectOf, projectsRepo, typeDataOf],
  )

  useEffect(() => {
    openDocumentRef.current = openDocument
  }, [openDocument])


  // Leave the editor and drop every piece of per-document state. Shared by an ordinary
  // close and by a delete, so a document can never be removed out from under an open
  // editor and leave it half-wired to something that no longer exists.
  const closeActive = useCallback(() => {
    currentVersionIdRef.current = null
    resetHistory()
    takesRef.current = emptyTakes()
    setTakes(takesRef.current)
    activeDocRef.current = null
    setActiveDocument(null)
    setView('library')
    markDirty(false)
    setBackup(null)
  }, [resetHistory, markDirty])
  useEffect(() => {
    closeActiveRef.current = closeActive
  }, [closeActive])

  // ---- What another tab wrote, read again (`storeChanges.ts`) -------------------------------
  // Every store the studio shows tells its changes, from this tab or another of this browser.
  // This tab's own acts already show where they are made, and a shared project's changes come
  // through the door (`live.subscribe`, above), so what is read again here is what another tab
  // wrote: the library's lists and the Trash, the projects, the versions, cuts and saved lines,
  // and the open page of the writer's own document when nothing on it waits for Save. Each is read
  // one at a time, so an older read never lands after a newer one, and quietly: no loading state,
  // and nothing recovered or written back, since an act cut short is recovered by the tab whose
  // act it was (`recoverLifecycle`), never under another tab's work while it runs.
  const onStoreChange = useRef<(change: StoreChange) => void>(() => {})
  const listsAgain = useMemo(
    () =>
      oneAtATime(async () => {
        const list = await repository.list()
        await typeDataHere(list)
        setDocuments(list)
        setTrashedDocuments(trashSummaries())
        setTrashedProjects(projectTrashSummaries())
      }),
    [repository, trashSummaries, projectTrashSummaries, typeDataHere],
  )
  const projectsAgain = useMemo(
    () =>
      oneAtATime(async () => {
        const [stored, summaries] = await Promise.all([projectsRepo.list(), repository.list()])
        const next = reconcileProjectDocumentOrder(withDefaultProject(stored, nowIso()), summaries)
        await typeDataHere(summaries, next)
        projectsRef.current = next
        setProjects(next)
      }),
    [projectsRepo, repository, typeDataHere],
  )
  // The writer's own document open here, as another tab left it. Read again only while nothing
  // on the page waits for Save, the rule a desktop editor keeps for a file changed on disk; moved
  // to the Trash there, the project's next document opens, as after this tab's own Delete.
  const pageAgain = useMemo(
    () =>
      oneAtATime(async () => {
        const open = activeDocRef.current
        if (!open || open.id === untouchedRef.current || dirtyRef.current || live.saveState(open.id) !== null) return
        const stored = await repository.get(open.id)
        if (activeDocRef.current !== open || dirtyRef.current) return
        if (stored) {
          if (stored.updatedAt !== open.updatedAt) showDocument(stored)
          else {
            takesRef.current = settleTakes(open, readTakes(open.id))
            setTakes(takesRef.current)
          }
          return
        }
        const next = documentsInProjectOrder(projectIdOf(open), open.id)[0]
        if (next) await openDocumentRef.current(next.id)
        else closeActive()
      }),
    [repository, live, showDocument, readTakes, settleTakes, documentsInProjectOrder, closeActive],
  )
  // The preferences (`PreferencesProvider`) and this device's copies (`useCopiesHere`) read
  // their own again.
  onStoreChange.current = (change) => {
    const { store } = change
    const onThePage = !('id' in change) || change.id === undefined || change.id === activeDocRef.current?.id
    if (store === 'documents' || store === 'trash' || store === 'projectTrash') listsAgain()
    if ((store === 'documents' || store === 'takes') && onThePage) pageAgain()
    if (store === 'projects') projectsAgain()
    if (store === 'cuts') bumpCuts()
    if (store === 'versions') bumpVersions()
    if (store === 'savedLines') setSavedLines(readSavedLines())
  }
  useEffect(
    () =>
      storage.changes.watch((change, elsewhere) => {
        if (elsewhere) onStoreChange.current(change)
      }),
    [storage.changes],
  )

  const closeDocument = useCallback(() => {
    // The page's unsaved words stay open behind the library (`leavePage`), and are in its
    // crash-backup before that — the explicit-save model must still never lose work (S2).
    if (!protectVisibleWork('close this document')) return
    saveOnTheWayOut()
    leavePage()
    closeActive()
    void refreshLibrary()
  }, [closeActive, refreshLibrary, protectVisibleWork, saveOnTheWayOut, leavePage])

  // Ordinary Delete moves a complete working record to durable Trash. It never erases. A
  // document inside a shared project leaves the project for everyone and stays on the server,
  // for any editor to restore (S-12, `restoring-a-deleted-page-inside-a-shared-item.md`); it
  // never goes to the deleter's own Trash.
  const deleteDocument = useCallback(
    async (which: string | readonly string[], said?: (undo: () => Promise<void>) => Notice | null) => {
      const ids = typeof which === 'string' ? [which] : which
      if (!protectVisibleWork('move this document to Trash')) return
      try {
        const active = activeDocRef.current
        if (active && ids.includes(active.id) && active.id === untouchedRef.current) return closeActive()
        const moving = await Promise.all(ids.map(async (id) => (active?.id === id ? active : repository.get(id))))
        const document = moving[0]
        if (!document || moving.includes(undefined)) {
          setNotice(errorNotice('Sorry, that document could not be moved to Trash. Your work was kept.'))
          return
        }
        const wasOpen = ids.includes(activeDocRef.current?.id ?? '')
        const from = projectIdOf(document)
        for (const one of moving as StudioDocument[]) {
          if (live.saveState(one.id) !== null) await repository.delete(one.id)
          else await moveToTrash(one, repository, nowIso())
        }
        /**
         * STAY IN THE PROJECT (acceptance walkthrough, 2026-08-20). Deleting the open
         * document used to eject the writer to the front door even when the project
         * still held other documents — a project is a workspace you are INSIDE
         * (ADR 0023), and deleting one document in it is not leaving it. Now the
         * project's next document opens, in the project's own order, and only a project
         * with nothing left in it sends you out.
         *
         * The clears before the open are deliberate: the document we were in has just
         * been trashed, so it is no longer visible work — leaving it in the refs would
         * make `openDocument`'s preflight write a fresh crash backup for a document that
         * no longer exists. And if that next document cannot be opened after all,
         * `closeActive` catches it, so a failed open can never strand an editor with
         * nothing in it.
         */
        if (wasOpen) {
          // The Notebook's stand by day: the last written in is next, and a phone goes back to the list.
          const home = projectsRef.current.some((project) => project.id === from && isHomeProject(project))
          const next = home ? (phoneRef.current ? undefined : documentsRef.current.find((one) => !ids.includes(one.id) && !one.publishedAt && projectIdOf(one) === from)) : documentsInProjectOrder(from, ids[0]).find((one) => !ids.includes(one.id))
          if (!next) closeActive()
          else {
            activeDocRef.current = null
            markDirty(false)
            setBackup(null)
            await openDocument(next.id)
            if (!activeDocRef.current) closeActive()
          }
        }
        // NOT sticky (C-027): a toast that never auto-dismisses without an explicit ✕
        // is a toast that can outlive its own relevance, and reports of a dead ✕ trace
        // to exactly this notice piling up behind others. The Undo it offers is not
        // lost when it fades — it stays PERMANENTLY available from the Trash view
        // itself, so nothing here is a one-shot chance the writer could miss.
        const undo = () => restoreRef.current(ids, said !== undefined)
        const moved: Notice = {
          kind: 'info',
          text: `Moved "${isolateNoticeText(document.title)}" to Trash`,
          action: { label: 'Undo', run: () => void undo() },
        }
        setNotice(said ? said(undo) : moved)
      } catch {
        setNotice(errorNotice('Sorry, that document could not be moved to Trash. Your work was kept.'))
      }
      await refreshLibrary()
      await refreshProjects()
    },
    [
      repository,
      moveToTrash,
      refreshLibrary,
      refreshProjects,
      closeActive,
      protectVisibleWork,
      documentsInProjectOrder,
      openDocument,
      live,
      markDirty,
    ],
  )
  const restoreRef = useRef<(ids: readonly string[], quiet?: boolean) => Promise<void>>(() => Promise.resolve())
  const restoreDocument = useCallback(async (which: string | readonly string[], quiet = false) => {
    try {
      for (const id of typeof which === 'string' ? [which] : which) await restoreFromTrash(id, repository)
      await refreshLibrary()
      await refreshProjects()
      if (!quiet) setNotice(infoNotice('Restored from Trash.'))
    } catch {
      setNotice(errorNotice('Sorry, that document could not be restored. It remains in Trash.'))
    }
  }, [repository, refreshLibrary, refreshProjects, restoreFromTrash])

  // Read from where they are kept each time it is asked, never from a list read before: the
  // window reads it again whenever that changes (`useDeletedDocuments`).
  const deletedDocumentsOf = useCallback(
    (projectId: string): DeletedDocument[] => {
      const shared = live.deletedDocuments(projectId)
      if (shared) return shared
      // The writer's own: their Trash's records, each with its contents (S-12b).
      const records = new Map(listTrash().map((record) => [record.document.id, record]))
      return trashSummaries().flatMap((summary) => {
        const record = records.get(summary.id)
        return summary.projectId === projectId && record ? [{ id: summary.id, title: summary.title, deletedAt: summary.deletedAt, document: record.document }] : []
      })
    },
    [live, listTrash, trashSummaries],
  )
  // A refusal (the person's role) is said by the live door's own refusal notice.
  const restoreSharedDocument = useCallback(
    async (ids: readonly string[]) => {
      if (ids.map((id) => live.restoreDocument(id)).includes(false)) return
      await refreshLibrary()
      await refreshProjects()
    },
    [live, refreshLibrary, refreshProjects],
  )
  // A document deleted inside a shared project (S-12) goes back through the server; the others
  // from the writer's own Trash.
  const restoreDeletedDocument = useCallback(
    async (which: string | readonly string[], quiet = false) => {
      const mine = new Set(trashSummaries().map((summary) => summary.id))
      const [own, shared]: [string[], string[]] = [[], []]
      for (const id of typeof which === 'string' ? [which] : which) (live.saveState(id) === null && mine.has(id) ? own : shared).push(id)
      if (shared.length > 0) await restoreSharedDocument(shared)
      if (own.length > 0) await restoreDocument(own, quiet)
    },
    [live, trashSummaries, restoreSharedDocument, restoreDocument],
  )
  useEffect(() => { restoreRef.current = restoreDeletedDocument }, [restoreDeletedDocument])

  // Delete forever, from the Trash (S-12, `deleting-a-shared-item.md`): the row goes, and nothing
  // is said, as the record says nothing.
  // Its recording goes with it (ADR 0257 VD-9).
  const forgetRecordings = useCallback(
    (ids: readonly string[]) =>
      void storage.recordings.open().then((kept) => kept.remove(({ documentId }) => ids.includes(documentId))).catch(() => {}),
    [storage],
  )
  const eraseDocumentPermanently = useCallback((id: string) => {
    try {
      const record = listTrash().find((item) => item.id === id)
      if (!record) return
      eraseTrashPermanently(id)
      setTrashedDocuments(trashSummaries())
      forgetRecordings([id])
    } catch {
      setNotice(errorNotice('Sorry, that document could not be erased. It remains in Trash.'))
    }
  }, [eraseTrashPermanently, listTrash, trashSummaries, forgetRecordings])

  const requestDeleteDocument = useCallback(
    (id: string) => {
      void deleteDocument(id)
    },
    [deleteDocument],
  )

  /** A page whose crash backup is newer than its saved copy, and changed while another is open:
   *  those words take the change too and stay newer than the page, so opening it still offers
   *  them. A page left open here has taken it already (`openPages.ts`). */
  const changeWordsLeft = useCallback(
    (was: StudioDocument, savedAt: string, change: (doc: StudioDocument) => StudioDocument) => {
      const left = pages.get(was.id) ? null : readBackup(was.id)
      if (left && left.backedUpAt > was.updatedAt) writeBackup(change(left.doc), new Date(Date.parse(savedAt) + 1).toISOString())
    },
    [readBackup, writeBackup, pages],
  )

  const renameDocument = useCallback(
    async (id: string, title: string) => {
      const nextTitle = title.trim()
      if (!nextTitle) return
      try {
        const active = activeDocRef.current
        if (active?.id === id) {
          if (active.title === nextTitle) return
          const stamped = { ...active, title: nextTitle, updatedAt: nowIso() }
          // Rename changes only the working buffer. It deliberately remains dirty;
          // explicit Save is the one path that checkpoints prose and History together.
          commitEdit(active, stamped)
          // A shared project keeps no crash backup: its rename has already gone out.
          if (live.saveState(id) === null && !writeBackup(stamped, stamped.updatedAt)) {
            raiseBanner('protect', errorNotice('The new name is still on screen, but it could not be protected yet.'))
          }
        } else {
          const doc = await repository.get(id)
          if (!doc) {
            setNotice(errorNotice('Sorry, that document could not be renamed.'))
            await refreshLibrary()
            return
          }
          if (doc.title === nextTitle) return
          const stamped = { ...doc, title: nextTitle, updatedAt: nowIso() }
          await repository.save(stamped)
          // A page left open has its new name with its words, waiting for Save.
          if (pages.get(id)) return await refreshLibrary()
          const version = makeVersion(stamped, stamped.updatedAt)
          appendVersion(version)
          const [stored, history] = await Promise.all([
            repository.get(id),
            Promise.resolve(listVersions(id)),
          ])
          if (
            JSON.stringify(stored) !== JSON.stringify(stamped) ||
            !history.some((item) => item.id === version.id)
          ) {
            await repository.save(doc)
            throw new Error('rename could not be verified')
          }
          changeWordsLeft(doc, stamped.updatedAt, (left) => ({ ...left, title: nextTitle }))
        }
      } catch {
        setNotice(errorNotice('Sorry, that document could not be renamed.'))
      }
      await refreshLibrary()
    },
    [repository, refreshLibrary, commitEdit, appendVersion, listVersions, writeBackup, changeWordsLeft, live, raiseBanner, pages],
  )

  // Search never rejects: it answers with no hits and the sentence the results' status line
  // says instead (ADR 0237 C-4, `notices-that-pass.md` step 6: an error where the act was
  // made). That matters because the caller settles its own "searching…" flag on the resolve
  // path — a rejection here would leave the library spinning forever.
  const searchLibrary = useCallback(
    async (query: string): Promise<LibrarySearch> => {
      try {
        return { hits: searchDocuments(await wholeOf(repository), query), failure: null }
      } catch {
        return { hits: [], failure: SEARCH_FAILED }
      }
    },
    [repository],
  )

  const dismissNotice = useCallback(() => setNotice(null), [])

  // Save one selected Project copy. The active visible buffer replaces its older
  // stored snapshot; unrelated Projects and Library state never enter the file.
  const exportProject = useCallback(async (requestedProjectId?: string) => {
    if (!protectVisibleWork('save a Project copy')) return
    try {
      const inferredId = activeDocRef.current ? projectIdOf(activeDocRef.current) : undefined
      const selectedId = requestedProjectId ?? inferredId ?? (projectsRef.current.length === 1 ? projectsRef.current[0]?.id : undefined)
      const project = projectsRef.current.find((candidate) => candidate.id === selectedId)
      // The menu row is greyed unless a project is open (ADR 0047), and the front door's own
      // "Download a copy" always passes an id, so this branch says nothing: a command that
      // cannot run yet is greyed with its reason, never answered with a notice
      // (`notices-that-pass.md` step 6).
      if (!project) return
      const stamp = nowIso()
      const { exportProjectToKtb, KATIB_APP_VERSION, saveKtb, suggestedKtbFileName } =
        await import('@/shared/persistence/ktbArchive')
      // A project on the account: the copy carries its materials' files whole, fetching any
      // this device never held from the project's place (`projectFiles.ts`).
      const sharedId = project.sharedId
      const store =
        sharedId === undefined
          ? storage
          : { ...storage, materialFiles: (await import('@/features/sharing/projectFiles')).filesFromServer(storage.materialFiles, sharedId) }
      const bundle = await exportProjectToKtb(repository, {
        now: stamp,
        appVersion: KATIB_APP_VERSION,
        project,
        visibleDocument: activeDocRef.current,
        store,
      })
      // A cancelled Save dialog is already a quiet no-op inside saveKtb, so anything
      // that reaches this catch is a real failure worth telling the writer about.
      const wrote = await saveKtb(bundle, suggestedKtbFileName(bundle.project.title))
      // ADR 0115 — a completed manual export is a REAL protective copy, exactly like
      // an automatic one, so it counts toward "when was this project last backed
      // up" for the unsupported-browser export reminder. A cancelled dialog wrote
      // nothing and must NOT be recorded (`wrote` is false precisely then).
      // `describeAutomaticBackup()` deliberately ignores an `origin: 'manual'`
      // success, so this never makes Preferences claim an AUTOMATIC backup ran.
      if (wrote) {
        recordBackupSuccess(project.id, stamp, 'manual')
      }
    } catch {
      setNotice(errorNotice('Sorry, your project could not be exported.'))
    }
  }, [repository, protectVisibleWork, recordBackupSuccess, storage])

  /** `File > Export > …`, every route in one place (ADR 0143): `exportScript.ts`, fetched with
   *  the first export. */
  const exportActiveDocument = useCallback(async (preset: ExportPresetId) => {
    const open = activeDocRef.current
    if (!open) return
    const acts = await import('./exportScript').catch(() => setNotice(partNotLoaded()))
    if (acts) await acts.exportScript(open, projectOf(open), preset, setNotice)
  }, [projectOf])

  /**
   * The automatic backup engine (ADR 0115) — called from `save()`'s success branch,
   * fire-and-forget, for exactly the reason ADR 0112's `persist()` request already
   * is: a slow or failing write must never hold up or fail the Save the writer just
   * made. Three branches:
   *  - a Chromium browser with no folder connected has nothing to write to yet —
   *    the engine is silent (Preferences carries the invitation instead);
   *  - a connected, permitted folder gets the actual write + rotation, recorded
   *    honestly either way, and answered with the words Back up now says;
   *  - a browser that cannot offer a folder at all is silent too; File ▸ "Download a
   *    copy (.ktb)…" is there when the writer wants one (ADR 0162 point 6).
   * NOTHING here ever throws into `save()` — every failure is caught and recorded,
   * never surfaced as a save failure, because the backup is a byproduct of the
   * checkpoint, not the checkpoint itself (ADR 0011).
   */
  const runBackupAfterSave = useCallback(
    async (doc: StudioDocument): Promise<Notice | null> => {
      const stamp = nowIso()
      // Nothing to write to, and nothing to say: a standing reminder to back up while
      // nothing is wrong is the caution the owner ruled out (2026-09-27, ADR 0162 point 6).
      const handle = backupFolderStatusRef.current.kind === 'active' ? backupHandleRef.current : null
      const project = projectsRef.current.find((candidate) => candidate.id === projectIdOf(doc))
      if (!handle || !project) return null
      try {
        const { exportProjectToKtb, KATIB_APP_VERSION } =
          await import('@/shared/persistence/ktbArchive')
        const bundle = await exportProjectToKtb(repository, {
          now: stamp,
          appVersion: KATIB_APP_VERSION,
          project,
          visibleDocument: doc,
          store: storage,
        })
        await writeAndRotateBackup(handle, bundle, project.title, stamp)
        recordBackupSuccess(project.id, stamp, 'automatic', handle.name)
        return infoNotice(`Backed up to “${isolateNoticeText(handle.name)}”.`)
      } catch (err) {
        const reason = err instanceof Error ? err.message : 'an unknown error'
        recordBackupFailure(project.id, stamp, reason)
        return errorNotice(`Sorry, this backup failed — ${reason}`)
      }
    },
    [repository, recordBackupFailure, recordBackupSuccess, writeAndRotateBackup, storage],
  )

  /**
   * `File ▸ Back up now` (ADR 0115) — modeled on `exportProject`'s own guard shape.
   * Three branches, one code path shared with the automatic engine and with the
   * manual export command, never a duplicate writer:
   *  - connected → an immediate write, reported with a notice either way;
   *  - Chromium, no folder yet → the chooser, then a write on success;
   *  - unsupported → the existing manual export flow, unchanged.
   */
  const backupNow = useCallback(async () => {
    const doc = activeDocRef.current
    if (!doc) return
    const projectId = projectIdOf(doc)

    if (backupFolderStatusRef.current.kind === 'unsupported') {
      await exportProject(projectId)
      return
    }

    if (backupFolderStatusRef.current.kind === 'none') {
      await chooseBackupFolder()
    } else if (backupFolderStatusRef.current.kind === 'paused') {
      await reconnectBackupFolder()
    }
    if (backupFolderStatusRef.current.kind !== 'active') {
      setNotice(errorNotice('Sorry, this project could not be backed up.'))
      return
    }

    const said = await runBackupAfterSave(doc)
    if (said) setNotice(said)
  }, [exportProject, chooseBackupFolder, reconnectBackupFolder, runBackupAfterSave])

  // Import: pick a `.ktb` file and ADD its documents to the library. Always additive —
  // the service mints fresh ids, so it can never overwrite or delete existing work. A
  // bad file surfaces as a calm one-line notice, never a thrown error into the UI.
  const importProject = useCallback(async () => {
    if (!protectVisibleWork('add a Project copy')) return
    try {
      const { importChosenKtb } = await import('@/shared/persistence/ktbArchive')
      const done = await importChosenKtb(repository, { projectRepository: projectsRepo, store: storage })
      if (done === null) return // the user cancelled the picker
      await refreshLibrary()
      await refreshProjects()
      // Signed in, each project the file brought goes to the account (ACCT-2).
      for (const projectId of done.projectIds) accountMoverRef.current?.made(projectId)
      // Saved Lines live outside the document store, so an additive archive import
      // updates their durable store directly. Refresh this in-memory mirror too; the
      // newly recovered memory should be available now, not only after an app reload.
      setSavedLines(readSavedLines())
      setNotice(done.failed ? errorNotice(done.said) : infoNotice(done.said))
    } catch {
      setNotice(errorNotice('Sorry, that file could not be imported.'))
    }
  }, [repository, refreshLibrary, projectsRepo, refreshProjects, protectVisibleWork, readSavedLines, storage])

  /**
   * Duplicate (the library journey's row 5): the one act a shared project's Duplicate takes
   * too (`duplicateProject.ts`), fetched when a writer duplicates. The copy is named
   * "[name] (Copy)", its ids are fresh, and the history stays with the original.
   */
  const duplicateProject = useCallback(
    async (id: string) => {
      const project = projectsRef.current.find((candidate) => candidate.id === id)
      if (!project) return
      try {
        const { duplicateProject: duplicate } = await import('./duplicateProject')
        const { projectId } = await duplicate(project, repository, projectsRepo, storage, nowIso())
        setSavedLines(readSavedLines())
        // Signed in, the copy goes to the account (ACCT-2).
        if (projectId !== null) accountMoverRef.current?.made(projectId)
      } catch {
        setNotice(errorNotice('Sorry, that project could not be created.'))
      }
      await refreshLibrary()
      await refreshProjects()
    },
    [repository, projectsRepo, storage, refreshLibrary, refreshProjects, readSavedLines],
  )

  const openBackCatalogueImport = useCallback(() => setBackCatalogueImportOpen(true), [])
  const [newProjectWindowOpen, setNewProjectWindowOpen] = useState(false)
  const openNewProjectWindow = useCallback(() => setNewProjectWindowOpen(true), [])
  const closeNewProjectWindow = useCallback(() => setNewProjectWindowOpen(false), [])
  const closeBackCatalogueImport = useCallback(() => setBackCatalogueImportOpen(false), [])

  // The files are read and kept one by one in `fileImports.ts` (`importBackCatalogueFiles`),
  // the on-demand chunk that reads them, so neither the readers nor the keeping sit in the
  // entry (ADR 0129). The act hands it the stores; a chunk that cannot load leaves every
  // file unread, as each file's own fetch of it did before.
  const importBackCatalogue = useCallback(async (
    files: readonly File[],
    choice: { formatId: string; projectId: string },
  ): Promise<BackCatalogueFileResult[]> => {
    const reader = await import('@/shared/fileImports').catch(() => null)
    const results: BackCatalogueFileResult[] = reader
      ? await reader.importBackCatalogueFiles(
          files,
          () => ({ ...choice, importedAt: nowIso(), newId: () => crypto.randomUUID() }),
          {
            saveDocument: (next) => repository.save(next),
            getDocument: (id) => repository.get(id),
            deleteDocument: (id) => repository.delete(id),
            makeInitialVersion: (next) => makeVersion(next, next.importRecord?.importedAt ?? next.createdAt),
            appendVersion,
            listVersions,
            clearVersions,
          },
        )
      : files.map((file) => ({ filename: file.name, imported: false, reason: backCatalogueFailureMessage('unreadable-file') }))
    await refreshLibrary()
    return results
  }, [repository, refreshLibrary, appendVersion, clearVersions, listVersions])

  // ---- Projects (surface brief 003) ---------------------------------------
  // Same two rules as every other async action here: the failure becomes a visible
  // notice, never an unhandled rejection, and none of these ever reject.

  const createProjectAction = useCallback(
    async (title?: string, typeId?: string, languageId?: string): Promise<string | null> => {
      try {
        const blank = createProjectPure({
          id: crypto.randomUUID(),
          now: nowIso(),
          // Plain writer language, and a name the writer is expected to replace right
          // away — the library opens it for editing the moment it appears.
          title: title?.trim() || 'Untitled project',
        })
        // The chosen type is recorded once, at creation, in the forward-compat bag
        // (ADR 0023). A project made with no type is the plain type and stores nothing.
        const typed = typeId ? withProjectType(blank, typeId) : blank
        // And the language chosen with it (the owner's ruling of 2026-09-26), stored as File ▸
        // Language stores it (ADR 0243 §1); Automatic stores nothing.
        const language = languageId ? projectLanguageChoiceById(languageId) : undefined
        const project = language ? withProjectLanguages(typed, language.codes) : typed
        await projectsRepo.save(project)
        // The documents seeded next read the project's language from this list, so it holds
        // the new project before they are made, not a render later.
        projectsRef.current = [...projectsRef.current.filter((known) => known.id !== project.id), project]
        setJustCreatedProjectId(project.id)
        await refreshProjects()
        return project.id
      } catch {
        setNotice(errorNotice('Sorry, that project could not be created.'))
        return null
      }
    },
    [projectsRepo, refreshProjects],
  )

  // The studio's own action closures, kept current for the tutorial's perform-at-birth
  // routine (`tutorialSeed.ts`). A ref because those closures are defined BELOW
  // `createProjectOfType`, so it cannot list them as deps without a temporal-dead-zone
  // error; the effect near the bottom refreshes this from `value` every render.
  const tutorialActionsRef = useRef<StudioValue | null>(null)

  /**
   * The New project window's Create — make a typed project and go straight to work in it
   * (ADR 0023). The type is DATA (a pack): it says which documents the project starts
   * with and which one you land in, so nothing here is hardcoded per production kind.
   *
   * What it starts with is made by `startProject.ts`, fetched with the press: by the same
   * route as the File menu's from-scratch add (`Add a Short`, ADR 0135), and for the tutorial
   * with every feature performed on its Script. A type that seeds nothing simply drops a
   * project into the library, which is what New project has always done.
   */
  const createProjectOfType = useCallback(
    async (typeId: string, languageId?: string, from?: PieceFrom): Promise<void> => {
      const start = await Promise.all([import('./startProject'), fetchTypeData([typeId])]).then(
        ([module]) => module,
        () => setNotice(partNotLoaded()),
      )
      await start?.startProjectOfType({
        typeId,
        languageId,
        from,
        createProject: createProjectAction,
        // Signed in, the project goes to the account once it holds what it starts with (ACCT-2).
        started: (projectId) => accountMoverRef.current?.made(projectId),
        projects: () => projectsRef.current,
        writeProject,
        makeDocument,
        repository,
        createDocument: createDocumentAction,
        opensProject: () => void (openedAsProjectRef.current = 'new'),
        tutorial: () => tutorialActionsRef.current,
        active: () => activeDocRef.current,
        resetHistory,
        markDirty,
        setLastSavedAt,
        setNotice,
        // The ref follows a render, so an act that reads the project just after it was made or
        // changed (the tutorial's Short reads its type) reads it from the store.
        projectsAgain: async () => void (projectsRef.current = await projectsRepo.list()),
        promoteShort: promoteShortAction,
        newFromScript: newFromScriptAction,
        clearBackup,
        openDocument,
      })
    },
    [createProjectAction, writeProject, makeDocument, repository, createDocumentAction, resetHistory, markDirty, projectsRepo, promoteShortAction, newFromScriptAction, clearBackup, openDocument],
  )

  /**
   * Open a project — enter it and land on its first document (ADR 0023). This is the
   * action that makes a project "somewhere you are" rather than a shelf you look at.
   * It adds no new opening machinery: it picks the document and hands it to
   * `openDocument`, which already protects visible work and settles takes/history.
   *
   * A shared project lands on the document last open in this browser (`documentId`).
   *
   * An empty project has nothing to land on, so it does not open a blank screen, and its
   * card already says "No documents" in place, so no notice repeats it.
   */
  const openProject = useCallback(
    async (projectId: string, documentId = documentsInProjectOrder(projectId)[0]?.id): Promise<void> => {
      if (documentId === undefined) return
      openedAsProjectRef.current = documentId
      await openDocument(documentId)
    },
    [openDocument, documentsInProjectOrder],
  )
  const openedAsProject = useCallback(() => openedAsProjectRef.current !== null && openedAsProjectRef.current === activeDocRef.current?.id, [])

  const clearJustCreatedProject = useCallback(() => setJustCreatedProjectId(null), [])

  const renameProjectAction = useCallback(
    async (id: string, title: string) => {
      const existing = projectsRef.current.find((p) => p.id === id)
      if (!existing || isHomeProject(existing)) return // the Notebook keeps its name
      const next = renameProjectPure(existing, title, nowIso())
      if (next === existing) return // unchanged or blank — a project always keeps a name
      try {
        await projectsRepo.save(next)
        await refreshProjects()
      } catch {
        setNotice(errorNotice('Sorry, that project could not be renamed.'))
      }
    },
    [projectsRepo, refreshProjects],
  )

  const setAccountMover = useCallback((mover: AccountMoverHandle | null) => {
    accountMoverRef.current = mover
    setSignedIn(mover !== null)
  }, [])
  const moveToAccount = useCallback((projectId: string) => accountMoverRef.current?.move(projectId) ?? Promise.resolve(NOT_MOVED), [])
  const keepOnAccount = useCallback((projectId: string) => accountMoverRef.current?.made(projectId), [])
  const pageToAccount = useCallback(
    (projectId: string, sharedId: string) => {
      live.handOver(sharedId)
      // The words of the pages left open go into the account's copy as the open page's do.
      for (const { doc } of pages.all()) {
        if (projectIdOf(doc) !== projectId || !live.write(doc, { manuscript: true })) continue
        pages.take(doc.id)
        clearBackup(doc.id)
      }
      const doc = activeDocRef.current
      if (doc === null || projectIdOf(doc) !== projectId) {
        live.release(sharedId)
        return
      }
      // The words typed since the page last saved go into the account's copy, and the page is
      // rebuilt on it in the same task: nothing typed can fall between the two.
      if (dirtyRef.current) live.write(doc, { manuscript: true })
      live.keepOnly(sharedId)
      const next = live.read(doc.id)
      if (!next) return
      flushSync(() => showDocument(next))
      clearBackup(doc.id)
    },
    [live, showDocument, clearBackup, pages],
  )

  const linkProjectToServerAction = useCallback(
    async (id: string, sharedId: string | null) => {
      // Read from the store, not the screen's list: S-8 links again a project it has just
      // written to this machine, before the list has been read again.
      const stored = await projectsRepo.list().catch((): Project[] => [])
      const existing = stored.find((p) => p.id === id) ?? projectsRef.current.find((p) => p.id === id)
      if (!existing || existing.sharedId === (sharedId ?? undefined)) return
      if (sharedId === null) {
        const { sharedId: _unlinked, ...own } = existing
        await projectsRepo.save(own)
      } else {
        await projectsRepo.save({ ...existing, sharedId })
      }
      await refreshProjects()
    },
    [projectsRepo, refreshProjects],
  )

  /**
   * The writer answered the name question (2026-08-17). Keeping the offered name is as
   * much an answer as typing a new one, so both land here and both settle it: the
   * rename stamps the answer itself (`renameProject`), and an unchanged name stamps it
   * alone. ONE read and ONE write, because two writes from one keystroke race each
   * other and the loser's field is silently lost.
   */
  const nameProjectAction = useCallback(
    async (id: string, title: string) => {
      const existing = projectsRef.current.find((p) => p.id === id)
      if (!existing) return
      const renamed = renameProjectPure(existing, title, nowIso())
      const next = renamed === existing ? withProjectNamed(existing) : renamed
      if (next === existing) return
      try {
        await projectsRepo.save(next)
        await refreshProjects()
      } catch {
        setNotice(errorNotice('Sorry, that project could not be renamed.'))
      }
    },
    [projectsRepo, refreshProjects],
  )

  /**
   * Delete a project — by moving it, and the work inside it, to durable Trash
   * (ADR 0141). It is the same act `deleteDocument` above performs one level down, and
   * it replaces a rule that had quietly become a dead end.
   *
   * WHAT THIS USED TO DO, and why it was a defect (§G15). There was no project
   * soft-delete at all: this called `projectsRepo.delete(id)` — a real, permanent
   * removal — and was therefore guarded to REFUSE whenever the project still held live
   * documents OR documents in Trash, on the no-cascade reasoning that a project must
   * never take writing with it. Both halves of that guard were right about the danger
   * and wrong about the remedy, because the front door ALSO greyed the card's Delete…
   * row with the same reasons: a writer who wanted a project with work in it gone had
   * no gesture that removed it, and the greyed row's "move them out first" named a
   * chore rather than an act. There was no way to delete a real project at all.
   *
   * Trash is the remedy the old comment was missing. Nothing is destroyed, so the
   * cascade costs nothing: the documents go to the SAME durable Trash that ordinary
   * document delete uses, the project goes to its own, and Restore puts back exactly
   * what went down — never the documents the writer had already thrown away themselves
   * (`projectTrashStore.ts`). The undo the old rule said was unnecessary is offered
   * here for real, in the notice, the way document delete has always offered it.
   *
   * The default project is still never removable: it is where writing with no project
   * of its own lives, so there is nowhere for its contents to go.
   *
   * `projectIdOf` is enough for the membership test even though the counts on the front
   * door go through `groupDocumentsByProject`: the two differ only in where a STALE id
   * lands, and a stale id resolves to the fallback project, which this function has
   * already returned for on its first line.
   */
  const restoreProjectRef = useRef<(id: string) => Promise<void>>(() => Promise.resolve())
  const deleteProjectAction = useCallback(
    async (id: string) => {
      // Read from the store, not the screen's lists: S-8 deletes a shared project's copy the
      // moment it has been written to this machine, before the lists have been read again.
      const stored = await projectsRepo.list().catch((): Project[] => [])
      const project = stored.find((candidate) => candidate.id === id) ?? projectsRef.current.find((candidate) => candidate.id === id)
      if (!project || isHomeProject(project)) return // the Notebook is never removable
      try {
        // The full records, not the summaries: Trash keeps a complete working copy, so
        // a document that cannot be read is skipped rather than half-moved.
        const held: StudioDocument[] = []
        for (const summary of (await repository.list()).filter((d) => projectIdOf(d) === id)) {
          const document = await repository.get(summary.id)
          if (document) held.push(document)
        }
        const alreadyInTrash = trashSummaries()
          .filter((d) => projectIdOf(d) === id)
          .map((d) => d.id)
        await moveProjectToTrash(project, held, alreadyInTrash, repository, projectsRepo, nowIso())
        const moved = held.length + alreadyInTrash.length
        setNotice({
          kind: 'info',
          text:
            moved === 0
              ? `Moved "${isolateNoticeText(project.title)}" to Trash`
              : `Moved "${isolateNoticeText(project.title)}" and ${moved === 1 ? 'its document' : `its ${moved} documents`} to Trash`,
          action: { label: 'Undo', run: () => void restoreProjectRef.current(id) },
        })
      } catch {
        setNotice(
          errorNotice('Sorry, that project could not be moved to Trash. Your work was kept.'),
        )
      }
      await refreshLibrary()
      await refreshProjects()
    },
    [projectsRepo, repository, refreshLibrary, refreshProjects, moveProjectToTrash, trashSummaries],
  )

  /** Put a trashed project back, with the documents that went to Trash with it. */
  const restoreProject = useCallback(
    async (id: string) => {
      try {
        await restoreProjectFromTrash(id, repository, projectsRepo)
        setNotice(infoNotice('Restored from Trash.'))
      } catch {
        setNotice(errorNotice('Sorry, that project could not be restored. It remains in Trash.'))
      }
      await refreshLibrary()
      await refreshProjects()
    },
    [projectsRepo, repository, refreshLibrary, refreshProjects, restoreProjectFromTrash],
  )
  useEffect(() => {
    restoreProjectRef.current = restoreProject
  }, [restoreProject])

  /**
   * Delete a trashed project forever — it and every document of its own still in Trash. The
   * single most destructive act the studio has, which is why the Trash page puts its record's
   * confirmation in front of it (S-12, `deleting-a-shared-item.md`); nothing is said after.
   */
  const eraseProjectPermanently = useCallback(
    async (id: string) => {
      const record = projectTrashSummaries().find((candidate) => candidate.id === id)
      if (!record) return
      const documents = trashSummaries().filter(({ projectId }) => projectId === id)
      try {
        eraseProjectFromTrash(id)
        forgetRecordings(documents.map((document) => document.id))
      } catch {
        setNotice(errorNotice('Sorry, that project could not be erased. It remains in Trash.'))
      }
      await refreshLibrary()
    },
    [refreshLibrary, eraseProjectFromTrash, projectTrashSummaries, trashSummaries, forgetRecordings],
  )

  /**
   * Edit the open document with a pure @katib/core function. The updater must return the
   * SAME object when it changes nothing — that no-op is then dropped, so a patch that
   * makes no difference never lands a hollow step in the undo history.
   *
   * `coalesceKey` names the logical field being typed into, e.g. `section:<id>:body`.
   * Pass it for text a writer types character by character; leave it off for anything
   * structural (add / remove / reorder, status, threads) so it cuts its own step.
   */
  const applyEdit = useCallback(
    (updater: (doc: StudioDocument) => StudioDocument, options?: CommitOptions) => {
      const cur = activeDocRef.current
      if (!cur) return
      const next = updater(cur)
      if (next === cur) return
      commitEdit(cur, { ...next, updatedAt: nowIso() }, options)
    },
    [commitEdit],
  )

  const editSection = useCallback(
    (
      sectionId: string,
      patch: {
        title?: string
        body?: string
        threads?: string[]
        marks?: readonly TextMark[]
        paragraphDirections?: readonly ParagraphDirectionSpan[]
      },
      options?: EditOptions,
    ) => {
      // Typing runs merge per field, so ⌘Z takes back a phrase rather than a letter —
      // but only for plain text. A patch that touches threads is structural: its own step.
      let coalesceKey: string | undefined
      if (patch.threads === undefined) {
        if (patch.body !== undefined && patch.title === undefined) {
          // Formatting merges into the typing run it came from, exactly as a keystroke
          // does: a mark IS an edit inside the writing, and ADR 0014 stage 3's one undo
          // route means it goes back the same way (ADR 0035, "Consequences").
          coalesceKey = `section:${sectionId}:body`
        } else if (patch.title !== undefined && patch.body === undefined) {
          coalesceKey = `section:${sectionId}:title`
        }
      }
      // Only a BODY edit can move a range out from under an anchored record — a title,
      // threads or marks-only patch never re-anchors anything (`updateSection`'s own
      // rule). Snapshot what is attached now so it can be compared with what is attached
      // after the funnel runs, and a silent detach (C-018) can speak up exactly once.
      const before = patch.body !== undefined ? activeDocRef.current : null
      applyEdit((cur) => updateSection(cur, sectionId, patch), {
        coalesceKey,
        record: options?.record,
        historyNavigation: options?.historyNavigation,
      })
      const after = before ? activeDocRef.current : null
      const message = before && after ? newlyDetachedMessage(before, after) : null
      // No notice on an edit that detaches nothing (an ordinary edit stays silent) — and
      // this never overwrites an unrelated notice already on screen for the same reason.
      if (message) setNotice(infoNotice(message))
    },
    [applyEdit],
  )

  /**
   * One operation over the whole document (ADR 0174) — see the interface for why this is
   * its own door rather than a loop over `editSection`. No coalesce key: an operation is
   * a deliberate act, so ⌘Z takes the whole sweep back in one press and never merges
   * into the typing run that preceded it. A field typed into names its own, as every field
   * does (a quote's translation, ADR 0257 VD-6).
   */
  const applyDocumentOperation = useCallback(
    (run: (doc: StudioDocument) => StudioDocument, options?: CommitOptions) => {
      const before = activeDocRef.current
      applyEdit((cur) => run(cur), options)
      const after = activeDocRef.current
      const message = before && after ? newlyDetachedMessage(before, after) : null
      if (message) setNotice(infoNotice(message))
    },
    [applyEdit],
  )

  // Tagging from the manuscript: replace a section's set of named threads. Marks dirty
  // and stamps updatedAt like every other section edit (reuses the pure updateSection).
  const setSectionThreads = useCallback(
    (sectionId: string, threads: string[]) => {
      applyEdit((cur) => updateSection(cur, sectionId, { threads }))
    },
    [applyEdit],
  )

  // Saying what a beat IS ("this one is the sponsor read") is a structural change, not
  // typing: no coalesce key, so it cuts its own undo step. `null` takes the role back
  // off, and the roles on offer are the active Format's own — the caller reads them
  // from the pack, so nothing about a vocabulary lands here.
  const setSectionRole = useCallback(
    (sectionId: string, role: string | null) => {
      applyEdit((cur) => setSectionRolePure(cur, sectionId, role))
    },
    [applyEdit],
  )

  // Saying who a block is written FOR is the same kind of structural change as saying
  // what it is: no coalesce key, its own undo step, and the rungs on offer are the
  // active Format's own ladder — read from the pack by the caller, so nothing about any
  // vocabulary lands here either (ADR 0216).
  const setSectionStage = useCallback(
    (sectionId: string, stage: string | null) => {
      applyEdit((cur) => setSectionStagePure(cur, sectionId, stage))
    },
    [applyEdit],
  )

  // Marking a moment for a reel is a structural change, not typing: no coalesce key, so
  // it cuts its own undo step and ⌘Z takes the mark straight back off.
  const toggleReel = useCallback(
    (sectionId: string) => {
      applyEdit((cur) => toggleSectionReel(cur, sectionId))
    },
    [applyEdit],
  )

  // ---- The craft drawer (roadmap Phase 3) ---------------------------------
  // Both of these are ordinary document edits — the beat ticks and the scene card are
  // the writer's own marks on their own piece, so they go through the same door as
  // everything else: one ⌘Z step each, dirty until an explicit save. Neither ever
  // touches a word of the prose (Charter: craft is post-hoc and never leads).

  const toggleBeat = useCallback(
    (beatId: string) => {
      applyEdit((cur) => toggleBeatPure(cur, beatId))
    },
    [applyEdit],
  )

  const toggleScaffoldStep = useCallback(
    (scaffoldId: string, stepId: string, stepIds: readonly string[]) => {
      applyEdit((cur) => toggleScaffoldStepPure(cur, scaffoldId, stepId, stepIds))
    },
    [applyEdit],
  )

  const setHandoffNote = useCallback(
    (sectionId: string, note: string) => {
      // Same coalescing rule as the scene card above: typing merges into one undo step,
      // so ⌘Z takes back a phrase rather than a letter.
      applyEdit((cur) => setHandoffNotePure(cur, sectionId, note), {
        coalesceKey: `handoff-note:${sectionId}`,
      })
    },
    [applyEdit],
  )

  const setSceneCard = useCallback(
    (sectionId: string, patch: Partial<SceneCard>) => {
      // Typing in a card field merges into one undo step per field, the same way the
      // manuscript's own fields do — ⌘Z takes back a phrase, not a letter.
      const field = Object.keys(patch)[0] ?? 'card'
      applyEdit((cur) => setSceneCardPure(cur, sectionId, patch), {
        coalesceKey: `scene:${sectionId}:${field}`,
      })
    },
    [applyEdit],
  )

  const setSpark = useCallback(
    (text: string) => {
      // Typing merges into one undo step, the same way a scene card's field does:
      // ⌘Z takes back a phrase, not a letter.
      applyEdit((cur) => setSparkPure(cur, text, new Date().toISOString()), {
        coalesceKey: 'craft:spark',
      })
    },
    [applyEdit],
  )

  const parkWorry = useCallback(
    (text: string) => {
      // NOT coalesced: each parked worry is its own act and its own ⌘Z step.
      applyEdit((cur) => parkWorryPure(cur, text, new Date().toISOString()))
    },
    [applyEdit],
  )

  const setWorrySettled = useCallback(
    (id: string, settled: boolean) => {
      applyEdit((cur) => setWorrySettledPure(cur, id, settled))
    },
    [applyEdit],
  )

  const removeWorry = useCallback(
    (id: string) => {
      applyEdit((cur) => removeWorryPure(cur, id))
    },
    [applyEdit],
  )

  const setObviousTake = useCallback(
    (index: number, text: string) => {
      applyEdit((cur) => setObviousTakePure(cur, index, text), {
        coalesceKey: `craft:obvious:${index}`,
      })
    },
    [applyEdit],
  )

  const setConstraint = useCallback(
    (id: ConstraintId, value: { number?: number; words?: string[] } | null) => {
      applyEdit((cur) => setConstraintPure(cur, id, value), { coalesceKey: `craft:constraint:${id}` })
    },
    [applyEdit],
  )

  /**
   * Set the gap or the reason on one of the job's steps (ADR 0205).
   *
   * TWO BRANCHES, and they are `renameDocument`'s own above rather than a second way of
   * writing to a document that is not open: the OPEN document goes through the ordinary
   * edit door, so Cmd-Z takes it back and the manuscript stays dirty until an explicit
   * save; any OTHER document in the job is read, changed and saved through the
   * repository, which is the only route a document nobody has open has.
   */
  const saveClosed = useCallback(
    async (id: string, change: (doc: StudioDocument) => StudioDocument): Promise<boolean> => {
      // Opened while the change waited its turn.
      if (activeDocRef.current?.id === id) {
        applyEdit(change)
        return true
      }
      let changed = false
      try {
        const doc = await repository.get(id)
        if (doc) {
          const next = change(doc)
          if (next === doc) return true
          const stamped = { ...next, updatedAt: nowIso() }
          await repository.save(stamped)
          changeWordsLeft(doc, stamped.updatedAt, change)
          changed = true
        }
      } catch {
        // Told by the answer.
      }
      return changed
    },
    [repository, applyEdit, changeWordsLeft],
  )
  const saveClosedRef = useRef(saveClosed)
  useEffect(() => {
    saveClosedRef.current = saveClosed
  }, [saveClosed])
  // One line of saves for as long as the studio is open.
  const [changeClosed] = useState(() => savesInTurn<StudioDocument>((id, change) => saveClosedRef.current(id, change), () => refreshLibraryRef.current()))
  const changeDocument = useCallback(
    async (id: string, change: (doc: StudioDocument) => StudioDocument, coalesceKey?: string): Promise<boolean> => {
      if (activeDocRef.current?.id !== id) return changeClosed(id, change)
      applyEdit(change, { coalesceKey })
      return true
    },
    [changeClosed, applyEdit],
  )
  const keepVersion = useCallback((doc: StudioDocument, label: string, id?: string) => appendVersion({ ...makeVersion(doc, nowIso(), label), ...(id && { id }) }), [appendVersion])
  const moveDocument = useCallback((id: string, toId: string) => changeProject((project) => reorderProjectDocuments(project, id, toId)), [changeProject])
  const setSequenceStep = useCallback(
    async (id: string, patch: { gapDays?: number | null; reason?: string | null }) => {
      // What is typed about a document that is not open stands in its field at once, before it is
      // saved, and a library read meanwhile leaves it there: the next letter is typed after it.
      const row = documentsRef.current.find((doc) => doc.id === id)
      const step = row && (setSequenceStepPure({ sequenceStep: (typedSteps.current.get(id) ?? row).sequenceStep } as StudioDocument, patch) as Pick<DocumentSummary, 'sequenceStep'>)
      if (step && activeDocRef.current?.id !== id) {
        typedSteps.current.set(id, step)
        setDocuments(withTyped)
      }
      // Typing a reason merges into one undo step, the way a brief field does:
      // Cmd-Z takes back a phrase, not a letter. The gap is its own step.
      const done = await changeDocument(id, (cur) => setSequenceStepPure(cur, patch), 'reason' in patch ? `sequence:${id}:reason` : undefined)
      if (typedSteps.current.get(id) === step) typedSteps.current.delete(id)
      if (!done) {
        void refreshLibrary()
        setNotice(errorNotice('Sorry, that could not be changed.'))
      }
    },
    [changeDocument, refreshLibrary, withTyped],
  )

  /**
   * ONE JOB-WIDE WRITE LOOP, TWO ACTS (ADR 0225, ADR 0229).
   *
   * The READ is `jobObservationsFor`'s, which already ships: the job's other documents
   * are in the store and not in memory, this runs on an explicit press, and a document
   * that will not load is left out rather than failing the whole run.
   *
   * The WRITE is `setSequenceStep`'s two branches above, and it is the same fork for the
   * same reason. The OPEN document goes through the ordinary edit door, so one ⌘Z takes
   * the sweep back and the manuscript stays dirty until an explicit save — ADR 0011's
   * contract for the writing the writer is looking at is untouched. Any OTHER document
   * in the job is read, changed and saved through the repository, which is the only
   * route a document nobody has open has, and each one also gets a restorable version
   * the way `renameDocument`'s closed branch does: ⌘Z cannot reach a document that is
   * not open, so History is the way back.
   *
   * NOT AUTOSAVE, and the difference is the press. ADR 0011 refuses a durable checkpoint
   * that happens on its own while the writer types; this one happens because the writer
   * asked for it, on the documents they were shown, and the count of what changed is
   * given back to them. Said once here, for both acts.
   *
   * A save that fails takes its document out of the list rather than out of the run, the
   * same posture the read takes, and one notice says how many did not make it.
   *
   * WHY IT IS ONE LOOP. ADR 0225 wrote this for a term; ADR 0229 needed the identical
   * fork for a keyword, and the only line that differs between them is the pure
   * per-document transform. A second copy would be the same durability contract written
   * twice, which is exactly what ADR 0046 exists to stop — so the transform is a
   * parameter and the two acts below are each four lines. The loop itself is
   * `changeEveryDocument` (`jobWideActs.ts`), fetched with the first of them.
   */
  const loadTheJob = useCallback(async (): Promise<TermRenameInput[]> => {
    const active = activeDocRef.current
    if (!active) return []
    const rows = documentsInProjectOrder(projectIdOf(active))
    const loaded = await Promise.all(
      rows.map(async (row) =>
        row.id === active.id
          ? { document: active, title: active.title }
          : await repository.get(row.id).then(
              (found) => (found ? { document: found, title: row.title } : null),
              () => null,
            ),
      ),
    )
    return loaded.filter((row): row is TermRenameInput => row !== null)
  }, [repository, documentsInProjectOrder])

  const changeEveryDocumentInTheJob = useCallback(
    async (job: JobWideChange): Promise<JobWideOutcome> => {
      if (!activeDocRef.current) return { changed: [], failure: null }
      const acts = await import('./jobWideActs').catch(() => null)
      return (
        acts?.changeEveryDocument(job, {
          open: () => activeDocRef.current,
          load: loadTheJob,
          names: editProjectTerms,
          apply: applyDocumentOperation,
          save: (doc) => repository.save(doc),
          leftOpen: (id) => pages.get(id) !== undefined,
          keep: (doc) => appendVersion(makeVersion(doc, doc.updatedAt)),
          wordsLeft: changeWordsLeft,
          refresh: refreshLibrary,
        }) ?? { changed: [], failure: `Sorry, that ${job.what} could not be changed.` }
      )
    },
    [repository, refreshLibrary, applyDocumentOperation, editProjectTerms, loadTheJob, appendVersion, changeWordsLeft, pages],
  )

  /**
   * RENAME ONE OF THE PROJECT'S OWN WORDS IN EVERY DOCUMENT OF THE JOB (ADR 0225) — the
   * words themselves, inside the prose, which is why the transform is the text replacer.
   *
   * The two guards are here rather than inside the loop above: with nothing to change,
   * nothing should be read, saved or refreshed at all.
   */
  const renameTermEverywhere = useCallback(
    async (from: string, to: string, names?: NamesEdit, exact?: ChangeEveryDocument): Promise<JobWideOutcome> => {
      const before = from.trim()
      const after = to.trim()
      if (before.length === 0 || before === after) return { changed: [], failure: null }
      return changeEveryDocumentInTheJob({
        change: (acts, documents) => exact?.(documents) ?? acts.renameTermInDocuments(documents, before, after),
        names,
        what: 'word',
      })
    },
    [changeEveryDocumentInTheJob],
  )

  /**
   * RENAME ONE KEYWORD IN EVERY DOCUMENT OF THE JOB, WHICH IS ALSO THE MERGE (ADR 0229).
   *
   * The same loop, the same durability, a different transform: a keyword lives in
   * `Section.threads` and in `MarkedPassage.keywords`, never in the prose, so nothing a
   * writer typed is touched. Renaming onto a keyword the job already carries leaves one
   * keyword on every place that held either, which is the merge.
   */
  const renameKeywordEverywhere = useCallback(
    async (from: string, to: string): Promise<JobWideOutcome> => {
      const before = from.trim()
      const after = to.trim()
      if (before.length === 0 || after.length === 0 || before === after) return { changed: [], failure: null }
      return changeEveryDocumentInTheJob({
        change: (acts, documents) => acts.renameKeywordInDocuments(documents, before, after),
        what: 'keyword',
      })
    },
    [changeEveryDocumentInTheJob],
  )

  /**
   * EVERY KEYWORD IN THE JOB, WITH THE PLACES THAT CARRY IT (ADR 0229) — the board's
   * whole reading, on the same load the rename uses.
   *
   * It answers with nothing rather than raising when the job will not load: the board
   * then says it has nothing marked yet, which is the posture the job findings already
   * take (a reason to say less, never a reason to say nothing).
   */
  const readJobKeywords = useCallback(async (): Promise<JobKeywordRow[]> => {
    try {
      const { jobKeywordPlaces } = await import('./jobWideActs')
      return jobKeywordPlaces(await loadTheJob())
    } catch {
      return []
    }
  }, [loadTheJob])

  /**
   * Keep a line. The memory is a side store like the Cuts tray — NOT part of the
   * document — so this writes through immediately and never marks the manuscript
   * dirty: keeping a copy of your own words should not put an "unsaved" badge on
   * prose nobody touched.
   */
  const saveLine = useCallback(
    (text: string, sectionId?: string | null) => {
      const doc = activeDocRef.current
      if (!doc) return
      const trimmed = text.trim()
      // Edit ▸ Save this line and Craft's own button are greyed with this reason until
      // there are words to keep (ADR 0047), so nothing is said here.
      if (trimmed.length === 0) return
      const section = sectionId ? doc.sections.find((s) => s.id === sectionId) : undefined
      const line = makeSavedLine(
        {
          text: trimmed,
          docId: doc.id,
          docTitle: doc.title,
          sectionId: section?.id ?? null,
          sectionTitle: section?.title ?? '',
        },
        nowIso(),
      )
      setSavedLines((cur) => {
        const next = addSavedLinePure(cur, line)
        // Same words, same document, already kept — nothing to write and nothing to say
        // beyond the truth: it is already in there.
        if (next === cur) {
          setNotice(infoNotice('That line is already saved.'))
          return cur
        }
        writeSavedLines(next)
        setNotice(infoNotice('Line saved.'))
        return next
      })
    },
    [writeSavedLines],
  )

  /** Forget a saved line — reversible from the notice, because a keepsake is easy to drop by mistake. */
  const forgetSavedLine = useCallback((id: string) => {
    setSavedLines((cur) => {
      const line = cur.find((l) => l.id === id)
      if (!line) return cur
      const next = removeSavedLinePure(cur, id)
      writeSavedLines(next)
      setNotice({
        kind: 'info',
        text: 'Line forgotten.',
        sticky: true,
        action: {
          label: 'Undo',
          run: () => {
            setSavedLines((now) => {
              const back = addSavedLinePure(now, line)
              if (back !== now) writeSavedLines(back)
              return back
            })
            setNotice(null)
          },
        },
      })
      return next
    })
  }, [writeSavedLines])

  // ---- Promises (setup → payoff marks, ADR 0015) --------------------------
  // Plain marks on the document, so they take the ordinary edit door: each one is a
  // structural change (no coalesce key), cuts its own undo step, and is dirty until
  // an explicit save. Nothing here scores or infers anything — the app only records
  // what the writer marked. Marking a setup or a payoff also confirms itself with a
  // plain fading notice (ADR 0133): the mark lands in the Properties panel's Promises
  // card, away from where the writer just clicked, so without the notice the action
  // showed nothing at all. Firing it HERE covers every route at once — menu, context
  // menu, command palette, and the card itself.

  const markPromiseSetup = useCallback(
    (sectionId: string) => {
      const before = activeDocRef.current
      applyEdit((cur) =>
        addPromiseSetup(cur, sectionId, { id: crypto.randomUUID(), now: nowIso() }),
      )
      // Confirm only an edit that landed — a no-op (unknown section) stays silent,
      // the same before/after honesty `editSection`'s detach notice uses.
      if (activeDocRef.current !== before) {
        setNotice(infoNotice('Marked as a setup.'))
      }
    },
    [applyEdit],
  )

  const markPromisePayoff = useCallback(
    (promiseId: string, sectionId: string) => {
      const before = activeDocRef.current
      applyEdit((cur) => markPromisePayoffPure(cur, promiseId, sectionId))
      if (activeDocRef.current !== before) {
        setNotice(infoNotice('Payoff marked.'))
      }
    },
    [applyEdit],
  )

  const reopenPromise = useCallback(
    (promiseId: string) => {
      applyEdit((cur) => reopenPromisePure(cur, promiseId))
    },
    [applyEdit],
  )

  const removePromise = useCallback(
    (promiseId: string) => {
      applyEdit((cur) => removePromisePure(cur, promiseId))
    },
    [applyEdit],
  )

  /**
   * KEEP A PROMISE MADE NEXT DOOR (ADR 0193) — the section the writer is in pays off a
   * promise made in another document of the same job. The record lands HERE, on the
   * document that keeps it, so it goes through the same single edit door as every other
   * mark and is one undo step (see `KeptPromise` for why it is not a field on the
   * promise itself).
   */
  const keepPromiseFromElsewhere = useCallback(
    (promise: ForeignPromise, sectionId: string) => {
      const before = activeDocRef.current
      applyEdit((cur) =>
        keepForeignPromisePure(cur, promise, sectionId, { id: crypto.randomUUID(), now: nowIso() }),
      )
      if (activeDocRef.current !== before) {
        setNotice(infoNotice('Payoff marked.'))
      }
    },
    [applyEdit],
  )

  /** Take that mark off — the promise goes open again everywhere in the job. */
  const dropKeptPromise = useCallback(
    (id: string) => {
      applyEdit((cur) => dropKeptPromisePure(cur, id))
    },
    [applyEdit],
  )

  // The ask to share (S-15): a comment or a reply posted in a shared project by someone who may
  // share it, naming after `@` an address that is not in the project. The addresses are read, and
  // the server asked who is in, only for a text with an `@`, by a module loaded then.
  const [shareAsk, setShareAsk] = useState<readonly string[] | null>(null)
  const clearShareAsk = useCallback(() => setShareAsk(null), [])
  const askToShareFor = useCallback(
    (documentId: string, body: string) => {
      const sharedId = live.sharedIdOf(documentId)
      const role = live.role(documentId)
      if (sharedId === null || role === null || !may(role, 'share') || !body.includes('@')) return
      void import('@/features/sharing/askToShare')
        .then(({ addressesOutside }) => addressesOutside(sharedId, body))
        .then((outside) => {
          if (outside.length > 0) setShareAsk(outside)
        })
    },
    [live],
  )

  const addRangeComment = useCallback((sectionId: string, start: number, end: number, body: string, mentions?: readonly CommentAuthor[], asked?: RangeCommentStamp['asked']) => {
    const cur = activeDocRef.current
    if (!cur) return
    // A comment carries who wrote it (S-6b, as Google Docs' does): the project's person in a
    // shared project, the account signed in here in the writer's own (`live.me`), no one signed
    // out; and whom it mentions (S-9).
    const author = live.me(cur.id)
    const next = addRangeCommentPure(cur, sectionId, start, end, body, {
      commentId: crypto.randomUUID(), anchorId: crypto.randomUUID(), now: nowIso(), asked, ...(author ? { author } : {}),
      ...(author && mentions && mentions.length > 0 ? { mentions } : {}),
    })
    // Refused without a notice: Insert ▸ Add comment is greyed with its reason until words in
    // one section are selected (ADR 0047; `notices-that-pass.md` step 6).
    if (next === cur) return
    commitEdit(cur, { ...next, updatedAt: nowIso() })
    askToShareFor(cur.id, body)
    // A phone says nothing: the screen is the answer, the comment in the list and its words lit
    // (the phone design's Part 9).
    if (!phoneRef.current) setNotice(infoNotice('Comment added to the selected words.'))
  }, [commitEdit, live, askToShareFor])

  const goToPerson = useCallback(
    (personId: string) => {
      const documentId = live.goTo(personId)
      if (documentId !== null && activeDocRef.current?.id !== documentId) void openDocumentRef.current(documentId)
    },
    [live],
  )

  // A comment's author and a reply's (S-9) are checked the same way.
  const mayChangeAuthored = useCallback(
    (author: CommentAuthor | undefined): boolean => {
      if (liveRole === null) return true
      // No comment is changed without an account (S-13): the server refuses it too.
      if (liveWithoutAccount) return false
      if (may(liveRole, 'edit')) return true
      const me = activeDocRef.current ? live.me(activeDocRef.current.id) : null
      return may(liveRole, 'comment') && me !== null && author?.id === me.id
    },
    [live, liveRole, liveWithoutAccount],
  )
  const mayChangeComment = useCallback((comment: RangeComment): boolean => mayChangeAuthored(comment.author), [mayChangeAuthored])
  const mayChangeReply = useCallback((reply: CommentReply): boolean => mayChangeAuthored(reply.author), [mayChangeAuthored])
  // Read on every render as `liveRole` is, and kept the same object while the person is the
  // same, so the value below is not remade for nothing.
  const meNow = activeDocument ? live.me(activeDocument.id) : null
  const liveMe = useMemo(
    () => (meNow ? { id: meNow.id, name: meNow.name } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the person, by their two fields
    [meNow?.id, meNow?.name],
  )

  const editRangeComment = useCallback((id: string, body: string) => {
    applyEdit((cur) => updateRangeCommentPure(cur, id, body, nowIso()))
  }, [applyEdit])
  const resolveRangeComment = useCallback((id: string) => {
    applyEdit((cur) => resolveRangeCommentPure(cur, id, nowIso()))
  }, [applyEdit])
  const reopenRangeComment = useCallback((id: string) => {
    applyEdit((cur) => reopenRangeCommentPure(cur, id, nowIso()))
  }, [applyEdit])
  const removeRangeComment = useCallback((id: string) => {
    applyEdit((cur) => removeRangeCommentPure(cur, id))
  }, [applyEdit])
  // Replies (S-9): each carries who wrote it and whom it mentions, as the comment does; the
  // comment's own fields are left as they are.
  const addCommentReply = useCallback((commentId: string, body: string, mentions?: readonly CommentAuthor[]) => {
    applyEdit((cur) => {
      const author = live.me(cur.id)
      return addCommentReplyPure(cur, commentId, body, {
        replyId: crypto.randomUUID(), now: nowIso(), ...(author ? { author } : {}),
        ...(author && mentions && mentions.length > 0 ? { mentions } : {}),
      })
    })
    const documentId = activeDocRef.current?.id
    if (documentId) askToShareFor(documentId, body)
  }, [applyEdit, live, askToShareFor])
  const editCommentReply = useCallback((commentId: string, replyId: string, body: string) => {
    applyEdit((cur) => updateCommentReplyPure(cur, commentId, replyId, body, nowIso()))
  }, [applyEdit])
  const removeCommentReply = useCallback((commentId: string, replyId: string) => {
    applyEdit((cur) => removeCommentReplyPure(cur, commentId, replyId))
  }, [applyEdit])

  // ---- Held Beats (writer-authored measured silence) --------------------
  // The active Format opts in through its lane data. Every mutation is an ordinary
  // provider-owned document edit: one undo step, crash-backed-up, dirty until Save.

  const supportsHeldBeats = useCallback((doc: StudioDocument): boolean =>
    formatFor(doc.formatId).timelineLanes.includes('held-beats'), [])

  const addHeldBeat = useCallback(
    (sectionId: string, durationSeconds: number, intention: string) => {
      const cur = activeDocRef.current
      if (!cur || !supportsHeldBeats(cur) || !reportHeldBeatIntegrity(cur)) return
      const next = addHeldBeatPure(cur, sectionId, durationSeconds, intention, {
        id: crypto.randomUUID(),
        now: nowIso(),
      })
      // A duration of zero is said beside its field in the Inspector, so nothing more here.
      if (next === cur) return
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      setNotice(infoNotice(
        `Added ${formatHeldSeconds(durationSeconds)} Held Beat to Section ${heldBeatSectionTitle(cur, sectionId)}.`,
      ))
    },
    [commitEdit, reportHeldBeatIntegrity, supportsHeldBeats],
  )

  const editHeldBeat = useCallback(
    (beatId: string, patch: { durationSeconds?: number; intention?: string }) => {
      const cur = activeDocRef.current
      if (!cur || !supportsHeldBeats(cur) || !reportHeldBeatIntegrity(cur)) return
      const next = updateHeldBeatPure(cur, beatId, patch)
      // A duration of zero is said beside its field in the Inspector, so nothing more here.
      if (next === cur) return
      const editedBeat = next.heldBeats?.find((beat) => beat.id === beatId)
      if (!editedBeat) return
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      setNotice(infoNotice(
        `Edited Held Beat in Section ${heldBeatSectionTitle(cur, editedBeat.sectionId)} to ${formatHeldSeconds(editedBeat.durationSeconds)}.`,
      ))
    },
    [commitEdit, reportHeldBeatIntegrity, supportsHeldBeats],
  )

  const reorderHeldBeat = useCallback(
    (beatId: string, toBeatId: string) => {
      const cur = activeDocRef.current
      if (!cur || !supportsHeldBeats(cur) || !reportHeldBeatIntegrity(cur)) return
      const movedBeat = cur.heldBeats?.find((beat) => beat.id === beatId)
      if (!movedBeat) return
      const next = reorderHeldBeatPure(cur, beatId, toBeatId)
      if (next === cur) return
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      setNotice(infoNotice(
        `Reordered ${formatHeldSeconds(movedBeat.durationSeconds)} Held Beat in Section ${heldBeatSectionTitle(cur, movedBeat.sectionId)}.`,
      ))
    },
    [commitEdit, reportHeldBeatIntegrity, supportsHeldBeats],
  )

  const removeHeldBeat = useCallback(
    (beatId: string) => {
      const cur = activeDocRef.current
      if (!cur || !supportsHeldBeats(cur) || !reportHeldBeatIntegrity(cur)) return
      const removedBeat = cur.heldBeats?.find((beat) => beat.id === beatId)
      if (!removedBeat) return
      const next = removeHeldBeatPure(cur, beatId)
      if (next === cur) return
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      setNotice(infoNotice(
        `Removed ${formatHeldSeconds(removedBeat.durationSeconds)} Held Beat from Section ${heldBeatSectionTitle(cur, removedBeat.sectionId)}.`,
      ))
    },
    [commitEdit, reportHeldBeatIntegrity, supportsHeldBeats],
  )

  /** Moves these parts, which stand together, to just before another. Each goes before the one that
   *  follows it, the last of them first, so they stand together whatever somebody else moves or adds
   *  at the same time. False where the document is not shared. */
  const moveLive = useCallback(
    (docId: string, ids: readonly string[], before: string | null) =>
      ids.reduceRight<{ before: string | null; live: boolean }>((at, id) => ({ before: id, live: live.moveSection(docId, id, at.before) }), { before, live: false }).live,
    [live],
  )

  const reorderSections = useCallback(
    (fromId: string, toId: string) => {
      // In a shared project a move goes to the server as what the person meant, "this
      // section before that one", and comes back as the server's steps (ADR 0236 §4,
      // "Moves"); nothing moves here until it does.
      const cur = activeDocRef.current
      if (!cur) return
      // A row of a table goes whole (ADR 0258).
      const format = formatFor(cur.formatId)
      const next = moveUnit(cur, format, fromId, toId)
      const ids = unitAt(cur.sections, format, fromId)?.unit.map(({ id }) => id) ?? []
      const after = ({ sections }: StudioDocument) => sections[sections.findIndex(({ id }) => id === ids.at(-1)) + 1]?.id ?? null
      if (next !== cur && moveLive(cur.id, ids, after(next))) {
        commitEdit(cur, cur, { move: [ids, after(cur), after(next)] })
        return
      }
      applyEdit(() => next)
    },
    [applyEdit, commitEdit, moveLive],
  )

  /**
   * Add a blank section, and say which one it is.
   *
   * The id comes back so the screen can REVEAL it — scroll to it, put the caret in its
   * title, pulse it (N1). Before that, a writer who clicked "+" got no scroll, no focus
   * and no confirmation, and clicked again (QA 11). Null when there was no document to
   * add to; nothing about the edit itself changed.
   */
  const addSection = useCallback(
    (afterId?: string, role?: string): string | null => {
      const created = { ...blankSection(), ...(role === undefined ? {} : { role }) }
      let added = false
      applyEdit((cur) => {
        const last = unitAt(cur.sections, formatFor(cur.formatId), afterId ?? null)?.unit.at(-1)
        const at = afterId ? cur.sections.indexOf(last!) + 1 : cur.sections.length
        added = true
        return insertSectionAt(cur, created, at)
      })
      return added ? created.id : null
    },
    [applyEdit],
  )

  /**
   * DIVIDE the section at a body offset (ADR 0166) — the `addBreathMark` shape: read the
   * live document, run the pure operation, refuse a place that is not a real one with a
   * plain notice, and hand the caller the new section's id so it can be revealed.
   *
   * Nothing goes to the Cuts tray, because nothing is removed: every word and every
   * anchored record is still in the document, on one side of the cut or the other. Like
   * every other edit it lands as ONE undo step, so a writer who did not mean it presses
   * the key they already know.
   *
   * `blankBetween` is the second gesture on the same cut: divide here AND stand an empty
   * section between the halves, for a writer who wants to start something new at this
   * point rather than only divide what is already written. Both are ONE step, and the id
   * handed back is the section the writer should land in — the second half for a plain
   * split, the empty one for this.
   */
  /** The two halves of each split made in this session: the new part's id, and the id of
   *  the part it was cut from. In memory only; `joinSectionWithNext` reads it. */
  const splitPairsRef = useRef(new Map<string, string>())
  const splitSection = useCallback(
    (sectionId: string, at: number, options?: SplitOptions): string | null => {
      const cur = activeDocRef.current
      if (!cur) return null
      let created: string | null = null
      const divided = splitSectionAtPure(cur, sectionId, at, {
        mintId: () => {
          const id = crypto.randomUUID()
          created ??= id
          return id
        },
        // A role whose slot allows one section is not copied onto the new part (ADR 0242 §4).
        slots: formatFor(cur.formatId).structureTemplate,
      })
      // Refused without a notice: Insert ▸ Split section here is greyed with this reason until
      // the cursor is in a section (ADR 0047).
      if (divided === cur || created === null) return null
      // Remembered, so joining these two again is the split undone, with nothing between.
      splitPairsRef.current.set(created, sectionId)
      if (options?.arrange || !options?.blankBetween) {
        commitEdit(cur, { ...(options?.arrange?.(divided, created) ?? divided), updatedAt: nowIso() })
        return created
      }
      const blank = blankSection()
      const at2 = divided.sections.findIndex((section) => section.id === sectionId) + 1
      commitEdit(cur, { ...insertSectionAt(divided, blank, at2), updatedAt: nowIso() })
      return blank.id
    },
    [commitEdit],
  )

  /**
   * JOIN a section with the one after it (ADR 0166) — the inverse of `splitSection`, and
   * the same posture: one undo step, nothing in the Cuts tray, because the second
   * section's words are not removed, they are carried into the first.
   *
   * ADR 0242 §4 adds two things to that one step. The second section's takes are filed
   * under the joined section (`refileJoinedTakes`), so the document and its takes move
   * together and ⌘Z puts both back. And the join knows whether the two bodies were
   * written apart: the two halves of a split made in this session join with nothing
   * between them, anything else with a blank line (`splitPairsRef`). After a reload the
   * pairs are forgotten, and a join of two old halves keeps them two paragraphs.
   */
  const joinSectionWithNext = useCallback(
    async (sectionId: string, arrange?: JoinArranged): Promise<number | null> => {
      if (!joinHere.joined) await import('./joinSections').catch(() => setNotice(partNotLoaded()))
      const cur = activeDocRef.current
      const found = joinHere.joined && cur && joinHere.joined({ doc: cur, takes: takesRef.current }, sectionId, splitPairsRef.current, arrange)
      if (!found) return null
      commitSnapshot({ doc: cur, takes: takesRef.current }, { doc: { ...found.doc, updatedAt: nowIso() }, takes: found.takes })
      return found.met
    },
    [commitSnapshot],
  )

  // Late-bound, for the same reason `saveRef` is: the removal's Undo runs from the toast,
  // after `restoreSection` below has been built.
  const restoreSectionRef = useRef<(section: Section, atIndex: number) => void>(() => undefined)
  const removeSection = useCallback(
    (ids: string | readonly string[]) => {
      // Capture the whole section BEFORE it leaves the document and keep it in the Cuts
      // tray — a removed section is never truly deleted (Charter "nothing is lost"). Read
      // it from the ref (not inside the updater), so this side effect runs exactly once.
      // A row of a table goes whole, a Cut to each of its parts, all of one moment, which is
      // what brings them back together (`cutsByRow`, ADR 0258).
      const doc = activeDocRef.current
      const format = doc && formatFor(doc.formatId)
      const row = doc && [ids].flat().flatMap((id) => unitAt(doc.sections, format, id)?.unit ?? [])
      if (!doc || !row?.length || !reportHeldBeatIntegrity(doc)) return
      const beforeCuts = listCuts(doc.id)
      const cutAt = nowIso()
      const title = unitTitle(row[0]!, doc.sections, format)
      try {
        let next = doc
        for (const removed of row) {
          appendCutVerified({
            ...makeCut(
              doc.id,
              removed,
              cutAt,
              // Where it sat, so the tray can put it back where the undo toast would.
              doc.sections.indexOf(removed),
              heldBeatsForSection(doc, removed.id),
              rangeCommentsForSection(doc, removed.id),
              linksForSection(documentLinks(doc), removed.id),
              passageLinksForSection(doc, removed.id),
              deliverablesSliceForSection(doc, removed.id),
              breathMarksForSection(doc, removed.id),
            ),
            title,
          })
          // The birth record goes with its section (ADR 0149) — residue-free, like every
          // other section-keyed sweep in this chain. Stated limit, recorded in the ADR:
          // the Cuts tray does not carry the link, so a tray restore returns the words
          // without it (a whole-document undo returns everything).
          next = [
            removeHeldBeatsForSection,
            removeRangeCommentsForSection,
            removeBreathMarksForSection,
            removeLinksForSection,
            removePassageLinksForSection,
            removeDeliverablesForSection,
            removeSectionLink,
            removeSectionPure,
          ].reduce((left, sweep) => sweep(left, removed.id), next)
        }
        const filed = takesRef.current
        commitSnapshot(
          { doc, takes: filed, cuts: beforeCuts },
          {
            doc: { ...next, updatedAt: nowIso() },
            takes: filed,
            cuts: listCuts(doc.id),
          },
        )
        bumpCuts()
      } catch {
        setNotice(
          errorNotice(
            'This Section was not removed because its Cut records could not be preserved.',
          ),
        )
        return
      }
      // One removal, one toast (`notices-that-pass.md` steps 2 and 4): its Undo puts the
      // section back where it stood, the way Edit ▸ Undo and the Cuts tray also can, so it
      // passes on the common clock and the next toast replaces it.
      setNotice({
        ...infoNotice('Section and its attached records moved to Cuts.'),
        action: {
          label: 'Undo',
          run: () => {
            if (activeDocRef.current?.id === doc.id) restoreSectionRef.current(row[0]!, doc.sections.indexOf(row[0]!))
          },
        },
      })
    },
    [bumpCuts, commitSnapshot, reportHeldBeatIntegrity, appendCutVerified, listCuts],
  )

  /**
   * Put what one removal took back in the document, with every record its Cuts hold, and take the
   * Cuts out of the tray: one step. Answers with why when it cannot, and then nothing has changed.
   */
  const putSectionBack = useCallback(
    (doc: StudioDocument, parts: readonly (Pick<Cut, 'section' | 'atIndex'> & Partial<Cut>)[]): string | null => {
      const beforeCuts = listCuts(doc.id)
      let back = doc
      let stopped: string | null = null
      const bring = (records: string, held: boolean, next: StudioDocument) => {
        if (held && next === back) stopped ??= `This Cut was not restored because its ${records} identities conflict.`
        back = next
      }
      // Back where it was, when the Cut recorded a position; at the end when it did not,
      // which is every Cut taken before this was recorded (N10).
      let at = outsideRows(doc.sections, formatFor(doc.formatId), parts[0]!.atIndex ?? doc.sections.length)
      for (const { section, heldBeats = [], comments = [], breathMarks = [], links = [], passageLinks = [], deliverables } of parts) {
        back = insertSectionAt(back, section, at)
        at += 1
        bring('Held Beat', heldBeats.length > 0, restoreHeldBeats(back, section.id, heldBeats))
        bring('comment', comments.length > 0, restoreRangeComments(back, section.id, comments))
        bring('breath-mark', breathMarks.length > 0, restoreBreathMarks(back, section.id, breathMarks))
        bring('source-link', links.length > 0, restoreLinks(back, section.id, links))
        bring('passage-link', passageLinks.length > 0, restorePassageLinks(back, section.id, passageLinks))
        bring('deliverable', deliverables !== undefined, restoreDeliverables(back, section.id, deliverables))
      }
      if (stopped) return stopped
      const left = beforeCuts.filter(({ id }) => !parts.some((part) => part.id === id))
      try {
        if (left.length < beforeCuts.length) replaceCutsVerifiedAtomic(doc.id, left)
      } catch {
        return 'This Cut remains in the tray because its restore could not be verified.'
      }
      const filed = takesRef.current
      commitSnapshot(
        { doc, takes: filed, cuts: beforeCuts },
        { doc: { ...back, updatedAt: nowIso() }, takes: filed, cuts: listCuts(doc.id) },
      )
      bumpCuts()
      setNotice(infoNotice('Section and its attached records restored from Cuts.'))
      return null
    },
    [commitSnapshot, bumpCuts, listCuts, replaceCutsVerifiedAtomic],
  )

  /** Everything one removal took, in its order, less what is on the page. */
  const removedWith = useCallback(
    (doc: StudioDocument, cut: Cut) =>
      listCuts(doc.id)
        .filter((one) => one.cutAt === cut.cutAt && !doc.sections.some(({ id }) => id === one.section.id))
        .reverse(),
    [listCuts],
  )

  const restoreSection = useCallback(
    (section: Section, atIndex: number) => {
      const cur = activeDocRef.current
      if (!cur || cur.sections.some((existing) => existing.id === section.id)) return
      const cut = listCuts(cur.id).find((one) => one.section.id === section.id)
      const stopped = putSectionBack(cur, cut ? removedWith(cur, cut) : [{ section, atIndex }])
      if (stopped) setNotice(errorNotice(stopped))
    },
    [putSectionBack, removedWith, listCuts],
  )
  useEffect(() => {
    restoreSectionRef.current = restoreSection
  }, [restoreSection])

  const setStatus = useCallback(
    (status: DocStatus) => {
      applyEdit((cur) => withStatus(cur, status))
    },
    [applyEdit],
  )

  const renameActive = useCallback(
    (title: string, options?: EditOptions) => {
      // The masthead title is a plain text field the writer types into, so a run of
      // typing there is one step — the same treatment as a section title.
      applyEdit((cur) => (cur.title === title ? cur : { ...cur, title }), {
        coalesceKey: 'document:title',
        record: options?.record,
        historyNavigation: options?.historyNavigation,
      })
    },
    [applyEdit],
  )

  /**
   * The one door for every packaging change (ADR 0024).
   *
   * It goes through `applyEdit` like any other document edit, and that is the whole
   * point of putting packaging on the document: this one line buys undo/redo at the
   * right grain, the dirty mark, the debounced crash backup, explicit Save, History,
   * and `.ktb` — with no second persistence model and no change to ADR 0011.
   *
   * `packagingOf` supplies an empty record for a document that has none, so the
   * caller never has to ask whether packaging exists yet; the field is only written
   * once the record differs from that supplied default, so a document nobody packaged
   * keeps no residue while a real decision on a still-blank candidate does persist.
   */
  const editPackaging = useCallback(
    (updater: (packaging: Packaging) => Packaging, coalesceKey?: string) => {
      applyEdit((cur) => {
        const current = packagingOf(cur)
        const next = updater(current)
        if (next === current) return cur
        if (cur.packaging === undefined && isDefaultPackaging(next)) return cur
        return { ...cur, packaging: next }
      }, { coalesceKey })
    },
    [applyEdit],
  )

  /**
   * The one door for every deliverables change (ADR 0025) — the same shape as
   * `editPackaging` above, and for the same reason. Going through `applyEdit` is what
   * buys undo at the right grain, the dirty mark, crash backup, explicit Save, History
   * and `.ktb` without a second persistence model.
   *
   * `withDeliverables` keeps the record residue-free: an emptied record removes the key
   * instead of leaving `deliverables: {}` behind, and an unchanged record returns the
   * SAME document so no write happens at all.
   */
  const editDeliverables = useCallback(
    (updater: (deliverables: Deliverables) => Deliverables, coalesceKey?: string) => {
      applyEdit((cur) => withDeliverables(cur, updater(deliverablesOf(cur))), { coalesceKey })
    },
    [applyEdit],
  )

  /**
   * The one door for the runtime goal — the same shape again, and deliberately not a
   * new mechanism. `withRuntimeTarget` keeps it residue-free: clearing the goal removes
   * the key, and an unchanged goal returns the SAME document so no write happens.
   */
  /**
   * The one door for the brief — same shape, same reasons. `withBrief` keeps it
   * residue-free: a brief emptied of every field removes the key rather than leaving
   * `brief: { fields: {} }` behind.
   */
  const editBrief = useCallback(
    (updater: (brief: Brief) => Brief, coalesceKey?: string) => {
      applyEdit((cur) => {
        const current = briefOf(cur)
        const next = updater(current)
        if (next === current) return cur
        const copy = { ...cur }
        if (isBriefEmpty(next)) delete copy.brief
        else copy.brief = next
        return copy
      }, { coalesceKey })
    },
    [applyEdit],
  )

  /**
   * The translations of the script, aligned by section (de-personalization #6). Four
   * plain operations over `withTranslations`, which keeps the list residue-free — a
   * language added and then removed leaves a document byte-identical to one that never
   * had one. `addTranslation` mints the id here and returns it, so the view can reveal
   * the new language and focus its name field.
   */
  const addTranslation = useCallback((code: string, language: string): string => {
    const id = crypto.randomUUID()
    applyEdit((cur) =>
      withTranslations(cur, addTranslationPure(translationsOf(cur), { id, code, language, sections: {} })),
    )
    return id
  }, [applyEdit])

  const removeTranslation = useCallback((id: string) => {
    applyEdit((cur) => withTranslations(cur, removeTranslationPure(translationsOf(cur), id)))
  }, [applyEdit])

  const setTranslationLanguage = useCallback((id: string, language: string) => {
    applyEdit((cur) => withTranslations(cur, setTranslationLanguagePure(translationsOf(cur), id, language)), {
      coalesceKey: `translation:lang:${id}`,
    })
  }, [applyEdit])

  const setTranslationRegister = useCallback((id: string, register: string) => {
    applyEdit((cur) => withTranslations(cur, setTranslationRegisterPure(translationsOf(cur), id, register)))
  }, [applyEdit])

  const setTranslationNumerals = useCallback((id: string, numerals: string) => {
    applyEdit((cur) => withTranslations(cur, setTranslationNumeralsPure(translationsOf(cur), id, numerals)))
  }, [applyEdit])

  const setTranslationSection = useCallback(
    (id: string, sectionId: string, text: string, sourceBody: string) => {
      applyEdit(
        (cur) =>
          withTranslations(cur, setTranslationSectionPure(translationsOf(cur), id, sectionId, text, sourceBody)),
        { coalesceKey: `translation:${id}:${sectionId}` },
      )
    },
    [applyEdit],
  )

  // "Mark reviewed" (LEX-035): a human confirming the current source is fine, re-
  // capturing the section's fingerprint without touching its translated text — a
  // discrete act, so no coalesce (unlike typing, it is never fired twice in a row).
  const markTranslationReviewed = useCallback(
    (id: string, sectionId: string, sourceBody: string) => {
      applyEdit((cur) =>
        withTranslations(cur, markTranslationSectionReviewedPure(translationsOf(cur), id, sectionId, sourceBody)),
      )
    },
    [applyEdit],
  )

  // A note for the translator, one per section (LEX-036) — document-owned, so it is a
  // plain map write like `editPackaging`, not one of the four translations operations
  // above. Coalesced by section, the same reasoning `setTranslationSection` uses: typed
  // a character at a time, so consecutive keystrokes into one section's note collapse
  // into one undo step.
  // The transcreation note, one per section PER LANGUAGE (ADR 0203) — a translations
  // operation like the four above, not a document-level map, because the note belongs to
  // the one language it is about. Coalesced by language AND section for the same reason
  // the translator's note below is coalesced by section: it is typed a character at a
  // time, and one sentence is one undo step.
  const setTranslationNote = useCallback(
    (translationId: string, sectionId: string, text: string) => {
      applyEdit(
        (cur) =>
          withTranslations(cur, setTranslationNotePure(translationsOf(cur), translationId, sectionId, text)),
        { coalesceKey: `translationNote:${translationId}:${sectionId}` },
      )
    },
    [applyEdit],
  )

  const setTranslatorNote = useCallback(
    (sectionId: string, text: string) => {
      applyEdit(
        (cur) => withTranslatorNotes(cur, setTranslatorNotePure(translatorNotesOf(cur), sectionId, text)),
        { coalesceKey: `translatorNote:${sectionId}` },
      )
    },
    [applyEdit],
  )

  const editTarget = useCallback(
    (
      updater: (target: RuntimeTarget | undefined) => RuntimeTarget | undefined,
      coalesceKey?: string,
    ) => {
      applyEdit((cur) => withRuntimeTarget(cur, updater(runtimeTargetOf(cur))), { coalesceKey })
    },
    [applyEdit],
  )

  /**
   * Start one on-screen-text note or quote card over the writer's live selection.
   *
   * Deliberately the same shape as `addRangeComment`: it captures the range through
   * the shared substrate, refuses an invalid selection with a plain notice rather than
   * silently doing nothing, and commits one undoable step.
   */
  const addScreenNote = useCallback(
    (sectionId: string, start: number, end: number, kind: ScreenNoteKind, text?: string) => {
      const cur = activeDocRef.current
      if (!cur) return null
      // The id is minted here, so the caller can reveal the card it just made and put
      // the caret in it — a quote card IS its own composer (ADR 0032).
      const noteId = crypto.randomUUID()
      let next = createScreenNotePure(cur, sectionId, start, end, kind, {
        noteId, anchorId: crypto.randomUUID(), now: nowIso(),
      })
      // Refused without a notice: the command is greyed with its reason until the selection
      // fits (ADR 0047; `notices-that-pass.md` step 6). The same holds for the marks below.
      if (next === cur) return null
      // The inline entry's text (ADR 0145 addendum 3) fills the primary field BEFORE the
      // one commit below, so "make the note and give it its words" is one undoable step
      // — the same reason `pullScreenNoteSourceQuote` refuses to be two.
      if (text?.trim()) next = editScreenNotePure(next, noteId, 'primary', text)
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      // No success notice HERE any more (F6, C-046). It used to say "Quote card added."
      // while the page was swapping to the Deliverables view underneath it, so the
      // sentence was true and useless. Marking now leaves the writer in the script, and
      // the caller posts the one notice that can name where the card went AND carry the
      // way to it — knowledge this provider does not have, since "which view fills the
      // middle" is the page's. The REFUSAL above stays here, because a refusal is this
      // function's own answer and no caller can improve on it.
      return noteId
    },
    [commitEdit],
  )

  const editScreenNote = useCallback(
    (id: string, field: 'primary' | 'secondary' | 'quoteText', value: string) => {
      // Typing into one field of one note coalesces into a single undo step, exactly as
      // a section title or a packaging field does.
      applyEdit((cur) => editScreenNotePure(cur, id, field, value), {
        coalesceKey: `deliverables:note:${id}:${field}`,
      })
    },
    [applyEdit],
  )

  const setScreenNoteHold = useCallback(
    (id: string, holdSeconds: number | null) => {
      // Dragging the hold field coalesces into one undo step per note, exactly like typing
      // into its text fields does (ADR 0078).
      applyEdit((cur) => setScreenNoteHoldSecondsPure(cur, id, holdSeconds), {
        coalesceKey: `deliverables:note:${id}:hold`,
      })
    },
    [applyEdit],
  )

  const pullScreenNoteSourceQuote = useCallback(
    (id: string) => {
      // Deliberately NOT coalesced: pulling the source's words is one deliberate act, so
      // ⌘Z undoes exactly that copy rather than folding it into whatever was typed beside it.
      applyEdit((cur) => pullScreenNoteSourceQuotePure(cur, id))
    },
    [applyEdit],
  )

  const removeScreenNote = useCallback(
    (id: string) => {
      applyEdit((cur) => deleteScreenNotePure(cur, id))
    },
    [applyEdit],
  )

  /**
   * Start one shot-list row over the writer's live selection — the `addScreenNote` shape
   * (ADR 0025 addendum): capture the passage through the shared substrate, refuse an
   * invalid selection with a plain notice, commit one undoable step, and hand the caller
   * the new row's id so it can reveal the row it just made and put the caret in it.
   */
  const addShotRow = useCallback(
    (sectionId: string, start: number, end: number) => {
      const cur = activeDocRef.current
      if (!cur) return null
      const rowId = crypto.randomUUID()
      const next = createShotRowPure(cur, sectionId, start, end, {
        rowId, anchorId: crypto.randomUUID(), now: nowIso(),
      })
      if (next === cur) return null
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      return rowId
    },
    [commitEdit],
  )

  const editShotRow = useCallback(
    (id: string, field: ShotRowField, value: string) => {
      applyEdit((cur) => editShotRowPure(cur, id, field, value), {
        coalesceKey: `deliverables:shot:${id}:${field}`,
      })
    },
    [applyEdit],
  )

  const removeShotRow = useCallback(
    (id: string) => {
      applyEdit((cur) => deleteShotRowPure(cur, id))
    },
    [applyEdit],
  )

  /**
   * Mark the writer's live selection "keep as-is (do not translate)" — the `addShotRow`
   * shape (LEX-037, ADR 0072): capture the phrase through the shared substrate, refuse an
   * invalid selection with a plain notice, commit one undoable step, and hand the caller
   * the new mark's id so it can post the "listed to keep verbatim" notice.
   */
  const addDoNotTranslate = useCallback(
    (sectionId: string, start: number, end: number) => {
      const cur = activeDocRef.current
      if (!cur) return null
      const markId = crypto.randomUUID()
      const next = createDoNotTranslatePure(cur, sectionId, start, end, {
        markId, anchorId: crypto.randomUUID(), now: nowIso(),
      })
      if (next === cur) return null
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      return markId
    },
    [commitEdit],
  )

  const removeDoNotTranslate = useCallback(
    (id: string) => {
      applyEdit((cur) => deleteDoNotTranslatePure(cur, id))
    },
    [applyEdit],
  )

  /**
   * Place a pronunciation guide at the writer's live selection (ADR 0073) — the
   * `addDoNotTranslate` shape: capture the first mention through the shared substrate,
   * refuse an invalid selection with a plain notice, commit one undoable step, and hand the
   * caller the new TERM's id so it can post the "listed under Pronunciation" notice.
   */
  const addPronunciationAnchor = useCallback(
    (sectionId: string, start: number, end: number, respelling?: string) => {
      const cur = activeDocRef.current
      if (!cur) return null
      const termId = crypto.randomUUID()
      let next = createPronunciationAnchorPure(cur, sectionId, start, end, {
        termId, anchorId: crypto.randomUUID(), now: nowIso(),
      })
      if (next === cur) return null
      // The inline entry's respelling (ADR 0145 addendum 3), written before the one
      // commit below for the same one-undoable-step reason `addScreenNote` gives.
      if (respelling?.trim() && next.deliverables) {
        next = withDeliverables(
          next,
          setPronunciationField(next.deliverables, termId, 'respelling', respelling),
        )
      }
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      return termId
    },
    [commitEdit],
  )

  const detachPronunciationAnchor = useCallback(
    (termId: string) => {
      applyEdit((cur) => detachPronunciationAnchorPure(cur, termId))
    },
    [applyEdit],
  )

  /**
   * Place a breath mark at the writer's live caret (ADR 0091 piece 2) — the
   * `addPronunciationAnchor` shape, but a POINT: no selection to validate, only a
   * position. Refuses an invalid position with a plain notice, commits one undoable
   * step, and hands the caller the new mark's id.
   */
  const addBreathMark = useCallback(
    (sectionId: string, position: number) => {
      const cur = activeDocRef.current
      if (!cur) return null
      const markId = crypto.randomUUID()
      const next = createBreathMarkPure(cur, sectionId, position, { id: markId })
      if (next === cur) return null
      commitEdit(cur, { ...next, updatedAt: nowIso() })
      return markId
    },
    [commitEdit],
  )

  const removeBreathMark = useCallback(
    (id: string) => {
      applyEdit((cur) => removeBreathMarkPure(cur, id))
    },
    [applyEdit],
  )

  const addMaterial = useCallback(
    (seed?: { address: string }): string | null => {
      if (!activeDocRef.current) return null
      const material: MaterialItem = { ...blankMaterial(), ...(seed ? { address: seed.address } : {}) }
      applyEdit((cur) => addMaterialPure(cur, material))
      return material.id
    },
    [applyEdit],
  )

  /**
   * Commit `next` with every Cut in the tray rewritten by `rewrite`, both stores as one
   * snapshot, so one ⌘Z brings both back. `false`, with nothing committed, when the Cuts
   * could not be written. The path a change to a material takes when a Cut holds links
   * into it: its text edited (`commitMaterialBody`), or it removed (`materialRemoval.ts`).
   */
  const commitWithCuts = useCallback(
    (cur: StudioDocument, next: StudioDocument, rewrite: (cut: Cut) => Cut, coalesceKey?: string): boolean => {
      const beforeCuts = listCuts(cur.id)
      const afterCuts = beforeCuts.map(rewrite)
      try {
        replaceCutsVerifiedAtomic(cur.id, afterCuts)
      } catch {
        return false
      }
      const filed = takesRef.current
      commitSnapshot(
        { doc: cur, takes: filed, cuts: beforeCuts },
        { doc: next, takes: filed, cuts: afterCuts },
        { coalesceKey },
      )
      bumpCuts()
      return true
    },
    [bumpCuts, commitSnapshot, listCuts, replaceCutsVerifiedAtomic],
  )

  /**
   * Commit `next`, in which material `id` has the new `body`, with the Cuts' passage links
   * into that body re-anchored in the same step: the one path a material's text takes when
   * it changes, typed (`editMaterial`) or read from a new version of its file.
   */
  const commitMaterialBody = useCallback(
    (cur: StudioDocument, next: StudioDocument, id: string, body: string, coalesceKey?: string) => {
      const committed = commitWithCuts(
        cur,
        next,
        (cut) => ({
          ...cut,
          passageLinks: cut.passageLinks?.map((link) =>
            link.material.materialId === id
              ? { ...link, material: { ...reanchorDurableTextRange(link.material, body), materialId: id } }
              : link,
          ),
        }),
        coalesceKey,
      )
      if (!committed) setNotice(errorNotice('This Material was not edited because its Cut links could not be preserved.'))
    },
    [commitWithCuts],
  )

  const editMaterial = useCallback(
    (id: string, patch: { title?: string; body?: string; address?: string }) => {
      // Materials are typed into field by field, so each field coalesces on its own.
      const fields = (['title', 'body', 'address'] as const).filter(
        (f) => patch[f] !== undefined,
      )
      const coalesceKey = fields.length === 1 ? `material:${id}:${fields[0]}` : undefined
      const cur = activeDocRef.current
      if (!cur) return
      const next = updateMaterialPure(cur, id, patch)
      if (next === cur) return
      if (patch.body === undefined) {
        applyEdit(() => next, { coalesceKey })
        return
      }
      commitMaterialBody(cur, next, id, patch.body, coalesceKey)
    },
    [applyEdit, commitMaterialBody],
  )

  // ---- A material's kept file, and its removal (ADR 0244 §1, §6) ----------
  // The acts are in `materialFileActs.ts` and `materialRemoval.ts`, fetched the first time
  // one runs (ADR 0129's budget: this file is the entry chunk). This hands them what they
  // need.
  const materialSeam = useMemo<MaterialSeam>(
    () => ({
      current: () => activeDocRef.current,
      sharedProjectId: (documentId) => live.sharedIdOf(documentId),
      store: materialFiles,
      say: setNotice,
      // The save's own two sentences (ADR 0112): the full-storage one when that is why.
      keepFailed: (err) =>
        setNotice(errorNotice(isQuotaExceededError(err) ? quotaExceededMessage('this change') : 'Sorry, your changes could not be saved.')),
      apply: (next) => applyEdit(() => next),
      commitBody: commitMaterialBody,
      cuts: listCuts,
      commitWithCuts,
    }),
    [applyEdit, commitMaterialBody, commitWithCuts, listCuts, live, materialFiles],
  )
  const removeMaterial = useCallback(
    async (id: string): Promise<boolean> => {
      const acts = await import('./materialRemoval').catch(() => setNotice(partNotLoaded()))
      return acts ? acts.removeMaterial(materialSeam, id) : false
    },
    [materialSeam],
  )

  // ---- One material's own sources (ADR 0170) ------------------------------
  // Four pure core ops behind four actions, all through `applyEdit`'s one door — so a
  // source row added, retyped, removed or moved is undone by the same ⌘Z the writing
  // is, and travels with export and history like every other document fact.

  const addMaterialSource = useCallback(
    (materialId: string) => {
      applyEdit((cur) => addMaterialSourcePure(cur, materialId, blankMaterialSource()))
    },
    [applyEdit],
  )

  const editMaterialSource = useCallback(
    (materialId: string, sourceId: string, text: string) => {
      // One row's typing coalesces with ITSELF and nothing else — keyed by the row's
      // own id, the same per-field rule `editMaterial` above follows.
      applyEdit((cur) => updateMaterialSourcePure(cur, materialId, sourceId, text), {
        coalesceKey: `material:${materialId}:source:${sourceId}`,
      })
    },
    [applyEdit],
  )

  const removeMaterialSource = useCallback(
    (materialId: string, sourceId: string) => {
      applyEdit((cur) => removeMaterialSourcePure(cur, materialId, sourceId))
    },
    [applyEdit],
  )

  const moveMaterialSource = useCallback(
    (materialId: string, sourceId: string, delta: number) => {
      applyEdit((cur) => moveMaterialSourcePure(cur, materialId, sourceId, delta))
    },
    [applyEdit],
  )

  // ---- Sources: which material a section rests on (lineage.ts) ------------
  // A link is DOCUMENT data, so it goes through the same one door every other edit
  // does: one undo step, dirty until saved, and it travels with export and history.

  const linkMaterial = useCallback(
    (materialId: string, sectionId: string) => {
      applyEdit((cur) =>
        linkMaterialToSection(cur, materialId, sectionId, {
          id: crypto.randomUUID(),
          now: nowIso(),
        }),
      )
    },
    [applyEdit],
  )

  const unlinkMaterial = useCallback(
    (linkId: string) => {
      applyEdit((cur) => unlinkFromDocument(cur, linkId))
    },
    [applyEdit],
  )

  /**
   * PASTE-BASED MATERIAL ATTRIBUTION — a low-friction, cautious association.
   * The canvas hands over what was pasted; if its text matches one of this document's
   * own Materials, it records a Material↔Section link (see `matchPastedText`). A browser
   * cannot tell us where clipboard text came from, so this is not proof of origin.
   *
   * It says so once, quietly, in the passing status line — silent means "no dialog, no
   * decision to make", not "something happened behind your back". Nothing recognised
   * means nothing happens; a wrong association would make the record less useful.
   *
   * The document canvas observes `handlePaste` and returns false so the editor still
   * performs its ordinary insertion.
   */
  const capturePaste = useCallback(
    (sectionId: string, pasted: string) => {
      const doc = activeDocRef.current
      if (!doc) return
      const materials = doc.materials ?? []
      const match = matchPastedText(materials, pasted)
      if (!match) return
      if (hasLink(documentLinks(doc), match.materialId, sectionId)) return
      const title = materials.find((m) => m.id === match.materialId)?.title.trim()
      linkMaterial(match.materialId, sectionId)
      setNotice(infoNotice(`Linked to source: ${isolateNoticeText(title || 'Untitled material')}`))
    },
    [linkMaterial],
  )

  const linkMaterialPassage = useCallback((
    materialId: string,
    materialStart: number,
    materialEnd: number,
    sectionId: string,
    manuscriptStart: number,
    manuscriptEnd: number,
  ) => {
    const cur = activeDocRef.current
    if (!cur) return null
    const linkId = crypto.randomUUID()
    const next = addMaterialPassageLinkPure(
      cur,
      materialId,
      materialStart,
      materialEnd,
      sectionId,
      manuscriptStart,
      manuscriptEnd,
      {
        linkId,
        materialAnchorId: crypto.randomUUID(),
        manuscriptAnchorId: crypto.randomUUID(),
        now: nowIso(),
      },
    )
    // Refused without a notice: the reader's own control is greyed until words are
    // selected (ADR 0047; `notices-that-pass.md` step 6).
    if (next === cur) return null
    commitEdit(cur, { ...next, updatedAt: nowIso() })
    setNotice(infoNotice('Link recorded; source not checked.'))
    return linkId
  }, [commitEdit])

  const unlinkMaterialPassage = useCallback((linkId: string) => {
    applyEdit((cur) => removeMaterialPassageLinkPure(cur, linkId))
  }, [applyEdit])

  /**
   * MARKING A PASSAGE IS AN EDIT, NOT AN AUTOSAVE (ADR 0011, ADR 0228). It rides the
   * same `applyEdit` door every other record here does: the writer presses "+ keyword"
   * and names the word, the mark lands on the undo stack, and the durable checkpoint is
   * still the explicit save. Nothing is written from the selection alone.
   */
  const markMaterialPassage = useCallback(
    (materialId: string, start: number, end: number, keyword: string) => {
      const cur = activeDocRef.current
      if (!cur) return
      const next = markPassagePure(cur, materialId, start, end, keyword, {
        passageId: crypto.randomUUID(),
        anchorId: crypto.randomUUID(),
        now: nowIso(),
      })
      // Refused without a notice, as the link above is.
      if (next === cur) return
      applyEdit(() => next)
    },
    [applyEdit],
  )

  const unmarkMaterialPassage = useCallback((passageId: string, keyword: string) => {
    applyEdit((cur) => unmarkPassagePure(cur, passageId, keyword))
  }, [applyEdit])

  /**
   * THE SOURCE'S OWN WORDS, PUT INTO THE WRITING WITH THEIR CITATION (ADR 0230).
   *
   * The writer presses one control on a passage while reading, and the words land where
   * the caret is, verbatim, already linked to where they came from.
   *
   * `insert` is core's `insertPassageIntoSection`, which the page fetches with the rest of what
   * it knows of exact quotes (ADR 0257 VD-5; ADR 0129).
   *
   * ONE COMMIT, so ⌘Z takes the words and the link back together. Core writes both
   * halves into one document (`insertPassageIntoSection`) and this hands that single
   * document to `commitEdit` the way `linkMaterialPassage` above does; two commits would
   * let a writer undo the words and keep a citation pointing at nothing. And a commit is
   * not a checkpoint: nothing reaches disk until the writer saves (ADR 0011).
   *
   * Core refuses rather than guesses — no words after trimming, a range neither text
   * carries, a Material or Section that is gone — and a refusal leaves the document
   * exactly as it was, so the notice is the only thing that happens.
   */
  const insertMaterialPassage = useCallback((
    materialId: string,
    start: number,
    end: number,
    target: { sectionId: string; at: number; replaceTo?: number },
    insert: typeof InsertPassageIntoSection,
  ): { sectionId: string; start: number; end: number } | null => {
    const cur = activeDocRef.current
    if (!cur) return null
    const landed = insert(
      cur,
      {
        materialId, materialStart: start, materialEnd: end,
        sectionId: target.sectionId, at: target.at,
        ...(target.replaceTo === undefined ? {} : { replaceTo: target.replaceTo }),
      },
      {
        linkId: crypto.randomUUID(),
        materialAnchorId: crypto.randomUUID(),
        manuscriptAnchorId: crypto.randomUUID(),
        now: nowIso(),
      },
    )
    // Refused without a notice: Insert into the writing is greyed with its reason until
    // there are words and a place for them (ADR 0047).
    if (!landed) return null
    commitEdit(cur, { ...landed.doc, updatedAt: nowIso() })
    // Both names read off the document the writer now has, the same way `capturePaste`
    // above names a matched source; a title the writer never typed reads as the studio's
    // own word for it, never as an id (ADR 0013).
    const section = landed.doc.sections.find((candidate) => candidate.id === target.sectionId)
    const material = (landed.doc.materials ?? []).find((candidate) => candidate.id === materialId)
    setNotice(infoNotice(
      `Inserted into ${isolateNoticeText(section?.title.trim() || 'Untitled section')}, ` +
      `linked to ${isolateNoticeText(material?.title.trim() || 'Untitled material')}.`,
    ))
    return { sectionId: target.sectionId, start: landed.start, end: landed.end }
  }, [commitEdit])

  const reattachMaterialPassage = useCallback((
    linkId: string,
    endpoint: 'material' | 'manuscript',
    ownerId: string,
    start: number,
    end: number,
  ) => {
    const cur = activeDocRef.current
    if (!cur) return
    const next = reattachMaterialPassageEndpointPure(cur, linkId, endpoint, ownerId, start, end)
    // Refused without a notice: the reader's own control is greyed until words are
    // selected (ADR 0047; `notices-that-pass.md` step 6).
    if (next === cur) return
    commitEdit(cur, { ...next, updatedAt: nowIso() })
    setNotice(infoNotice('Link reattached; source not checked.'))
  }, [commitEdit])

  // ---- Takes (surface brief 001) ------------------------------------------
  /**
   * Change the takes with a pure @katib/core function, leaving the manuscript alone.
   * Same contract as `applyEdit`: an updater that returns the SAME object changes
   * nothing, so a no-op never lands a hollow undo step or a pointless store write.
   */
  const applyTakes = useCallback(
    (updater: (filed: DocTakes, doc: StudioDocument) => DocTakes) => {
      const doc = activeDocRef.current
      if (!doc) return
      const filed = takesRef.current
      const next = updater(filed, doc)
      if (next === filed) return
      commitSnapshot({ doc, takes: filed }, { doc, takes: next })
    },
    [commitSnapshot],
  )

  // Add take — keep the section's current body as an alternate and carry on typing in
  // the live one. Nothing about the manuscript changes.
  const addTake = useCallback(
    (sectionId: string) => {
      applyTakes((filed, doc) => {
        const section = doc.sections.find((s) => s.id === sectionId)
        return section ? addTakeForSection(filed, section, takeStamp()) : filed
      })
    },
    [applyTakes],
  )

  // Use this take — the swap. The chosen alternate goes into the section and the body
  // it replaces is filed in its place, so the stack never shrinks. Both halves move in
  // ONE commit, so ⌘Z takes the whole swap back rather than half of it.
  const chooseTake = useCallback(
    (sectionId: string, takeId: string) => {
      const doc = activeDocRef.current
      if (!doc) return
      const section = doc.sections.find((s) => s.id === sectionId)
      if (!section) return
      const filed = takesRef.current
      const swapped = chooseTakeForSection(filed, takeId, section, takeStamp())
      if (!swapped) return
      const nextDoc = updateSection(doc, sectionId, { body: swapped.body })
      commitSnapshot(
        { doc, takes: filed },
        { doc: { ...nextDoc, updatedAt: nowIso() }, takes: swapped.next },
      )
    },
    [commitSnapshot],
  )

  // Remove a take — it leaves the list and keeps its words (flagged, never deleted).
  const removeTake = useCallback(
    (takeId: string) => {
      applyTakes((filed) => cutTakePure(filed, takeId))
    },
    [applyTakes],
  )

  const restoreTake = useCallback(
    (takeId: string) => {
      applyTakes((filed) => restoreTakePure(filed, takeId))
    },
    [applyTakes],
  )

  // Name an alternate, or say why it exists (ADR 0194). One undo step, like every other
  // take operation, and a no-op — no commit, no store write — when nothing changed.
  const labelTake = useCallback(
    (takeId: string, patch: { name?: string; note?: string }) => {
      applyTakes((filed) => labelTakePure(filed, takeId, patch))
    },
    [applyTakes],
  )

  // The alternates for one section, newest first — what the Takes group and the
  // section's "N takes" chip both read. A section nothing has been filed against
  // answers with an empty list, so the zero-state renders nothing at all.
  const takesForSection = useCallback(
    (sectionId: string): Take[] => {
      const anchor = anchorForSection(takes, sectionId)
      return anchor ? keptTakesFor(takes, anchor.id) : []
    },
    [takes],
  )

  /**
   * Undo — take back the last thing that happened, wherever it was recorded — and, with `back`
   * false, Redo: put back the last one taken away. With nothing to go to it is a SILENT no-op:
   * a reflexive ⌘Z on a fresh document should do nothing, not complain.
   *
   * The canvas's history and this stack are read as ONE timeline (`undoRoute.ts`): a studio step
   * remembers where the canvas stood before it and after it, so "which is newer" is a comparison
   * of two numbers rather than a guess. When the answer is the canvas, the order simply goes to
   * it — and the canvas tells us afterwards, so the Edit menu's greying follows.
   *
   * When it is the studio's, the step's words go back (or forward) on the page through the page's
   * own history: the caret returns with them, and the typing under the step keeps its place. The
   * rest is an ordinary document change: the doc goes dirty — it now differs from the last save —
   * which arms the debounced crash-backup exactly as typing does.
   */
  const travel = useCallback(
    (back: boolean) => {
      const current = activeDocRef.current
      if (!current) return
      const canvas = canvasHistoryRef.current
      const { step: target, route } = nextStep(back)
      if (route === 'canvas') canvas?.[back ? 'undo' : 'redo']()
      if (!target || route !== 'provider') return
      // What goes on the other pile: RIGHT NOW, in the step's own place in the timeline.
      const here = { ...target, doc: current, takes: takesRef.current, cuts: listCuts(current.id), project: projectOf(current) }
      let { doc, takes: filed, cuts: filedCuts, project: filedProject } = target
      // In a shared document, only the step's own change moves (S-6b): everyone else's since
      // stays, and the snapshot put on the other pile moves that same change back again.
      const change = live.saveState(current.id) !== null ? ownChangesRef.current.get(target) : undefined
      if (change) {
        const { from, to, move } = change
        filed = rebaseChange(here.takes, from.takes, to.takes)
        filedCuts = rebaseChange(here.cuts, from.cuts, to.cuts)
        filedProject = here.project && from.project && to.project ? rebaseChange(here.project, from.project, to.project) : here.project
        ownChangesRef.current.set(here, { from: to, to: from, move })
        if (move) moveLive(current.id, move[0], move[back ? 1 : 2])
      }
      try {
        if (JSON.stringify(here.cuts) !== JSON.stringify(filedCuts)) {
          replaceCutsVerifiedAtomic(doc.id, filedCuts)
        }
      } catch {
        setNotice(errorNotice('Undo was stopped because the Cuts tray could not be preserved.'))
        return
      }
      undoRef.current = (back ? undoStep : redoStep)(undoRef.current, here)!.stack
      const moved = canvas?.goTo(back ? target.pmBefore : target.pmAfter)
      if (change) {
        // The page has taken the step's words back from among everyone else's: what it reads now
        // stands, where the step's own snapshot knows nothing of theirs.
        const page = (moved && live.read(doc.id)) || current
        doc = rebaseChange(page, change.from.doc, change.to.doc)
        if (moved) {
          doc = {
            ...doc,
            title: page.title,
            sections: doc.sections.map((section) => {
              const { title, body, marks, paragraphDirections } = page.sections.find(({ id }) => id === section.id) ?? section
              return { ...section, title, body, marks, paragraphDirections }
            }),
          }
        }
      }
      // Only what actually moved is put back: stepping over a takes-only edit must not
      // stamp the manuscript dirty, and stepping over a typing run must not rewrite the
      // takes store. (Both halves are compared by reference — they are shared snapshots.)
      if (doc !== current) {
        activeDocRef.current = doc
        editSeqRef.current += 1
        setActiveDocument(doc)
        if (!live.write(doc, { manuscript: true })) markDirty(true)
      }
      if (filed !== here.takes) {
        takesRef.current = filed
        setTakes(filed)
        writeTakes(doc.id, filed)
      }
      // Undoing over a brief edit puts the project back too — by reference, so a step
      // that never touched the project writes nothing.
      if (filedProject !== null && filedProject !== projectOf(doc)) writeProject(filedProject)
      target.also?.(back)
      bumpCuts()
      syncUndoFlags()
    },
    [nextStep, syncUndoFlags, bumpCuts, projectOf, writeProject, listCuts, replaceCutsVerifiedAtomic, writeTakes, live, moveLive, markDirty],
  )
  const undo = useCallback(() => travel(true), [travel])
  const redo = useCallback(() => travel(false), [travel])
  const actOnPages = useCallback(
    async (changes: readonly PageChange[], turned?: (stands: boolean) => void) =>
      (await import('./pagesAct')).actOnPages(changes, {
        openId: () => activeDocRef.current?.id,
        next: (back) => {
          const { step, route } = nextStep(back)
          return route === 'provider' ? step?.also : undefined
        },
        travel,
        open: (change, also) => {
          const doc = activeDocRef.current!
          const filed = takesRef.current
          const next = change(doc)
          commitSnapshot({ doc, takes: filed }, { doc: next === doc ? doc : { ...next, updatedAt: nowIso() }, takes: filed }, { also })
        },
        closed: changeClosed,
        brief: (change) => {
          const project = activeDocRef.current && projectOf(activeDocRef.current)
          if (project) writeProject(withProjectBrief(project, change(projectBriefOf(project) ?? projectBriefRef.current)))
        },
        leftOpen: (id) => pages.get(id) !== undefined,
        read: (id) => repository.get(id),
        versions: listVersions,
        keep: (doc) => appendVersion(makeVersion(doc, doc.updatedAt)),
      }, turned),
    [nextStep, travel, commitSnapshot, changeClosed, projectOf, writeProject, pages, repository, listVersions, appendVersion],
  )

  /**
   * One page written, with its version on top of `parentId`; the time it was saved at. It throws
   * what the store throws. The page can have changed, or been left, by the time it is written, so
   * what is set after is set where the page is now, and words typed meanwhile still wait for Save
   * (Charter "nothing is lost").
   */
  const writePage = useCallback(
    async (doc: StudioDocument, parentId: string | null, reason: SaveReason): Promise<StudioDocument> => {
      const seqAtStart = editSeqRef.current
      const stamped = { ...doc, updatedAt: nowIso() }
      // Re-pin the takes to the sections as they stand at this save (the other half of
      // the open-time pass). A take that could not be placed is said out loud here.
      const filed = activeDocRef.current?.id === doc.id ? takesRef.current : readTakes(doc.id)
      const settled = settleTakes(stamped, filed)
      if (settled !== filed && filed === takesRef.current) {
        takesRef.current = settled
        setTakes(settled)
      }
      await storage.documents.save(stamped)
      // Written here before the account's Notebook was: it goes to it (ADR 0262).
      if (isDefaultProject(projectIdOf(stamped))) accountMoverRef.current?.made(DEFAULT_PROJECT_ID)
      // Record a restorable version, on every Save the writer presses, and on a phone's own
      // save by its rule (`SaveReason`). The new snapshot chains from the version we're
      // currently on, then becomes the current one — so a save after a restore branches from
      // the restored node (the version graph). There is no "nothing changed" skip: Save runs
      // only on unsaved changes (`file.save`'s `enabled`), and `stamped` carries this Save's
      // own time, so it never equals an earlier snapshot.
      if (reason === 'pause' && phoneVersionsRef.current) phoneVersionsRef.current.hold(stamped)
      else keepVersionOf(stamped, parentId)
      const left = pages.get(doc.id)
      const open = activeDocRef.current?.id === doc.id
      if (open) {
        setLastSavedAt(stamped.updatedAt)
        setActiveDocument((cur) => (cur === doc ? stamped : cur))
        if (editSeqRef.current !== seqAtStart) return stamped
        markDirty(false)
        setBackup(null)
      } else if (left && left.doc !== doc) {
        left.savedAt = stamped.updatedAt
        left.versionId = listVersions(doc.id)[0]?.id ?? null
        return stamped
      }
      pages.take(doc.id)
      clearBackup(doc.id)
      return stamped
    },
    [storage, pages, readTakes, settleTakes, keepVersionOf, listVersions, clearBackup, markDirty],
  )

  /**
   * SAVE saves every page of the project that has changes (ADR 0258 point 7), as Save All does in
   * Word and Visual Studio Code: the open one, then those left open. Each is written by itself, so
   * one that fails stops none of the others and keeps its words. A phone's own saves do the same,
   * so a page whose save failed as the writer left it is tried again.
   */
  const saveFor = useCallback(async (reason: SaveReason) => {
    const doc = activeDocRef.current
    if (!doc) return
    // A shared project saves as it changes: there is nothing for Save to do (ADR 0236 §1).
    if (live.saveState(doc.id) !== null) return
    // The version a save goes on top of is read before the write: a save on the way out finishes
    // after the next document has opened and moved the pointer on.
    const open = { doc, versionId: currentVersionIdRef.current, savedAt: null }
    const left = pages.all().filter((page) => projectIdOf(page.doc) === projectIdOf(doc))
    let saved: StudioDocument | null = null
    let changedElsewhere: StudioDocument | undefined
    const failed: StudioDocument[] = []
    let failure: unknown
    setSaving(true)
    for (const page of dirtyRef.current || left.length === 0 ? [open, ...left] : left) {
      const current = page.doc
      try {
        if (page === open) {
          // Another tab saved this document since this page last read or wrote it: nothing is
          // written, and `sameProjectTwice.tsx` asks (T0, ADR 0256).
          if (!reportHeldBeatIntegrity(current) || (await sameProjectCheck.current?.(current, reason))) continue
          saved = await writePage(current, page.versionId, reason)
        } else {
          const stored = await storage.documents.get(current.id)
          // Shown, moved to Trash, or written by the save under way as the writer left it: it is
          // not among the pages left open now.
          if (pages.get(current.id) !== page) continue
          // The same check, for a page that is not on the screen: it is named, and asks once opened.
          if (stored && stored.updatedAt !== page.savedAt) changedElsewhere = current
          else if (reportHeldBeatIntegrity(current)) saved = await writePage(page.doc, page.versionId, reason === 'pause' ? 'leaving' : reason)
        }
      } catch (err) {
        failed.push(current)
        failure = err
      }
    }
    setSaving(false)
    if (saved) {
      setSavedTick((n) => n + 1)
      // The ONE gesture-tied persist() request (ADR 0112): the writer's first
      // successful explicit Save is both a real user gesture (Firefox may show a
      // permission dialog) and the moment "critical user data" first exists — the
      // exact timing web.dev's and Dexie's own guidance recommends. Never awaited
      // here, so a slow-to-answer permission prompt can never hold up the Save
      // button; requestPersistOnce() itself re-checks fresh, skips when already
      // persisted or unsupported, and gates the possibly-prompting call to once per
      // app lifetime, recording a denial honestly rather than ever asking again.
      void requestPersistOnce().then(setStoragePersisted)
      // ADR 0115 — the automatic `.ktb` safety copy rides the SAME success branch,
      // the SAME reasoning: cadence = "with each explicit Save" (Scrivener's own
      // model), never a new independent clock. Fire-and-forget for the same reason
      // `persist()` above is — a slow or failing backup write must never hold up or
      // fail the Save the writer just made; every failure is caught and recorded
      // inside `runBackupAfterSave` itself, never thrown here.
      // Signed in, the account keeps the work and no folder is written (ADR 0248 point 7).
      if (!accountMoverRef.current) void runBackupAfterSave(saved)
      // Nothing on screen is unsaved now, so nothing is left unprotected.
      if (!dirtyRef.current) clearBanner('protect')
    }
    if (failed.length > 0) {
      // A failed save is the one failure that must never be quiet or self-clearing:
      // the work stays dirty (and crash-backed-up), the banner stays until a save works,
      // and it carries the one useful next move (record step 6 and row 4).
      //
      // A full-storage failure (ADR 0112) gets its OWN honest text rather than the
      // generic one: "could not be saved" is true either way, but a writer who is
      // actually out of browser storage needs to be told THAT specifically, and
      // pointed at the manual .ktb export as the way to protect the work right now.
      // Every other failure keeps the generic message; both offer Try again.
      // `isQuotaExceededError`/`quotaExceededMessage` (module scope, above) are the
      // SAME check and text `writeProject` uses for the project-save path (ADR 0128) —
      // one quota answer, not two that could drift apart.
      //
      // With pages left open the message names each one that did not save.
      //
      // A phone says it in an alert, once: the bar reads "Unsaved changes" until a save works,
      // and later failures raise nothing more (the phone design's Part 9, mock 85).
      const full = isQuotaExceededError(failure)
      const names = left.length > 0 ? failed.map(({ title }) => `“${isolateNoticeText(title)}”`).join(', ') : null
      const tryAgain = { label: 'Try again', run: () => void saveRef.current() }
      if (!phoneRef.current) {
        raiseBanner('save', {
          ...errorNotice(full ? quotaExceededMessage(names ?? 'this change') : `Sorry, ${names ?? 'your changes'} could not be saved.`),
          action: tryAgain,
        })
      } else if (!phoneSaveFailedRef.current) {
        phoneSaveFailedRef.current = true
        setPhoneAlert({
          title: 'This change did not save',
          message: full ? 'This browser’s storage for Katib Studio is full. Your work is still on screen.' : 'Your changes could not be saved.',
          buttons: full ? [{ label: 'Download a copy', run: () => void exportProject() }, tryAgain] : [tryAgain],
        })
      }
    } else if (changedElsewhere) {
      const { id, title } = changedElsewhere
      raiseBanner('save', {
        ...errorNotice(`“${isolateNoticeText(title)}” has been changed in another tab since you opened or saved it.`),
        action: { label: 'View document', run: () => void openDocumentRef.current(id) },
      })
    } else if (saved) {
      // The save worked, so the "could not be saved" banner from an earlier attempt is now
      // a lie: its problem is solved, and it comes down (record step 6).
      clearBanner('save')
      phoneSaveFailedRef.current = false
    }
    // The one page saved itself in a pause: its own row is all that changed, and a thousand notes are
    // not read again under the hand (ADR 0262).
    if (reason === 'pause' && saved && failed.length === 0 && left.length === 0) {
      const row = readableSummary(saved)
      if (row) setDocuments((rows) => withTyped([row, ...rows.filter(({ id }) => id !== row.id)]))
      return
    }
    await refreshLibrary()
  }, [storage, pages, withTyped, writePage, refreshLibrary, reportHeldBeatIntegrity, runBackupAfterSave, requestPersistOnce, live, raiseBanner, clearBanner, exportProject])
  /** Save, as the writer presses it: File ▸ Save, ⌘S, a notice's Try again. */
  const save = useCallback(() => saveFor('pressed'), [saveFor])
  useEffect(() => {
    saveRef.current = save
    saveForRef.current = saveFor
  }, [save, saveFor])

  // The pages of the project with words that wait for Save: the open one, and those left open.
  const activeId = activeDocument?.id
  const unsaved = useMemo(() => {
    const ids = new Set(leftOpen.filter(({ doc }) => projectIdOf(doc) === activeProjectId).map(({ doc }) => doc.id))
    if (dirty && activeId) ids.add(activeId)
    return ids
  }, [leftOpen, activeProjectId, activeId, dirty])

  // A phone saves as it changes (`savesOnItsOwn`, above; `phoneSaving.tsx`): the open document
  // while it has changes of the writer's own project to save, each edit restarting the pause.
  const savesAsItChanges = liveSaveState !== null || savesOnItsOwn
  const pausedEdit =
    savesOnItsOwn && dirty && !saving && activeDocument && live.saveState(activeDocument.id) === null ? activeDocument : null
  const saveAfterAPause = useCallback(() => void saveForRef.current('pause'), [])

  /**
   * Reconcile every Cut that will survive a document restore with the restored
   * Material bag before either half of the transaction is written. A Cut may own
   * its removed manuscript section, but its source endpoints still belong to the
   * live document's Materials. Missing owners therefore make the whole restore
   * unsafe; changed Material prose re-anchors the stored endpoints in place.
   */
  const reconcileRetainedCuts = useCallback(
    (restored: StudioDocument, retained: readonly Cut[]): Cut[] | null => {
      const materials = new Map((restored.materials ?? []).map((material) => [material.id, material]))
      const reconciled: Cut[] = []
      for (const cut of retained) {
        if (cut.docId !== restored.id) return null
        if ((cut.links ?? []).some((link) => !materials.has(link.materialId))) return null
        const passageLinks = []
        for (const link of cut.passageLinks ?? []) {
          const material = materials.get(link.material.materialId)
          if (!material || link.manuscript.sectionId !== cut.section.id) return null
          passageLinks.push({
            ...link,
            material: {
              ...reanchorDurableTextRange(link.material, material.body),
              materialId: material.id,
            },
          })
        }
        reconciled.push({
          ...cut,
          ...(cut.passageLinks === undefined ? {} : { passageLinks }),
        })
      }
      return reconciled
    },
    [],
  )

  /**
   * Restore one document snapshot after verified reconciliation/removal of its Cuts. Answers
   * with what stopped it, or null once the snapshot is on the page: Version history says it
   * on its own line where Restore was pressed (ADR 0237 C-4), the recovery strip in a notice.
   */
  const restoreDocumentWithCuts = useCallback(
    (cur: StudioDocument, restored: StudioDocument): string | null => {
      const beforeCuts = listCuts(cur.id)
      const afterCuts = reconcileRetainedCuts(restored, cutsOffThePage(restored, beforeCuts))
      if (!afterCuts)
        return 'Restore was stopped because a retained Cut refers to source Material that is not present in that snapshot. The current document and Cuts were kept.'
      const cutsChanged = JSON.stringify(afterCuts) !== JSON.stringify(beforeCuts)
      if (cutsChanged) {
        try {
          replaceCutsVerifiedAtomic(cur.id, afterCuts)
        } catch {
          return 'Restore was stopped because conflicting Cuts could not be safely removed. The current document and Cuts were kept.'
        }
      }
      const filed = takesRef.current
      commitSnapshot(
        { doc: cur, takes: filed, cuts: beforeCuts },
        { doc: restored, takes: filed, cuts: afterCuts },
      )
      if (cutsChanged) bumpCuts()
      return null
    },
    [bumpCuts, commitSnapshot, reconcileRetainedCuts, listCuts, replaceCutsVerifiedAtomic],
  )

  const onRestore = useCallback(() => {
    const cur = activeDocRef.current
    if (!cur) return
    const found = readBackup(cur.id)
    if (!found) {
      setBackup(null)
      return
    }
    if (!reportHeldBeatIntegrity(found.doc)) return
    const stopped = restoreDocumentWithCuts(cur, found.doc)
    if (stopped !== null) {
      setNotice(errorNotice(stopped))
      return
    }
    setBackup(null)
  }, [reportHeldBeatIntegrity, restoreDocumentWithCuts, readBackup])

  const onDismiss = useCallback(() => {
    const cur = activeDocRef.current
    if (cur) {
      clearBackup(cur.id)
      // A section removed and never saved is on the page again, so it leaves Cuts.
      const cuts = listCuts(cur.id)
      const kept = cutsOffThePage(cur, cuts)
      if (kept.length < cuts.length) {
        try {
          replaceCutsVerifiedAtomic(cur.id, kept)
          bumpCuts()
        } catch {
          // It stays in Cuts too. No file or copy takes it twice.
        }
      }
    }
    setBackup(null)
  }, [clearBackup, listCuts, replaceCutsVerifiedAtomic, bumpCuts])

  // A PHONE SHOWS NO RECOVERY STRIP (ACCT-5, the phone's P1F; the phone design's Part 9): it
  // saves as it changes, so a backup newer than the document is work its last save missed, and
  // it is taken in as the document opens, as Notes, Pages and Docs never ask. The state it
  // replaces is kept as a version first, unless the newest version already is that state; the
  // phone's own save then writes what came in.
  useEffect(() => {
    if (!savesOnItsOwn || !backup) return
    const cur = activeDocRef.current
    if (cur && listVersions(cur.id)[0]?.createdAt !== cur.updatedAt) keepPhoneVersion(cur)
    onRestore()
  }, [savesOnItsOwn, backup, listVersions, keepPhoneVersion, onRestore])

  // `versionsRev` is a deliberate memo key, not used inside the reader: Name current version and
  // rename write to the store WITHOUT changing document state, so they bump it to rebind
  // this reader (and thus the context value) and re-render the Versions tab. Ordinary
  // saves already re-render through document state.
  const versions = useCallback(
    (docId: string): DocumentVersion[] => listVersions(docId),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- versionsRev is a memo-bust key
    [versionsRev],
  )

  const restoreVersion = useCallback(
    (versionId: string): string | null => {
      // Restoring is only ever done from the open editor, so there is always a document
      // to step back FROM — and that is what makes the restore itself undoable.
      const cur = activeDocRef.current
      if (!cur) return null
      const v = getVersion(versionId)
      if (!v) return null
      if (!reportHeldBeatIntegrity(v.snapshot)) return null
      // A phone's saved changes waiting for their version are kept first, so the history
      // holds them before the document steps back.
      phoneVersionsRef.current?.keepWaiting()
      const stopped = restoreDocumentWithCuts(cur, withAnswersOf(cur, v.snapshot))
      if (stopped !== null) return stopped
      // Sit on the restored node so the next save BRANCHES from it, not from the newest
      // save — this is "branch from any past node".
      currentVersionIdRef.current = versionId
      return null
    },
    [reportHeldBeatIntegrity, restoreDocumentWithCuts, getVersion],
  )

  // Name current version — snapshot the current state as a NAMED milestone in the graph, without
  // changing dirty/save state. It chains from the current node and becomes current, so
  // the next save continues from the milestone.
  /**
   * Lock a named milestone into the version history.
   *
   * IT SAYS SO (F4, C-033). This did the work and then said nothing at all — no
   * notice, no sound, and the bar it was typed into simply emptied itself, which is
   * indistinguishable from the field having been cleared by mistake. Naming the draft
   * back is the answer, and it is the studio's ordinary one-line notice, not a new
   * mechanism. Since S-14 the named version is the newest in Version history's one list, its
   * name above its time, and the notice names it.
   */
  const lockDraft = useCallback(
    (label: string) => {
      const doc = activeDocRef.current
      if (!doc) return
      const version = makeVersion(doc, nowIso(), label, currentVersionIdRef.current ?? undefined)
      appendVersion(version)
      currentVersionIdRef.current = version.id
      // The named version holds everything a phone saved since its last one.
      phoneVersionsRef.current?.forget()
      bumpVersions()
      // Isolated, because a writer's Arabic draft name inside an English sentence
            // must not drag the punctuation around it (the studio's own rule for notices).
            setNotice(infoNotice(`Named ${isolateNoticeText(label)}.`))
    },
    [bumpVersions, appendVersion],
  )

  // Rename a stored version's label (naming a milestone). A store-only change, so it
  // bumps the versions revision to re-render the tab.
  const renameVersion = useCallback(
    (versionId: string, label: string) => {
      updateVersionLabel(versionId, label)
      bumpVersions()
    },
    [bumpVersions, updateVersionLabel],
  )

  // Write a version's change note (ADR 0198) — the writer's own account of what changed
  // in it, which a copy deck's start-here page prints verbatim. Store-only, exactly like
  // the rename above, so it bumps the same revision to re-render the tab. No notice: the
  // sentence they typed is on screen, in the row, which is the whole of the feedback.
  const describeVersion = useCallback(
    (versionId: string, note: string) => {
      updateVersionNote(versionId, note)
      bumpVersions()
    },
    [bumpVersions, updateVersionNote],
  )

  // The Cuts tray reader. Like `versions`, it re-reads the store whenever `cutsRev`
  // changes (a record/restore/clear), so the Cuts tab always shows the current tray.
  const cuts = useCallback(
    (docId: string): Cut[] => cutsByRow(listCuts(docId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cutsRev is a memo-bust key
    [cutsRev],
  )

  // Restore a cut: re-insert its section at the END of the active manuscript, then take
  // it out of the tray. Like every other move it lands in memory and stays dirty until
  // an explicit save (ADR 0003 / DEV-D-025). A cut that cannot come back answers with
  // why, and the Cuts tray says it under that cut's row (ADR 0237 C-4).
  const restoreCut = useCallback(
    (cutId: string): string | null => {
      const doc = activeDocRef.current
      if (!doc) return null
      const cut = listCuts(doc.id).find((c) => c.id === cutId)
      if (!cut) return null
      if (doc.sections.some((section) => section.id === cut.section.id)) {
        return 'This Cut was not restored because its Section identity already exists.'
      }
      return putSectionBack(doc, removedWith(doc, cut))
    },
    [putSectionBack, removedWith, listCuts],
  )

  const activeFormat = useMemo(
    () => (activeDocument ? formatFor(activeDocument.formatId) : null),
    [activeDocument],
  )
  // It can become another kind on the page: by Undo, by a version, on another device (`turnInto.ts`).
  const formatId = activeDocument?.formatId
  useEffect(() => {
    void fetchTypeData([formatId])?.then(() => setActiveDocument((doc) => doc && (activeDocRef.current = { ...doc })), () => setNotice(partNotLoaded()))
  }, [formatId])
  // What this document turns into — its own Format's declaration, resolved against the
  // registry so a target id no Format answers to is dropped rather than offered
  // (ADR 0038). A Format that declares none yields an empty list, and the menu greys.
  const repurposeTargets = useMemo(
    () => repurposeTargetsFor(activeFormat, listFormats()),
    [activeFormat],
  )
  /**
   * The project you are INSIDE (ADR 0023). `projectIdOf` is the one membership rule, so
   * an unfiled document resolves to the default project — there is always a real project
   * behind an open document, never a nameless "somewhere".
   *
   * The second `??` is the other half of that rule, and it was missing. `projectIdOf`
   * answers what the document's field SAYS; it cannot know whether that project still
   * exists. A document whose project has since been deleted therefore matched nothing,
   * this returned null, and the project bar printed the literal `DEFAULT_PROJECT_TITLE`
   * — a hardcoded "Writing" that was wrong the moment the writer renamed the fallback,
   * and misleading either way, because the bar was not naming a place the document was
   * actually in. It falls back to the fallback project's own RECORD now, which is
   * exactly `groupDocumentsByProject`'s `byId.get(…) ?? fallback` — the same resolution
   * the front door's counts use, so the bar and the list can never disagree about where
   * a document lives.
   */
  const activeProject = useMemo(() => {
    if (!activeDocument) return null
    const id = projectIdOf(activeDocument)
    return (
      projects.find((candidate) => candidate.id === id) ??
      projects.find((candidate) => isDefaultProject(candidate.id)) ??
      null
    )
  }, [activeDocument, projects])

  /**
   * THE JOB'S OPEN PROMISES (ADR 0193) — the setups made in the other documents of this
   * project that nothing there pays off.
   *
   * Read from the store rather than held in memory, because the studio keeps SUMMARIES
   * of the library and only ever loads the body it is editing. The read runs when the
   * open document changes and when the project's membership changes, which is exactly
   * when the answer can differ; it never runs on a keystroke.
   *
   * Gated on pack data, not on a project type's name: a type declares `'payoff'` among
   * its `jobObservations` when a promise in it legitimately crosses documents (the
   * Campaign does; a video job, whose promises are paid off inside the script, does not), or
   * that its promises cross and no more (a podcast's episodes, ADR 0238),
   * so the read does not happen at all where the capability is not declared.
   *
   * What the writer's OWN document keeps is deliberately left in: the consumer subtracts
   * it live, so a promise leaves the list the moment it is marked rather than on the next
   * read.
   */
  const [jobPromises, setJobPromises] = useState<readonly ForeignPromise[]>([])
  /**
   * The OPEN document's own promises that another document of the job has taken as its
   * payoff (ADR 0193). Without this the two ends contradict each other on screen: the
   * Message says the promise is kept and the Newsletter that made it still calls it open,
   * because a promise's own document cannot see a record that lives next door.
   */
  const [promisesKeptElsewhere, setPromisesKeptElsewhere] = useState<
    readonly { promiseId: string; byTitle: string }[]
  >([])
  const activeProjectTypeId = activeProject ? projectTypeIdOf(activeProject) : null
  // The open project's language (ADR 0243 §1): Automatic when nothing is stored.
  const projectLanguage = useMemo(
    () => projectLanguageChoiceFor(activeProject),
    [activeProject],
  )
  const siblingIds = useMemo(() => {
    if (!activeDocument) return ''
    const projectId = projectIdOf(activeDocument)
    return documents
      .filter((row) => projectIdOf(row) === projectId && row.id !== activeDocument.id)
      .map((row) => row.id)
      .sort()
      .join(' ')
  }, [documents, activeDocument])
  useEffect(() => {
    const doc = activeDocRef.current
    const type = activeProjectTypeId === null ? null : projectTypeFor(activeProjectTypeId)
    const declares = type?.promisesCross === true || type?.jobObservations?.includes('payoff') === true
    if (!doc || !declares || siblingIds === '') {
      setJobPromises([])
      setPromisesKeptElsewhere([])
      return
    }
    let alive = true
    void Promise.all(
      siblingIds.split(' ').map((id) => repository.get(id).catch(() => undefined)),
    ).then((loaded) => {
      if (!alive) return
      const others = loaded.filter((found): found is StudioDocument => found !== undefined)
      // A promise another document already keeps is closed, and is not offered again.
      const kept = new Set<string>()
      for (const other of others) {
        for (const row of other.keptPromises ?? []) kept.add(`${row.sourceDocumentId} ${row.promiseId}`)
      }
      setPromisesKeptElsewhere(
        others.flatMap((other) =>
          (other.keptPromises ?? [])
            .filter((row) => row.sourceDocumentId === doc.id)
            .map((row) => ({ promiseId: row.promiseId, byTitle: other.title })),
        ),
      )
      const rows: ForeignPromise[] = []
      for (const other of others) {
        for (const promise of openPromises(other)) {
          if (kept.has(`${other.id} ${promise.id}`)) continue
          rows.push({
            sourceDocumentId: other.id,
            sourceTitle: other.title,
            promiseId: promise.id,
            setupText: promise.setupText,
          })
        }
      }
      setJobPromises(rows)
    })
    return () => {
      alive = false
    }
  }, [siblingIds, activeProjectTypeId, repository])

  // The pace the LENGTH ticker counts at — the same resolution the Two Clocks readout
  // beside it uses, including the writer's own pace (N6). It was `activeFormat
  // ?.tempoWpm ?? DEFAULT_WPM`, which ignored the writer entirely, so setting a pace
  // made the bar read "Speaking ≈ 7 min · 5 min run" in one breath.
  const tempo = formatClockWpm(activeFormat, pace)
  const wordCount = useMemo(
    () => (activeDocument ? documentWordCount(activeDocument) : 0),
    [activeDocument],
  )
  const runtimeMinutes = useMemo(
    () =>
      activeDocument
        ? documentPlayableRuntimeMinutes(activeDocument, tempo, activeFormat)
        : 0,
    [activeDocument, tempo, activeFormat],
  )
  // Both clocks, computed once here so the status bar and the Inspector can never
  // disagree about them (they are the same two numbers, read from one place).
  const twoClocks = useMemo<TwoClocks>(
    () =>
      activeDocument
        ? documentTwoClocks(activeDocument, activeFormat, pace)
        : {
            ...clockTempos(activeFormat, pace),
            readingMinutes: 0,
            speakingMinutes: 0,
            heldSeconds: 0,
          },
    [activeDocument, activeFormat, pace],
  )

  const crashRestore = useMemo(
    () => ({
      // A phone takes the backup in itself (`takeTheBackupIn`, below): no strip.
      available: backup !== null && !savesOnItsOwn,
      backedUpAt: backup?.backedUpAt ?? null,
      onRestore,
      onDismiss,
    }),
    [backup, savesOnItsOwn, onRestore, onDismiss],
  )
  const studio: StudioValue = {
    documents,
    trashedDocuments,
    loadingLibrary,
    refreshLibrary,
    refreshProjects,
    createDocument: createDocumentAction,
    startNote,
    openHome,
    reachHome,
    homeShown,
    closeHome,
    showHomeUnder,
    freshNote,
    showHome,
    promoteShort: promoteShortAction,
    repurposeTargets,
    newFromScript: newFromScriptAction,
    showComparison,
    pendingComparison,
    clearPendingComparison,
    openComment,
    pendingComment,
    clearPendingComment,
    accessEndedFor,
    clearAccessEnded,
    openDocument,
    requestDeleteDocument,
    deleteDocument,
    restoreDocument,
    deletedDocumentsOf,
    restoreDeletedDocument,
    eraseDocumentPermanently,
    renameDocument,
    setSequenceStep,
    changeDocument,
    keepVersion,
    actOnPages,
    moveDocument,
    searchLibrary,
    exportProject,
    exportActiveDocument,
    importProject,
    openBackCatalogueImport,
    closeBackCatalogueImport,
    backCatalogueImportOpen,
    importBackCatalogue,
    projects,
    createProject: createProjectAction,
    createProjectOfType,
    newProjectWindowOpen,
    openNewProjectWindow,
    closeNewProjectWindow,
    openProject,
    openedAsProject,
    activeProject,
    renameProject: renameProjectAction,
    linkProjectToServer: linkProjectToServerAction,
    setAccountMover,
    moveToAccount,
    keepOnAccount,
    pageToAccount,
    accountListRead,
    projectsOnThisDevice,
    setProjectsOnThisDevice,
    nameProject: nameProjectAction,
    deleteProject: deleteProjectAction,
    duplicateProject,
    trashedProjects,
    restoreProject,
    eraseProjectPermanently,
    justCreatedProjectId,
    clearJustCreatedProject,
    notice,
    dismissNotice,
    showNotice: setNotice,
    noticeFoot,
    banner,
    view,
    closeDocument,
    activeDocument,
    activeFormat,
    editSection,
    applyDocumentOperation,
    setSectionThreads,
    setSectionRole,
    setSectionStage,
    toggleReel,
    markPromiseSetup,
    markPromisePayoff,
    reopenPromise,
    removePromise,
    jobPromises,
    promisesKeptElsewhere,
    keepPromiseFromElsewhere,
    dropKeptPromise,
    addHeldBeat,
    editHeldBeat,
    reorderHeldBeat,
    removeHeldBeat,
    addRangeComment,
    editRangeComment,
    resolveRangeComment,
    reopenRangeComment,
    removeRangeComment,
    addCommentReply,
    shareAsk,
    clearShareAsk,
    editCommentReply,
    removeCommentReply,
    reorderSections,
    addSection,
    splitSection,
    joinSectionWithNext,
    removeSection,
    restoreSection,
    setStatus,
    renameActive,
    editPackaging,
    editDeliverables,
    editTarget,
    editBrief,
    editProjectBrief,
    importProjectBrief,
    projectBrief,
    confirmReadBack,
    liveDocument,
    useDocumentInHandoff,
    setDocumentAside,
    projectLanguage,
    setProjectLanguage,
    changeProject,
    setDocumentReason,
    editProjectTerms,
    renameTermEverywhere,
    renameKeywordEverywhere,
    readJobKeywords,
    loadTheJob,
    projectTerms,
    jobConstraints,
    setJobConstraint,
    readDocument,
    readBackup,
    addTranslation,
    removeTranslation,
    setTranslationLanguage,
    setTranslationRegister,
    setTranslationNumerals,
    setTranslationSection,
    markTranslationReviewed,
    setTranslationNote,
    setTranslatorNote,
    addScreenNote,
    editScreenNote,
    setScreenNoteHold,
    pullScreenNoteSourceQuote,
    removeScreenNote,
    addShotRow,
    editShotRow,
    removeShotRow,
    addDoNotTranslate,
    removeDoNotTranslate,
    addPronunciationAnchor,
    detachPronunciationAnchor,
    addBreathMark,
    removeBreathMark,
    addMaterial,
    materialSeam,
    editMaterial,
    removeMaterial,
    addMaterialSource,
    editMaterialSource,
    removeMaterialSource,
    moveMaterialSource,
    linkMaterial,
    unlinkMaterial,
    capturePaste,
    linkMaterialPassage,
    unlinkMaterialPassage,
    markMaterialPassage,
    unmarkMaterialPassage,
    insertMaterialPassage,
    reattachMaterialPassage,
    undo,
    redo,
    canUndo: undoFlags.canUndo,
    canRedo: undoFlags.canRedo,
    registerCanvasHistory,
    keptPage,
    dirty,
    unsaved,
    saving,
    save,
    lastSavedAt,
    savesAsItChanges,
    signedIn,
    liveSaveState,
    liveSaveDetail,
    liveRole,
    liveWithoutAccount,
    livePeople,
    goToPerson,
    mayChangeComment,
    mayChangeReply,
    liveMe,
    savedTick,
    versions,
    restoreVersion,
    lockDraft,
    renameVersion,
    describeVersion,
    cuts,
    restoreCut,
    takes,
    takesForSection,
    addTake,
    chooseTake,
    removeTake,
    restoreTake,
    labelTake,
    toggleBeat,
    toggleScaffoldStep,
    setSceneCard,
    setHandoffNote,
    setSpark,
    parkWorry,
    setWorrySettled,
    removeWorry,
    setObviousTake,
    setConstraint,
    savedLines,
    saveLine,
    forgetSavedLine,
    crashRestore,
    storagePersisted,
    backupFolderStatus,
    chooseBackupFolder,
    disconnectBackupFolder,
    reconnectBackupFolder,
    backupNow,
    wordCount,
    runtimeMinutes,
    twoClocks,
  }
  // The same object while every value in it is, the values being their own list of what it hangs on.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the keys are fixed, so the list keeps its length
  const value = useMemo(() => studio, Object.values(studio))

  // Keep the tutorial's birth routine pointed at the current action closures. `value` is
  // the full set the UI reads; a `Pick` of it is exactly what `performTutorial` needs.
  useEffect(() => {
    tutorialActionsRef.current = value
  }, [value])

  // Every component below this provider reads the door through `useStudioStorage()`
  // (T1-8, ADR 0235 §4) — provided here, beside `StudioContext`, rather than requiring
  // every render of `<StudioProvider>` (production and test alike) to separately wrap
  // it in `<StudioStorageContext.Provider>` too. `main.tsx` also wraps it explicitly,
  // one level up, for the same reason `repository` used to be handed in at the root —
  // React tolerates the nested duplicate, since it is the SAME `storage` value either
  // way.
  //
  // The one toast is mounted here, once, above every page (ADR 0237 C-4): its live region is
  // in the document from the first render, a page change keeps its clock, and no page draws
  // a second one.
  return (
    <StudioStorageContext.Provider value={door}>
      <StudioContext.Provider value={value}>
        {children}
        <NoticeToast notice={notice} onDismiss={dismissNotice} footRef={setNoticeFoot} />
        {activeDocument && liveSaveState === null ? (
          <Suspense fallback={null}>
            <SameProjectTwice check={sameProjectCheck} keep={keepPhoneVersion} show={showDocument} at={currentVersionIdRef} />
          </Suspense>
        ) : null}
        {activeDocument && activeProjectRecord?.deletedMaterials ? (
          <Suspense fallback={null}>
            <CleanPages storage={storage} project={activeProjectRecord} own={liveSaveState === null} page={activeDocument} at={activeDocRef} show={setActiveDocument} undo={undoRef} changes={ownChangesRef} pages={pages} />
          </Suspense>
        ) : null}
        {savesOnItsOwn ? (
          <Suspense fallback={null}>
            <PhoneSaving
              pausedEdit={pausedEdit}
              save={saveAfterAPause}
              onHidden={saveOnTheWayOut}
              keep={keepPhoneVersion}
              register={registerPhoneVersions}
              alert={phoneAlert}
              onAnswered={dismissPhoneAlert}
            />
          </Suspense>
        ) : null}
      </StudioContext.Provider>
    </StudioStorageContext.Provider>
  )
}

export function useStudio(): StudioValue {
  const ctx = useContext(StudioContext)
  if (!ctx) throw new Error('useStudio must be used within a StudioProvider')
  return ctx
}
