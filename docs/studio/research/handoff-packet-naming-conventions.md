# Hand-off packet folder/file naming — industry conventions

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded the hand-off packet folder/file naming fix (ADR 0086). Frame.io's own file-naming guide as the closest real precedent (small crew, human recipients, no ingestion pipeline); Netflix IMF's `[Version]_[Date]`-in-folder-name convention as the source for dating the archive's root; AS-11/DPP found to be the WRONG precedent (one embedded-metadata media file, not a folder of human-readable files); post-production numbered-folder templates (The Post Flow) and Harvard HMS/SciLifeLab README-states-its-own-naming-rule guidance. Checked 2026-08-23.

Checked for the hand-off packet naming fix (ADR 0086), which built directly from the committed
assessment [`reference/handoff-packet-naming-assessment-2026-08-23.md`](../reference/handoff-packet-naming-assessment-2026-08-23.md).
The owner reported the packet's folder/file naming "can easily confuse" and asked for the
industry standard. This entry carries that assessment's §2 findings — sources, dates, and the
honest verdicts, including the negative ones — into the permanent corpus, per the "research
once, keep it" rule; the assessment file itself stays as the dated, one-off analysis that led
to the decision. Checked 2026-08-23.

## Broadcast/streaming delivery specs — checked, and found to be the WRONG precedent

- **AMWA AS-11 / UK DPP** (thedpp.com/as-11; amwa-tv.github.io specs; Channel 4's own delivery
  spec PDF, fetched directly). AS-11 is a **single MXF-wrapped media file** standard — one
  finished programme, with metadata (title, duration, contact) embedded *inside* the file
  wrapper via a fixed UMID/metadata scheme, not spread across a folder of separately named
  files. No documented human file-naming template could be surfaced at all — naming is left
  broadcaster-specific. **Honest verdict: AS-11/DPP is a one-file, embedded-metadata standard —
  it has essentially nothing to say about naming a *folder of many human-readable files*,**
  which is this studio's actual shape. Recorded as a negative result, not a gap in the search.
- **Netflix IMF delivery** (Netflix Partner Help Center, "Best Practices - IMF Folder Naming &
  Structure," fetched directly, 2026-08-23). Netflix states plainly: "We do not have any
  requirements for IMF naming... IMF relies on UUIDs rather than names." The naming template it
  *suggests*, as a courtesy for humans browsing the folder, is
  `[Project Title]_[Season]_[Episode]_[Backlot Package ID]` for the top folder and
  `[Project Title]_[Season & Episode]_[Version]_[Date]_[CPL ID]` one level down —
  underscore-joined, and **it puts VERSION and DATE directly into the folder name**, not just in
  a report. Netflix's separate delivery spec also warns that *other* deliverable files (not IMF)
  must match an exact naming pattern or automated ingestion rejects them outright — the opposite
  lesson from IMF's own flexibility: the recipient's tooling decides how strict this needs to
  be, not one universal rule.
- **Verdict:** broadcast delivery specs are built around one canonical *media* file (or a
  UUID-addressed package) reaching an *automated* ingestion pipeline. This studio's packet is a
  folder of small text/HTML/CSV files reaching a *person* with no ingestion pipeline at all. The
  one transferable fact — **put a version and a date in the name, don't rely on content alone**
  — is real and became this work's strongest single recommendation from this family of sources;
  the folder-tree shape itself does not transfer.

## Post-production editorial folder structure — the real, closer precedent

- **The Post Flow, "The Only Post-Production Folder Structure You'll Ever Need"**
  (thepostflow.com, fetched directly, 2026-08-23). Confirms the **numbered top-level folder**
  convention this studio already used before this fix: `00_Sources`, `01_Program Files`,
  `02_Exports`, `03_Misc` (underscore after the number, where the studio uses a hyphen — a
  cosmetic difference). Confirms "**finals get their own clearly separated place**"
  (`00_FINALMASTERS` vs. working exports) — a real precedent for this studio's own OUT/INTERNAL
  split, arrived at independently.
- **General finding across post-production folder guides:** "there is no one true structure,
  the only rule that matters is **consistency**" — corroborates that the studio's numbered-folder
  choice does not need to match any one template exactly; it needs to be internally consistent
  and self-explaining.

## General digital-asset & file-naming best practice

Multiple independently-checked guides (LuminFire, Harvard HMS Data Management, FilesDesk, UConn
Libraries, all fetched via search 2026-08-23) converge on the same handful of rules:

- **ISO 8601 dates** (`YYYY-MM-DD`), because it is the only date format that sorts correctly as
  plain text.
- **Zero-padded version numbers** (`v01`, `v02`, ...) so `v10` doesn't sort between `v1` and
  `v2` — not adopted here; the studio has no server-side revision counter to increment, and a
  date is what the writer already sees on screen (`generatedAt`). `PUBLISH_BUILDER_REVISION` is
  a date-string id already, but it names a code REVISION, not a per-hand-off counter, and stays
  internal.
- **No spaces, lowercase, hyphens/underscores only** inside the archive — already followed
  before this fix (only the ZIP's own outer filename keeps the writer's real words, by design —
  ADR 0027; that file is read by a person's OS, not parsed by a program).

## README/MANIFEST conventions inside a delivered bundle

- **Harvard HMS Data Management ("README Files") and SciLifeLab's RDM guidelines** (fetched via
  search, 2026-08-23): a top-level README should sit at the top of the files it describes
  (already true — `00-START-HERE.html`), and should state a file manifest, a description of
  files, and — specifically — **the file-naming convention itself**, so a reader can decode any
  one file they encounter later, out of context. This was the one piece the studio's index page
  did not do before this fix; ADR 0086 closes it with one added paragraph.

## Creator/editing-tool export naming (Frame.io, Premiere, Resolve, StudioBinder)

- **Frame.io's own "Video Post-Production Workflow Guide — File Naming"**
  (workflow.frame.io/guide/file-naming, fetched directly, 2026-08-23) is the single strongest
  match for this studio's actual situation: a small crew, human recipients, no automated
  ingestion. Its own worked examples: `20180606-wfg-camB-roll03-shot05-take002-4k30.mov`,
  `20180215-wfg-s02-ep04-bts-1080p60.mov` — **date first (`YYYYMMDD`), then a short project
  code, then content-describing fields, all lowercase, hyphen-joined, no spaces.** Its stated
  design goal — "clear and consistent from the very beginning... robust enough for every team,
  simple enough to actually be used" — is the bar this studio's own scheme was judged against.
  The date-plus-title-plus-em-dash join this fix uses for the ZIP's own display name
  (`{Project Title} — 2026-08-23.zip`) borrows Frame.io's field-separator convention (a plain
  divider between the date and the content fields) rather than its literal `YYYYMMDD` glue —
  the ZIP name keeps the writer's own words and spacing (ADR 0027), so a bare hyphen join would
  have read as mangling the title.
