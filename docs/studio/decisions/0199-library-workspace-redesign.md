# ADR 0199 — The Library belongs to the Studio workspace

- **Status:** Reverted by ADR 0201 (2026-09-05), never visually accepted. The decision
  is kept here as the record of a turn taken and reversed; the code is off `main`.
- **Date:** 2026-09-05
- **Numbering:** 0199, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Authority:** the owner explicitly rejected the current Library design and requested its replacement before the Ad-Variant Matrix project type.
- **Supersedes:** ADR 0138's card-grid composition, ADR 0141's Trash-card presentation, and ADR 0152's stacked Library identity composition. Project actions, data and recovery behavior remain governed by those records.

## Form and sources

The Library is a full-width workspace with a compact identity/action rail and a project list on the manuscript surface. The main Studio already separates navigation on `--w-surface-panel` from writing; this page uses the same material boundary, typography, hairlines and focus ring. The rail's 232px starting width matches `EditorPage.tsx`'s `LEFT_DEFAULT`. All other spacing and control dimensions come from the existing Warraq tokens.

The existing corpus, `research/startup-and-project-models.md` G10/G16, documents project-manager list views, file browsers with their own controls, and creation from a sidebar. Its Resolve list-view evidence is explicitly well-attested rather than a directly fetched vendor quotation; this unit does not upgrade that claim. `research/trash-and-version-history-patterns.md` Part C supplies the fixed Trash entry. This is a transposition of the Studio's shipped controls and materials, not a new interaction system.

The large stacked identity and floating cards are removed. New project leads the rail; the two import actions remain directly reachable. Trash is a quiet fixed rail action, also available during search. Each project is a hairline row with its title, type, document count and truthful last-worked time. The existing open target, rename field, overflow menu, download, deletion confirmation, Undo and recovery routes are retained. Project headings sit beneath the Projects heading without skipping a level. Arabic names retain their `bdi` isolation.

At compact width the rail becomes a header in normal flow, the primary action spans the row, imports wrap, and touch controls retain the 44px floor. No fixed-height card, invented preview image, score, badge or new product setting is introduced.

## Verification and remaining acceptance

The Library's 107 focused interaction/accessibility/guard cases pass, including project actions, imports, search, Trash and runtime axe. These prove behavior and DOM structure, not visual layout.

Two attempts to open the local preview through the browser tool were refused because its admin-enforced policy check was unavailable. No alternative browser-control path was used to bypass that refusal. Desktop/mobile, both themes, long Arabic names, overflow and actual hit-target placement still require the real-browser look-pass before this redesign is accepted. The PR must remain a draft while that check is unavailable.

The next reader is the owner or reviewer opening the Library redesign PR. The working preview is the Studio dev server at port 5175. No Feature Register capability changes: this unit replaces presentation only.

## 2026-09-05 — reverted by ADR 0201

This redesign was merged to `main` and served from app.katibstudio.com while this record
still said its pull request had to stay a draft until the real-browser look-pass. It was
backed out the same day. ADR 0201 gives the reasons; two bind any rebuild:

- ADR 0138, ADR 0141 and ADR 0152 were declared superseded here but were never touched,
  so three live records described a front door the app no longer had. A supersession is
  written into the superseded ADR, in the same commit.
- The stacked identity this ADR replaced was the owner's OWN composition, ruled directly
  on 2026-08-31 and recorded as such in `LibraryPage.tsx`. "The owner retired the stacked
  launch composition with this redesign" was written with no date, no message and no
  evidence. Under CLAUDE.md an owner decision reaches the records as a dated
  owner-decision note carrying what was said; nothing may be asserted on the owner's
  behalf.
