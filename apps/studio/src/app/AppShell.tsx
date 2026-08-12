import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { exportDocument, exportMenuEntries } from '@katib/core'
import { listFormats } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { downloadFile } from '@/shared/download'
import { EditorPage, type EditorCommandBridge } from '@/pages/editor/EditorPage'
import { MenuBar } from '@/pages/editor/MenuBar'
import { LibraryPage } from '@/pages/library/LibraryPage'
import { buildMenus, commandEnabled, commandForEvent, type CommandContext } from './commands'

/**
 * The application shell — the chrome that is always there, wrapped around whichever
 * screen is showing.
 *
 * It does three jobs, and they are all the same job: keep every way of running an
 * action pointing at ONE list of actions (`commands.ts`).
 *
 *  1. It assembles the command context each render — the studio's state, plus whatever
 *     the open screen contributes (the editor hands up its panels, lenses and
 *     selection; the library contributes nothing, so editor-only rows simply grey out).
 *  2. It renders the menu bar on BOTH screens. The library has a real File menu for the
 *     first time: New ▸, Import project, Export project all work from there.
 *  3. It owns the ONE keyboard listener for the whole app. Every shortcut in the menus
 *     works, and it can never say something different from the menu row it belongs to.
 */
export function AppShell() {
  const studio = useStudio()

  // What the editor screen contributes while it is mounted. Null in the library, which
  // is exactly what greys out the editor-only rows there.
  const [editorBridge, setEditorBridge] = useState<EditorCommandBridge | null>(null)

  // The formats are DATA (the packs), read once — File ▸ New is never hardcoded.
  const formats = useMemo(() => listFormats().map((f) => ({ id: f.id, label: f.label })), [])
  const exportEntries = useMemo(() => exportMenuEntries(studio.activeFormat), [studio.activeFormat])

  const ctx = useMemo<CommandContext>(
    () => ({
      view: studio.view,
      hasDocument: studio.activeDocument !== null,
      documentTitle: studio.activeDocument?.title ?? null,
      dirty: studio.dirty,
      saving: studio.saving,
      canUndo: studio.canUndo,
      canRedo: studio.canRedo,
      formats,
      exportEntries,
      editor: editorBridge,
      newDocument: (formatId) => void studio.createDocument(formatId),
      save: () => void studio.save(),
      duplicate: () => {
        const id = studio.activeDocument?.id
        if (id) void studio.duplicateDocument(id)
      },
      deleteDocument: () => {
        const id = studio.activeDocument?.id
        if (id) studio.requestDeleteDocument(id)
      },
      close: studio.closeDocument,
      exportProject: () => void studio.exportProject(),
      importProject: () => void studio.importProject(),
      exportFile: (preset) => {
        const doc = studio.activeDocument
        if (doc) downloadFile(exportDocument(doc, preset))
      },
      addSection: studio.addSection,
      removeSection: studio.removeSection,
      undo: studio.undo,
      redo: studio.redo,
    }),
    [studio, formats, exportEntries, editorBridge],
  )

  // The menu model, rebuilt from the registry on every render so a row can never show
  // stale text or a stale greyed-out state.
  const menus = useMemo(() => buildMenus(ctx), [ctx])

  // The keyboard listener reads the context through a ref, so it is attached ONCE for
  // the life of the app instead of being torn down and rebuilt on every keystroke.
  const ctxRef = useRef(ctx)
  useEffect(() => {
    ctxRef.current = ctx
  }, [ctx])

  // While a menu is open it owns the keyboard (arrows, Enter, Escape), so the app-wide
  // shortcuts stand aside.
  const menuOpenRef = useRef(false)
  const onMenuOpenChange = useCallback((open: boolean) => {
    menuOpenRef.current = open
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (menuOpenRef.current) return
      const context = ctxRef.current
      const command = commandForEvent(event, context)
      if (!command) return
      // A shortcut the app claims is the app's, even when the action is unavailable:
      // ⌘S on a saved document must not fall through to the browser's "Save page".
      // (⌘Z/⇧⌘Z are claimed inside text fields too — the studio's own undo supersedes
      // the browser's unreliable per-field undo on controlled React inputs.)
      event.preventDefault()
      if (commandEnabled(command, context)) command.run(context)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="app-shell">
      <MenuBar menus={menus} onOpenChange={onMenuOpenChange} />
      <div className="app-shell__view">
        {studio.view === 'editor' ? (
          <EditorPage onCommandBridge={setEditorBridge} />
        ) : (
          <LibraryPage />
        )}
      </div>
    </div>
  )
}
