# N8 walkthrough — One job, many documents (2026-08-18)

Fresh browser, fresh IndexedDB, English and Arabic. Evidence for **ADR 0037**, which builds out ADR 0029's D1. This is provenance, not authority.

Driven at `http://localhost:5183` (`studio-n8`). Where the in-app browser's synthetic keys do not reach the ProseMirror canvas, the writing was driven with `execCommand('insertText', …)` on `.pc-editor`, which is the route the 2026-08-17 walkthrough already established for this harness.

## What passed

**§1 — the brief belongs to the job.**

- `File ▸ New project ▸ Long video` → the tree's Brief row opened a view whose strapline reads **"For the whole job — Long video"**, with the line *"Every document in this project shares it — the script, and anything cut from it."*
- Typing the one idea wrote it to the **project record**, not the document: IndexedDB showed `projects[…].metadata.brief.fields['key-message']` filled and the document carrying **no `brief` key at all**.
- The one idea pinned live to the promise strip, in English and (second run) in Arabic, RTL-correct inside the LTR chrome.
- Reload → the brief came back from the project record. Opening the **promoted Short** showed the SAME idea in its strip beside the Short's own title and its own opening line — the inheritance ADR 0029 described, working.
- Automated beside it: an older project (typed, one Script, brief on the DOCUMENT) opens showing those lines with **nothing written to disk**, and the first keystroke lifts them to the project while leaving the document's own key exactly where it was.

**§2 — Packaging and Deliverables under each document.**

- The tree read, by `aria-level`: `1 Long video` · `2 Brief · Documents · Materials · Transcripts` · `3 Script` · `4 Sections · Comments · Shorts to cut · Packaging · Deliverables · Cuts · Versions` · `5` the seven deliverables. Packaging and Deliverables are no longer root nodes.
- Opening the promoted Short moved BOTH nodes under it, and the Script (now closed) drew none — so with two documents in the job the target is never ambiguous.
- The Short's Packaging header read **"For الاختبار الذي فشل · published to YouTube"**, and exactly one tree row held `aria-current="page"`.

**§3 — Hand off's chosen scope.**

- With two documents the view showed a **Which documents** section: two checkboxes, both ticked, each with its Format and its own size (`Video script · about 8 KB`, `Short · about 6 KB`), the open one tagged `open`. The run line read `2 documents · 11 items · about 14 KB`.
- Unticking one dropped it to `1 document`; unticking both greyed the button.
- The archive: `unzip -t` clean, 21 entries. `long-video/script/01-script/long-video-script-master.md` and `long-video/document-2/01-script/long-video-document-2-master.md` — each document its own folder, every leaf name carrying project + document slug, all names ASCII, Arabic inside the files.
- **One `00-START-HERE.html` at the root**, reading `Made from 2 documents: Script, الاختبار الذي فشل`, with a heading per document and one for the job.
- **The job's brief appeared once**, at `long-video/04-working-notes/long-video-brief.txt`, holding the Arabic one idea — and its printed SHA-256 matched `shasum -a 256` exactly (`5d24439762…`).

**§4 — promoting a marked short.**

- Shorts lens → **"Make this a Short document"** (the pack's own words, with the pack's own sentence as its title attribute). Pressing it made a `format.short-video` document in the SAME project, named by the short's own title, and **left the writer on the script**, with a notice saying so and offering **Open it**.
- The new document held `Cold open` (the written hook, under the Short Format's own opening slot) then the marked section's own title and body verbatim; its Packaging carried the short's title as the chosen title, the cover line as the chosen thumbnail text, and the caption as the description.
- The script was untouched: its section still marked, its short plan still written.
- The button then read **"Already a document"**, disabled — greyed, never hidden.
- Arabic run: identical, with the Arabic title, hook, cover line and caption all landing RTL-correct in the new document, its Packaging and the promise strip.

**Everywhere.** Zero horizontal document overflow at 1440px and at 700px. **No console errors in a fresh tab** (the two `useStudio must be used within a StudioProvider` errors seen mid-session were HMR artefacts and did not reproduce in a fresh tab).

## Five defects found here, and fixed

1. **The promoted hook beat read "COLD OPEN Hook"** over the hook text and "Hook" again over the marked section — the duplication ADR 0026 refused in the outline. The beat now takes the target Format's OWN opening-slot label, so the pack names it once.
2. **Promotion switched away from an unsaved script**, putting the mark, the plan and the words behind a crash backup for no reason the writer asked for. It no longer leaves the document you are in; the notice offers the way over.
3. **The job's brief was written once per document** — two identical `brief.txt` files — **and said twice** that it was being held back. `PublishItem.scope: 'job'` is new pack data: the file is written once at the root, and `publishPreflight` now emits one held-back finding per ITEM (it was one sentence naming several, which could not be split between the job and its documents).
4. **Hand off refused the whole folder** the moment the Short was ticked: *"Format `format.short-video` does not declare Deliverable Set `publish.long-video`."* A job hands off under ONE recipe, so every Format a Long-video job may hold now declares that job's set — true rather than a fiction, since a Short document really does produce those files. And the **report could not see that refusal**, which is exactly the gap `FR-U059` exists to close, so `publishPreflight` now reports it in the engine's own words before the button.
5. **An Arabic document's folder came out as `project`** — `publishFolderName`'s fallback — reading inside the project folder as though that document were the project. A document title the slug cannot survive is now named after its position: `document-2`.

Every one of the five is pinned by a test in the same commit.

## Automated acceptance

**814 core + 841 Studio tests**, all workspace typechecks, Studio ESLint and Stylelint, the production build, the Feature Register guard and `git diff --check`, all green.

New this phase: `packages/core/src/oneJobManyDocuments.test.ts` (the migration, the folder names, the promotion, a multi-document `.ktb`), `apps/studio/src/pages/editor/OneJobManyDocuments.integration.test.tsx` (the tree's per-document nodes and the promotion driven through the DOM), plus the scope cases in `PublishView.test.tsx`, the multi-document archive cases in `publish.test.ts`, the two migration cases in `BriefView.test.tsx`, and the multi-document Project Copy case in `ktbArchive.test.ts`.
