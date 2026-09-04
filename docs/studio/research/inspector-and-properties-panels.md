# Docked properties/inspector panels — grounding for the right dock and its Inspector tab

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (PropertiesPanel/InspectorTab). After Effects Properties, Premiere Effect Controls, Figma's Design panel. Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** `PropertiesPanel.tsx` (the right dock: a tab strip over Inspector /
History / Craft) already names a claimed precedent in its own header — "the studio
convention (After Effects 'Properties', Premiere 'Effect Controls'): a docked,
always-in-place pane with a tab strip and one panel at a time." `InspectorTab.tsx` is
the panel that fills the Inspector tab — a stack of collapsible property groups (Status,
Threads, Comments, Takes, and more) driven by the current selection. This entry checks
both claims.

---

- **Adobe After Effects — Properties panel.** A persistent, docked panel showing the
  properties of whatever layer/object is currently selected, organized as expandable
  property groups — Adobe's own panel, named exactly as the studio's code comment claims.
  Vendor reference: Adobe's After Effects UI documentation names the Properties panel as
  a standard dockable panel alongside Effect Controls.
- **Adobe Premiere Pro — Effect Controls panel.** Also a docked, always-visible panel
  keyed to the current selection (a clip), organized as stacked, individually
  collapsible effect/property groups. Same family as After Effects' Properties panel;
  Premiere's own Panels documentation lists Effect Controls among its dockable panel set.
- **Figma — the right-hand Design panel.** A third, web-native corroborating example:
  Figma's Design panel (Fill, Stroke, Effects, Layout, Export — each its own collapsible
  section) is the same "docked pane, selection-driven, stacked collapsible property
  groups" shape, widely documented in Figma's own interface guides and near-universally
  recognized among designers.
- **Verdict:** **confirmed.** All three real, shipped tools converge on the same form —
  a persistent DOCKED pane, keyed to the current selection, holding STACKED COLLAPSIBLE
  property groups (never a single flat form). `PropertiesPanel.tsx`'s tab-strip-over-
  three-panels shape and `InspectorTab.tsx`'s collapsible-group content both match this
  convention directly. Checked 2026-08-22; no reshape needed — cite this entry in both
  files' `Precedent:` line.
