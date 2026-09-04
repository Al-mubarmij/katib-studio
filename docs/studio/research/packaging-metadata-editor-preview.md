# Live preview beside metadata fields — grounding for PackagingView's layout

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (PackagingView layout). Yoast SEO's snippet-preview pattern for a live metadata editor beside its preview. Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** `PackagingView.tsx`'s own header states its form plainly: "one
continuous scrolling page of plain fields with a live preview beside it." ADR 0024
already grounds the packaging DATA (YouTube's own character/length limits, sourced per
field). This entry checks the LAYOUT claim specifically — fields plus a live preview
pane, side by side, updating as the writer types — which ADR 0024 does not appear to
have covered.

---

- **Yoast SEO — the Google snippet/search-appearance preview.** The best-documented,
  most widely-recognized real instance of exactly this pattern: as a writer edits the
  SEO title, slug and meta description, a live preview pane shows how the page will
  appear in Google's search results, editable inline from the preview itself, with
  desktop and mobile variants. — [How to use the search appearance preview in Yoast
  SEO](https://yoast.com/snippet-preview/), Yoast; corroborated by [Content preview —
  Yoast SEO Features](https://yoast.com/features/content-previews/). Checked 2026-08-22:
  **confirmed** — a live, side-by-side, field-driven preview of how metadata will be
  MET by an audience (not the content itself) is real, shipped, and extremely widely
  used (Yoast alone ships on millions of WordPress sites); the same pattern recurs
  across social/link preview tools (Open Graph debuggers, Buffer/Hootsuite's post
  composer previews).
- **YouTube Studio's own Details tab.** Searches this pass confirmed the Details tab is
  where title/description/thumbnail/tags are edited and that YouTube separately ships an
  A/B "test and compare" feature for titles/thumbnails, but did **not** turn up a crisp,
  citable confirmation of a live search-result-style preview pane sitting BESIDE the
  fields in the ordinary (non-A/B-test) editing flow. This is a genuine gap, not a
  refutation — YouTube Studio may or may not show this; it was not confirmed either way.
- **Verdict: MIXED, but the LAYOUT is grounded via the closer precedent.** The exact
  layout PackagingView describes (fields + live, updating-as-you-type preview beside
  them) is real and extremely well-precedented in the metadata-editing category
  generally (Yoast and its many siblings), which is arguably the CLOSER real-world match
  than YouTube Studio itself, since PackagingView's preview is about how the PACKAGE
  (title/description/thumbnail text) reads to an audience before they click — the same
  job Yoast's preview does for a search result. Recommend citing Yoast's snippet
  preview as the layout precedent (alongside ADR 0024 for the data limits) when this
  file moves to the census; a YouTube Studio screenshot check is still worth a few
  minutes during the build pass since the platform-specific version would be the
  strictly-closer match if it exists, but the feature does not need to wait on finding
  it — the metadata-preview convention is independently well established outside
  YouTube's own product.
