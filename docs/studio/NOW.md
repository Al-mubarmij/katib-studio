# NOW — current state and next step

_Single resume pointer. Last reconciled: 2026-08-12 against accepted commit `58519ab`._

## Cold-start check

1. **Product:** Katib Studio is a general local-first writing studio. The Deewan show/analytics product is separate and later (ADR 0001).
2. **Authority:** `docs/README.md` → `docs/studio/` → Charter, ADRs, and roadmap. `reference/` is evidence/history, not authority.
3. **Build law:** follow ADR 0005’s sequence and ADR 0013’s workspace/container rules; research familiar patterns first and do not hardcode configuration.
4. **Interaction law:** one continuous editable page, non-modal tools, direct reversible action, and honest labeled values (ADRs 0003 and 0004).

## Current verified state

- The Studio monorepo and core local-first workflow are in place. The old Deewan `app/` is separate and untouched.
- **ADR 0014 Stages 1–4 are accepted.** Commit `58519ab` makes ProseMirror the only manuscript canvas. The old per-section textarea stack, preview-canvas command/state, `Manuscript`, and `SectionBlock` were removed.
- **One undo route remains.** Text edits use ProseMirror’s granular history; provider-owned mutations remain in its undo ledger. Each provider step carries a canvas-depth stamp. Keyboard, menu, and palette commands use the registry; native ProseMirror `beforeinput` undo/redo is intercepted and converges directly on the provider undo/redo route.
- **No Stage-4 parity regression recorded in the implementation:** selected-section Threads now live in Inspector; the canvas retains its per-section source-count marker; Materials retain the shared `autoGrow` textarea behavior.
- **Lineage scope is section-level.** The live record is Material↔Section, with Coverage and cautious paste-based attribution. Exact source-span↔written-range anchors are future work, not a shipped claim.
- Two Clocks is no longer an owner-decision gate: ADR 0015 decided it as the already-real reading and speaking values. Promise and Tension / Spine Drift are recorded as shipped in the roadmap.
- This acceptance is automated implementation coverage. Live browser verification is unavailable in the current environment and is not claimed here.

## Next planned work

The editor swap is complete. Next is the **format-driven Timeline lane foundation** in the existing bottom Shelf, reading `activeFormat.timelineLanes` rather than hardcoding format behavior. It is distinct from the shipped Thread tags/solo view. ADR 0013 names Reels as a lane, but the current `TimelineLane` configuration does not include it; record and resolve that planning/configuration gap before adding a Reels lane. Then build Held Beats as the first new lane, followed by Spark, Worry Ledger, the constraint/corset family, and Obvious List. Research the familiar pattern before implementation; ADR 0013 decides the home.

## Boundaries to preserve

- No new planning document until the existing record is checked against working software (ADR 0006).
- No hardcoded format/product configuration; packs remain data-driven.
- Do not turn coverage into a score or provenance into fact-checking.
- Do not claim exact text-range lineage until both ends have stable, user-visible range semantics and persistence/re-anchoring evidence.
