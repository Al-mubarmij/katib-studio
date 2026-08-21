# 0063 — The format badge is a qualifier, not structure

**Status:** Accepted (2026-08-21). Phase-1 owner decision A2e, built. Closes
**OPEN-QUESTIONS §A2e**.

**Relates to:** ADR 0049 §1 (removed the project-NAME root row on the same earned-row test;
this examines the level below it, which that pass never did) · ADR 0013 (one fact, one
home — the format's home is the Inspector's Document card) · ADR 0004 (a tree note is a
plain fact, never a verdict) · ADR 0037/0038 (the multi-document case the badge was built
for) · corpus `research/startup-and-project-models.md`, "Single-child groups and one-type
badges — checked 2026-08-21" (committed `20e1228`).

## Context

Looking at a **YouTube video** project — which holds exactly one Script (ADR 0029) — the
owner asked why the Navigator reads `Documents ▸ Script  Video script`: "these things act
as differentiators and there is nothing to differentiate them from." The row carries two
things the owner questioned: the intermediate **"Documents" group**, and the per-document
**"Video script" format badge** (the tree row's `note`).

The two halves resolve **differently**, and that difference is the answer (corpus, A2e):

- **A "Documents" GROUP is a structural CONTAINER.** Every surveyed tool shows a structural
  container whatever its child count — Scrivener's Draft ("cannot be deleted"), Resolve's
  Master bin, and even VS Code's `explorer.compactFolders`, the one tool that compacts
  single-child containers, compacts only folder→folder chains and **never** a container
  holding a real leaf. The "Documents" group's single child, the Script row, is a real
  destination (the way back to the manuscript), so it is a leaf-holding container: kept.
- **A "Video script" text badge is a QUALIFIER.** Its job is to tell siblings apart, and
  with no sibling of another format it tells nothing apart. Real tools show an item's TYPE
  as an ambient ICON (Scrivener, Obsidian, Ulysses) or an opt-in metadata COLUMN (Resolve's
  List view) — never a mandatory inline text qualifier appended to every row. Apple's
  sidebar guidance (omit unnecessary words; Mail drops "Messages" from every mailbox) and
  ADR 0049's own earned-row test (a mark earns its row by being a destination or by
  distinguishing siblings) both point the same way: the badge is neither in a one-format
  project.

## Decision

**Keep the "Documents" group always** (it is already how the model behaves — no change),
and **show a document's format badge only when the project spans more than one distinct
format.** The badge appears the moment a second format joins — a Short, Newsletter, Thread
or Article (ADR 0037/0038), the multi-document case it was built for — and is omitted when
every document is one format (the common one-Script case).

The rule is one line in `pushDocuments` (`projectTreeModel.ts`):
`showFormatNote = new Set(documents.map((d) => d.formatLabel)).size >= 2`, and the document
row's `note` is `showFormatNote ? doc.formatLabel : undefined`. Nothing else about the row
changes.

**The format is not lost — it just leaves the tree row.** It is still stated in the
Inspector's Document card (`Format: Video script`) and the status bar, which is its one home
(ADR 0013). The tree row was a redundant second printing of a fact that lives elsewhere.

**The "quiet persistent icon" alternative was not taken.** The corpus offered it as the
sourced form for an always-on type signal (Scrivener/Obsidian), but the owner chose the
conditional badge — the cleaner, evidence-primary option. If a persistent type signal is
ever wanted in the one-format case, the precedent supports an ICON, never a bold text
qualifier; that stays an open door, not this ADR's decision.

## Consequences

- A one-Script project's tree reads `Documents ▸ Script` — no redundant badge — which is
  exactly the owner's report resolved.
- The badge returns automatically the instant a second format is added, with no per-row
  bookkeeping (it is derived from the document set each render). Pinned by
  `projectTreeModel.test.ts` in both directions, and the AppShell integration test now
  asserts the open document's row carries no `.pt-note` in a one-format project.
- Fresh-tab verified: a new YouTube video project shows `Documents ▸ Script` with no format
  note, while the Inspector's Document card and the status bar still read "Video script."
- **Stated limit:** the badge flips on/off as formats are added or removed. The corpus
  named this (a flipping badge can feel less stable than a fixed rule) and offered the
  persistent-icon alternative; the owner accepted the flip. Recorded so it is a decision,
  not an oversight (ADR 0008).

**No `FR-U###` row moved** — hiding a redundant qualifier is not a capability.
