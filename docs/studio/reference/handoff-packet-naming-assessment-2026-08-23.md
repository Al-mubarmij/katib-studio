# Hand-off packet naming — assessment against industry standards (2026-08-23)

**What this is.** The owner dislikes the current Hand-off packet's folder and file naming
("can easily confuse") and asked for the industry standard. This is research + judgement, not
code — no file was edited, `publishRecipes.ts`/`publish.ts` are unchanged, and nothing here is
built. It feeds the P8 hand-off work and an owner decision.

**Scope note.** This is a DIFFERENT question from `OPEN-QUESTIONS.md` §A6's C-069/C-088 (the
derived-*document*'s own title/filename — "Script —" prefixes, the `project-` empty-slug
fallback — both **KEPT as-is, owner-decided 2026-08-21**). This assessment is about the
Hand-off **packet's** folder/file structure (`packages/core/src/publish.ts`,
`packages/packs/src/publishRecipes.ts`), which nobody has re-examined for naming clarity before.
Nothing here contradicts the C-069/C-088 decision.

---

## 1. The current packet, exactly as shipped

Source: `packages/core/src/publish.ts` (engine, folder-joining, index page) and
`packages/packs/src/publishRecipes.ts` (the one recipe, `publish.long-video`, pack DATA per
ADR 0002 — every Format currently declares this same recipe).

### Structure, one document handed off (the common case)

```
{Project Title}.zip                              ← writer's own words, kept (Arabic etc. survive)
└─ {project-slug}/                                ← ASCII slug of the title; "project" if it slugs to nothing
   ├─ 00-START-HERE.html                          ← index + SHA-256 manifest + "not in this folder", in one file
   ├─ 01-script/
   │  ├─ {project-slug}-teleprompter.txt
   │  ├─ {project-slug}-master.md
   │  └─ {project-slug}-script-with-sources.md
   ├─ 02-packaging/
   │  ├─ {project-slug}-title-options.txt
   │  ├─ {project-slug}-thumbnail-text.txt
   │  ├─ {project-slug}-description.txt
   │  ├─ {project-slug}-chapters.txt
   │  ├─ {project-slug}-tags.txt
   │  └─ {project-slug}-pinned-comment.txt
   ├─ 03-deliverables/
   │  ├─ {project-slug}-editor-handoff.html
   │  ├─ {project-slug}-shot-list.csv
   │  ├─ {project-slug}-shot-list.html
   │  ├─ {project-slug}-on-screen-text.csv
   │  ├─ {project-slug}-on-screen-text.html
   │  ├─ {project-slug}-quote-cards.txt
   │  ├─ {project-slug}-quote-cards.html
   │  ├─ {project-slug}-captions-untimed.txt
   │  ├─ {project-slug}-pronunciation.csv
   │  ├─ {project-slug}-pronunciation.html
   │  ├─ {project-slug}-shorts.csv
   │  └─ {project-slug}-shorts.html
   └─ 04-working-notes/                           ← ONLY present if the writer ticked something in it
      ├─ {project-slug}-brief.txt
      ├─ {project-slug}-research.txt
      └─ {project-slug}-comments.csv
```

