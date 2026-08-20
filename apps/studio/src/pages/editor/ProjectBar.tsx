import { useEffect } from 'react'
import { Bidi } from '@katib/ui'
import { type VideoPromise } from '@katib/core'
import { useInlineRename } from '@/shared/useInlineRename'
import { PromiseStrip } from './PromiseStrip'

/**
 * The project bar — the studio's top chrome once you are INSIDE a project (ADR 0023).
 *
 * It replaces the old document toolbar, and it holds no actions of its own beyond the
 * way back out. Save, Export, Publish and the rest live in the File menu, the way a
 * desktop app does it (ledger §0); the save state is a quiet, honest readout in the
 * bottom status bar, which already owns it. So this bar carries exactly three things:
 *
 *  - the way back to the Library (navigation, not an action — and visible rather than
 *    menu-only, because the only route out must never need to be hunted for);
 *  - the PROJECT's name and its type, which is the one fact that says where you are.
 *    The open DOCUMENT's name is not repeated here: it is the first line of the
 *    manuscript and the current row of the project tree (one fact, one home);
 *  - the pinned promise strip, filled from Packaging (ADR 0024).
 *
 * The name renders inside a bidi isolate, so an Arabic project name stays RTL inside
 * the LTR English chrome without dragging the row around it.
 *
 * THE NAME IS EDITABLE HERE, in place. Double-click it, exactly as in the Library —
 * one rename behaviour for the whole studio (`useInlineRename`). And when the writer
 * saves a project that is still called what its TYPE called it, the field opens by
 * itself with the name selected, ready to be typed over. That is the moment Word,
 * Pages and TextEdit ask for a name, and it is the only moment this studio has: a
 * project here is not a file that must exist on disk before you can type into it,
 * which is why Scrivener, Premiere and Resolve can ask up front and this cannot
 * without undoing ADR 0023's "a new project drops you straight into writing".
 * Non-modal, because everything here is (ADR 0003): the save already happened, the
 * field is a field, and ignoring it costs nothing.
 */
interface ProjectBarProps {
  projectTitle: string
  /** The project type's plain label ("YouTube video"), or null for a plain project. */
  typeLabel: string | null
  onBackToLibrary: () => void
  /** The video's live promise — its chosen title and the script's hook (ADR 0024). */
  promise: VideoPromise | null
  /** Open the name for editing now — the writer just saved and it is still unnamed. */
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
  onBackToLibrary,
  promise,
  askForName = false,
  onNameChosen,
}: ProjectBarProps) {
  /**
   * ONE rename behaviour, key handling included (F4). This used to take the hook's
   * state and then write its own Enter/Escape handler beside it, purely to learn that
   * the writer had answered — so the studio carried a fourth hand-rolled copy of
   * "Enter commits this field". The hook reports the answer itself now (`onSettle`),
   * and the field below wires straight onto `rename.onKeyDown` like every other.
   */
  const rename = useInlineRename(
    projectTitle,
    () => undefined,
    false,
    (kept, typed) => {
      // Escape is an answer too — the writer looked at the name and kept it. Asking
      // again on the next save would be a nag, and this studio does not nag.
      onNameChosen?.(kept && typed ? typed : projectTitle)
    },
  )
  const { start, isEditing } = rename

  // The ask itself: open the field and select what is in it, so the first keystroke
  // replaces the type's name. It runs when `askForName` turns true — one save, one ask.
  useEffect(() => {
    if (askForName && !isEditing) start()
    // `isEditing` is deliberately not a dependency: re-opening the field the writer
    // just closed would trap them in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askForName])

  return (
    <header className="ed-topbar">
      <button type="button" className="ed-back" onClick={onBackToLibrary}>
        ← Library
      </button>
      <span className="ed-sep" aria-hidden="true" />

      {rename.isEditing ? (
        <input
          ref={rename.inputRef}
          className="ed-project-name-input"
          dir="auto"
          value={rename.draft}
          aria-label="Project name"
          onChange={(event) => rename.setDraft(event.target.value)}
          onKeyDown={rename.onKeyDown}
          onBlur={rename.commit}
        />
      ) : (
        <span className="ed-project-name" title={projectTitle} onDoubleClick={rename.start}>
          <Bidi>{projectTitle}</Bidi>
        </span>
      )}
      {/* A new typed project is named after its type until the writer renames it, so
          the qualifier is dropped while it would only repeat the name. */}
      {typeLabel && typeLabel !== projectTitle && (
        <span className="ed-project-type">{typeLabel}</span>
      )}

      <PromiseStrip promise={promise} />
    </header>
  )
}
