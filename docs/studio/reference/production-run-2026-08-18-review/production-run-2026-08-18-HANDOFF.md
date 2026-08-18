# HANDOFF — Katib Studio Arabic production run, 2026-08-18

For the agent re-running this job. The previous agent's process crashed mid-run. This file
is what it proved it had done, what it learned the hard way, and what is left.

Everything below that describes app behaviour is taken **only** from the crashed agent's
transcript. Where the transcript does not settle a question, this file says "unknown —
check first" rather than guessing. Verify state in the app before trusting any of it.

---

## 1. Current state on disk

- `docs/studio/reference/production-run-2026-08-18/` — **exists, empty**
- `docs/studio/reference/production-run-2026-08-18-shots/` — **exists, empty**
- No package, no deliverable text files, no screenshots, no diary survived.
- The two report files (`…-partial.md`, this file) were reconstructed after the fact from
  a transcript digest. They are the only artefacts.
- Old run's scratchpad was under session id `81b2b461-d355-4a2e-8f8f-8004f83c969a`:
  `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/81b2b461-…/scratchpad/research/`
  containing `source.docx`, `unzipped/`, `extracted.txt` (28,324 chars), `extracted.b64`,
  `my-notes.md`, `cors_server.py`. **Check whether it still exists**; if not, re-extract
  (recipe in §5).

**Servers.** The brief you were given says the dev server was down. At the time this
handoff was written a node process *was* listening on `[::1]:5175`, which may be a leftover
or another session. Check before starting a second one:
```
lsof -nP -iTCP:5175 -sTCP:LISTEN
```
The crashed run started it with `preview_start {"name": "studio"}` (port 5175, tab id
`seed`). A stray Python file server it started on `127.0.0.1:8899` is **no longer
listening** — it died with the process.

---

## 2. What the dead agent actually got done inside the app

The app persists to browser storage and survived a full tab close/reopen mid-run, so most
of this is probably still there. **The one thing that is genuinely in doubt is the script
body — see the warning at the end of this section.**

### Certainly created (and explicitly saved)

**Project.** Name **حتمية الحرب**, type **Long video**, created via
`File ▸ New project ▸ Long video` (not the home-screen button). Navigator confirmed showing
`حتمية الحرب / Long video` with the full tree: Brief · Documents · Comments · Shorts to cut ·
Packaging · Deliverables (shot list, on-screen text, quote cards, captions, pronunciation,
shorts export, editor handoff) · Cuts · Versions · Materials · Transcripts.

**Document.** One pre-seeded document named **Script**, format **Video script**, created
automatically with the project. It was **never renamed** — it is still called "Script".

**Brief — all four fields filled, in Arabic, then saved via File ▸ Save:**
- The one idea: `الحرب في السودان ليست صراعًا بين جنرالَين، بل انهيار مؤسسي طويل الأمد حوّل الذهب والدستور والدعم الدولي إلى أدوات لإطالة القتال.`
- Who it's for: `مشاهد عربي مهتم بالشأن السوداني والأفريقي، يتابع الأخبار لكنه لا يفهم كيف تحوّلت هذه الحرب إلى ما هي عليه، ويريد تفسيرًا هادئًا يتجاوز شعارات الطرفين.`
- What they should do: `شارك الفيديو مع من يريد فهم جذور الحرب لا تفاصيلها اليومية فقط، وتابع القناة لحلقات قادمة عن مسارات الحل.`
- The angle: `لا نبحث عن "من بدأ أولًا"، بل نقرأ الحرب كنتيجة لثلاث طبقات متراكمة: فشل دستوري داخلي، اقتصاد حرب قائم على الذهب، وتدخل دولي استفاد من الفوضى بدل أن يوقفها.`

**Research attached — one Material, then saved via File ▸ Save:**
- Title: `حتمية الحرب : عن مصيرنا وقليل من الأمل`
- Source: `ملف بحث مقدَّم من صاحب المشروع (Word، بلا ناشر معلن) — San 3/حتمية الحرب.docx`
- Notes: the **full 28,324-character** research text, injected via JS native setter.
  DOM check confirmed `value.length === 28324` after the set.
- Direct quotation / Rights: **empty**.
- Still marked **Unused / Not linked to a section yet**.

### Done but NOT confirmed saved

Everything after the material save. In transcript order:

