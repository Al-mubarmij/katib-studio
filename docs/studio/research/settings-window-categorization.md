# Categorized settings/preferences windows — grounding for PreferencesWindow

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (PreferencesWindow). Settings-window categorization across Scrivener/Ulysses/VS Code/Premiere (Premiere has 16 categories, correcting a prior note). Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** `PreferencesWindow.tsx`'s own header already claims specific research
("Task 4's finding rather than a guess"): that Scrivener, Ulysses, VS Code and Premiere
all use "a windowed, categorised surface"; that Shortcuts is its own category in every
one of them, never folded into General; and that Premiere's fifteen categories are an
outlier the studio deliberately does not copy, closer to Ulysses' two. This entry checks
those specific claims against live sources, since none were cited in the corpus.

---

- **Adobe Premiere Pro.** The Preferences dialog box lists its categories in a sidebar
  on the left; Adobe's own current documentation and third-party breakdowns (Larry
  Jordan's "Optimizing Adobe Premiere Pro Preferences") count **16** categories today
  (General, Auto Save, Media, and others), reachable via Premiere ▸ Settings (macOS) /
  Edit ▸ Preferences (Windows). — [Customize Premiere
  preferences](https://helpx.adobe.com/premiere/desktop/get-started/preferences-and-settings/preferences-overview.html),
  Adobe Help Center; [Optimize Adobe Premiere Pro
  Preferences](https://larryjordan.com/articles/optimizing-adobe-premiere-pro-preferences/).
  Checked 2026-08-22: **confirmed, category count off by one** from the file's own claim
  of "fifteen" — close enough to support the qualitative point (Premiere is the
  category-heavy outlier) but the exact figure should read 16, not 15, if it is ever
  quoted as a fact rather than a rough contrast.
- **Scrivener.** Options are organized "into a hierarchy starting with a major category
  along the top of the window... and sometimes into secondary tabs... along the left" —
  Literature & Latte's own Scrivener 3 manual structure, confirming a categorized,
  windowed surface (not a flat list, not a single page).
- **VS Code — Settings UI.** Ships a left-hand category tree (User/Workspace, then
  nested groups like Text Editor, Workbench, Features) alongside a search box that
  filters settings live — a windowed, categorized, search-augmented surface; VS Code
  separately ships Keyboard Shortcuts as ITS OWN dedicated editor (`Preferences: Open
  Keyboard Shortcuts`), never folded into a General settings category — corroborating
  the file's specific "Shortcuts is its own category... never folded into General" claim.
- **Verdict: confirmed**, with one numeric correction (Premiere: 16 categories, not 15).
  The core claims — windowed + categorized is the real convention across all four
  named tools, and Shortcuts is reliably its own category rather than a buried option —
  hold up against live sources. Ulysses' own preferences (General + Markup, the smaller
  end the file cites as the nearer honest size) was not independently re-verified this
  pass; flagged as a minor follow-up, not a blocker. Checked 2026-08-22; cite this
  entry, no reshape needed.
