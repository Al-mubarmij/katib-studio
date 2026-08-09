# Deewan Reconstruction Plan

Produced 2026-07-25 by an evidence-first audit of this repository (a file export of
github.com/Al-mubarmij/deewan, `master` @ `de2acf5` per CONTINUE_NEXT.md; no `.git` present).
This plan **supersedes the roadmap sections** of the two prior planning documents
(`DEEWANEXECUTABLEPLAN.md`, `DEEWANADJACENTTERRITORY.md`, kept outside this repo) while
**confirming** their baseline description of the codebase — the adjudication is in 01 §8.
Nothing in `spec/`, `architecture/`, or `docs/` outside this directory was modified.

**Rev 2 (2026-07-25, owner corrections).** After the owner's second-round review the plan was
revised in place: the MVP slices were renamed **M0–M9** (replacing the draft's S0–S10) and
re-sequenced so every slice ends with something the owner can black-box test in the browser on
real data; two named journeys — **J1** "I have past data" and **J2** "I received research, I want
to write a new script" — were added to 03 and now anchor acceptance (10); **there is no demo
mode** — no fixtures anywhere in the product, the generator survives only inside the test suite;
**new surfaces ship English chrome** (existing Arabic untouched; content always Arabic); **no
transcription, ever** — the script is assumed to be what was said on air; and audience analytics
moved into the MVP core. Doc 11 maps what changed and why.

## Reading order

| # | Document | What it answers | Status |
|---|---|---|---|
| 00 | [Executive brief](00-EXECUTIVE-BRIEF.md) | Verdict, keep/kill summary, MVP in plain language, critical path, owner decisions | complete |
| 01 | [Evidence and gap audit](01-EVIDENCE-AND-GAP-AUDIT.md) | What is actually real vs fixture vs inert vs dead, with `file:line` + runtime evidence | complete |
| 02 | [Product model and principles](02-PRODUCT-MODEL-AND-PRINCIPLES.md) | Users, jobs, human/AI authority, non-goals, product laws as testable rules | complete |
| 03 | [Information architecture and surface decisions](03-INFORMATION-ARCHITECTURE-AND-SURFACE-DECISIONS.md) | Per-route keep/rebuild/demote/consolidate verdicts (all ~87 routes), MVP navigation, journeys J1/J2 | complete |
| 04 | [Domain, data, and editability](04-DOMAIN-DATA-AND-EDITABILITY.md) | Domain model, two-document episode model, profile/pack/system boundaries, ownership + correction matrix, de-hardcoding | complete |
| 05 | [System flows](05-SYSTEM-FLOWS.md) | 12 validated Mermaid flows, existing vs new marked | complete |
| 06 | [Target architecture](06-TARGET-ARCHITECTURE.md) | Components, provider/vault/jobs/projector/memory design, reuse-vs-introduce | complete |
| 07 | [Working-MVP execution plan](07-WORKING-MVP-EXECUTION-PLAN.md) | Slices M0–M9, owner-testable at every step, with seams, acceptance, first slice | complete |
| 08 | [Full-system roadmap](08-FULL-SYSTEM-ROADMAP.md) | Post-MVP sequence starting from doc 11's opportunities, proof gates, auth-last, rejected/premature features | complete |
| 09 | [Failure, recovery, and operations](09-FAILURE-RECOVERY-AND-OPERATIONS.md) | Failure matrix, honest states, backup/restore/migration, trust-boundary note | complete |
| 10 | [Acceptance and evaluation matrix](10-ACCEPTANCE-AND-EVALUATION-MATRIX.md) | J1/J2 journey proofs, language QA, a11y, integrity + profile-leak + provider tests | complete |
| 11 | [Second-order opportunities and gaps](11-SECOND-ORDER-OPPORTUNITIES-AND-GAPS.md) | What the owner corrections changed and why — gap analysis + opportunity map | complete |

## Key assumptions

- Target deployment: one Mac mini (M4, 16 GB), single owner, private network
  (localhost/Tailscale) until the auth milestone; hosted model providers first, local (Ollama) as
  an option.
- **No fixtures in the product** (owner decision, O6): the fixture generator survives only inside
  the automated test suite, never reachable from the running app; there is no demo mode and no
  synthetic seed — the instance contains only real data.
- The spec set (`spec/01–16`) remains authoritative for UX/vocabulary law except where this plan
  explicitly supersedes it (multi-surface fixture display; SetupPage; settings read-only posture;
  GATE-VOX presenter naming; spec-15 WP numbering; ar/en parity for NEW keys — relaxed during the
  MVP per O1; transcript surfaces — removed per O5).

## Prior-plan decisions superseded

- Wave numbering W0–W6 → slices M0–M9 (Rev 2; the first draft's interim S0–S10 numbering is also
  superseded — bootstrap and jobs stay first-class, flywheel and multi-tenant stay post-MVP).
- "Control plane first" → "real start first" (a fresh install cannot log in; M0 removes the
  fixture path from the product entirely).
- Adjacent-territory frontiers F-α…F-μ: all deferred; only receipt-schema versioning and journal
  replayability are kept as compatibility constraints.

## Open decisions (owner input required)

Of the five decisions originally put to the owner (00 §Decisions), **three are answered**: the
demo corpus (no fixtures anywhere in the product — O6), audience scope (analytics is core, fully
in the MVP — O2), and the security posture (not a concern; auth stays last, by owner decision —
O7). **Two remain**: the MVP provider set (Anthropic + OpenAI-compatible recommended; add
Gemini? — includes the embeddings posture), and the season-1 real files (`fixtures/samples/san3/`
— import as the first real corpus during M1 and/or remove from the repo; also a privacy/rights
question).

## How this plan was verified

Static audit (three parallel inspections: backend/data, frontend/UX, specs/contracts/fixtures),
runtime verification on this machine (full install, corpus generation, 546 API + 295 frontend
tests green, four contract gates green, targeted Playwright 19/23 with the 4 failures explained by
the known fixture-clock defect, browser inspection in Arabic and English, fresh-install
experiment), and a fresh-context adversarial verifier pass over the finished documents. Findings
that could not be executed here are labeled Inference with the exact blocker (01 §1.1).
