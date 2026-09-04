# Studio — Charter

_The north star. Changes rarely, and only by an ADR that supersedes a line here. Everything else in `studio/` serves this._

## What it is

**Katib Studio** — in Arabic **استديو الكاتب**, "the writer's studio" (كاتب, "writer"; ADR 0009, ADR 0150, ADR 0184) — a **general, multi-format creative writing studio** that takes a piece from raw material to finished across formats (long video, short, newsletter, social, article, and more), in English or Arabic. It must feel like software people already know how to use (Scrivener / Word / Final Cut conventions), not an AI demo.

Its distinctive bet is **the bridge from the writing to whatever the writing has to become**: the writer writes the piece, and the studio derives the package the next person needs from those same words, plus translation and localization for writers who work in more than one language. Deriving that package is a large part of what makes it a *studio*.

**Each project type has its own package, in its own terms.** The long-video type is the one built today, and its package is a video production's: quote and attribution cards, shot and asset lists, pronunciation guides, captions, chapters, reel specs, on-screen text. A newsletter's package is a newsletter's, an article's is an article's, and a copy deck's is a copy deck's. Naming and building each type's own package is the road (`../roadmap.md`); until a type has one, it borrows the long video's, which is the gap ADR 0154 measured, not the design. This paragraph and the one above it are set by ADR 0155.

## What it is not (scope boundary)

- **Not** Deewan. **Deewan** is a *separate* tool — **YouTube intelligence** (analytics, audience/comment insight, view velocity, peer radar, prediction) for a show (ADR 0009). The split is **by capability, not origin**: anything a *writer produces* (including for production) lives in Katib Studio; anything about *how the audience received it* lives in Deewan. They share a core via the monorepo (ADR 0002). (Many features once labeled "show-only" — quote cards, production handoff, translation, "said-before" search — are being reclaimed into Katib Studio.)
- **Not** personalized to one creator. General by design; the show is the dogfood niche, handled as a later, separate app.
- **Not** a research/fact-checking platform. It writes *from* material; it does not verify it (it may flag missing context / contradiction as an aid, never a verdict).

## Principles (each earned from evidence — see `../reference/audit-2026-08-12.md`)

1. **Follow established patterns; do not improvise.** Standard project structure (ADR 0002), standard interaction patterns, data/config-driven — never hardcoded values dressed as architecture.
2. **The Page is one continuous document.** You can always see and edit your whole piece as one scrollable page. Any "structure / beats" view is an *optional, derived* lens over that page — never a replacement, never the default fragment. (ADR 0003)
3. **Non-modal, always-present workspace.** No mode gates a capability. The selection-driven Inspector, the manuscript, and the panels are reachable from every layout. Defaults are strong, not mandatory; layouts are saveable, reversible. (ADR 0003)
4. **Direct manipulation by default.** Reversible manual moves (reorder, drag-and-drop) happen immediately with easy undo — no Accept/Reject ceremony. Preview/accept is reserved for AI-generated or meaning-changing operations. (ADR 0003, `DEV-D-031`)
5. **No fake metrics, no trademarked frameworks.** Status is a plainly-labeled value, not a decorative colored dot ("the labels lie"). No "Energy 4/5" sliders, no universal script score, no "Save the Cat"™ beat names — craft frameworks are optional, attributed, generically named. (ADR 0004)
6. **Craft & AI are optional, pull-only, post-hoc.** They are offered when reached for, never a wizard, never leading. AI augments; the writer decides; every suggestion stays inspectable, editable, rejectable, reversible.
7. **Arabic and English are equals: neither is the original, neither is the translation** (the owner's law of 2026-08-28; ADR 0183). Content is EN + AR with real bidi — plus Arabic integrity beyond basic bidi (exact-quote protection, per-show lexicon) when the show pack lands. The chrome is English **today** and the Arabic interface waits on the owner's word (ruling D11, 2026-08-30; `FR-U216`) — a sequence, not a hierarchy, which is what supersedes `DEV-D-028`'s "permanent".
8. **Nothing is lost.** Cuts, alternatives, and prior versions are recoverable, never destroyed.

## Anti-goals (verbatim from the owner's own charter; guard actively)

> No SaaS dashboard aesthetic, card maze, chat-first interface, forced stages, fake metrics, or decorative AI behavior.

## Build order (ADR 0005)

Universal software patterns first (create / open / edit-in-one-page / save / list / drag-reorder — on real persistence) → the **core domain** every format shares → format-specific and differentiator features **by ROI**. Usable-and-boring beats clever-and-broken.
