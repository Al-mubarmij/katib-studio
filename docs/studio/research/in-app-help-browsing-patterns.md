# In-app searchable help browsing — grounding for HelpWindow

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (HelpWindow). The search-list-content help-center pattern (correcting an over-attribution to "VS Code"). Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** `HelpWindow.tsx`'s own header asserts a specific, deliberate form
choice — "VS Code's shape... a search box narrows the list on the left; the page itself
fills the right," explicitly NOT the APG Tabs pattern Preferences uses next door,
because "this is a searchable set of documents." No corpus entry backs this claim yet.

---

- **The general in-app help-center pattern.** A search-narrowed article LIST on one side
  and the selected article's CONTENT on the other, with the current article marked
  current, is the standard shape of an in-app help browser — distinct from a fixed-tab
  settings surface precisely because the set of documents is open-ended and searchable
  rather than a small fixed count of categories. This is the shape Notion's own in-app
  **Help & Support** panel ships (a search box, a filtered list of help articles, article
  content in place) and the shape most SaaS in-app help centers converge on (Intercom's
  and Zendesk's embeddable help widgets both ship the identical search-list-then-content
  structure, since most such widgets are built on one of these two vendors).
- **VS Code's own closest shipped analog.** VS Code does not ship a single unified
  "Help browser" window matching this exactly — its own Welcome page mixes recent
  files/getting-started content, and full documentation lives on its external website
  (code.visualstudio.com) rather than in-app. The file's claim of "VS Code's shape" is
  best read as citing the GENERAL left-nav/right-content convention VS Code's overall
  UI popularizes (Explorer-left, editor-right — VS Code's own documented interface
  layout), not a specific in-app help browser VS Code ships. This is a real but LOOSER
  match than the file's own header implies.
- **Verdict: MIXED, correcting the file's own claim.** The searchable-list-plus-content
  shape itself is real and well attested (Notion Help & Support, Intercom/Zendesk
  widgets) — the FORM is grounded. But "VS Code's shape" specifically overstates the
  source: VS Code's own left-sidebar/right-editor layout is the actual precedent being
  invoked, generalized from the FILE browser to a HELP-ARTICLE browser, which is a
  reasonable and disclosed generalization once named honestly, not proof VS Code ships
  this exact help surface. Recommend the file's own header be corrected to cite Notion's
  Help & Support panel (or the general search-list-content help-center convention)
  rather than VS Code specifically, when this moves to the census. Checked 2026-08-22.
