# Surface brief 003 — Projects in the library (ADR 0012 step 1)

**Pro analog:** Lightroom catalog / Scrivener project list / Finder folders — one level of grouping above documents, never nesting.

**Home (ADR 0013):** the Library page only (a project is the container the editor lives inside — never a panel in the editor). A project switcher/grouping on the library; File menu gains New project / Rename project where applicable. `.ktb` export/import already carries a project.

**Interaction grammar:** the library groups documents by project with a plain header row per project (name · doc count); a default project ("Writing") holds everything from before, migrated losslessly and invisibly; New project from the File menu (and a + affordance near the group headers); rename inline like document rename; moving a document = a "Move to ▸" action on the document row's overflow (or drag later — not this round); deleting a project only when empty (no cascade deletes — nothing is lost, ever).

**Primitives reused:** library row/card classes, inline rename pattern, provider notice, command registry, IndexedDB persistence port (a projects store sibling to documents), the existing `.ktb` Project core (ADR 0012).

**Complement (ADR 0008):** grouping ships with lossless default-project migration in the same commit (grouping without migration strands old docs; migration without grouping is invisible).

**Visible labels:** "Project", "New project", "Move to". Never rendered: store keys, migration terms.

**Zero-state:** one project ("Writing") → the library looks EXACTLY as today (no group header chrome when only the default project exists and it is unnamed/default). Projects appear as chrome only once a second project exists.
