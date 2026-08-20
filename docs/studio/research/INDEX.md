# Research corpus — verified conventions, kept so they are never re-searched

_The rule (CLAUDE.md, Working rules): before ANY web research, read this index and reuse what is already verified here; search the web only for what the corpus lacks or for a detail a decision genuinely hinges on; and write new findings back as a corpus entry — with the date checked — in the same commit as the work they informed. A convention that lives only in one session's chat is lost by default; that is why this directory exists._

_An entry states the convention, the named sources, the date checked, and an honest verdict (confirmed / refuted / mixed). Conventions drift slowly — a dated entry stays useful for a long time; re-verify only the detail a new decision actually turns on, and add the new date rather than erasing the old one._

## Corpus entries

- [Toolbars and formatting controls](toolbars-and-formatting-controls.md) — what Word/Docs/Pages actually put in a formatting toolbar and in what order (it is Docs' order this studio follows, not an industry core); split buttons; the floating bar; right-click formatting. Checked 2026-08-20.
- [Icon systems](icon-systems.md) — B/I/U letterform icons and who localizes them; how published icon sets take their size (size prop, pixel defaults); the 300×150 unsized-SVG trap. Checked 2026-08-20.
- [Disabled controls](disabled-controls.md) — aria-disabled versus the disabled attribute; who keeps greyed controls focusable and why; the tooltip-on-disabled disagreement (Fluent for, Carbon against). Checked 2026-08-20.
- [Keyboard and popover contracts](keyboard-and-popover-contracts.md) — the APG Toolbar keyboard pattern in full; menu/popover dismissal (Escape, focus return, outside click); what has no published source and is this studio's own extension. Checked 2026-08-20.
- [RTL and localization](rtl-and-localization.md) — UI mirrors with the display language, never with the content's direction (Microsoft, Google, Material all agree). Checked 2026-08-20.
- [View switchers and window chrome](view-switchers-and-window-chrome.md) — where real tools put view/mode switchers; the scope rule that survived scrutiny (the switcher's home matches the scope of what it switches). Checked 2026-08-20.

## Research that predates this corpus (lives elsewhere; listed so it is not re-bought)

- `../reference/menus-terminology-research-2026-08-17.md` — menu-bar structure and writer-facing terminology, measured against macOS HIG, Word, Docs, Scrivener, Final Draft, Ulysses, Premiere, Final Cut. Used by ADR 0033 §4.
- `../reference/ui-craft-audit-2026-08-12.md` — the pro-studio bar audit and its rules.
- ADR 0045 — docked-panel depth measured across ten published systems (VS Code, IntelliJ, Primer, Zed, Fluent 2, Material 3, Spectrum, Carbon, Atlassian); the flat-tone-step + seam convention, with the mockup at `../reference/panel-depth-mockup-2026-08-19.html`.
- ADR 0024 — YouTube packaging limits and what is hard fact versus estimate, with each source named in pack data.
- ADR 0026 — the brief's four fields and the trade names they carry (single-minded proposition, target audience, call to action, angle).
- ADR 0027 — what "Publish/Package/Compile/Hand off" each mean across Obsidian, Notion, Docs, Ulysses, InDesign, Scrivener.
- `../reference/production-run-2026-08-18-review/FIX-PHASES.md` — each fix phase's own cited research base (F5's toolbar base, F6's navigation base, the lens-row placement measurements).
