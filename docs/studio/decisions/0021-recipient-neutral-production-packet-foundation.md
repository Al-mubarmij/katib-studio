# 0021 — Recipient-neutral Production Packet foundation

**Status:** Accepted (2026-08-13)

## Context

The accepted sequence calls for one deterministic Production Packet assembled from manuscript structure, marked Reels, source records, and runtime facts, with a small preflight and stale-output warning. The product has not yet proved which artifacts one real recipient needs or which first Format should declare that recipe. Hardcoding a speculative recipe, screen, filename set, or delivery path would collapse a product decision into infrastructure and falsely complete `FR-U059`.

## Decision

1. Core owns a recipient-neutral deliverables contract: validated Deliverable Set and artifact registries, declared-input projections, deterministic locale-independent canonicalization, injected SHA-256, source/output stamps, stable preflight issue identities/severities, fail-closed assembly, and factual freshness comparison.
2. The only input families are `manuscript`, `structure`, `reels`, `sources`, and `runtime`. An artifact builder receives detached projections for only the families it declares. Comments, timestamps, and other undeclared document fields cannot silently affect or stale its output.
3. Assembly synchronously captures one detached document/Format snapshot, normalized registry metadata/input arrays, and the exact builder/SHA function references before its first asynchronous wait. The source stamp and builders consume that same snapshot, so caller mutation cannot split recorded source facts from generated artifacts.
4. Source stamps record document/Format identity, set definition digest, per-builder metadata digest, and per-input digest. Every artifact also receives a SHA-256 digest over its identity, safe leaf filename, MIME type, and exact text/bytes; an ordered packet output manifest has its own digest. Freshness reports which source fact changed; returning to the recorded inputs returns to current.
5. Builder functions are executable application code, not proven-pure values. Their revision must change whenever behavior changes. The output digests record the bytes actually returned and expose a behavior change that failed to bump its revision; they do not certify builder purity or reproducibility.
6. Preflight is family-scoped. Every family that exposes or resolves Sections shares one nonblank/unique Section-identity gate. It also blocks malformed or empty registries/sets, document/Format mismatch, a set not declared by the Format, ambiguous Material/coarse-lineage identity, invalid lineage timestamps, dangling source owners, invalid exact-link or declared Held Beat records, Windows-unsafe/non-portable basenames, normalized case-colliding filenames, invalid/empty text or binary outputs, builder failure, and invalid injected digests. Detached exact endpoints remain factual warnings, while structural invalidity blocks assembly. Any error returns no partial packet.
7. `Format.deliverableSetIds` is optional and reads as empty. Assembly requires the selected set to be explicitly declared. Packs provide strict Format lookup and a validated Deliverable Set registry seam, but first-party Formats declare no sets until recipient proof exists. Existing `formatFor` fallback and existing content exports remain unchanged.
8. No Format-id switch is allowed in assembly. Synthetic acceptance explicitly declares a test set and exercises the same generic route for all three first-party Formats.

## Consequences

- The deterministic and integrity-sensitive substrate can be reused once a real packet recipe is chosen without pre-deciding the recipe.
- `FR-U059` and the roadmap Production Packet item remain sequenced, not shipped: no recipient/output definition, first Format selection, UI, storage, refresh lifecycle, archive/container, or transport has been accepted or implemented.
- The next bounded product step is to observe one real recipient handoff, define the smallest useful artifact set and preflight language, then add one data definition and its builders. Expansion follows real use.