**Four default section headings renamed** (triple-click the heading, type over it):
| Role tag | Heading now reads |
|---|---|
| HOOK | `دم، ودم، ودم` |
| CONTEXT | `المقدّمة: نفكّر في المستقبل` |
| PAYOFF BEAT | `الخلاصة: السؤال الذي يهم` |
| CTA | `وقليل من الأمل` |

**Four sections added** between Context and Payoff beat, via `Insert ▸ Add section after…`,
each given an Arabic heading and **no role assigned**:
1. `الفصل الأول: صراع الروايات`
2. `الفصل الثاني: الدستور على مقصلة الساسة`
3. `الفصل الثالث: حين يتوحّش العالم`
4. `الفصل الرابع: من يملأ الفراغ`

**Four bodies written** (Arabic, typed directly with the `type` action):
| Section | Chars typed | Words reported by Inspector |
|---|---|---|
| Hook | 531 | 100 |
| المقدّمة (Context) | 755 | 131 |
| الفصل الأول | 939 | 157 |
| الفصل الثاني | 938 | 156 |
**Total ≈ 544 words.** Chapters Three and Four, the payoff and the CTA are **headings only,
empty bodies**.

> ### ⚠️ CHECK THIS FIRST
> The last `File ▸ Save` recorded in the transcript happened **immediately after the
> material was added and before any heading was renamed or any body text typed**. Nothing
> in the transcript shows a save after that. The status line was observed to sit on
> "Unsaved changes" and ⌘S does not work (§6). So all eight headings, the four added
> sections and all 544 words **may or may not have reached storage**.
>
> **First action of the new run:** open the project and look. Then, whatever the state,
> immediately do `File ▸ Save` from the menu before touching anything.

### Cleaned up / left in the Trash
- A first, wrongly-created project also named **حتمية الحرب** of type **Blank project** was
  deleted. Its document, **"Untitled Video script"**, is **in the Trash** — leave it or
  purge it, but do not confuse it with the live Script.
- A stray **"Untitled project"** was created and deleted.

### Possible loose end
Clicking into what should have been Chapter Three's body showed **"Untitled section, 0
words"** in the Inspector while Chapter Four's heading sat directly above the placeholder.
Either (a) there is a stray empty section between chapters 3 and 4, or (b) the Inspector
was not syncing. **Unresolved — the crash happened on the very next action.** Read the
section tree and confirm there are exactly eight sections, not nine.

### Pre-existing content — DO NOT TOUCH
- ~12 documents in the generic **Writing** bucket.
- Eight or nine projects literally named **"Long video"**, each with one Script.
- A **Tutorial project** containing **"Start here"** (safe to read via `get_page_text`).
- **One of the existing Long video Scripts is showing a stale "Unsaved changes… Restore /
  Dismiss" banner from a previous session.** Do not click either button. Navigate away with
  `← Library`.

---

## 3. Remaining steps, in order

1. Verify project state (§2 warning). Save immediately with `File ▸ Save`.
2. Confirm the section count and remove any stray "Untitled section".
3. Rename the document from **Script** to something Arabic and real.
4. Set the **runtime target** to 10–12 minutes. *The previous run never found where this
   lives.* Look in Packaging first, then the Inspector with the document (not a section)
   selected, then Preferences.
5. Assign a **role** to each of the four added chapter sections via the Inspector's Role
   control.
6. Write the four missing bodies: Chapter Three, Chapter Four, the payoff (`الخلاصة`) and
   the CTA (`وقليل من الأمل`). Target ≈ 1,700 words total.
7. Link the material to the sections that use it, so **Coverage** stops reading "No source
   linked" and the material stops reading "Unused".
8. Mark the **Shorts** moments in the script.
9. Fill **Packaging**: title, description, tags, chapters.
10. Fill every **Deliverable**: shot list, on-screen text, quote cards, captions,
    pronunciation guide for the Arabic names (حميدتي / محمد حمدان دقلو، البرهان، البشير،
    محمود درويش)، shorts export, editor handoff.
11. Derive the **newsletter**, the **thread** and the **article** via `File ▸ New from
    Script`, each rewritten for its own medium — not copies.
12. Save every deliverable's visible text into
    `docs/studio/reference/production-run-2026-08-18/` **as it appears on screen**, one file
    each.
13. Ship the package with nothing placeholder in it.

Desktop viewport only — `resize_window` to **1440×900**. Do **not** use the mobile or tablet
presets; the run was explicitly told desktop-only.

---

## 4. Traps — do not lose this time twice

