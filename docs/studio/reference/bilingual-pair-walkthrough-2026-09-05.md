# M11 walkthrough — both languages out, and the pair check (ADR 0203)

_What a person actually did in a real browser on 2026-09-05, and what came back. The
automated form of it is [`apps/studio/e2e/bilingualPair.spec.ts`](../../../apps/studio/e2e/bilingualPair.spec.ts);
this file is the read that closes the gap between "the tests pass" and "the surface is
right", which is the one thing no guard can do (ADR 0046 addendum's stated limit)._

**How it was run.** `vite build` + `vite preview` on port 4300, driven with Playwright in
Chromium. The container ships Playwright's chromium build 1194 while the repo pins a newer
one, so the runner was pointed at `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`
through a throwaway config. **Chromium only — Firefox and WebKit were not run**, and the
committed spec makes no claim about them.

## The project type it had to be run on, and why that is a finding

A **Campaign** has no Translations grid, because it declares no `deliverablesProfileId` at
all (`packages/packs/src/projectTypes.ts`, `CAMPAIGN_PROJECT_TYPE`). Its Deliverables rail
button is greyed with "This kind of project has no deliverables to derive." ADR 0158 left
it out deliberately — "declaring the profile before it exists would put a node in the tree
with nothing behind it", because the designer's per-asset notes were the node it was
waiting on.

So the walkthrough ran on the **YouTube video** type, which is the only one with a
deliverables profile today. Nothing in ADR 0203 is gated on a project type — all three
parts read the document's own languages — but the writer-facing half of M11 is only
reachable where a Translations grid is, and in a Campaign that is nowhere. That is a real
blocker for the copywriting road and it is bigger than M11: it is recorded as its own row
rather than smuggled into this unit, because giving the Campaign a profile means either
copying the video's shot-list and shorts columns into it (nonsense) or making the
video-shaped halves of `DeliverablesProfile` optional (a pack-contract change with its own
design).

## What was done, in order, and what came back

1. **A new YouTube video project**, and into its Context section:
   `Save 30% at https://katib.test/offer before 5 June.`
2. **Deliverables ▸ Translations ▸ Add a language → Arabic.** The grid drew the four
   section groups with a box each.
3. **The Arabic written as its own piece** — `وفّر ٤٠٪ اليوم.` — a different figure and no
   link, which is what a second write looks like rather than a rendering. The box resolved
   to **`direction: rtl`** in real layout (`dir="auto"` on the element; the computed value
   is what was read, not the attribute).
4. **"Add a note on the Arabic"** stood on every section group, beneath — never instead of
   — the section's own "Add a note" for the translator. Both were present at once, four of
   each. The revealed field was labelled **"Note on the Arabic"**, held
   `الجمعة البيضاء وليست السوداء — الاسم الذي تستخدمه المنطقة.` and resolved **RTL** too.
5. **Shelf ▸ Findings ▸ Run** — the checks stay pull-only, so nothing had run before the
   press. Under a **BOTH LANGUAGES** stamp, in the flat jumpable list every other finding
   lives in:

   > The figure "30%" is in the script of "Context" but not in its Arabic.
   > The figure "5" is in the script of "Context" but not in its Arabic.
   > The figure "٤٠٪" is in the Arabic of "Context" but not in the script.
   > The link https://katib.test/offer is in the script of "Context" but not in its Arabic.

   Both directions, and `30%` did **not** report itself missing from an Arabic that writes
   `٤٠٪` — the digit fold works, so a difference is reported as a difference and a script
   is not.
6. **File ▸ Export ▸ Markdown (.md)**, downloaded and read:

   ```markdown
   ## Context

   Save 30% at https://katib.test/offer before 5 June.

   ### Arabic

   وفّر ٤٠٪ اليوم.

   **Note on this language:** الجمعة البيضاء وليست السوداء — الاسم الذي تستخدمه المنطقة.
   ```

   The English still comes first and is untouched; the Arabic is beside it, not instead of
   it, and the note travels with the words it is about.

## What this walkthrough did NOT prove

- **Firefox and WebKit.** Chromium only, as above.
- **The keep-as-is pair check.** Its unit tests in `checks.test.ts` cover it, but the
  toolbar's "Keep as-is (do not translate)" control stayed disabled through several
  selection attempts in the driver, so it was not exercised end to end here. Whether that
  is a driver-selection problem or a real gate is unanswered and worth a look; it is not
  something ADR 0203 changed.
- **The packet folder.** The markdown was read through File ▸ Export, which is the same
  `toMarkdown` the packet's `copy.md` and `script.md` are built from
  (`publish.script.master`), but Hand off's own folder was not made and opened.
