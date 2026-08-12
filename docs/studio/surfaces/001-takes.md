# Surface brief 001 — Takes (stacked alternates + comping)

_Per governing rule R-P1 (brief before code). Roadmap Phase 2: "Takes (stacked alternate lines) + comping — the next big one; wires the matcher core to persistence (the one-way-door step, ADR 0008/0011)."_

**Pro analog:** Logic Pro **take folders + quick-swipe comping** / Final Cut **Auditions (⌘Y)** — one object holds several recorded alternatives; exactly one is "live" in the piece; the others stay stacked under it; you flip through them in place and pick.

**Home:** an **Inspector group** ("Takes") on the selected section + a small inline count affordance on the section block (like FCP's audition badge). NOT a new dock tab (right dock is at budget; takes are a property of the selection).

**Interaction grammar:**
- `Insert ▸ Add take` (and the Takes group's "Add take" button): snapshots the section's current body as a new take and keeps editing the live one. Non-modal, instant.
- The Takes group lists takes (newest first, relative time, first-line preview). Clicking one makes it live (the body swaps); the previous live body is preserved as its own take. Nothing is ever lost — cutting a take moves it to the Cuts tray, never deletes.
- The section block shows a subtle `N takes` marker (chip in the section's hover tools row) when N > 1; clicking opens the Inspector on the Takes group.

**Primitives reused:** section block hover-tools row; Inspector card/group markup; Cuts tray for discarded takes; `@katib/core` `anchor.ts` block model + `matcher.ts` (exact → Dice → mint, `lost` list) for persistence.

**Complement (ADR 0008):** ships **with comping** (choose-the-live-one in place) and **with the re-anchoring matcher wired to persistence** — the one-way door. A lost anchor on save/open surfaces a **loud, never-silent** notice listing affected sections ("2 sections changed too much to match their saved takes — review"), never a modal, never silent re-pinning.

**Visible label:** "Takes" / "Add take" / "Use this take". Internal vocabulary that must never render: anchor, matcher, Dice, re-pin, comp/comping (UI says "use this take").

**Zero-state footprint:** a section with one take shows nothing anywhere (no chip, no group content beyond the Add take action in the Inspector). Closing the Inspector leaves no residue.

**Data model (one-way door, ADR 0011):** takes persist per document via block anchors (`anchor.ts`); on every save/open the matcher re-anchors takes to sections; matched → keep, minted → keep with new anchor, lost → routed to the loud notice + kept in the Cuts tray (nothing lost). Persistence lives behind the existing `DocumentRepository`/stores pattern (a `takesStore` sibling of versions/cuts stores).
