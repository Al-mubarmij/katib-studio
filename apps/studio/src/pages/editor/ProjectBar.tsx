import { Bidi } from '@katib/ui'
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
 *  - the pinned promise strip, which later phases fill from Packaging.
 *
 * The name renders inside a bidi isolate, so an Arabic project name stays RTL inside
 * the LTR English chrome without dragging the row around it.
 */
interface ProjectBarProps {
  projectTitle: string
  /** The project type's plain label ("Long video"), or null for a plain project. */
  typeLabel: string | null
  onBackToLibrary: () => void
}

export function ProjectBar({ projectTitle, typeLabel, onBackToLibrary }: ProjectBarProps) {
  return (
    <header className="ed-topbar">
      <button type="button" className="ed-back" onClick={onBackToLibrary}>
        ← Library
      </button>
      <span className="ed-sep" aria-hidden="true" />

      <span className="ed-project-name" title={projectTitle}>
        <Bidi>{projectTitle}</Bidi>
      </span>
      {/* A new typed project is named after its type until the writer renames it, so
          the qualifier is dropped while it would only repeat the name. */}
      {typeLabel && typeLabel !== projectTitle && (
        <span className="ed-project-type">{typeLabel}</span>
      )}

      <PromiseStrip />
    </header>
  )
}
