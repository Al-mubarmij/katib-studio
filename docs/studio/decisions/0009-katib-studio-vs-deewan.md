# 0009 — Names: "Katib Studio" (writing) vs "Deewan" (YouTube intelligence); split by capability

**Status:** Accepted (2026-08-12, owner). Refines ADR 0001.

## Context
The general writing tool and the show/analytics tool needed clear names and a cleaner boundary. ADR 0001 split them but over-assigned features to "show-only" — many old-Deewan features (production handoff, quote cards, translation, register/tone, "said-before" search) actually adapt to a general writing studio. The owner clarified the names and the boundary.

## Decision
- The writing tool is **Katib Studio** (كاتب, "writer") — the multi-format **writing + craft + production-handoff** studio. Continues the earlier "Katib" script-studio lineage.
- **Deewan** is the **YouTube-intelligence** tool — analytics, audience/comment insight, packaging performance, view velocity, peer radar, prediction, AI recommendations for a show. Its own app (`apps/deewan`, formerly referred to as `apps/show`).
- **The boundary is by CAPABILITY, not origin:**
  - **Katib Studio** gets: writing; craft instruments; the **production handoff** (quote cards with attribution + image, shot/asset & B-roll lists, pronunciation guides, captions/subtitles, chapters, reel/clip specs, on-screen-text/graphics callouts, teleprompter formatting); **translation/localization** (transcript translation, subtitle/dubbing-script generation, register adaptation); a general **"have I written this before" concordance**; the anchor model; register/tone tools generalized.
  - **Deewan** gets: view analytics, audience-comment intelligence, packaging *performance*, velocity, peer radar, prediction — the "how did the audience receive it" half.

## Consequences
- ADR 0001's "the show is a separate project" still holds; this names it (**Deewan**) and fixes the boundary.
- **Many features I'd labeled "show-only" are re-homed into Katib Studio** (an adaptable-features audit is running).
- Docs: "Studio" now means **Katib Studio**; identities update over time (CHARTER first).
- A new capability area — **the production handoff / "production packet"** — enters the roadmap (being researched now).