With **two or more documents** handed off from one job (ADR 0037 §3), each document gets its own
folder (`{root}-{document-slug}/`) nested under the project root, sitting **beside**
`04-working-notes/` (which stays at the root because the Brief is the job's, not any one
document's — ADR 0037 §1). `00-START-HERE.html` always stays at the root, one front door however
many documents there are.

### What's genuinely well-structured already (confirmed against real standards, §2 below)

- **Numbered top-level folders** (`01-`, `02-`, `03-`, `04-`) — a real, named convention (found
  independently in post-production folder templates and research-data guidance), not invented.
- **`00-START-HERE.html` as a combined human-readable index + checksum manifest** — this is
  BagIt's/RO-Crate's own shape (already cited correctly in the file's own head comment,
  confirmed by the corpus at `research/archival-package-manifests-and-multilingual-html.md`).
- **Every filename carries the project's own identity** (the slug prefix) — matches the
  small-crew delivery convention (Netflix's own subfolder template, Frame.io's guide) that a
  file forwarded on its own, outside its folder, must still say what it belongs to.
- **Lowercase, hyphenated, ASCII, no spaces inside the archive** — matches the general standard
  exactly.
- **What is deliberately absent is stated, not left to guess** ("Not in this folder" + the
  `neverIncluded` list) — this is BagIt/RO-Crate's convention too, and this project extends it
  (stating *why*, not just *that*) with no external precedent for that extra step — its own
  honest addition, not mis-cited as borrowed.

### The specific things that can confuse a recipient

1. **No date or version anywhere in the name of anything.** Hand off the same project twice —
   after a rewrite, after notes from the editor — and the ZIP filename, the root folder name,
   and every file inside are **identical in name, character for character,** both times. A recipient who
   keeps both cannot tell which is newer without opening them. The code already computes a
   revision fact (`PUBLISH_BUILDER_REVISION`) and a generation timestamp (`generatedAt`), but
   neither reaches a folder or file name — only the index page's prose ("Made from... on
   {date}"). This is the single largest gap against the standards found (§2): ISO-date-first
   naming and `v01`/`v02` versioning are close to universal, and Netflix's own template puts
   `[Version]_[Date]` directly in the *folder* name.
2. **"02-packaging" is this studio's own internal word (ADR 0024), not a recipient's word.**
   Title options, thumbnail text, description, chapters, tags, and the pinned comment are what
   it holds — none of that is explained by the folder name itself, only by
   `00-START-HERE.html`'s prose. A recipient who drags straight into `02-packaging/` without
   reading the index first has no idea what they are looking at or why it is separate from
   "deliverables." ("Packaging" reads, to an outside recipient, closer to literal shipping
   materials than to "the words the video is met by.")
3. **`03-deliverables/` is one flat bucket of 12 files spanning 6 unrelated kinds** — an HTML
   handoff page, a two-file shot list, a two-file on-screen-text set, a two-file quote-card set,
   one caption file, a two-file pronunciation set, and a two-file shorts set — with no
   subgrouping on disk. Finding "the shot list" means reading 12 filenames; the folder name says
   only "what the edit needs," which is true of all 12 and distinguishes none of them.
4. **The repeated project-slug prefix, while individually correct (see §1), becomes noise once
   several files sit in the same folder.** Inside `03-deliverables/`, every one of the 12
   filenames starts with the identical (often long, sometimes Arabic-derived-then-ASCII-mangled)
   project slug, so the part that actually differs between files — `shot-list` vs.
   `on-screen-text` vs. `quote-cards` — is pushed to the *end* of the name, past the part every
   file shares. In a narrow file-browser column (the exact case the studio's own reading-width
   research keeps returning to) the differentiating word is the part most likely to be clipped.
5. **The one folder holding the writer's own material (`04-working-notes/`) looks, by name
   alone, like just another numbered folder.** Its absence-by-default is the real signal (it
   often does not exist at all), but when it IS included — because the writer ticked something —
   nothing in its name marks it as different in kind from `01-`/`02-`/`03-`, the way "internal"
   is marked everywhere else in the product's own vocabulary (`PublishNature`, ADR 0027's own
   "OUT vs. INTERNAL" table).
6. **"master.md" is post-production jargon.** It is the correct word inside the industry (a
   "master" is the finished, canonical cut of something), but a translator or sponsor — two of
   the recipe's own named audiences — has no reason to know that; the file is, plainly, the
   script as a document to read.
