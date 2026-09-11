# Film/TV post-production "turnover" — one cut, a different named subset per department

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded the per-recipient hand-off packages fix (P8 item 4, FILM-009, ADR 0103). CONFIRMS the core claim: editorial turnover hands each downstream department (sound, color, VFX) a differently-scoped SLICE of the same cut, never a new file type per department (Evercast's post-production checklist; Forte AI's audio post-production workflow). One correction to the grounding docs' own shorthand: the editorial→audio handoff is AAF + reference video + optional EDL, **not stems** — stems are audio's own later, downstream output, not something editorial turns over. Checked 2026-08-23.

Checked for the per-recipient hand-off packages fix (P8 item 4, FILM-009, ADR 0103): the
"package for…" preset buttons above `PublishView.tsx`'s tick-list, which pre-fill the
existing checkbox selection with a named subset for an editor, a translator or a
captioner. The grounding docs (`../../_archive/2026-09-11/p8-grounding-2026-08-22.md`,
`reference/p8-grounding-2026-08-23.md`) named the real-world precedent generically as
film/TV post-production "turnover" practice without a corpus entry backing it — this
entry checks that claim against named, dated sources rather than carrying it on trust.
Checked 2026-08-23.

## The core claim — CONFIRMED

**Turnover is real, and it is a NAMED-SUBSET idea, not a new-file-type idea.** When
editorial reaches picture lock, it does not build one deliverable per downstream
department from scratch — it hands each department a differently-scoped SLICE of the
same edit:

- **Evercast, "A step-by-step post-production checklist"** (evercast.us/blog/
  post-production-checklist, fetched 2026-08-23). At Picture Lock, editorial "prep[s]
  turnovers (reference movie, EDL/AAF/XML, LUTs)" and confirms "handle frames for
  downstream teams." The **VFX** turnover is a per-shot pull spec: "format, color space,
  bit depth, handles… camera/lens metadata + LUT/CDL." **Color** grading is handed a
  color pipeline and viewing-calibration agreement, referencing the same LUT/CDL data.
  This is the direct source for "each recipient gets a subset of the same material,"
  which is the whole design behind the studio's preset buttons.
- **Forte AI, "Audio Post Production Workflow: The 7 Phases"** (forte-ai.com, fetched
  2026-08-23). The editorial→audio handoff, in the source's own words: "Picture
  editorial exports: 1. An AAF file… 2. A QuickTime video reference… 3. Ideally an EDL…
  as a backup." **The AAF is the primary file** — timeline structure, clip references,
  volume automation, track layout.
- **Forte AI, "Post-Production Audio Deliverables Checklist"** (forte-ai.com, found via
  search 2026-08-23; not independently fetched in full — summarized from search results
  only). Standard audio STEMS are dialogue (DX), music (MX) and effects (FX), used for
  re-mixing, international localization and platform-specific adaptation.

## One correction to the grounding docs' shorthand — MIXED, not fully confirmed

The grounding prose's own shorthand ("sound gets stems+EDL") is **imprecise about
direction**. Per the Forte AI source actually fetched: at the **editorial → audio
post** handoff, the department receives an **AAF + reference video + optional EDL** —
**not stems**. Stems are the audio department's own **downstream, later output**
(handed back toward picture/distribution at final mix), not something editorial turns
over to sound. The underlying design point survives intact — sound still gets a
DIFFERENT named subset of the project than VFX or color get — but "stems" specifically
names the wrong leg of the flow if attributed to the initial turnover. Recorded here so
a later pass does not repeat the imprecision.

## Applied to this studio

The studio's hand-off packet has no timeline/AAF/EDL concept — it is a folder of
plain-text/HTML/CSV deliverables (ADR 0027), not an NLE project. The transferable
principle is not the file *formats* (AAF, LUT, CDL — none of which apply here) but the
**shape**: turnover never inventing a new deliverable per recipient, only handing a
named, narrower SLICE of the one list that already exists. That is exactly what
`PublishRecipe.turnoverPresets` does — three named presets (`Editor pack`,
`Translator pack`, `Captioner pack`), each an `itemIds` subset of the SAME
`LONG_VIDEO_PUBLISH_RECIPE.items` every other checkbox already ticks from
(`packages/packs/src/publishRecipes.ts`). No new artifact id, no new serializer, no new
file. Plain, non-jargon labels were chosen over the research word "turnover" itself, per
the plain-English standing rule — the word belongs in this corpus entry and the ADR, not
in the writer-facing UI.

## Honest limits

- Not independently verified: whether AMWA/SMPTE or another standards body has a
  *published, citable* definition of "turnover" as a term of art (the two sources above
  are trade/vendor blog posts, not a standards document) — searched but not found in
  this pass; if a standards citation is ever needed, that is still open.
- The Forte AI "Post-Production Audio Deliverables Checklist" page was read only through
  search-result summaries, not fetched and read in full — if a future decision turns on
  its exact wording, fetch it directly first.
- Color-department turnover specifics (what a colorist receives beyond "LUT/CDL
  metadata") were not deeply pursued beyond the one Evercast checklist — sufficient to
  confirm the named-subset shape, not to describe a full color turnover package.
