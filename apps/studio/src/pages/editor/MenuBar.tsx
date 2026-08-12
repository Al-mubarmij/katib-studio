import {
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
} from 'react'
import { exportMenuEntries, type ExportPresetId } from '@katib/core'
import { listFormats } from '@katib/packs'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import './menubar.css'

/**
 * The editor menu bar — the standard, familiar application menu every document
 * editor has (modelled on Google Docs / Word): File · Edit · View · Tools. It is
 * the conventional pattern, deliberately unsurprising:
 *
 *  - click a top-level menu to open its dropdown; clicking another switches to it,
 *  - click-outside or Escape closes,
 *  - Up/Down move within a menu, Left/Right move between menus, Enter/Space activate,
 *  - a submenu (New ▸, Export ▸) opens with Right/Enter and closes with Left,
 *  - items that don't apply are disabled (greyed), never hidden.
 *
 * Every item is wired to the real studio action. Labels are plain user language,
 * not internal feature names.
 */
interface MenuBarProps {
  /** The section the reader is currently on — the target for Add / Remove section. */
  activeSectionId: string | null
  showBinder: boolean
  onToggleBinder: () => void
  /** Whether the right-hand Properties dock is open. */
  showProperties: boolean
  onToggleProperties: () => void
  /** Reset to the strong default layout (both docks open at default widths). */
  onDefaultLayout: () => void
  /** Switch to the distraction-free Focus layout (hide both side docks). */
  onFocusLayout: () => void
  /** Save the current panel layout as the one saveable workspace. */
  onSaveLayout: () => void
  /** Restore the previously saved workspace layout. */
  onRestoreLayout: () => void
  /** Whether a saved layout exists (gates "Restore saved layout"). */
  hasSavedLayout: boolean
  /** Open the Properties dock on the Review tab and run the writing checks. */
  onReview: () => void
  /** Export the document to a downloadable file. */
  onExport: (preset: ExportPresetId) => void
  /** Put the cursor in the document-title field (File ▸ Rename…). */
  onRename: () => void
  /** Make a copy of the document (File ▸ Duplicate). */
  onDuplicate: () => void
  /** Open the version history panel (File ▸ Version history). */
  onVersionHistory: () => void
  /** Open the Find and replace bar (Edit ▸ Find and replace). */
  onFindReplace: () => void
}

interface ActionItem {
  kind: 'action'
  id: string
  label: string
  run: () => void
  disabled?: boolean
  /** When defined the item renders as a checkable toggle (a ✓ when true). */
  checked?: boolean
}
interface SubmenuItem {
  kind: 'submenu'
  id: string
  label: string
  items: ActionItem[]
  disabled?: boolean
}
interface SeparatorItem {
  kind: 'separator'
  id: string
}
type MenuItem = ActionItem | SubmenuItem | SeparatorItem
interface TopMenu {
  id: string
  label: string
  items: MenuItem[]
}

