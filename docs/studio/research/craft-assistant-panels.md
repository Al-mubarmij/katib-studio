# Craft-assistant panels — grounding for the Craft drawer's Method / Ideate / Memory split

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (CraftTab). Sudowrite's Brainstorm/Story Bible as a partial match; the Memory sub-tab flagged as under-grounded. Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** `CraftTab.tsx` is a three-tab drawer — Method (structure templates),
Ideate (idea prompts), Memory (saved lines with gentle resurfacing) — filling the right
dock's third, budget-capped slot. No precedent was named in the file's own header. This
entry looks for a real shipped writing tool with a comparably-shaped, tabbed
craft/brainstorming assistant.

---

- **Sudowrite.** A real, shipped novel-writing tool that ships exactly this FAMILY of
  panel: **Brainstorm** ("a powerhouse for ideas that can generate character names, plot
  points, world-building details, dialogue, and more") and **Story Bible** ("lets you
  build a long-form narrative from just the seed of an idea, guiding you through the
  various stages of writing a novel, from synopsis to outline to fully-realized scenes";
  its own "Braindump" section holds unstructured ideas that get expanded into a
  developed outline). — [What is Story
  Bible](https://docs.sudowrite.com/using-sudowrite/1ow1qkGqof9rtcyGnrWUBS/what-is-story-bible/jmWepHcQdJetNrE991fjJC)
  and [What is
  Sudowrite](https://docs.sudowrite.com/getting-started/dQph1snuwbfMWG9wRjsNug/what-is-sudowrite/iwppfTjfffZTFaa7eBzJoQ),
  Sudowrite Documentation. Checked 2026-08-22.
- **Mapping onto the studio's three tabs:**
  - **Ideate ≈ Sudowrite's Brainstorm** — a **strong, direct match** (idea-generation
    panel, pull-only, separate from the manuscript).
  - **Method ≈ Sudowrite's Story Bible's structure/outline half** — a **partial match**:
    Story Bible drives generation from structure, where the studio's Method tab is
    explicitly named-and-credited structure TEMPLATES with no generation at all (ADR
    0004's IP line forbids the studio from writing prose for the writer). The shapes
    (a tab holding named structural methods) line up; the mechanism (browse/apply a
    template vs. AI-guided generation) differs, which is a stated studio design choice
    (Craft is "optional, pull-only and post-hoc," never generative), not a gap in the
    precedent search.
  - **Memory ≈ Sudowrite Story Bible's Braindump/saved-details persistence** — the
    **weakest match** of the three: Braindump persists unstructured IDEAS toward one
    output (an outline), while the studio's Memory is a running library of the writer's
    own SAVED LINES with "gentle resurfacing" (no badge, no unread count, never a task).
    No tool surveyed ships a dedicated "saved lines, resurfaced without pressure" panel;
    this is the studio's own honest addition, closest in SPIRIT to a bookmarks/favorites
    list (a well-worn UI object in general) but not to any writing-craft tool
    specifically.
- **Verdict: MIXED.** The overall shape (a tabbed, pull-only writing-assistance drawer,
  separate from the manuscript) is real and attested (Sudowrite). Two of three tabs
  (Ideate, and Method's container shape) map onto it reasonably; the third (Memory) has
  no direct tool precedent and is this studio's own extension — not composed from
  nothing (a "saved items, resurfaced gently" idea is a real, common UI pattern
  elsewhere: e.g. read-later/bookmark apps), but not verified against a CRAFT tool
  specifically. **Flag Memory's own visual form for a build-brief check** against a
  bookmarks/favorites-list precedent (e.g. Safari Reading List, Pocket) before it ships,
  rather than treating the whole drawer as fully precedented by Sudowrite alone.
