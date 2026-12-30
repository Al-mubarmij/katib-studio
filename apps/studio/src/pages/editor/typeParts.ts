/**
 * WHAT ONE KIND OF PROJECT ADDS TO THE PAGE (ADR 0238): the views, the rows, the lens, the pane
 * and the menu rows only a project of that type has. The type's folder holds them
 * (`podcast/`), they are fetched when a project of the type opens, and a project of another
 * type fetches nothing and is drawn as it always was.
 *
 * The page reads each opening in one place: `EditorPage` the views, the lens, the pane, the
 * menus and what is drawn on the page; `InspectorTab` and the phone's Properties the rows. A
 * part reads and changes the work through `useStudio()`, as every part of the studio does; what
 * only the page can do (go to a part, show a view) is in `TypeActs`, by `useType()`.
 *
 * ANSWERS TO A PAGE are not one type's, so they join whatever parts the open type has, once there
 * is something to answer (`answers/answerParts.ts`, ADR 0259 point 3; `EditorPage` fetches them). So
 * does Catch up, with them (`catchUp/catchUpParts.tsx`, point 7), and Find in project, on its first press (`find/findParts.ts`, ADR 0258 point 13), and the search of all
 * the writing beside a page (`oldLines/lineParts.tsx`, ADR 0262 point 6). A type that keeps facts
 * (`rootNodes`) has theirs beside its own (`facts/factParts.ts`, ADR 0259 point 5).
 *
 * A part is given what a phone's screens are given, so each holds its own phone form.
 */
import { createContext, useContext, useEffect, useState, type ComponentType, type ReactNode, type Ref } from 'react'
import type { EditorState, Transaction } from 'prosemirror-state'
import type { Decoration, EditorView } from 'prosemirror-view'
import type { Format, MaterialItem, PaceDefaults, Project, PublishLanguage, PublishMade, Section, StudioDocument } from '@katib/core'
import type { HeadingNote } from './canvas/headingLine'
import type { MenuBarItem } from './MenuBar'
import type { ReadBesidePaneProps } from './materials/ReadBesidePane'
import type { PictureOf } from './pictures/toSend'
import type { PagePicture } from './publish/pagesClient'
import type { PageToSend } from './publish/SendPageWindow'
import type { SentPage } from './publish/sentPages'
import type { useStudio } from '@/features/session/StudioProvider'
import { isTypeView, type CatchUpInTree, type ProjectViewId, type TreeRow, type TreePart, type TypeViewId } from './projectTreeModel'

/** What the page lends a type's parts. */
export interface TypeActs {
  /** The view in the middle, or null while the writing is. */
  view: ProjectViewId | null
  showView: (view: ProjectViewId | null) => void
  /** The type's own deliverable in the middle, by its id, or null. */
  deliverable: string | null
  /** The type's lens or pane showing, by its id, or null. */
  lens: string | null
  showLens: (id: string | null) => void
  pane: string | null
  showPane: (id: string | null) => void
  /** What of the parts' own is up over the page, by its id, or null (`TypeParts.Over`). */
  over: string | null
  showOver: (id: string | null) => void
  /** To a part's heading, or to words of its text, in this document or another. */
  goToSection: (documentId: string, sectionId: string, words?: { start: number; end: number }) => void
  /** To a view of this document or another: a material by its id, at words of its text, or a deliverable by
   *  its; or to what was cut from the document, at one of its cuts. */
  goToView: (documentId: string, view: ProjectViewId | 'cuts', id?: string, words?: { start: number; end: number }) => void
  /** Words just put into the open document, a part's own or its title: they come into view, and the
   *  caret stands after them. */
  landed: (sectionId: string, words: { start: number; end: number; title?: boolean }) => void
  /** One of the open document's materials, beside the writing. */
  showBeside: (materialId: string) => void
  /** A document just made and open: its page, with its name being typed. */
  nameDocument: (documentId: string) => void
  /** Where the caret is in the writing, its position null in a part's title or in a part picked
   *  without it, or null outside it. */
  caret: () => { sectionId: string; position: number | null } | null
  /** The words selected in one part, or null. */
  selection: () => { sectionId: string; start: number; end: number } | null
  /** The parts of the show's closed pages whose rows list them (`closedParts.ts`), by document. */
  parts: Readonly<Record<string, readonly TreePart[]>>
  /** The part at one place to the place of another, and it shows itself there. */
  moveSection: (fromId: string, toId: string) => void
  /** The menu a phone hangs from a part's ⋯. */
  sectionMenu: (sectionId: string, button: HTMLElement) => void
  /** The work as it is when a key or a button is pressed. */
  studio: () => ReturnType<typeof useStudio>
  /** The fact that shows while the view is theirs, or null for their list; and to go to one (ADR 0259 point 5). */
  fact: string | null
  showFact: (id: string | null) => void
  /** The row Catch up has in the tree, and the pages it marks there. */
  tellTree: (waiting: CatchUpInTree | null) => void
  /** The card of a comment or a suggestion on the open page, as a press on its words opens it. */
  pickComment: (id: string) => void
  /** To the Inspector, on a part, with the caret in the control of this id; on a phone, to the
   *  page of Properties that holds it. */
  showField: (sectionId: string, id: string, page?: TypePage) => void
}

