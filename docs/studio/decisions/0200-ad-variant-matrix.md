# ADR 0200 — Ad-Variant Matrix across platforms

- **Date:** 2026-09-05
- **Status:** Reverted unbuilt by ADR 0201 (2026-09-05). The decision is kept here as
  the record of a turn taken and reversed; the code it describes is no longer on `main`.
- **Numbering:** 0200, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.

The owner requested Ad-Variant Matrix and selected several ad platforms. This
advances the destination-profile work in NOW: Google responsive search ads,
Microsoft responsive search ads and Meta ad copy. Each document holds one ad's
assets. Additional ads use the existing Add document route.

The [grounding spec](../reference/ad-variant-matrix-grounding-2026-09-05.md) is the
implementation and review entry, backed by the [primary-source corpus](../research/ad-variant-matrix-platforms.md).
Ad fields and their limits are pack data. Existing Sections hold all copy, URLs,
paths and CTA text; pin position belongs to the asset's stable Section identity.
This reuses save, history and project-copy recovery without a second copy store.

For formats declaring an ad profile, ADR 0014's prose surface becomes a continuous
native field editor in the same centre. Other formats keep ProseMirror. This is a
type-specific surface choice already reserved as `grid`, not a writing mode.
Search previews are illustrative distinct-asset assignments. Meta has no claimed
placement rendering or universal limits because primary evidence was unavailable.

Local grapheme counts reuse the shipped primitive. They are not authoritative
platform Unicode or dynamic-substitution validation. PR 45's unmerged generic
slot-cap implementation is not copied; future integration belongs at that shared
seam. Hand off supplies readable copy and drafting JSON, explicitly not native
platform upload files. No platform traffic or AI generation is introduced.

Real-browser acceptance remains required for native typing, keyboard navigation,
small screens, both themes, Arabic and action hit targets. Browser access currently
fails its administrative policy check; do not bypass that check.

## Acceptance evidence

The [acceptance record](../reference/ad-variant-matrix-acceptance-2026-09-05.md)
names executable evidence and the checks the current harness cannot complete.
The implementation adds no recovered Feature Register row. Exact platform Unicode
validation, native-upload serializers and placement-accurate Meta preview remain
open in Open questions B11.

Prose-only Focus, Skim and Coverage controls are greyed for the declared ad surface
in both the menu and status rail; they cannot turn on an invisible lens.

## 2026-09-05 — reverted by ADR 0201

This ADR's implementation was merged to `main` while this record still said browser
acceptance was pending, and it was backed out the same day. ADR 0201 gives the reasons
against the studio's own decision rule and names what a rebuilt Ad-Variant Matrix has to
do differently. The primary-source corpus entry this unit produced,
`research/ad-variant-matrix-platforms.md`, is DELIBERATELY KEPT: its Google, Microsoft and
Meta findings are durable and the rebuild starts from them rather than re-buying them.