7. **No stated naming convention anywhere a recipient can read it.** General README guidance
   (Harvard HMS, SciLifeLab, both §2) says a top-level README should state the file-naming
   convention itself (what the prefix means, what the numbers mean) alongside listing the files.
   `00-START-HERE.html` lists every file and says what it *is*, but never states the pattern
   ("every file starts with the project name; folders are numbered in the order you'd use
   them") — so a recipient who has seen one file out of context has no rule to apply to the
   rest.

None of the above is a defect in the ENGINE (`publish.ts`'s ADR 0021 machinery — digesting,
fail-closed assembly, safe leaf names — is sound and untouched by this assessment). All of it is
in the pack DATA (`publishRecipes.ts`'s folder/file names and labels) and the two small
core functions that join names together (`publishFolderName`, `publishEntryFilename`,
`publishDocumentFolderNames`).

---

## 2. What the industry actually does (checked 2026-08-23)

**Method:** corpus first — `research/archival-package-manifests-and-multilingual-html.md` (BagIt/
RO-Crate, already verified for P8) was reused rather than re-searched. Everything below is new
for THIS question (packet folder/file naming specifically) and is written back as its own new
corpus entry in the same pass this assessment was written (see the end of this section).

### Broadcast/streaming delivery specs — checked, and the honest finding is they are the WRONG
### precedent for this studio's shape

- **AMWA AS-11 / UK DPP** (thedpp.com/as-11; amwa-tv.github.io specs; Channel 4's own delivery
  spec PDF, fetched directly). AS-11 is a **single MXF-wrapped media file** standard — one
  finished programme, with metadata (title, duration, contact) embedded *inside* the file
  wrapper via a fixed UMID/metadata scheme, not spread across a folder of separately named
  files. Multiple direct fetch/search attempts could not surface a documented human file-naming
  template at all (naming is left broadcaster-specific, confirmed by search summaries of the
  DPP/Channel 4 docs). **Honest verdict: AS-11/DPP is a one-file, embedded-metadata standard —
  it has essentially nothing to say about naming a *folder of many human-readable files*, which
  is this studio's actual shape.** Lower confidence only in the sense that the specific PDF text
  could not be extracted; the shape mismatch itself (one file vs. a folder) is clear from every
  source read.
- **Netflix IMF delivery** (Netflix Partner Help Center, "Best Practices - IMF Folder Naming &
  Structure," fetched directly, 2026-08-23). Netflix states plainly: **"We do not have any
  requirements for IMF naming... IMF relies on UUIDs rather than names."** The naming template
  it *suggests*, as a courtesy for humans browsing the folder, is:
  `[Project Title]_[Season]_[Episode]_[Backlot Package ID]` for the top folder and
  `[Project Title]_[Season & Episode]_[Version]_[Date]_[CPL ID]` one level down — underscore-
  joined, and **it puts VERSION and DATE directly into the folder name**, not just in a report.
  Netflix's separate delivery spec also warns that *other* deliverable files (not IMF) must match
  an exact naming pattern or automated ingestion rejects them outright — the opposite lesson from
  IMF's own flexibility, and evidence that "the recipient's tooling decides how strict this needs
  to be," not a single universal rule.
- **Verdict:** broadcast delivery specs are built around one canonical *media* file (or a
  UUID-addressed package) reaching an *automated* ingestion pipeline. This studio's packet is a
  folder of small text/HTML/CSV files reaching a *person* (an editor, a translator, a sponsor) who
  has no ingestion pipeline at all. The one transferable fact — **put a version and a date in the
  name, don't rely on content alone** — is real and is this assessment's strongest single
  recommendation from this family of sources, but the folder-tree shape itself does not transfer.

### Post-production editorial folder structure (the real, closer precedent)

- **The Post Flow, "The Only Post-Production Folder Structure You'll Ever Need"** (thepostflow.com,
  fetched directly, 2026-08-23). Confirms the **numbered top-level folder** convention this
  studio already uses: `00_Sources`, `01_Program Files`, `02_Exports`, `03_Misc` (underscore
  after the number, where the studio uses a hyphen — a cosmetic difference, not a substantive
  one). Confirms the "**finals get their own clearly separated place**" idea (`00_FINALMASTERS`
  vs. working exports) — a real precedent for this studio's own OUT/INTERNAL split, arrived at
  independently.
- **General finding across post-production folder guides:** "there is no one true structure, the
  only rule that matters is **consistency**" — corroborates that the studio's numbered-folder
  choice does not need to match any one template exactly; it needs to be internally consistent
  and self-explaining, which is the actual complaint.

### General digital-asset & file-naming best practice

- Multiple independently-checked guides (LuminFire, Harvard HMS Data Management, FilesDesk,
  UConn Libraries, all fetched via search 2026-08-23) converge on the same handful of rules,
  **all of which the studio's packet already follows except the date/version one**:
  - **ISO 8601 dates** (`YYYY-MM-DD`), because it is the only date format that sorts correctly as
    plain text. *Not currently used anywhere in the packet.*
  - **Zero-padded version numbers** (`v01`, `v02`, ...) so `v10` doesn't sort between `v1` and
    `v2`. *Not currently used; the closest analogue, `PUBLISH_BUILDER_REVISION`, is a date-string
    id (`'2026-08-23b'`) that never reaches a filename.*
  - **No spaces, lowercase, hyphens/underscores only.** *Already followed inside the archive
    (only the ZIP's own outer filename keeps the writer's real words, by design — ADR 0027, and
    correctly so: that file is read by a person's OS, not parsed by a program).*

### README/MANIFEST conventions inside a delivered bundle

- **Harvard HMS Data Management ("README Files") and SciLifeLab's RDM guidelines** (fetched via
  search, 2026-08-23): a top-level README should sit at the top of the files it describes (✓,
  `00-START-HERE.html` already does), and should state **a file manifest, a description of
  files, and — specifically — the file-naming convention itself** so a reader can decode any one
  file they encounter later, out of context. **This last part is the one piece the studio's
  index page does not currently do** (§1, confusion 7).

### Creator/editing-tool export naming (Frame.io, Premiere, Resolve, StudioBinder)

- **Frame.io's own "Video Post-Production Workflow Guide — File Naming"** (workflow.frame.io/
  guide/file-naming, fetched directly, 2026-08-23) is the single strongest match for *this*
  studio's actual situation: a small crew, human recipients, no automated ingestion. Its own
  worked examples: `20180606-wfg-camB-roll03-shot05-take002-4k30.mov`,
  `20180215-wfg-s02-ep04-bts-1080p60.mov` — **date first (`YYYYMMDD`), then a short project
  code, then content-describing fields, all lowercase, hyphen-joined, no spaces.** Its stated
  design goal — "clear and consistent from the very beginning... robust enough for every team,
  simple enough to actually be used" — is the exact bar the owner is asking this studio's own
  scheme to clear.
- **DaVinci Resolve's Deliver page and Premiere's export presets** (searched 2026-08-23):
  both let an editor build a filename from tokens (Resolve's `%Timeline`, `%Project Name`,
  metadata tokens), and general guidance for what to put in that name explicitly lists
  **"project name, version number,"** among the fields — corroborating the version-number gap
  found above from a second, independent angle (professional export tooling, not archival
  standards).
- **StudioBinder** exports a shot list as a labelled PDF for the crew; no distinctive naming
  convention beyond the general rules already found above (this source added no new information
  — recorded as a negative/confirming result, not a gap in the search).

### Corpus write-back — NOT done in this pass, flagged so it isn't lost

This assessment's brief scoped its output to this ONE file (no code edits, no `INDEX.md` edit).
The "research once, keep it" working rule says a research pass should write its findings back as
a corpus entry, named in `research/INDEX.md`, in the same commit as the work they informed — that
has not happened yet, on purpose, because there is no commit yet: this is analysis for an owner
decision, not a shipped change. **Whoever builds the adopted scheme should carry §2 above into a
new corpus entry** (e.g. `research/handoff-packet-naming-conventions.md`, indexed in
`research/INDEX.md`) in the same commit as the build, per that rule — sources, dates, and the
"AS-11/DPP is the wrong precedent for a multi-file human-readable folder" negative finding
included, so the search is not repeated.

---

## 3. Assessment and recommendation

### Judgement

Against the standards above, the current scheme's **engine and top-level shape are already
right** — numbered folders, ASCII-safe joined names, a combined index+manifest at the root, an
honest "what's missing and why" section. What is genuinely wrong, by the standards actually
found, is narrower than a full redesign:

1. **No date or version in any name** — the clearest, most-corroborated gap (Netflix's own
   template, general DAM guidance, and export-tool convention all name this independently).
2. **One internal word (`packaging`) doing external-facing duty** with its meaning stated only
   on a page the recipient might not open first.
3. **One overcrowded, unsubdivided folder** (`03-deliverables/`) whose name distinguishes
   nothing inside it — and which is about to grow (P8's item 17, per-language caption files, is
   already planned and would land here too).
4. **The project-slug prefix, correct in principle, becomes noise at scale** inside a folder
   that already carries the project's name once (in the parent folder).
5. **The index page never states its own naming rule**, so a file read out of context (forwarded
   on its own, exactly the case the slug-prefix rule exists for) carries no explanation with it.

### Recommended scheme

Keep the numbered top-level shape (it is already standard); fix the five points above. Concretely:

```
{Project Title} — 2026-08-23.zip                  ← ISO date appended to the writer's own name
└─ {project-slug}-2026-08-23/                      ← same date, inside the archive too
   ├─ 00-START-HERE.html                           ← unchanged position/role; ADD one paragraph
   │                                                  stating the naming rule itself (see below)
   ├─ 01-script/
   │  ├─ {slug}-script.md                           ← renamed from master.md (plain word)
   │  ├─ {slug}-teleprompter.txt
   │  └─ {slug}-script-with-sources.md
   ├─ 02-packaging/                                 ← folder id unchanged; index prose already
   │                                                   explains it — no rename needed once §item
   │                                                   7's naming-rule paragraph exists
   │  ├─ {slug}-title-options.txt
   │  ├─ {slug}-thumbnail-text.txt
   │  ├─ {slug}-description.txt
   │  ├─ {slug}-chapters.txt
   │  ├─ {slug}-tags.txt
   │  └─ {slug}-pinned-comment.txt
   ├─ 03-deliverables/
   │  ├─ {slug}-editor-handoff.html
   │  ├─ shot-list/
   │  │  ├─ {slug}-shot-list.csv
   │  │  └─ {slug}-shot-list.html
   │  ├─ on-screen-text/
   │  │  ├─ {slug}-on-screen-text.csv
   │  │  └─ {slug}-on-screen-text.html
   │  ├─ quote-cards/
   │  │  ├─ {slug}-quote-cards.txt
   │  │  └─ {slug}-quote-cards.html
   │  ├─ captions/
   │  │  └─ {slug}-captions-untimed.txt        ← plus one per language once P8 item 17 ships
   │  ├─ pronunciation/
   │  │  ├─ {slug}-pronunciation.csv
   │  │  └─ {slug}-pronunciation.html
   │  └─ shorts/
   │     ├─ {slug}-shorts.csv
   │     └─ {slug}-shorts.html
   └─ 04-working-notes/                             ← present only when ticked, as today
      ├─ {slug}-brief.txt
      ├─ {slug}-research.txt
      └─ {slug}-comments.csv
```

**What actually changed, and why each change earns its place:**

- **Date appended to the ZIP filename and the root folder** (`{title} — 2026-08-23.zip`,
  `{slug}-2026-08-23/`) — closes gap 1, directly modelled on Netflix's own
  `[Version]_[Date]` field and the general ISO-8601-first rule. A date rather than a bare `v01`
  counter because the studio has no server-side counter to increment and a date is what the
  writer already sees on screen (`generatedAt`); this also folds cleanly into the **already-
  planned** P8 item 2 (QUALITY-002, "restate revision before sending") — the same fact reaches
  both the confirmation line AND the filename, one source of truth.
- **`master.md` → `script.md`** — closes gap 6(jargon), no behavioural change, pure rename.
- **`03-deliverables/` gains six one-word subfolders**, one per deliverable kind — closes gap 3.
  This is the one place a genuine reshape is warranted, not just a rename: the folder is already
  the packet's biggest, and P8's own planned per-language captions (item 17) will make it bigger
  still without this. `editor-handoff.html` stays loose at the top of `03-deliverables/` (not in
  its own subfolder) because the recipe's own note already calls it "the page to send if you send
  only one" — it is the folder's front door, the same reason `00-START-HERE.html` sits outside
  every numbered folder.
- **`00-START-HERE.html` gains one short paragraph stating the naming rule itself** — closes gap
  7, directly modelled on the Harvard/SciLifeLab README guidance found above: "every file in this
  folder starts with the project's name and today's date, so a file forwarded on its own still
  says which project and which handoff it came from." This is prose only — no new data, no new
  computation, reusing facts (`projectTitle`, `generatedAt`) already passed into
  `publishIndexHtml`.
- **The project-slug prefix stays** (gap 4 is *named*, not fixed by removal) — R8's own reasoning
  in the code is correct and is real, cited, industry practice (Netflix, Frame.io, MASV all
  require it); removing it would trade "scannable inside the folder" for "anonymous once
  forwarded," which is the worse failure. The fix for gap 4, once the deliverables subfolders
  above exist, is that the differentiating word no longer needs scanning past the prefix inside
  each single-purpose subfolder — `shot-list/{slug}-shot-list.csv` only has one other file in the
  same folder to distinguish itself from (`.html`), not eleven.
- **`02-packaging` and `04-working-notes` keep their current names** — once the naming-rule
  paragraph exists on the index page (above) and the OUT/INTERNAL distinction is *already*
  correctly stated in existing prose (ADR 0027's own "held back" / "never in the folder"
  language), renaming these purely for vocabulary reasons would cost a revision bump (below) for
  a small, debatable gain; **not recommended** unless the owner independently dislikes those two
  specific words after seeing the naming-rule paragraph in place.

**Gating note (CLAUDE.md, feature availability is data per project type):** nothing in this
scheme needs new per-type gating. The recipe is currently declared identically by all five
Formats (`deliverableSetIds: ['publish.long-video']`); the folder/file naming scheme applies to
whichever items that recipe includes for a given document (already correctly filtered by content,
and — once C-082/P8 lands — by `Format.editorSurface`). The rename is orthogonal to *which* files
ship; it only changes what the ones that do ship are called.

### `PUBLISH_BUILDER_REVISION` impact

**Every change above is a [BYTES] change and requires one `PUBLISH_BUILDER_REVISION` bump**,
covering the whole rename in one pass (the file's own existing convention — "do the packet
once," already the pattern for every prior dated entry in that comment block, including
prior *pure display-string* changes such as the ISO-date-display fix). The reasoning:

- ADR 0021 point 4 digests each artifact over **"identity, safe leaf filename, MIME type, and
  exact text/bytes"** — filename is a literal input to the digest, so renaming any leaf changes
  the digest even when the file's own content text does not change.
- `PublishedArchive.paths` (the list `PublishView.tsx` reports back to the writer) changes for
  every renamed folder/file, and `productionFreshness`'s stale-output comparison is keyed off
  these same recorded facts.
- The date-in-folder-name change is the largest of the group: it makes `publishFolderName`/
  `publishEntryFilename`'s OUTPUT depend on `generatedAt` in addition to the project title, which
  is a genuine, first-time behavioural change to those two functions (today they are pure
  functions of the title alone) and would need its own dated paragraph, same as every other
  behaviour change in that file's history.

**Where the bump lives:** `packages/core/src/publish.ts:462` (currently `'2026-08-23b'`, per P8's
C-082 fix already landed today) — a rename pass would take the next same-day letter suffix if
shipped today, or the next calendar date otherwise, per the file's own documented convention.
**Where the change lives:** the folder/file *names* are pack data (`publishRecipes.ts`) and can
move without a core change for the subfolder/rename items; the **date-in-name** item is the one
piece that requires a small, real change to core (`publishFolderName`/`publishEntryFilename`
signatures gaining a date input) rather than being pack-data-only.

---

## Summary for the owner

- **Biggest problems today:** no date or version anywhere in the packet's names (two hand-offs of
  the same project are indistinguishable by name alone); one internal word (`packaging`) and one
  jargon word (`master.md`) doing external-facing duty with no on-the-spot explanation; one
  overcrowded, unsubdivided folder (12 files, 6 kinds, one folder).
- **What's already right and should NOT change:** the numbered top-level folders, the combined
  index+manifest file at the root, and the project-name-on-every-file rule (all three are real,
  cited, standard practice — not the owner's own habit).
- **Strongest single precedent:** Frame.io's own published file-naming guide — the one source
  built for exactly this studio's situation (a small crew, human recipients, no ingestion
  pipeline) rather than for broadcast automation. Netflix's IMF naming guidance is the strongest
  source for the date/version fix specifically.
- **Recommended fix, in short:** append the hand-off date to the ZIP and root-folder names; split
  `03-deliverables/` into one subfolder per deliverable kind; rename `master.md` to `script.md`;
  and add one sentence to `00-START-HERE.html` stating the naming rule itself. Everything else
  stays as shipped.