/** A page a phone's Properties pushes from a row: a list to choose from, a field. */
export interface TypePage {
  title: string
  Page: ComponentType<TypeRowProps & { pop: () => void }>
}

/** A row of the Inspector, or a card under its Section card. */
export interface TypeRowProps {
  document: StudioDocument
  format: Format
  /** The section selected; a `document` row is drawn without one too. */
  section: Section | null
  /** The writer's speaking pace here, in words a minute. */
  tempo: number
  /** Given on a phone, whose rows are `shared/phone/rows` and whose choices are pages. */
  push?: (page: TypePage) => void
}

/** A way to read the page (`TypeParts.lenses`). */
export interface TypeLensProps {
  phone: boolean
  onClose: () => void
  tempo: number
  /** The part selected, which the Inspector shows, and selecting another from here. */
  section: string | null
  onPick: (sectionId: string) => void
}

/** A page the type makes to send: as it reads now, or why it cannot be sent. */
export interface OwnPage {
  page: () => Promise<PageToSend | string>
  /** The same address with the page as it reads now. */
  update: (row: SentPage) => Promise<SentPage | string>
}
/** A page of the type's own in Send a page…: what is chosen for it, and what comes back. */
export interface SentByType {
  id: string
  /** What it is for, in the window's choice. */
  label: string
  /** The view it is the first choice in. */
  view?: TypeViewId
  /** The Format it is made of: offered where the project has a page of it, and first over that page. */
  formatId?: string
  /** What its links are kept under on this device. */
  keptUnder: (projectId: string) => string
  /** What goes on it, chosen over the window's form. `onStanding` is told each time that may have changed. */
  Choices: ComponentType<{ ref: Ref<OwnPage>; onStanding: (standing: OwnStanding) => void }>
  /** What came back of one, onto the work; null when the server did not answer. None where nothing does. */
  home?: (row: SentPage, studio: () => ReturnType<typeof useStudio>) => Promise<{ row: SentPage; said: string | null } | null>
}
/** Whether there is anything on it, and what the work says otherwise than one that was sent. */
export interface OwnStanding {
  ready: boolean
  changed: (row: SentPage) => string | undefined
}

/** What is chosen to approve: a page, or a picture among a document's materials. */
interface ChosenPage {
  document: StudioDocument
  material?: MaterialItem
  src?: string
}
export interface AskedParts {
  is: (doc: StudioDocument) => boolean
  /** The ones a list has, in its order, each with what it says of itself. */
  listed: (job: readonly StudioDocument[], project: Project, language: string | null) => { document: StudioDocument; facts: string }[]
  /** Those ticked at first in the type's own view. */
  first: (job: readonly StudioDocument[]) => string[]
  /** The pictures in what is chosen, made to be sent; why they cannot be, in a sentence. */
  pictures: (seam: ReturnType<typeof useStudio>['materialSeam'], chosen: readonly ChosenPage[]) => Promise<{ of: PictureOf; pictures: readonly PagePicture[] } | string>
  page: (chosen: readonly ChosenPage[], project: Project, language: { code: string; dir: 'ltr' | 'rtl' }, from: string | undefined, before: SentPage | undefined, job: readonly StudioDocument[], pictures: PictureOf) => PageToSend
  /** What one that was sent holds, as the work is now, and how much of it says something else. */
  held: (row: SentPage, job: readonly StudioDocument[]) => ChosenPage[]
  changed: (row: SentPage, job: readonly StudioDocument[], project: Project, language: { code: string; dir: 'ltr' | 'rtl' }) => string | undefined
}