**Never run `screencapture`.** It captured the user's **real physical desktop**, which had
an unrelated Safari window open on a job application containing personal data. The Browser
pane is *not* isolated from the real display. There is no safe way found to persist a
Browser-pane screenshot to disk; do not go looking again. Write descriptions instead.

**Do not use the home-screen `+ New project` button.** It makes a **Blank project** with no
Brief, no Packaging and no Deliverables, offers no type choice, and gives no way to convert
afterwards. The only correct path is **`File ▸ New project ▸ Long video`**.

**Do not use the home-screen quick-start `+ Video script`.** It creates the document in the
generic **Writing** bucket, and then you have to fight the move picker (below).

**`File ▸ Add document` is inert.** It has a submenu arrow. Hover shows nothing, click
closes the menu, no dialog, no document, no message. Tried four ways. Skip it.

**Submenus:** hover does **not** open them and the keyboard does **not** work in the menus
(Down then Right produced no highlight). Click the menubar item, then **click** the submenu
parent. `New project` opens its flyout on click; `Add document` does not, despite looking
identical.

**The "Move to another project" picker is nearly unusable.** Fixed box of ~5–6 rows, no
wheel, no arrow keys, no type-ahead filter, no visible scrollbar, and a taller viewport does
not enlarge it. The only thing that worked: `left_click_drag` near the right edge *inside*
the dropdown (≈ x 587 at a 1280×2400 viewport) — a scrollbar thumb appears and the list
moves. Avoid needing it at all by creating the project first with the right type.

**`⌘S` does not save.** `File ▸ Save` from the menu does. At 1440×900 with an 800-wide
screenshot frame: File at ≈ (22, 13), Save at ≈ (25, 158).

**`⌘J` does not open the Shelf** although the View menu shows that shortcut. Click the menu
item.

**Search does not find projects by name.** Typing `حتمية` into "Search all your writing"
returned nothing, even though that is the project's name.

**Clicking a section row in the Navigator does not scroll the page to it**, despite the
tutorial saying it does. It only changes the Inspector selection. You must scroll manually.

**Toasts can stick permanently.** A "Moved… Undo" toast never auto-dismissed and its close
button ignored every click, covering the bottom-right corner (over the Shelf/Findings
controls) until the tab was reloaded. Confirmed real, not a stale-page artefact. Remedy:
`tabs_create` → `navigate` to `http://localhost:5175` → `tabs_close` the old tab.

**Deleting a project has no confirmation.** One click on the row's bin and it is gone. Also:
a project's bin only appears once the project is empty; project rows show only Open, "Save a
copy" and a rename pencil while they still contain a document. Deleting the last document
does *not* remove the project.

**`Enter` does not commit a new project name.** Click elsewhere to blur.

**`zoom` with a region is not supported** in the Browser pane — it returns the full
screenshot.

**`scroll_amount` maximum is 10.**

**Refs go stale** after any typing or re-render. Re-run `read_page` immediately before any
click by `ref`.

**Screenshot frame ≠ viewport.** Screenshots came back 800px wide while the viewport was
1440. Always take coordinates from the most recent screenshot, never from the viewport size.

---

## 5. Techniques that worked — reuse these

**Typing Arabic into the editor.** The plain `computer` `type` action reached the
ProseMirror editor perfectly, in single calls of up to ~940 characters, with correct
right-to-left rendering. **No JavaScript was needed for the script body.** Do not
over-engineer this.

**Confirming the caret is in the right section — MANDATORY before every body.**
After clicking a "Write…" placeholder: screenshot, read the Inspector's section name and
word count, and only then type. The one time this was skipped, 939 characters landed at the
end of the previous section, joined with no space, and cost a 287-word delete plus a 755-
character retype. Word count should read **0** for an empty section before you start.

**Reliable scrolling.** `left_click_drag` on the browser's own scrollbar at the far right
edge of the viewport (≈ x 796 in the 800-wide screenshot frame), in 150–220px steps. The
`scroll` action frequently returned `computer timed out after 30s / The Browser pane is
currently hidden` — **often the scroll had actually happened**; always screenshot to check
rather than blindly retrying. Drags started inside the content area select text instead of
scrolling; click a neutral spot afterwards to deselect.

