# 0001 — Studio is the writing tool; the Deewan show becomes a separate project later

**Status:** Accepted (2026-08-12, owner)

## Context
The project drifted between two products: a general multi-format **writing studio** and the owner's Sudanese **video-essay show tool** (real backend: claims, audience passes, dialect/register tools). The 2026-08-12 audit found the studio pivot dropped the show's real working backend and silently contradicted the earlier binding ruling *"analytics is the point of the system"* with no bridging decision.

## Decision
Split them cleanly:
- **The Studio** (this `docs/studio/` corpus) is the **writing tool**, general and multi-format. Built now.
- **The Deewan / Show tool** is a **separate, personalized project, built later** — analytics + AI recommendations for the owner's show, **explicitly not a writing surface**. Its existing backend + design docs (the "Deewan / Show" corpus) are kept intact and untouched.
- They **share a core** via the monorepo (ADR 0002), so the split is a package boundary, not a rewrite.

This reconciles the old *"analytics is the point"* ruling: analytics is the point **of the show tool**, and is out of scope **for the studio** — no contradiction once the two are separate products.

_2026-09-11: **ADR 0009 owns the fact "Deewan is a separate product."** This ADR made the split; ADR 0009 refined it, named the two products, and drew the boundary by capability rather than by origin, which is the form the split is used in. CLAUDE.md, HANDOFF and the Charter cite ADR 0009. Cite ADR 0009 for the boundary and this ADR for why the split happened (ADR 0221 rule 1: one fact, one home)._


## Consequences
- The studio does not carry analytics/audience dashboards (Charter scope).
- The show's real backend is not thrown away — it waits, versioned, for `apps/show`.
- Show-specific assets (concordance, dialect passes, claims, Arabic integrity) are salvaged as **reference** and land in the show project, or as an optional pack, by ROI — not forced into the studio's first slices.
