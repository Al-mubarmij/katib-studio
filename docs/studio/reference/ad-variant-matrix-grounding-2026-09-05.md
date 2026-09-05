# Ad-Variant Matrix implementation grounding

Reader: the implementer and reviewer of ADR 0200, before editing or accepting this unit.
The owner requested the project type and explicitly selected several platforms on
2026-09-05. [The batched grounding](../research/ad-variant-matrix-platforms.md)
records primary sources, unavailable evidence, and incidental findings.

| Feature | Source and form | Shipped seam reused | Data and guards |
| --- | --- | --- | --- |
| Project and ad records | Google Ads Editor / Microsoft bulk records; one ad per record | packs registry and Navigator; `projectTypes.ts`, `registry.ts` | Three format seeds; additional documents through `standaloneCreation`; creation and isolation tests |
| Asset editing | Google RSA documented field entry, preview beside the fields | core `Section`, `updateSection` (`document.ts:1332`); provider `editSection` (`StudioProvider.tsx:621`); native fields already in Packaging | Format-declared ad profile; body is the sole text home; stable IDs; minimum seeds, optional rows, local counts, no truncation |
| Counting | Platform contracts name nominal limits but do not specify all Unicode accounting | core `countGraphemes`, the counter used by `packagingCount` (`packaging.ts:521`) | Reuse the shipped primitive. Do not copy unmerged PR 45 or add another generic cap engine. Nominal ad limits and a counting caveat are profile data. Boundary, Arabic and dynamic-input tests |
| Pinning | Google RSA and Microsoft AssetLink position fields | native select; provider `applyProseOperation` (`StudioProvider.tsx:639`) | Optional `Section.adPin`; validate archive input; distinct assignment for the illustrative search preview; undo, clear, persistence, recovery |
| Meta copy | Meta SDK body/title/description/URL/CTA fields | Same native field editor; text/image-description placeholders | No invented caps, asset maxima, placement preview, or eligibility claim. Explicit draft status |
| Handoff | Existing copy-deck recipe and platform bulk schemas | `publish.ts` serializer registry; existing Hand off packet engine | Explicit copy Markdown and drafting JSON with every asset and pin. Never native-upload-labelled. No internal notes. Escape/round-trip/packet tests |

`grid` already exists in the core editor-surface vocabulary. This unit gives those
formats a continuous field editor in the centre, sharing Navigator, Inspector,
save, undo and history. It does not invent spreadsheet keyboard behaviour.
The matrix is a set of ad records and their assets, not a Cartesian generator.

UI strings follow `ai-writing-signs.md`: plain field labels and factual limits.
Arabic text uses native bidi fields, never Unicode normalization. No automated
translation or generation, API publishing, budgets, delivery states or scores.
Browser security checks currently deny access because policy verification is
unavailable. Complete non-browser checks; leave real-browser acceptance pending.
