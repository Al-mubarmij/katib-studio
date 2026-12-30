import { useEffect, useRef, type ReactNode } from 'react'
import { Bidi, autoDir, fieldDir } from '@katib/ui'
import { type VideoPromise } from '@katib/core'
import { BackControl } from '@/shared/BackControl'
import { useProjectWrites, useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { useInlineRename } from '@/shared/useInlineRename'
import {
  HANDOFF_LABEL,
  HANDOFF_TOOLTIP,
  type ControlAvailability,
} from '@/shared/commandFacts'
import { DocumentNameField } from './DocumentNameField'
import { PromiseStrip } from './PromiseStrip'

/**
 * The project bar — the studio's top chrome once you are INSIDE a project (ADR 0023).
 *
 * It replaces the old document toolbar, and it holds no actions of its own beyond the
 * way back out. Save, Export, Publish and the rest live in the File menu, the way a
 * desktop app does it (ledger §0); the save state is a quiet, honest readout in the
 * bottom status bar, which already owns it. So this bar carries exactly three things:
 *
 *  - the way BACK, one level, whatever level you are on (navigation, not an action — and
 *    visible rather than menu-only, because the only route out must never need to be
 *    hunted for). See `back` below: this slot used to be a fixed "← Library" link, which
 *    was the only back-shaped control in the whole studio and left every swapped surface
 *    with no exit at all once the Navigator was hidden (F6, C-045);
 *  - the PROJECT's name and its type, then, while the writing fills the middle, the open
 *    DOCUMENT's name after a slash, as Notion's breadcrumb shows "what page you're in, and
 *    where that page lives" and Figma the file's location and name. The page draws no
 *    line for the document's name (`canvas/titleOffPage.ts`, the owner's ruling of
 *    2026-09-26), so this is where it shows with the Navigator hidden, and where a click
 *    renames it (see `ProjectBarDocument` below);
 *  - the pinned promise strip, filled from Packaging (ADR 0024);
 *  - and, at the trailing end, ONE action: the way IN to the export step (see
 *    `ProjectBarHandoff` below). The paragraph above is F6's own correction of itself —
 *    "it holds no actions of its own beyond the way back" was written when the tree was
 *    the only route to anything, and C-044 is what that cost.
 *
 * The name renders inside a bidi isolate, so an Arabic project name stays RTL inside
 * the LTR English chrome without dragging the row around it.
 *
 * THE NAME IS EDITABLE HERE, in place. Double-click it, exactly as in the Library —
 * one rename behaviour for the whole studio (`useInlineRename`). And when the writer
 * saves a project that is still called what its TYPE called it, the name shows in its
 * field, as Google Docs shows a document's name in one at the top of the page. The caret
 * stays in the writing (ADR 0258): the next words are the page's, and a click in the field
 * selects the name, ready to be typed over. Creation is the wrong moment to ask: a project
 * here is not a file that must exist on disk before you can type into it, which is why
 * Scrivener, Premiere and Resolve can ask up front and this cannot without undoing ADR
 * 0023's "a new project drops you straight into writing". Non-modal, because everything
 * here is (ADR 0003): the save already happened, and ignoring the field costs nothing.
 */
/**
 * WHERE THE LEADING SLOT GOES, AND WHAT IT IS CALLED (F6, C-045).
 *
 * One control, one job: **go up exactly one level, and say where that is.** The studio's
 * hierarchy is three deep — Library › the open document's manuscript › a swapped surface
 * (Brief, Packaging, Deliverables, a source's page, Hand off) — and the
 * back control names its destination rather than showing a bare arrow, which is Apple's
 * own back-button convention (the button carries the previous screen's title).
 *
 * It lives HERE, in the project bar, rather than being repeated at the top of every
 * swapped surface, on two published rules read together: Microsoft's "if you customize
 * the title bar, place the back button in the title bar" (the project bar IS this
 * studio's customized title bar), and Apple's cap of title + back + one control on a
 * navigation bar — this bar already carries back · name · type · promise strip, so the
 * fix had to be to make the EXISTING slot do the right job, never to add a fifth thing.
 * Sources and verdicts: `docs/studio/research/sub-surfaces-and-the-way-back.md`.
 *
 * It is never greyed and never hidden, because there is never nothing above you: every
 * level in that hierarchy has a parent. That is the one case Microsoft's disable-don't-
 * remove rule does not arise in, rather than an exception to it.
 */
export interface ProjectBarBack {
  /** What the button SHOWS — the destination's own name ("Library", "Script"). */
  label: string
  /**
   * The whole sentence a screen reader hears, and the tooltip ("Back to the Library").
   * It contains `label` verbatim, so the visible text is a substring of the accessible
   * name (WCAG 2.5.3, Label in Name).
   */
  accessibleName: string
  /** Go up one level. */
  onBack: () => void
}

/**
 * THE WAY IN TO THE EXPORT STEP, AND WHY IT IS A ROUTE RATHER THAN A BUTTON (F6, C-044).
 *
 * Until F6 the export step was reachable only through `File ▸ Hand off` and a tree the
 * writer can hide, so nothing in the standing chrome named it at all. Step 2 sharpened
 * that into a plain asymmetry: with the panels hidden there was now a way OUT of every
 * surface and still no way IN to this one except a menu.
 *
 * WHAT THE FIELD DOES (`research/export-destinations-and-primary-actions.md`). The export
 * step gets a permanent, named home in every workflow-shaped tool — and it comes in two
 * families, a destination RAIL (Resolve's Deliver page on its page bar; Premiere's
 * Import · Edit · Export header tabs; YouTube Studio's named left sections) or a fixed
 * primary ACTION (Final Cut's Share button; Descript, Docs, Figma and Canva all top-
 * right, one word). Premiere ships both at once, so "rail or button" is a false choice.
 * The bar this control joins is the closest published match to Premiere's own header:
 * navigation leading, the project's name and status in the middle, the action trailing.
 *
 * IT IS A ROUTE, NOT A PANEL BUTTON, and that is a deliberate divergence from the
 * sharpest single finding of that pass — every surveyed primary action opens a panel IN
 * PLACE and not one of them navigates away. Katib's Hand off is a full swapped surface
 * (ADR 0027), and rebuilding it as a popover would be a phase of its own, not a step of
 * this one. So this control is the YouTube-Studio half of the evidence rather than the
 * Final-Cut half: a named destination you go to, which is what a surface-swap studio
 * actually has. It says so by carrying `aria-current="page"` while that surface is up —
 * the same currency the project tree's own rows use — instead of pretending to be a
 * commit. The commit lives on the surface itself, and stays there.
 *
 * IT GREYS, IT NEVER VANISHES (ADR 0047). A project type that declares no hand-off
 * recipe has no folder to make, and the control says exactly that rather than
 * disappearing — with `aria-disabled` rather than the native attribute, because a
 * natively disabled button takes no pointer events and its `title` could never be read.
 */
export interface ProjectBarHandoff {
  /** Live or greyed, with the sentence a greyed control owes — ADR 0047's pair. */
  available: ControlAvailability
  /** Is the Hand off surface what the middle is showing right now? */
  current: boolean
  /** Open it. The SAME callback the `file.publish` registry row runs (ADR 0013). */
  onOpen: () => void
}

/**
 * THE OPEN DOCUMENT'S NAME, RENAMED IN PLACE (the owner's ruling, 2026-09-26). Figma: "Click
 * on the existing file name to edit the name. Click outside of the field or press Enter to
 * apply your changes" (`reference/patterns/a-document-menu-in-the-title.md`). So a click on
 * the name turns it into the field; Enter or a click away keeps what is typed, and Escape
 * keeps the old name, the studio's one rename behaviour (`DocumentNameField`). File ▸
 * Rename… and the palette open the same field.
 */
export interface ProjectBarDocument {
  name: string
  /** The name is a field now. */
  renaming: boolean
  /** Turn the name into the field. Absent for a name that is the page's own first line. */
  onRename?: () => void
  /** The writer answered: the new name, or null when they kept the old one. */
  onDone: (name: string | null) => void
}

interface ProjectBarProps {
  /** The type's own acts on the open page (`TypeParts.Bar`), at the trailing end. */
  own?: ReactNode
  /** The project's name, or null where the page stands by itself (the Notebook's, ADR 0262). */
  projectTitle: string | null
  /** The project type's plain label ("YouTube video"), or null for a plain project. */
  typeLabel: string | null
  /** The way up one level, and what it is called — see `ProjectBarBack` above. */
  back: ProjectBarBack
  /** The way in to the export step — see `ProjectBarHandoff` above. */
  handoff?: ProjectBarHandoff
  /** The open document, while the writing fills the middle — see `ProjectBarDocument`. */
  openDocument?: ProjectBarDocument
  /** The video's live promise — its chosen title and the script's hook (ADR 0024). */
  promise: VideoPromise | null
  /**
   * The one aim this job is cut to, as the writer reads it (ADR 0226). Empty for every
   * production kind whose brief declares no such field, and until the writer chooses.
   */
  strategy?: string
  /**
   * Whether this kind of project pins a promise at all, and whether its empty strip may
   * say where the pieces come from — both read from the pack by the caller (ADR 0002;
   * `PromiseStrip`'s own notes). Default true so every existing caller and test keeps
   * the strip it had; `EditorPage` passes what the type declares.
   */
  pinsPromise?: boolean
  /** What that line is called there (`PromiseStrip`'s `label`). */
  promiseLabel?: string
  promisePlaceholder?: boolean
  /** Show the name in its field: the writer just saved and it is still unnamed. */
  askForName?: boolean
  /**
   * The writer answered, with the name they settled on — the words they typed, or the
   * ones they kept. ONE callback for both, because both are the same answer and two
   * would be two writes racing over one project record.
   */
  onNameChosen?: (title: string) => void
}

export function ProjectBar({
  projectTitle,
  typeLabel,
  back,
  handoff,
  openDocument,
  promise,
  strategy = '',
  pinsPromise = true,
  promiseLabel,
  promisePlaceholder = true,
  askForName = false,
  onNameChosen,
  own,
}: ProjectBarProps) {
  const handoffGreyed = !handoff?.available.enabled
  /**
   * ONE rename behaviour, key handling included (F4). This used to take the hook's
   * state and then write its own Enter/Escape handler beside it, purely to learn that
   * the writer had answered — so the studio carried a fourth hand-rolled copy of
   * "Enter commits this field". The hook reports the answer itself now (`onSettle`),
   * and the field below wires straight onto `rename.onKeyDown` like every other.
   */
  const rename = useInlineRename(
    projectTitle ?? '',
    () => undefined,
    false,
    (kept, typed) => {
      // Escape is an answer too — the writer looked at the name and kept it. Asking
      // again on the next save would be a nag, and this studio does not nag.
      onNameChosen?.(kept && typed ? typed : (projectTitle ?? ''))
    },
  )
  const edits = useWrites()
  const ours = useProjectWrites()
  const { offer, isEditing } = rename
  const documentName = useRef<HTMLButtonElement>(null)

  // The ask itself, when `askForName` turns true: one save, one ask.
  useEffect(() => {
    if (askForName && !isEditing) offer()
    // `isEditing` is deliberately not a dependency: re-opening the field the writer
    // just closed would trap them in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askForName])

  return (
    <header className="ed-topbar">
      {/* The one shared back control (shared/BackControl.tsx, ADR 0147): the
          aria-hidden `←`, the whole-sentence aria-label and the tooltip live there,
          with the RTL mirroring convention recorded in its head comment (F4). */}
      <BackControl className="ed-back" accessibleName={back.accessibleName} onBack={back.onBack}>
        <Bidi className="ed-back__label">{back.label}</Bidi>
      </BackControl>
      <span className="ed-sep" aria-hidden="true" />

      {projectTitle === null ? null : rename.isEditing ? (
        <input
          ref={rename.inputRef}
          className="ed-project-name-input"
          {...fieldDir(rename.draft)}
          value={rename.draft}
          aria-label="Project name"
          onChange={(event) => rename.setDraft(event.target.value)}
          onFocus={(event) => event.target.select()}
          onKeyDown={rename.onKeyDown}
          onBlur={rename.commit}
        />
      ) : (
        <span className="ed-project-name" title={projectTitle} {...ours.twice(rename.start)}>
          <Bidi>{projectTitle}</Bidi>
        </span>
      )}
      {/* The document's name straight after the project's, so the two read as one path;
          the project's type follows them, never between them, where it would read as the
          document's parent. */}
      {openDocument && (
        <>
          {projectTitle === null ? null : (
            <span className="ed-path-sep" aria-hidden="true">
              /
            </span>
          )}
          {openDocument.renaming ? (
            <DocumentNameField
              className="ed-project-name-input ed-document-name-input"
              name={openDocument.name}
              onDone={openDocument.onDone}
              onKeyAnswer={() => requestAnimationFrame(() => documentName.current?.focus())}
            />
          ) : openDocument.onRename === undefined ? (
            <span className="ed-document-name ed-document-name--line" title={openDocument.name} {...autoDir(openDocument.name)}>
              {openDocument.name}
            </span>
          ) : (
            <button
              ref={documentName}
              type="button"
              className="ed-document-name"
              title={openDocument.name}
              {...autoDir(openDocument.name)}
              {...edits.press(openDocument.onRename)}
            >
              {openDocument.name}
            </button>
          )}
        </>
      )}
      {/* A new typed project is named after its type until the writer renames it, so
          the qualifier is dropped while it would only repeat the name. */}
      {typeLabel && typeLabel !== projectTitle && (
        <span className="ed-project-type">{typeLabel}</span>
      )}

      <PromiseStrip
        promise={promise}
        strategy={strategy}
        pinsPromise={pinsPromise}
        label={promiseLabel}
        placeholder={promisePlaceholder}
      />

      {/* The bar's one ACTION, at the trailing end opposite the way back — Premiere's
          own header layout, and the reason the whole control is documented above. It
          takes the studio's shared `.ed-control` shape and NOT the accent variant: the
          accent means "this card's own commit", and this is navigation. The commit is
          "Make the folder", and it stays on the surface this opens. */}
      {/* The visible word IS the accessible name (WCAG 2.5.3 needs nothing more), so the
          tooltip is free to describe rather than repeat — and to carry the greyed reason,
          which is the whole point of `aria-disabled` over the real attribute. */}
      {handoff ? <Tooltip label={handoff.available.enabled ? HANDOFF_TOOLTIP : handoff.available.whyDisabled}>
        <button
          type="button"
          className="ed-control ed-handoff"
          // `aria-current` rather than `aria-pressed`: this is a place you are at, not a
          // switch that is on (`ProjectTree` marks its own current row the same way).
          aria-current={handoff.current ? 'page' : undefined}
          aria-disabled={handoffGreyed || undefined}
          onClick={() => {
            if (handoffGreyed) return
            handoff.onOpen()
          }}
        >
          {HANDOFF_LABEL}
        </button>
      </Tooltip> : null}
      {own}
    </header>
  )
}
