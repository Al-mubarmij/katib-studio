# What a tool shows you BEFORE the edit: "where used" lists in a CMS and an IDE

**Provenance:** Opus 4.8 · subagent · 2026-09-11

**Index summary:** the form C0 instrument 6 went looking for and only half found. Two
products were read in their own documentation: JetBrains IntelliJ IDEA (Find Usages and
the Rename preview) and Sanity (references and the delete confirmation). JetBrains
documents the CONTAINER plainly — a dock at the bottom of the screen, results grouped by
file, a preview beside them, rows you can exclude, and a confirm step called **Do
Refactor** — and does not document what one row prints. Sanity's own docs state the RULE
("a strong reference … will not allow deletion of a document that any other document
refers to") and its own repository states that the delete confirmation is where the
referring documents are shown, but neither states the row. Contentful, whose Links widget
is the closest CMS match, could not be read: every page on `contentful.com` answered HTTP
429 from this environment. Verdict: the placement and the gesture are evidenced, the row
anatomy is not, so a studio card's rows have to be designed from the studio's own
vocabulary and said so. Checked 2026-09-11.

---

## The question

Instrument 6 of C0 puts a list in the Inspector: select a Pillar in the Message and see
every document in the job that carries it, before you rewrite or cut that Pillar. The
grounding pass for C0 recorded that the corpus holds no form for that list
(`reference/c0-grounding-2026-09-11.md` §6, "Form not in corpus"), and named the two real
families to check — a CMS "referenced by" panel and an IDE's find-usages or rename
preview. This entry is that check. It was scoped to two products on purpose.

## 1. JetBrains IntelliJ IDEA — Find Usages and the Rename preview

Read from JetBrains' own help pages on 2026-09-11:

- [Find tool window](https://www.jetbrains.com/help/idea/find-tool-window.html)
- [Search for usages](https://www.jetbrains.com/help/idea/find-highlight-usages.html)
- [Rename refactorings](https://www.jetbrains.com/help/idea/rename-refactorings.html)

**Where it sits.** "By default, the Find tool window appears at the bottom of the screen."
It is a dock, not a dialog, and when there are no results it is not even listed in
`View | Tool Windows`. A list of what an edit touches is docked furniture that appears
when there is something to show.

**What the list is made of.** Results are a pane of rows with a preview area beside them,
where you "check the places where the usages were found". The rows can be grouped, and the
grouping choices are the product's own list: File Structure, Module, Flatten Modules,
Package, Directory Structure, Test/Production, and Usage type. So the row is not a flat
line of text; it is a place, under a heading that is also a place.

**What one row prints is not documented.** The help pages describe the pane, the toolbar,
the grouping and the preview, and never state the anatomy of a single row. The platform
SDK says where the text comes from rather than what it is: the text shown for a found
element is taken from `FindUsagesProvider.getNodeText()`, which each language plugin
implements. That is an honest dead end, and it is recorded here so the next session does
not buy the same search: **JetBrains does not publish the row.**

**The gesture around it.** Rename opens a dialog whose buttons are **Preview** and
**Refactor**, with checkboxes for "Rename in comments and strings" and "Rename in text
occurrences". Choosing Preview "opens the Find tool window with the results of found
usages where you can check the results and confirm the refactoring (Do Refactor)". The
Refactoring Preview tab's own buttons are **Do Refactor** (Alt+D) and **Cancel** (Alt+C),
and "excluded items are not affected", so a row can be taken out of the change before it
runs. Show Usages, the lighter popup, "shows the current scope and total count of usages"
and, past a threshold, "the first hundred usages found and the more usages option on the
bottom".

That last sentence is the one directly useful number in this entry: the product that has
had this problem longest bounds the list at a hundred and puts the rest behind one more
control. The studio's own `BoundedList` (ADR 0140) is the same shape at five, which is the
right bound for a card in a dock rather than a window.

**What is NOT evidenced:** the exact summary wording. "N usages in M files" is widely
quoted second-hand and JetBrains' own pages, read today, do not print it. It is not
transcribed here.

## 2. Sanity — references, and the delete confirmation

Read from Sanity's own documentation and its own repository on 2026-09-11:

- [Reference type](https://www.sanity.io/docs/studio/reference-type)
- [Document actions reference](https://www.sanity.io/docs/studio/document-actions-api)
- [sanity-io/sanity issue #963](https://github.com/sanity-io/sanity/issues/963)

**The rule is documented, in these words.** "A strong reference will enforce that the
document it points to actually exists, and will not allow deletion of a document that any
other document refers to." And the other direction: "the referring document will be
blocked from publishing until the new, referenced, document has been published." A weak
reference "allows pointing to documents that may not exist (yet) or may have been
deleted", set with `weak` on the field.

**Where the editor meets it.** Sanity's own repository puts it plainly: "When displaying
the delete confirmation for a document that other documents refer to, we should support a
way of removing the references from the documents that refers to it" (issue #963, open).
So the moment the referring documents are named is the **confirmation of the destructive
act**, not a standing panel.

**What is NOT evidenced.** The reference-type page describes no UI panel listing incoming
references, and the document-actions page does not describe the Delete or Unpublish
dialogs' wording. No first-party page read today states the row. Sanity's documented
answer for "which documents refer to this one" is a GROQ query run in Vision
(`*[references("...")]`), which is a developer's answer, not an editor's surface.

## 3. Contentful could not be read

Contentful's Links widget — "lists all incoming links to the current entry", one of the
built-in entry-editor sidebar widgets beside status, preview, translation, versions and
users — is the closest CMS match to the instrument, and it is the one product this pass
failed to verify. Every page on `contentful.com` answered **HTTP 429 Too Many Requests**
from this environment, on both the help centre and the developer docs, on three separate
URLs. Only search summaries remain, and a search summary is not a source (ADR 0214 §4 took
the same posture over platform character limits). The quoted phrase above is from a search
result, is marked here as unverified, and must not be cited as transcribed.

**What would close it:** one successful fetch of
`contentful.com/developers/docs/extensibility/app-framework/customizing-sidebar/`, or the
owner widening this environment's egress.

## The verdict

**Half the form is evidenced, and it is the half about placement.**

Evidenced, and safe to transcribe:

1. A "what this touches" list is **docked furniture near the work**, not a dialog, and it
   is absent when there is nothing to show (JetBrains).
2. It is **bounded**, with the rest behind one more control (JetBrains' hundred, and the
   studio's own five).
3. Rows are **places you go to**, and the list sits beside a preview of the place
   (JetBrains).
4. In a CMS the moment the list matters is **the confirmation of the destructive act**,
   because the reference is what blocks it (Sanity).

Not evidenced, and therefore designed rather than copied:

5. **What one row says.** Neither product publishes it. A studio card's row has to be
   built from the studio's own words for the thing — the document's title, and the keyword
   that put it in the list — and the ADR that ships it has to say that no precedent was
   found rather than implying one was.

## Found along the way

- **A destructive-edit list and a read-only reach list are different instruments, and the
  two products split on exactly that line.** JetBrains' preview is part of the edit: you
  exclude rows and then press Do Refactor, so the list is an input to a write. Sanity's is
  a refusal: the reference blocks the delete and the list explains the block. Neither is a
  standing "here is what this touches" you can read while writing. The studio's instrument
  6 is the third thing — read-only, standing, no cascade (ADR 0038's refusal one level up)
  — and this pass found no product doing that. Worth stating in the ADR rather than
  leaving the reader to assume a precedent exists.
- **JetBrains groups by structure, not by relevance.** File Structure, Module, Package,
  Directory Structure, Test/Production, Usage type — every grouping offered is a fact
  about WHERE, and none is a ranking. That matches the studio's own refusal to score
  (ADR 0004) and is worth remembering if a "most important assets first" idea ever
  surfaces.
- **`FindUsagesProvider.getNodeText()`** is the seam the IDE uses so the row's words come
  from whatever language is being read, not from the IDE. It is the same shape as the
  studio's `JobWords` (`packages/core/src/jobFindings.ts`): the container is generic and
  the words come from the data. Recorded because it is a real second-party precedent for
  a seam the studio already ships, found while looking for something else.
- **Show Usages' "more usages" control** is the one place either product names a number
  for the bound (a hundred). Nothing surveyed states a reason for the number.
