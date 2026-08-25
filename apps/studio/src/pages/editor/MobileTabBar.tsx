import type { ComponentType } from 'react'
import { LanesIcon, PanelLeftIcon, PanelRightIcon, PencilIcon } from '@/shared/icons'
import './mobileTabBar.css'

/**
 * The mobile bottom navigation bar — the studio's workspace areas (ADR 0013) presented as a
 * single-surface-at-a-time switch on a phone (ADR 0110 Phase 3). The Canvas and the project
 * views (Deliverables, Brief, Packaging…) SHARE the "Write" surface — the stage — which they
 * already do on desktop by swapping the same grid slot; Navigator, Inspector and Shelf are the
 * other three destinations. Four destinations, inside the 3–5 ceiling Apple and Material both
 * set for a bottom bar; Deliverables is reached THROUGH the Navigator into the stage, exactly
 * as Scrivener iOS opens a Binder item into its Editor.
 *
 * Precedent: a bottom navigation bar — research/mobile-app-shell-and-navigation.md (Apple's Tab
 * Bars "3-5 tabs", Material 3's Navigation bar "three to five destinations", Notion mobile's
 * four-tab bar). It is a `<nav>` of real `<button>`s — a navigation landmark carrying
 * aria-current — deliberately NOT a `role="tab"` tablist: a bottom nav switches top-level AREAS,
 * not panels within one view, so tab semantics would both mislead a screen reader and collide
 * with the studio's TabStrip (patterns.test.ts). Labels are mandatory, one word each (Material).
 * Icons are reused from the shared set and are provisional pending the owner's look-pass.
 */
export type MobileArea = 'stage' | 'navigator' | 'inspector' | 'shelf'

interface AreaDef {
  area: MobileArea
  label: string
  Icon: ComponentType<{ size?: number; className?: string }>
}

/** Order follows the reading flow: the writing surface first, then its instruments. */
const AREAS: readonly AreaDef[] = [
  { area: 'stage', label: 'Write', Icon: PencilIcon },
  { area: 'navigator', label: 'Navigator', Icon: PanelLeftIcon },
  { area: 'inspector', label: 'Inspector', Icon: PanelRightIcon },
  { area: 'shelf', label: 'Shelf', Icon: LanesIcon },
]

interface MobileTabBarProps {
  active: MobileArea
  onSelect: (area: MobileArea) => void
}

export function MobileTabBar({ active, onSelect }: MobileTabBarProps) {
  return (
    <nav className="mobile-tabbar" aria-label="Workspace areas">
      {AREAS.map(({ area, label, Icon }) => {
        const current = area === active
        return (
          <button
            key={area}
            type="button"
            className="mobile-tabbar__item"
            // A navigation landmark marks the current destination with aria-current, not the
            // aria-selected a tablist would use — this is a nav, not a tab strip.
            aria-current={current ? 'page' : undefined}
            onClick={() => onSelect(area)}
          >
            <Icon size={20} />
            <span className="mobile-tabbar__label">{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