/** The pane that is a page in its other language (`otherLanguage/languageParts.tsx`). */
export const LANGUAGE_PANE = 'language'

export interface TypeParts {
  /** The acts of the page that take a row of a table whole (`SectionSlot.rows.across`), for the row a
   *  part is in, or null for a part in none. */
  row?: (studio: ReturnType<typeof useStudio>, sectionId: string | undefined) => {
    /** An empty row after it; the id is of its first part. */
    add: () => string
    /** How a division of the part is made one of the row, and the part the caret goes to, where it is
     *  not the division's own. */
    divide: (between: boolean) => { arrange: (divided: StudioDocument, newId: string) => StudioDocument; land: string | null }
    join: (doc: StudioDocument, join: (doc: StudioDocument, id: string) => StudioDocument) => StudioDocument
  } | null
  /** What the status bar says of a document's length, where its type says it its own way. */
  readout?: (document: StudioDocument, format: Format, tempo: number) => string | null
  /** What fills the middle for a root row or a menu row that opens a view, and what the
   *  Inspector shows while it does, for the row selected in it. */
  views?: Readonly<Record<TypeViewId, {
    title: string
    /** `more` is the document's own More, and `titleField` its name while Rename… is under way, given
     *  to the page of a Format that has its own, and `away` while the project's screen is up in front of it. */
    View: ComponentType<{ phone: { back: { accessibleName: string; onBack: () => void }; more?: () => MenuBarItem[]; titleField?: ReactNode; away?: boolean } }>
    /** A version of the document of a Format that has a page of its own, to read. */
    Version?: ComponentType<{ document: StudioDocument }>
    Facts?: ComponentType<{ push?: (page: TypePage) => void }>
    /** The few of the view's documents a phone's project screen lists over the row that opens
     *  the view, each drawn by the screen with the facts given. */
    Rows?: ComponentType<{ draw: (documentId: string, facts: readonly string[]) => ReactNode }>
  }>>
  /** What fills the middle for a deliverable of the type's own, by its id in the type's data, and
   *  what the Inspector shows while it does. The episode, the show and the template are read
   *  through `useStudio()`. */
  deliverables?: Readonly<Record<string, {
    View: ComponentType<{ title: string; phone: { back: { accessibleName: string; onBack: () => void } } }>
    Facts?: ComponentType
  }>>
  /** The files of the hand-off folder the type makes itself (`PublishFile.made`), for the open
   *  document and in the folder's language. `research` is a document's, as the folder has it. */
  files?: (read: { document: StudioDocument; language: PublishLanguage; research: (of: StudioDocument) => string; studio: ReturnType<typeof useStudio>; pace: PaceDefaults }) => Promise<PublishMade>
  /** A document of the type's made with a project of it, as it begins beside the others just made. */
  born?: (made: StudioDocument, others: readonly StudioDocument[]) => StudioDocument | Promise<StudioDocument>
  /**
   * Rows and cards of the Inspector, in order: under the section's Role (`section`), after its
   * Words (`section-end`), a card of its own under the Section card (`card`), or under the
   * document's Status (`document`). Each draws nothing where it does not apply.
   */
  rows?: readonly { at: 'section' | 'section-end' | 'card' | 'document'; Row: ComponentType<TypeRowProps> }[]
  /** Ways to read the page, in the page's place on the desk and over it on a phone. A named one
   *  has its button in the status bar after the Outline's. */
  lenses?: Readonly<Record<string, {
    label: string
    Icon: ComponentType<{ className?: string; size?: number }>
    Lens: ComponentType<TypeLensProps>
    /** Why the open document has none, or null where it has one. */
    why?: (format: Format | null) => string | null
  }>>
  /** The pane beside the page holding something other than a material, and the rows that show
   *  it in the menu of the pane's title, for the Format of the document that is open. */
  pane?: {
    rows: (acts: TypeActs, format: Format | null, studio: ReturnType<typeof useStudio>) => MenuBarItem[]
    /** Whether the document that is open has it: the pane is kept from one to the next while it does. */
    has: (id: string, format: Format | null, studio: ReturnType<typeof useStudio>) => boolean
    /** The one a document of this Format stands beside until the writer closes it, where there is
     *  room: at the desk, and on a tablet on its side. It is what Preview shows and hides there. */
    standing?: (format: Format | null) => string | null
    /** That one is not there until Preview is pressed. */
    waits?: (format: Format | null) => boolean
    /** That one is drawn in the page's own column, which makes room for it, and takes none beside it. */
    inPage?: (id: string, format: Format | null) => boolean
    Pane: ComponentType<ReadBesidePaneProps & { shown: string }>
  }
  /** What each of the project's facts is called, for the tree (`facts/factParts.ts`). */
  factNames?: (project: Project) => readonly { id: string; title: string }[]
  /** At words selected in a source, after its own two acts. */
  OnSourceWords?: ComponentType<{ material: MaterialItem; start: number; end: number; onDone: () => void }>
  /** Drawn with the page while the parts are here: the windows `acts.over` opens, and a bar of the
   *  page's at a phone's foot (`page`: the document is what a phone shows). */
  Over?: ComponentType<{ page: boolean; tempo: number }>
  /** The same of the parts that join every type's, each beside the others: none goes, or starts again, as
   *  another arrives. */
  overs?: readonly NonNullable<TypeParts['Over']>[]
  /** The pages of the type's own that Send a page… sends, beside one to approve (`answers/SendPages.tsx`). */
  sends?: readonly SentByType[]
  /** The type's pages that are approved one by one, each as its readers will see it, listed over the
   *  others where the pages to approve are chosen (`answers/SendPages.tsx`). */
  asks?: {
    /** Over their list, and what ticks all of them. */
    label: string
    all: string
    /** What a new link is sent for, unless another is chosen. */
    expiry: number
    /** The view that opens the list with the ones to ask about ticked. */
    view: TypeViewId
    parts: () => Promise<AskedParts>
  }
  /** A file dropped on the project and not on its materials: what the type reads it as, or `otherwise`, which
   *  keeps it as one of them. */
  takesFile?: (file: File, acts: TypeActs, otherwise: () => void) => Promise<void>
  /** Under a material's kept file, where it is read. */
  Material?: ComponentType<{ material: MaterialItem; phone: boolean }>
  /** What stands in the sidebar in place of the project's own name and tree (`NavigatorDock`), for a
   *  type whose pages are too many and too small for a tree. */
  Sidebar?: ComponentType
  /** What takes the Inspector's place beside the page while it is up (`oldLines/`); `over` where the
   *  Inspector's place is a sheet over the page. */
  Dock?: ComponentType<{ onClose: () => void; over: boolean }>
  /** At the end of the project bar, at the desk: the acts on the open page that are the type's own. */
  Bar?: ComponentType
  /** What the project tree says beside a part of the show's pages, by the part's id. Drawn nowhere. */
  TreeNotes?: ComponentType<{ onNotes: (notes: Readonly<Record<string, string>>) => void }>
  /** Over the lists of a phone's project screen (`catchUp/CatchUpTop.tsx`); `onOpen` is a press on a
   *  row of the screen. */
  Top?: ComponentType<{ onOpen: (row: TreeRow) => void }>
  /** Under "Before you hand off": what nobody has settled on the pages chosen, a line each
   *  (`catchUp/StillOpen.tsx`). */
  StillOpen?: ComponentType<{ pages: readonly StudioDocument[]; draw: (lines: readonly string[]) => ReactNode }>
  /** What is drawn on the page itself. `key` says when to draw again; `direction` is the way the
   *  document's lines run. A commenter's page can be written on, so whether the writing itself may
   *  change is said apart (`canChange`), and `change` makes one undo step of it. */
  page?: (read: { document: StudioDocument; format: Format; language: string | null; direction: 'rtl' | 'ltr'; project: Project | null; tempo: number; acts: TypeActs; canChange: boolean; phone: boolean; change: (run: (doc: StudioDocument) => StudioDocument) => void }) => TypeOnPage | null
  /**
   * Rows for the menus and the palette, in the registry's own shape (`app/commands.ts`'s
   * `Command`). A phone's menus take them by id: `type.document.` and `type.section.` on the
   * page's More and a heading's menu, `type.insert.` (a part to add) and `type.keep.` (what is
   * kept of the writing) on Insert, `type.lens.` on More where the desk has it under View's
   * Outline, `type.project.` on the project's More, `type.new.` on its create button; a row in a
   * submenu here is in a group of that name there. `studio` reads the work as it is when a row is
   * pressed.
   */
  commands?: (acts: TypeActs, studio: () => ReturnType<typeof useStudio>) => readonly unknown[]
}

