# Marker panels and selects reels — grounding for the Clips tab and the Shorts lens

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (ClipsTab/ReelsLens). Final Cut Keyword Collections, Premiere's Markers panel, and the documentary "stringout"/"selects reel". Checked 2026-08-22.

**Date checked: 2026-08-22.**

**The question.** P11 (de-personalization finish, emptying `precedents.test.ts`'s
exceptions list) needs a real precedent for two paired surfaces: `ClipsTab.tsx`, a flat
LIST of every section marked as a Short (title, opening line, word count, duration, one
click to jump), and `ReelsLens.tsx`, which instead PLAYS the marked sections back to
back, in document order, dropping everything unmarked — "what would the short actually
be?" Both files already name a claimed precedent in their own header comments
(`ClipsTab.tsx`: "Premiere's markers panel and Final Cut's keyword browser"); this entry
checks that claim against real vendor documentation rather than taking it on faith.

---

## Part A — the marker/keyword LIST (ClipsTab)

- **Final Cut Pro — Keyword Collections.** Applying a keyword to a clip or clip range
  creates a Keyword Collection in the Libraries sidebar; selecting that collection lists
  every clip carrying the keyword in the browser, in filmstrip or list view. Apple's own
  words: a Keyword Collection "contains pointers (aliases) to clips tagged with a
  specific keyword." — [Add keywords to clips in Final Cut Pro for
  Mac](https://support.apple.com/guide/final-cut-pro/add-keywords-ver68416335/mac),
  Apple Support. Checked 2026-08-22: **confirmed** — a filtered, one-click-to-source list
  of marked material is real, shipped vendor behaviour, matching ClipsTab's own shape
  (list of marked sections, click jumps to source).
- **Premiere Pro — Markers panel / Search panel.** Premiere ships a dedicated Markers
  panel and lets a writer search markers by name, comment or colour through the Search
  panel; markers can be found, moved and deleted from that list. — [Find, move, and
  delete markers in Premiere
  Pro](https://helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/find-move-and-delete-markers.html),
  Adobe Help Center. Checked 2026-08-22: **confirmed** — a searchable, jumpable list of
  marks over a longer work is real and shipped, though Premiere's own version is a panel
  over the TIMELINE rather than a panel over marked SOURCE clips (Final Cut's shape is
  the closer match to ClipsTab, which lists marked SECTIONS of the one continuous page,
  not timeline positions).
- **Verdict for ClipsTab.tsx:** the file's own claimed precedent HOLDS. Final Cut's
  Keyword Collection browser is the closer match (a filtered list of marked source
  material, one click to the source); Premiere's Markers/Search panel corroborates the
  general "markers become a searchable list" convention. Cite both.

## Part B — the marked-material PLAYBACK (ReelsLens)

ReelsLens does something Part A's two precedents do not: it does not just LIST the
marked sections, it CONCATENATES them into one continuous read, in document order,
skipping everything unmarked. The real documentary/broadcast-editing term for exactly
this object is a **stringout** or a **selects reel**.

- **Stringout.** "A stringout is a sequence that contains lots of clips of a particular
  type... you can scrub through it very quickly, and in a way, the sequence becomes a
  container, a repository, a kind of single reference for all of a particular kind of
  content." Built early, before the Assembly Cut, specifically so an editor (or here, a
  writer) can review ONLY the marked/selected material end to end. — [Video
  Post-Production Workflow Guide: Stringouts](https://workflow.frame.io/guide/stringouts),
  Frame.io; corroborated by Avid's own "Create a stringout" tutorial (Media Composer
  Essential Training, LinkedIn Learning/Lynda.com).
- **Selects reel.** "A technique for approaching these segments is to build a Selects
  Reel, which is a sequence that includes all of the images that 'strike' the filmmaker
  viewing the footage... a curated timeline containing only the best moments." — [Selects
  Reel](https://help.editmentor.com/en/articles/5448592-selects-reel), EditMentor Help
  Center.
- **Verdict for ReelsLens.tsx:** **confirmed, strong match.** A stringout/selects reel is
  the real, named trade object for "only the marked material, played continuously, in
  order" — exactly ReelsLens's own stated behaviour ("it drops every section that ISN'T
  marked and reads the ones that are, in document order, in full, as one continuous
  piece"). The per-clip duration beside each heading and the running total in the header
  both match how a stringout is used (scrub quickly, judge the whole and the parts).

## Verdict summary

Both files' own prose precedent claims are corroborated by real, cited vendor/trade
sources. Neither needs reshaping; both need only the formal `Precedent:` line added to
their leading comment, citing this entry.
