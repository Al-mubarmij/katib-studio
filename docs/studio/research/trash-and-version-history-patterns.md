# Trash, version history, and diff view — grounding for Cuts, Versions, and the comparison lens

**Date checked: 2026-08-22.**

**The question.** P11 needs real precedents for three related "nothing is lost, here is
what changed" surfaces: `CutsTab.tsx` (a searchable tray of removed sections and removed
takes, each restorable), `VersionsTab.tsx` (a save-history GRAPH with named milestones
and branches), and `VersionComparisonLens.tsx` (a two-version diff, additions/deletions
marked inline).

---

## Part A — the cut tray (CutsTab)

- **Notion — Trash.** Trash lives at the bottom of the sidebar; opening it lets a writer
  **search** for a specific deleted page, and each entry offers a **Restore page**
  action. Deleted pages remain searchable and restorable for a retention window (30 days
  on most plans). — [Delete & restore content in
  Notion](https://www.notion.com/help/duplicate-delete-and-restore-content), Notion Help
  Center. Checked 2026-08-22: **confirmed** — a flat, searchable, restorable list of
  removed items, reachable from the app's own navigation, is real shipped behaviour and
  matches CutsTab's shape closely: a flat search field filtering title/preview, a Restore
  button per row.
- **Verdict:** CutsTab.tsx's form is grounded. Its second group (removed TAKES, filed
  beside removed sections in the same tray "so it can be searched by its words and
  restored... nothing is lost, one place to look") is this studio's own extension —
  Notion's Trash holds one kind of object (pages); folding a second, different-shaped
  object (alternate section drafts) into the same tray has no direct external precedent,
  but the underlying principle (one place to look for everything reversible) is not
  invented taste, it is the same "nothing is lost" idea Notion's own Trash exists to
  serve, applied to a second object type the studio itself defines (`Take`). Cite this
  entry; the takes-in-the-same-tray decision is a legitimate, disclosed generalization,
  not composition from nothing.

## Part B — the version graph (VersionsTab)

- **Google Docs — Version History.** A writer can **name a version** ("Name this
  version," up to 40 named versions per document) and **restore** an older version with
  one action ("Restore this version"). — [Find what's changed in a
  file](https://support.google.com/docs/answer/190843), Google Docs Editors Help.
  Checked 2026-08-22: **confirmed** for the naming/restore half of VersionsTab's own
  described behaviour ("shown as the version GRAPH... as in Google Docs" — restore a past
  save, name a milestone with "Lock draft"). Docs' own history is explicitly **LINEAR**;
  the search results found no branching feature in Docs (a live Figma feature request
  thread asking for exactly this — "include branch names in version history" — is itself
  evidence no shipped writing tool does this yet).
- **Git commit graphs.** Branching-on-restore ("saving after restoring an older version
  starts a new branch off that node") is the standard shape of a **version-control commit
  graph** — every branch/merge visualization tool (`git log --graph`, GitKraken, VS
  Code's Git Graph extension) draws exactly this: a node per save, children indented
  under the parent they diverged from. GitHub Desktop notably does NOT ship a built-in
  graph view (a tracked, still-open feature request — [Git tree diagram · Issue
  #18390](https://github.com/desktop/desktop/issues/18390), desktop/desktop), showing the
  convention is real in the tooling category (developer version control) without being
  universal even there.
- **Verdict:** VersionsTab.tsx is a **real synthesis of two independently-attested
  conventions**, not an invented form — Google Docs' naming/restore semantics (source
  above) plus a Git-style branch-on-diverge graph (source above) — but no single SHIPPED
  tool combines both in one surface the way VersionsTab does. This is worth a light
  owner look before the file moves to the census (per the guard's own stated limit: the
  guard proves a real precedent exists for each ingredient, not that the combination has
  been seen assembled exactly this way) — flag, don't block.

## Part C — the diff view (VersionComparisonLens)

- **GitHub's unified diff view.** Removed lines are prefixed `-` and shown in red; added
  lines are prefixed `+` and shown in green; unchanged lines carry no prefix. A red line
  immediately followed by a green line reads as an edit (old removed, new added). —
  general GitHub diff documentation, corroborated across multiple current guides
  (RapidDevelopers' "View Commit Diffs in GitHub," Medium's "A User's Guide to
  Understanding GitHub's Git Diff"). Checked 2026-08-22.
- **The underlying semantic markup.** `<ins>` (inserted text) and `<del>` (deleted text)
  are the HTML Living Standard's own elements for exactly this — VersionComparisonLens
  already uses `<ins className="ed-version-compare-addition">` /
  `<del className="ed-version-compare-deletion">`, the standard's own vocabulary, not an
  invented pair of classes.
- **Verdict:** **confirmed, strong, low-risk match.** The component's existing choice of
  semantic `<ins>`/`<del>` plus addition/deletion styling already follows the real, named
  convention every diff viewer (GitHub, GitLab, Word's Track Changes rendering, Google
  Docs' "Compare documents") converges on. Needs only the formal citation.

## Verdict summary

CutsTab and VersionComparisonLens are solidly grounded (cite this entry). VersionsTab's
two ingredients are each real but their combination is a studio-original synthesis —
flagged for a light owner look, not a reshape.