export function MenuBar({
  activeSectionId,
  showBinder,
  onToggleBinder,
  showProperties,
  onToggleProperties,
  onDefaultLayout,
  onFocusLayout,
  onSaveLayout,
  onRestoreLayout,
  hasSavedLayout,
  onReview,
  onExport,
  onRename,
  onDuplicate,
  onVersionHistory,
  onFindReplace,
}: MenuBarProps) {
  const {
    createDocument,
    save,
    dirty,
    deleteDocument,
    closeDocument,
    addSection,
    removeSection,
    activeDocument,
    activeFormat,
    exportProject,
    importProject,
  } = useStudio()

  const [openTop, setOpenTop] = useState<string | null>(null)
  const [openSub, setOpenSub] = useState<string | null>(null)
  // Which top menu is the menu bar's single tab stop (roving tabindex).
  const [tabStop, setTabStop] = useState<string>('file')

  const rootRef = useRef<HTMLDivElement>(null)
  const topRefs = useRef(new Map<string, HTMLButtonElement | null>())
  const itemRefs = useRef(new Map<string, HTMLButtonElement | null>())

  // Focus-after-render: opening a menu/submenu changes the DOM, so we record the
  // item key to focus and apply it in an effect once the new items have rendered.
  // A bump counter guarantees the effect re-fires even when the same key repeats.
  const focusKeyRef = useRef<string | null>(null)
  const [focusBump, setFocusBump] = useState(0)
  const requestFocus = (key: string | null) => {
    focusKeyRef.current = key
    setFocusBump((n) => n + 1)
  }
  useEffect(() => {
    const key = focusKeyRef.current
    if (key) itemRefs.current.get(key)?.focus()
  }, [focusBump])

  // The menu model — plain user language, each item wired to the real action.
  const formats = listFormats()
  const menus: TopMenu[] = [
    {
      id: 'file',
      label: 'File',
      items: [
        {
          kind: 'submenu',
          id: 'new',
          label: 'New',
          items: formats.map((f) => ({
            kind: 'action',
            id: f.id,
            label: f.label,
            run: () => void createDocument(f.id),
          })),
        },
        { kind: 'action', id: 'save', label: 'Save', run: () => void save(), disabled: !dirty },
        { kind: 'action', id: 'rename', label: 'Rename…', run: onRename },
        { kind: 'action', id: 'duplicate', label: 'Duplicate', run: onDuplicate },
        {
          kind: 'submenu',
          id: 'export',
          label: 'Export',
          // Format-aware: the rows come from the active format's `shipPresets`
          // (DATA) resolved to serializers, plus the universals every document
          // can produce. A non-runnable preset (e.g. captions, which needs a
          // timing layer we don't have) renders disabled, never faked.
          items: exportMenuEntries(activeFormat).map((entry) => ({
            kind: 'action',
            id: entry.id,
            label: entry.label,
            disabled: entry.disabled,
            run: () => {
              if (entry.preset) onExport(entry.preset)
            },
          })),
        },
        {
          kind: 'action',
          id: 'export-project',
          label: 'Export project (.ktb)…',
          run: () => void exportProject(),
        },
        {
          kind: 'action',
          id: 'import-project',
          label: 'Import project (.ktb)…',
          run: () => void importProject(),
        },
        {
          kind: 'action',
          id: 'version-history',
          label: 'Version history',
          run: onVersionHistory,
        },
        {
          kind: 'action',
          id: 'lock-draft',
          label: 'Lock draft',
          // Opens the Versions tab, where a named draft is locked in place (non-modal).
          run: onVersionHistory,
        },
        { kind: 'separator', id: 'sep-file' },
        {
          kind: 'action',
          id: 'delete',
          label: 'Delete',
          run: () => {
            if (activeDocument) void deleteDocument(activeDocument.id)
          },
        },
        { kind: 'action', id: 'close', label: 'Close', run: closeDocument },
      ],
    },
    {
      id: 'edit',
      label: 'Edit',
      items: [
        {
          kind: 'action',
          id: 'add-section',
          label: 'Add section',
          run: () => addSection(activeSectionId ?? undefined),
        },
        {
          kind: 'action',
          id: 'remove-section',
          label: 'Remove section',
          run: () => {
            if (activeSectionId) removeSection(activeSectionId)
          },
          disabled: activeSectionId === null,
        },
        { kind: 'separator', id: 'sep-edit' },
        { kind: 'action', id: 'find-replace', label: 'Find and replace', run: onFindReplace },
      ],
    },
    {
      id: 'view',
      label: 'View',
      items: [
        {
          kind: 'action',
          id: 'show-binder',
          label: 'Show binder',
          run: onToggleBinder,
          checked: showBinder,
        },
        {
          kind: 'action',
          id: 'show-properties',
          label: 'Show properties',
          run: onToggleProperties,
          checked: showProperties,
        },
        { kind: 'separator', id: 'sep-view' },
        { kind: 'action', id: 'default-layout', label: 'Default layout', run: onDefaultLayout },
        {
          kind: 'action',
          id: 'focus-layout',
          label: 'Focus (hide panels)',
          run: onFocusLayout,
        },
        {
          kind: 'action',
          id: 'save-layout',
          label: 'Save current layout',
          run: onSaveLayout,
        },
        {
          kind: 'action',
          id: 'restore-layout',
          label: 'Restore saved layout',
          run: onRestoreLayout,
          disabled: !hasSavedLayout,
        },
      ],
    },
    {
      id: 'tools',
      label: 'Tools',
      items: [{ kind: 'action', id: 'review', label: 'Review writing', run: onReview }],
    },
  ]

  const menuById = (id: string): TopMenu | undefined => menus.find((m) => m.id === id)
  const adjacentTop = (id: string, dir: 1 | -1): string => {
    const i = menus.findIndex((m) => m.id === id)
    const n = (i + dir + menus.length) % menus.length
    return menus[n]?.id ?? id
  }

  // The ordered keys of the focusable (non-separator, enabled) items at a level.
  const levelKeys = (topId: string, subId?: string): string[] => {
    const menu = menuById(topId)
    if (!menu) return []
    if (subId) {
      const sub = menu.items.find(
        (it): it is SubmenuItem => it.kind === 'submenu' && it.id === subId,
      )
      if (!sub) return []
      return sub.items.filter((it) => !it.disabled).map((it) => `${topId}/${subId}/${it.id}`)
    }
    return menu.items
      .filter((it) => it.kind !== 'separator' && !it.disabled)
      .map((it) => `${topId}/${it.id}`)
  }

  const close = () => {
    setOpenTop(null)
    setOpenSub(null)
  }

  const openTopMenu = (id: string, toLast = false) => {
    const keys = levelKeys(id)
    setOpenTop(id)
    setOpenSub(null)
    setTabStop(id)
    requestFocus(toLast ? (keys[keys.length - 1] ?? null) : (keys[0] ?? null))
  }

  const openSubmenu = (topId: string, subId: string, focusFirst = true) => {
    setOpenSub(subId)
    if (focusFirst) requestFocus(levelKeys(topId, subId)[0] ?? null)
  }

  const activate = (topId: string, item: ActionItem) => {
    if (item.disabled) return
    close()
    // Return focus to the menu bar before running — actions that move focus on
    // purpose (Rename → the title field) then land in the right place.
    topRefs.current.get(topId)?.focus()
    item.run()
  }

  const moveWithin = (
    topId: string,
    subId: string | undefined,
    currentKey: string,
    dir: 1 | -1,
  ) => {
    const keys = levelKeys(topId, subId)
    if (keys.length === 0) return
    const i = keys.indexOf(currentKey)
    const n = i === -1 ? 0 : (i + dir + keys.length) % keys.length
    const key = keys[n]
    if (key) itemRefs.current.get(key)?.focus()
  }

  const moveEdge = (topId: string, subId: string | undefined, edge: 'first' | 'last') => {
    const keys = levelKeys(topId, subId)
    const key = edge === 'first' ? keys[0] : keys[keys.length - 1]
    if (key) itemRefs.current.get(key)?.focus()
  }

  const onTopKeyDown = (topId: string, e: ReactKeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case 'ArrowDown':
      case 'Enter':
      case ' ':
        e.preventDefault()
        openTopMenu(topId)
        break
      case 'ArrowUp':
        e.preventDefault()
        openTopMenu(topId, true)
        break
      case 'ArrowRight':
      case 'ArrowLeft': {
        e.preventDefault()
        const next = adjacentTop(topId, e.key === 'ArrowRight' ? 1 : -1)
        if (openTop !== null) {
          openTopMenu(next)
        } else {
          setTabStop(next)
          topRefs.current.get(next)?.focus()
        }
        break
      }
      case 'Escape':
        if (openTop !== null) {
          e.preventDefault()
          close()
        }
        break
      default:
        break
    }
  }

  const onItemKeyDown = (
    ctx: { topId: string; subId?: string; item: ActionItem | SubmenuItem },
    e: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    const { topId, subId, item } = ctx
    const currentKey = subId ? `${topId}/${subId}/${item.id}` : `${topId}/${item.id}`
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        moveWithin(topId, subId, currentKey, 1)
        break
      case 'ArrowUp':
        e.preventDefault()
        moveWithin(topId, subId, currentKey, -1)
        break
      case 'Home':
        e.preventDefault()
        moveEdge(topId, subId, 'first')
        break
      case 'End':
        e.preventDefault()
        moveEdge(topId, subId, 'last')
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (item.kind === 'submenu') openSubmenu(topId, item.id)
        else activate(topId, item)
        break
      case 'Escape':
        e.preventDefault()
        if (subId) {
          setOpenSub(null)
          requestFocus(`${topId}/${subId}`)
        } else {
          close()
          topRefs.current.get(topId)?.focus()
        }
        break
      case 'ArrowRight':
        e.preventDefault()
        if (!subId && item.kind === 'submenu') openSubmenu(topId, item.id)
        else openTopMenu(adjacentTop(topId, 1))
        break
      case 'ArrowLeft':
        e.preventDefault()
        if (subId) {
          setOpenSub(null)
          requestFocus(`${topId}/${subId}`)
        } else {
          openTopMenu(adjacentTop(topId, -1))
        }
        break
      default:
        break
    }
  }

  // Click-outside closes (the familiar dismissal). Only listens while open.
  useEffect(() => {
    if (openTop === null) return
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenTop(null)
        setOpenSub(null)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [openTop])

  // Tabbing out of the whole menu bar closes it too.
  const onRootBlur = (e: ReactFocusEvent<HTMLDivElement>) => {
    if (rootRef.current && !rootRef.current.contains(e.relatedTarget)) close()
  }

  const renderAction = (topId: string, subId: string | undefined, item: ActionItem) => {
    const key = subId ? `${topId}/${subId}/${item.id}` : `${topId}/${item.id}`
    const checkable = item.checked !== undefined
    return (
      <button
        key={item.id}
        type="button"
        role={checkable ? 'menuitemcheckbox' : 'menuitem'}
        aria-checked={checkable ? item.checked : undefined}
        className="ed-menu-item"
        tabIndex={-1}
        disabled={item.disabled}
        ref={(el) => {
          itemRefs.current.set(key, el)
        }}
        onClick={() => activate(topId, item)}
        onKeyDown={(e) => onItemKeyDown({ topId, subId, item }, e)}
        onMouseEnter={() => {
          if (!subId) setOpenSub(null)
        }}
      >
        {checkable ? (
          <span className="ed-menu-check" aria-hidden="true">
            {item.checked ? '✓' : ''}
          </span>
        ) : null}
        <span className="ed-menu-label">{item.label}</span>
      </button>
    )
  }

  const renderSubmenu = (topId: string, item: SubmenuItem) => {
    const key = `${topId}/${item.id}`
    const isOpen = openSub === item.id
    return (
      <div
        key={item.id}
        className="ed-submenu"
        onMouseEnter={() => openSubmenu(topId, item.id, false)}
      >
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          className={cn('ed-menu-item', 'has-sub', isOpen && 'is-open')}
          tabIndex={-1}
          disabled={item.disabled}
          ref={(el) => {
            itemRefs.current.set(key, el)
          }}
          onClick={() => openSubmenu(topId, item.id)}
          onKeyDown={(e) => onItemKeyDown({ topId, item }, e)}
        >
          <span className="ed-menu-label">{item.label}</span>
          <span className="ed-menu-arrow" aria-hidden="true">
            ▸
          </span>
        </button>
        {isOpen ? (
          <div className="ed-menu-drop ed-menu-flyout" role="menu" aria-label={item.label}>
            {item.items.map((sub) => renderAction(topId, item.id, sub))}
          </div>
        ) : null}
      </div>
    )
  }

  const renderItem = (topId: string, item: MenuItem): ReactElement => {
    switch (item.kind) {
      case 'separator':
        return <div key={item.id} className="ed-menu-sep" role="separator" />
      case 'submenu':
        return renderSubmenu(topId, item)
      case 'action':
        return renderAction(topId, undefined, item)
    }
  }

  return (
    <div
      ref={rootRef}
      className="ed-menubar"
      role="menubar"
      aria-label="Editor menu"
      onBlur={onRootBlur}
    >
      {menus.map((menu) => {
        const isOpen = openTop === menu.id
        return (
          <div key={menu.id} className="ed-menu">
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              className={cn('ed-menu-top', isOpen && 'is-open')}
              tabIndex={menu.id === tabStop ? 0 : -1}
              ref={(el) => {
                topRefs.current.set(menu.id, el)
              }}
              onFocus={() => setTabStop(menu.id)}
              onClick={() => {
                if (isOpen) close()
                else {
                  setOpenTop(menu.id)
                  setOpenSub(null)
                  setTabStop(menu.id)
                }
              }}
              onMouseEnter={() => {
                if (openTop !== null && openTop !== menu.id) {
                  setOpenTop(menu.id)
                  setOpenSub(null)
                }
              }}
              onKeyDown={(e) => onTopKeyDown(menu.id, e)}
            >
              {menu.label}
            </button>
            {isOpen ? (
              <div className="ed-menu-drop" role="menu" aria-label={menu.label}>
                {menu.items.map((item) => renderItem(menu.id, item))}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