export interface TypeOnPage {
  /** Changes with whatever the page draws from here, the headings' lines among it. */
  key: string
  draw?: (state: EditorState) => readonly Decoration[]
  /** What stands after a part's title, in its heading's line, on the desk. */
  heading?: (sectionId: string) => HeadingNote | null
  /** The same, in words, in the small line over a phone's title. */
  smallLine?: (sectionId: string) => string | null
  /** A key the page is about to answer, answered here instead when it says so. */
  keys?: (view: EditorView, event: KeyboardEvent) => boolean
  /** What is about to be put in, taken out or copied, answered here instead when it says so. */
  input?: (view: EditorView, event: KeyboardEvent | InputEvent | ClipboardEvent) => boolean
  /** One more step after a change (`steps`): where the caret stands in what is not drawn, or where a
   *  note's name follows its first line. */
  settle?: (was: EditorState, state: EditorState, steps: readonly Transaction[]) => Transaction | null
}

/** Which type has which parts is a chunk of its own, so that the start holds nothing of them. */
const fetchParts = (partsId?: string, page?: string, drawnBy?: string, sentAs?: string) => import('./partsOfTypes').then((types) => types.partsOf(partsId, page, drawnBy, sentAs))

/** The type's parts, and with them those of the open document's Format where it has a page of its own
 *  (`Format.ownPage`) or a drawing of its own (`Format.drawnBy`), or is sent to somebody (`Format.sentAs`): undefined while they are on their way, null where there are none and where they
 *  could not be fetched (`EditorPage` says so). */
