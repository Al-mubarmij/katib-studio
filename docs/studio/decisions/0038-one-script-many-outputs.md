# ADR 0038 — One script, many outputs: a seeded copy, and a lineage stamp

- **Status:** Accepted. Amended by ADR 0258 point 6 (2026-12-26): a Format can say that the documents made from it start empty (`Format.targetsStartEmpty`), and the Message does. A script's newsletter, thread and article still start with the script's words.
- **Date:** 2026-08-18
- **Phase:** N9, adopted by the owner on 2026-08-17 as proposal §N9 and built here
- **Builds on:** ADR 0002 (formats are DATA a registry resolves), ADR 0007 (every Format is a first-class starting point; `repurposeTargets` declared), ADR 0004 (a plainly labelled value, never a score or a verdict), ADR 0008 (complementary capabilities ship as one unit), ADR 0011 (explicit save; no autosave), ADR 0013 (the containers and the command registry), ADR 0020 ("repair visibility, not a quality verdict"), ADR 0021 (the packet engine's Format↔set gate), ADR 0029 (a project is one video's JOB), ADR 0037 (per-document nodes, the chosen Hand off scope, and a promoted Short as the FIRST copy-made-once)
- **Evidence:** [`reference/repurposing-research-2026-08-17.md`](../reference/repurposing-research-2026-08-17.md) — read in full before this was written; every option below is weighed there with its citations
- **Supersedes:** nothing. It makes `Format.repurposeTargets` mean something for the first time and narrows the Video script's own list; both are recorded below.

## The question

The roadmap's Phase 3 row has said the same thing since the 2026-08-12 completeness
sweep, and it names both halves in one sentence:

> **Optional repurposing** — turn a whole piece into another format on demand
> (long → newsletter) **+ ↩ recovered — a stale-output guard** (a derived piece flags
> stale when the source changes, so it can't quietly misrepresent it).

Under ADR 0029 a project is one video's JOB — the script, plus what is cut from it — so
the newsletter, the thread and the article belong in the same project as the script.
Nothing built them. `File ▸ Add document` makes a BLANK document of any Format and
records no relationship at all, which is the option the research calls (a) and rejects:
it throws away the entire point of "repurposed FROM the script".

And `Format.repurposeTargets` has been declared, documented — *"the optional repurpose
action reads these"* — and **read by nothing** since ADR 0007. Every occurrence outside
test fixtures was dead data.

## The decision

**Copy the script's own words into a new document of a Format the pack says it turns
into, stamp where they came from, and stop.** Then, in the same commit, **the derived
document states whether that script has been SAVED since — and never updates itself.**

Six parts.

### 1. `Format.repurposeTargets` becomes the declaration seam

`File ▸ New from Script` is one row per id in the OPEN document's Format's own
`repurposeTargets`, resolved against the registry. Adding a target is adding an id to a
pack (ADR 0002); an id no registered Format answers to is dropped rather than offered,
because a menu row that could create nothing is worse than no row.

**`format.short-video` came off the Video script's list, and that is a decision rather
than an omission.** The moment the field MEANS "what New from Script offers", a Short
does not belong in it: a Short is cut from ONE MARKED SECTION and already has a better
route — `edit.promoteShort` (ADR 0037 §4) — which carries the mark, the hook, the title,
the cover line and the caption with it. Seeding a whole twelve-minute script into a
Format capped at 45 seconds would be the studio doing something no writer asked for.
Nothing is lost: Shorts still work, from the other direction. The research says the same
thing from the other end — Shorts "already work the other way".

### 2. Three targets, all pack data

**Newsletter** already existed and is CONFIRMED rather than changed: its roles, its
`read-min` unit and its 240-wpm reading pace were already right, and what it gained is
the trade's own conventions as slot hints — a subject line at the 30–40 characters a
phone shows, the dek named as the preheader that email clients treat as its own field.

**Thread** is new, and it is the Format that finally spends `LengthUnit`'s reserved
`'posts'` — a unit the type system has carried since it was written with **no Format
ever using it**. That is not a coincidence: a thread's length is a COUNT, not a clock,
and neither words nor minutes tells the writer the thing they need. **One section is one
post**, so the ticker reads "49 words · 4 posts". Its structure is the convention every
cited guide describes — a hook post, one clear point per post, a closing post — and it
deliberately shares the `hook` and `cta` role ids with the Video script, which is what
makes §3's matching work with no mapping table.

**Article** is new, and it is close to the Newsletter without being a copy of it: the
two OPEN differently. A newsletter opens with a SUBJECT LINE, an email field with an
email's constraints; an article opens with a HEADLINE and a DEK. It is measured in
`words`, the unit the whole trade quotes an article in, and the current 1,500–2,500
guidance is a labelled hint rather than a cap, because this studio states conventions and
never gates a keystroke (ADR 0026).

Both new Formats declare `deliverableSetIds: ['publish.long-video']`, for exactly the
reason the Short and the Newsletter do (ADR 0037 §3): a job hands off under ONE recipe,
and the packet engine requires the document's Format to vouch for the set being
assembled (ADR 0021). A Format a Long-video job may hold has to declare that job's set.

### 3. The mechanism is (b), a seeded start — and (c) and (d) are refused

The research weighs four options and recommends (b). This adopts it.

- **(a) a blank document** — already exists, and records no relationship. Refused as the
  whole point.
- **(b) a seeded start** — Scrivener's and Ulysses' duplicate-then-diverge, and
  Descript's "several independent compositions from one source". **Adopted.**
- **(c) the script as linked MATERIAL beside a blank target** — genuinely valuable and
  genuinely not ready: `MaterialItem`s live on one document, and ADR 0020 lists
  cross-document links as out of scope in its own words. It needs its own ADR lifting
  that link model from within-document to cross-document. **Named here as not built**,
  so it cannot be lost by omission (ADR 0008's rule about capabilities and lists).
- **(d) live transclusion** — DITA's `conref`, Notion's synced blocks. **Refused
  outright.** A transcluded newsletter is a VIEW, not a document the writer owns and
  rewrites; it fights the writer's own edits, which ADR 0003's direct-manipulation law
  will not have; and it makes the guard the roadmap asked for meaningless by
  construction, because a live mirror is definitionally never behind.

**No AI, and this is the point rather than a limitation.** Not one word of new prose is
written. The seed carries the writer's own sentences verbatim, which is precisely the
promise the AI repurposing tools structurally cannot make, and the rewriting is the
writer's work — by hand, as it would be if they pasted.

### 4. Where the words land: by role, then in the body slot

The new document starts as the target Format's OWN structure, exactly as a blank one
would, including `seed: false` (ADR 0026). Then each source section is placed:

- **By ROLE, where the two Formats agree.** A script's `hook` lands in the Thread's
  `hook`; its `cta` lands in the Thread's `cta`. This needs no mapping table and invents
  no vocabulary: two Formats using the same role id mean the same beat, which is the
  whole reason `SectionSlot.role` is an id rather than a label. A capped slot that is
  already full sends the next one to the body.
- **Otherwise into the target's REPEATABLE slot** — the one declared with no `max`,
  which is what a Format means by "the body goes here". They arrive in the script's own
  order, keeping the writer's own titles, and the empty placeholder the skeleton put
  there is consumed by the first of them rather than left standing above them.

A slot nothing matched keeps its empty placeholder, so a seeded newsletter still opens on
the empty Subject and Dek a blank one would have. A Format with no repeatable slot at all
takes the remainder as plain sections at the end: **nothing is ever dropped.**

**What travels:** the titles, the bodies verbatim, and the writer's own FORMATTING (ADR
0035's marks) — safe precisely because a mark is a span over the same plain string and
the string is copied unchanged, so every offset still points at the character it pointed
at. **What does not, deliberately:** the brief (it belongs to the JOB and the derived
document is in the same job — ADR 0037 §1), the comments, the research links, the held
beats, the takes, the cuts, the versions and the Short marks. Each is either the job's
already or a record about the VIDEO, and an anchored record copied onto words in another
document would anchor at nothing.

### 5. The lineage stamp — the first document-to-document record that names a POINT IN TIME

`DocumentAncestry` gains a `derived` arm: the source's id and title, the source's newest
saved VERSION at copy time (its id, its label and its date), and when the copy was made.

It is a **one-time fact and never a live link.** Nothing reads it to rewrite this
document, and editing the source cannot change a character here. Its whole job is to let
the derived document say two true sentences.

Two details are decisions rather than plumbing. **The version's DATE and LABEL are stored
beside its id**, because history is capped at 50 saves per document and the save this
names can age out of the store — the sentence has to stay true when it does. And **a
source that had never been saved gets no version**, rather than an invented one; the
stamp still records the moment and the words it copied.

`.ktb` carries it: the reader validates the new arm strictly like the other two, and the
importer re-points BOTH ends — the document id and the version id — after every id is
known, because versions are reminted on import and an un-remapped stamp would point at a
save nobody has. A stamp whose version the file did not carry keeps the stamp and loses
only the id.

### 6. The stale-output guard, in the same commit (ADR 0008)

The derived document's page says where it came from and whether that source has been
**SAVED** since, with two acts: go and look at it, or put the two saves side by side in
the read-only two-version comparison that already ships (`FR-U177`).

**It says SAVED, not "out of date", and that is the honest word.** Saves are what the
studio actually knows. It has not compared a word of the two documents and it is not
going to: the writer has been rewriting this one on purpose, so "different" is the normal
state and would be a useless thing to announce. A save is a real, dated, checkable
event — ADR 0004's kind of value — and the writer is the one who decides whether it
matters. It is also why a source saved with no change at all still says so: the studio
would have to lie about what it measured to say anything else.

The shape is Google Docs' linked-object pattern **minus even the Update button**: the
copy stays a copy, a plain visible line states the fact, and the writer decides what — if
anything — to carry over, by hand. **There is never an automatic update, never a merge,
never a re-seed, never a percentage and never a verdict.** The vocabulary is ADR 0020's
own: repair visibility, not a quality verdict.

The comparison is offered only when BOTH saves are still stored, because a button that
could not open the lens it names is worse than no button. The whole guard is a pure
function of two records that writes nothing anywhere — which is what makes "never
automatic updating" true by construction rather than by care.

## Where it is asked for

**`File ▸ New from Script ▸ <Format>`**, and **right-click the Script in the project
tree**. The tree is how a writer moves around a job (ADR 0023), so it is where "and now
the newsletter" is asked for, on the document it comes from.

The context menu gains a `tree-document` kind, and with it one new row form: a **menu
PATH** rather than a command id. That exists because a group whose rows come from pack
data cannot be listed in a static table, and it keeps every rule N5 built that file on —
the rows are still commands resolved out of the one registry, they still carry the same
labels and greyed states as the menu bar, and they are reachable from the menu bar **by
construction**, because the path IS their menu-bar home.

**Greyed, never hidden, in both off states.** A submenu whose rows all vanished is a
submenu that vanished, so a Format that turns into nothing still shows the group, with one
disabled row saying so in that Format's own word ("A Newsletter is not made into anything
else"). That is ADR 0013's rule for a command that does not apply, and the same shape
"Already a Short document" takes one menu along.

**It lands you in the new document**, unlike promoting a Short (ADR 0037 §4). The two acts
have opposite shapes: a writer promotes three shorts in a row and wants to stay in the
script; a writer who asks for the newsletter is going to go and write it.

## Consequences

- A derived document is an **ordinary document**: it rides Save, History, Cuts,
  Duplicate, Trash, Move and `.ktb` unchanged, appears in the project tree with its own
  Packaging and Deliverables under it (ADR 0037 §2), and Hand off's scope chooser lists it
  like any other.
- **ADR 0011 is untouched.** There is still no autosave; the derived document is written
  once, at creation, exactly as `File ▸ Add document` writes a blank one.
- **The seeded copy carries the LIVE words**, including anything typed since the last
  save, while the stamp names the newest SAVED version. That is why the guard's sentence
  is about saves: over-reporting a save is honest, and claiming a difference the studio
  has not measured would not be.
- `formatTickerReadout` gains a `posts` case and an optional part count. Every other unit
  ignores it, and a caller that cannot say the count falls through to what it said before.
- The Help page **New from Script** is built from the packs, so its list of targets is the
  same list the File menu offers and cannot fall behind it.

## Not included, deliberately

- **AI of any kind.** No rewriting for a platform's voice, no summarising, no
  auto-thread-splitting, no suggestion. The seed is the writer's own words or nothing.
- **Live transclusion**, for the reasons in §3.
- **Option (c)'s Material integration** — the script as a linked source beside the target.
  Real, valuable, later, and it needs its own ADR lifting ADR 0020's link model from
  within-document to cross-document. Named here so it cannot be lost by omission.
- **Anything that updates a derived document.** No "refresh from source", no merge, no
  three-way diff, no re-seed. A writer who wants the new material carries it over by hand,
  which is the only way that respects the rewriting they have already done.
- **A word-level comparison of the two documents.** The guard compares saves, never texts.
- **Cross-project repurposing.** D1 settled it: a follow-up video is a new project, not a
  repurpose target.
- **Repurposing FROM a derived document.** The Thread and the Article declare no
  `repurposeTargets` of their own. A newsletter cut from a newsletter cut from a script is
  a chain nobody asked for, and the field is there if a pack ever wants one.
- **A hard cap on a thread's post.** X's 280 is per POST while `hardCap` means the whole
  document, so declaring it would state something false. It is a slot hint instead.
- **`FR-U097` Prism/Rack of Forms is NOT answered by this.** A writer may now start
  several documents from one script, each a copy made once; that is not a rack that keeps
  several renderings of one piece in step. The decision gate stands.

---

**Dated note, 2026-08-27 (ADR 0135):** `repurposeTargets` gained a SIBLING field,
`Format.standaloneCreation` — one field says what a document turns INTO, the new one
says what can be made WITHOUT turning from anything (only the Short declares it). The
derived route this ADR built is untouched; what changed around it is that the generic
blank "Add document ▸" list is gone, so "Add document from Script ▸" now stands beside
a single "Add a Short" row. Full record: ADR 0135.
