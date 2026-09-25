import { useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { cn } from '@katib/ui'

/**
 * The studio's tab strip — ONE implementation, shared by every tabbed container in
 * the workspace (ADR 0013: the left Navigator, the right Properties dock, the bottom
 * Shelf). Before this, the tablist markup, the WAI-ARIA wiring and the arrow-key
 * navigation lived inside the Properties panel; a second tabbed container would have
 * meant a second copy that drifts. One strip, three users.
 *
 * Each container passes its own name: it labels the strip for a screen reader AND
 * namespaces the tab/panel ids, so three strips on one screen never collide.
 */

/** One tab: a stable id and the plain label the writer reads. */
export interface TabSpec<T extends string> {
  id: T
  label: string
}

const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** The tab BUTTON's id — what its panel points back at with aria-labelledby. */
export const tabButtonId = (container: string, tab: string): string =>
  `ed-tab-${slug(container)}-${tab}`

/** The tab PANEL's id — what the tab points at with aria-controls. */
export const tabPanelId = (container: string, tab: string): string =>
  `ed-tabpanel-${slug(container)}-${tab}`

interface TabStripProps<T extends string> {
  /** The container this strip belongs to ('Navigator'). Names it, and namespaces ids. */
  container: string
  tabs: readonly TabSpec<T>[]
  active: T
  onChange: (tab: T) => void
}

export function TabStrip<T extends string>({
  container,
  tabs,
  active,
  onChange,
}: TabStripProps<T>) {
  const tabRefs = useRef(new Map<T, HTMLButtonElement | null>())

  // Arrow-key tab navigation with automatic activation (WAI-ARIA tabs pattern):
  // Left/Right cycle, Home/End jump; moving focus selects the tab.
  const onTabKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const i = tabs.findIndex((t) => t.id === active)
    let next = i
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (i + 1) % tabs.length
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (i - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = tabs.length - 1
        break
      default:
        return
    }
    e.preventDefault()
    const target = tabs[next]
    if (!target) return
    onChange(target.id)
    tabRefs.current.get(target.id)?.focus()
  }

  return (
    <div className="ed-tabs" role="tablist" aria-label={container}>
      {tabs.map((t, index) => {
        const selected = t.id === active
        // A strip showing something that is not one of its tabs (the Properties dock's
        // Version history) still needs one tab the keyboard can reach: the first.
        const reachable = selected || (index === 0 && !tabs.some((tab) => tab.id === active))
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={tabButtonId(container, t.id)}
            aria-selected={selected}
            aria-controls={tabPanelId(container, t.id)}
            tabIndex={reachable ? 0 : -1}
            className={cn('ed-tab', selected && 'is-active')}
            ref={(el) => {
              tabRefs.current.set(t.id, el)
            }}
            onClick={() => onChange(t.id)}
            onKeyDown={onTabKeyDown}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

interface TabPanelProps {
  /** The same container name the strip was given — that is what pairs the two. */
  container: string
  active: string
  /**
   * The content brings its own padding and scrolling (the binder does). The panel
   * then just holds the space, so there is never a scrollbar inside a scrollbar.
   */
  flush?: boolean
  children: ReactNode
}

export function TabPanel({ container, active, flush = false, children }: TabPanelProps) {
  return (
    <div
      className={cn('ed-tabpanel', flush && 'is-flush')}
      role="tabpanel"
      id={tabPanelId(container, active)}
      aria-labelledby={tabButtonId(container, active)}
      tabIndex={0}
    >
      {children}
    </div>
  )
}