- **DaVinci Resolve's Deliver page and Premiere's export presets** (searched 2026-08-23): both
  let an editor build a filename from tokens (Resolve's `%Timeline`, `%Project Name`, metadata
  tokens), and general guidance for what to put in that name explicitly lists "project name,
  version number," among the fields — corroborating the version-number gap from a second,
  independent angle (professional export tooling, not archival standards).
- **StudioBinder** exports a shot list as a labelled PDF for the crew; no distinctive naming
  convention beyond the general rules above. Recorded as a negative/confirming result.

## What this studio adopted, and what it deliberately left alone (ADR 0086)

- **Adopted:** a date (`YYYY-MM-DD`, from the packet's own `generatedAt`) on the ZIP's own
  display name and on the archive's root folder name — Netflix's `[Version]_[Date]` field and
  the general ISO-8601 rule, both independently naming this as the single clearest gap. The date
  does **not** also land on every individual leaf filename inside the archive: only the ROOT
  folder needed it to become distinguishable hand-off to hand-off, and repeating a date on every
  one of a dozen files inside `03-deliverables/` would have been noise past the project's own
  slug, which already leads every name (Netflix/Frame.io/MASV's own reason for that rule, kept).
- **Adopted:** `master.md` → `script.md` — plain-word rename, no external precedent needed
  beyond "master" being real post-production jargon a translator or sponsor has no reason to
  know.
- **Adopted:** subfolders inside `03-deliverables/` (`shot-list/`, `on-screen-text/`,
  `quote-cards/`, `captions/`, `pronunciation/`, `shorts/`), one per deliverable kind, with
  `editor-handoff.html` staying loose as the folder's own front door — not a cited external
  convention on its own, but a direct application of the numbered-folder principle ("finals get
  their own clearly separated place") one level deeper, motivated by the folder growing past 12
  files across 6 unrelated kinds.
- **Adopted:** one added paragraph on `00-START-HERE.html` stating the naming rule itself —
  direct application of the Harvard HMS / SciLifeLab README guidance above.
- **Not adopted:** zero-padded version counters (`v01`/`v02`) — no server-side counter exists to
  increment; a date is the honest substitute already visible to the writer.
- **Not adopted:** renaming `02-packaging`/`04-working-notes` — the assessment judged the
  vocabulary gap there closed once the naming-rule paragraph exists and the OUT/INTERNAL
  distinction is already stated in existing prose (ADR 0027); a rename would cost a revision
  bump for a small, debatable gain and was left to a future owner call if they still dislike the
  words after seeing the new paragraph in place.

## Found along the way

- **BagIt's `bag-info.txt` supports a `Bag-Size`/`Payload-Oxum` (octet count + file count)
  field** — a cheap, standard "how big is this, how many files" summary line neither this
  studio's index page nor its preflight report states. Not scoped into this fix (no defect names
  it), but a cheap future addition if a pass wants one more honest fact on the index page.
  (Carried over from `archival-package-manifests-and-multilingual-html.md`, restated here
  because it is directly adjacent to naming/manifest work.)
- **MASV** (a file-transfer service aimed at video crews, referenced by the assessment's own R8
  reasoning) independently requires every asset filename to carry the project's title, matching
  Netflix's and Frame.io's own rule — a THIRD independent source for "the project name is the
  first, load-bearing token," beyond the two already cited in `publish.ts`'s own comments.
- **Resolve's Deliver-page filename tokens** (`%Timeline`, `%Project Name`, and others) suggest
  a possible FUTURE direction if the studio ever wants a writer-configurable filename template —
  out of scope here, but a real, named precedent if that need arises later.