export function useTypeParts(partsId: string | undefined, page: string | undefined, drawnBy: string | undefined, sentAs?: string): TypeParts | null | undefined {
  const [held, setHeld] = useState<{ of: string; type: string; parts: TypeParts | null } | null>(null)
  const of = partsId ?? page ?? drawnBy ?? sentAs
  const type = `${partsId} ${page}`
  const asked = `${type} ${drawnBy} ${sentAs}`
  useEffect(() => {
    let live = true
    if (of === undefined) return
    void fetchParts(partsId, page, drawnBy, sentAs).then(
      (parts) => live && setHeld({ of: asked, type, parts }),
      () => live && setHeld({ of: asked, type, parts: null }),
    )
    return () => {
      live = false
    }
  }, [of, asked, type, partsId, page, drawnBy, sentAs])
  if (of === undefined) return null
  // The type's own stay while another drawing of the page is on its way: its list keeps its place.
  return held?.of === asked || (partsId !== undefined && held?.type === type && held.parts) ? held.parts : undefined
}

export const TypeContext = createContext<{ parts: TypeParts; acts: TypeActs } | null>(null)

/** The open project's type's parts and what the page lends them, or null for a type with none. */
export const useType = () => useContext(TypeContext)

/** What the Inspector shows in place of its own rows while a view of the type's, or a deliverable
 *  of its own, is up. */
export function useTypeFacts() {
  const type = useType()
  const view = type?.acts.view
  if (type?.acts.deliverable) return type.parts.deliverables?.[type.acts.deliverable]?.Facts
  return view && isTypeView(view) ? type.parts.views?.[view]?.Facts : undefined
}