**Pushing a large string into a React-controlled textarea.** Native setter plus synthetic
events, wrapped in an IIFE (see next note):
```js
(function () {
  const t = Array.from(document.querySelectorAll('textarea'))
    .find(x => x.placeholder && x.placeholder.includes('Quote'));
  if (!t) return JSON.stringify({found: false});
  const set = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  t.focus();
  set.call(t, window.__researchText);
  t.dispatchEvent(new Event('input',  {bubbles: true}));
  t.dispatchEvent(new Event('change', {bubbles: true}));
  t.blur();
  return JSON.stringify({found: true, newLength: t.value.length});
})();
```

**`javascript_tool` quirks.** No top-level `await` (it is not a module). Script scope
persists between calls, so a bare top-level `const foo` will throw
`Identifier 'foo' has already been declared` on the second call — **always wrap in an
IIFE**. Use promise chains instead of await.

**Getting a big file into the page.** Inline base64 is too large to pass (63.6 KB of
base64 for a 48 KB file). Serve it locally with CORS and fetch it:
```bash
cd "<scratchpad>/research"
cat > cors_server.py <<'EOF'
import http.server, socketserver
PORT = 8899
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()
with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    httpd.serve_forever()
EOF
nohup python3 cors_server.py > server.log 2>&1 &
```
then in the page:
```js
fetch('http://127.0.0.1:8899/extracted.txt')
  .then(r => r.text())
  .then(t => { window.__researchText = t; window.__researchLoaded = t.length; });
'started';
```
**Kill this server when you are done** — the last run left it running and only lost it to
the crash.

**Re-extracting the research from the .docx**, if the old scratchpad is gone:
```bash
cp "/Users/monzirbashir/Downloads/San 3/حتمية الحرب.docx" ./source.docx
mkdir -p unzipped && unzip -o source.docx -d unzipped >/dev/null
python3 - <<'EOF'
import xml.etree.ElementTree as ET
NS = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
root = ET.parse('unzipped/word/document.xml').getroot()
body = root.find(NS + 'body')
paras = [''.join(t.text or '' for t in p.iter(NS + 't')) for p in body.findall(NS + 'p')]
open('extracted.txt', 'w', encoding='utf-8').write('\n'.join(paras))
EOF
```
Expected: 90 paragraphs, 28,324 characters, 4,237 words. The file has **no** `docProps` —
no author, no publisher, no metadata of any kind. Do not claim one.

**Reading a document without editing it.** `get_page_text` is non-destructive and was how
"Start here" was read safely. Prefer it to clicking around inside other people's projects.

**Reading structure.** `read_page` with `filter: "interactive"` for controls,
`filter: "all"` for the tree. `ref_id` scoping returns only that node's subtree — floating
menus and dropdowns are rendered elsewhere in the DOM and will not appear under the button
that opened them. Note that menu items and tree rows come back **unnamed** (the label sits
on an inner `generic` element), so match on position in the list, not on name.

**Navigating between panels.** `← Library` at ≈ (38, 48) goes back. Panels open from the
Navigator tree (Brief, Materials, Packaging, Deliverables) and swap the middle of the
screen. `Materials` has a `Close Materials` button; closing it collapses it back into the
tree with a count beside it.

**Section work.** Rename a heading: `triple_click` on it, then type. Add a section: put the
caret in the section you want to follow, then `Insert ▸ Add section after…` at ≈ (100, 13)
then ≈ (151, 45).

---

## 6. The durability rule — this is why the last run produced nothing

The dead agent kept its diary **in its own context** ("diary entry recorded in memory") and
its screenshots inline in the conversation. When the process died, all of it died with it —
roughly two hours of work, about forty findings, and every picture.

**Do not do that.**

1. **Append the diary to disk every few actions.** Open
   `docs/studio/reference/production-run-2026-08-18-diary.md` and `>>`-append to it after
   every two or three meaningful steps: what you clicked, what you expected, what happened,
   what surprised you. Never batch it up "for the end". A one-line bash append is enough:
   ```bash
   cat >> "docs/studio/reference/production-run-2026-08-18-diary.md" <<'EOF'
   - [step] clicked X, expected Y, got Z
   EOF
   ```
2. **Save each deliverable's text the moment it is visible on screen.** As soon as a shot
   list, a caption block, a pronunciation guide, a title, a description or a derived
   newsletter exists in the app, copy its text into its own file under
   `docs/studio/reference/production-run-2026-08-18/`. Do not wait for the package step.
   If the process dies at minute fifty-nine, everything written so far must already be on
   disk.
3. **Screenshots cannot be saved** (see §4). Replace them with a written description in the
   diary at the moment you would have taken one, including what was on screen and where.
