# ADR 0167 — The derive menu names the source document, not the video's Script

- **Status:** Accepted
- **Date:** 2026-09-03
- **Authority:** the owner's standing rule that Katib Studio is a multi-format writing
  studio and the YouTube video is one project type, never the frame (CLAUDE.md,
  de-personalization directive 2026-08-20); the defect was found and recorded, unfixed,
  while building the Campaign (ADR 0158's own limits).
- **Builds on:** ADR 0038 (one script, many outputs — the rows have been pack data since),
  ADR 0002 (packs and formats are data), ADR 0023 (a project TYPE and a document FORMAT
  are two levels, and they are not the same word), ADR 0013 (greyed, never hidden),
  ADR 0039 (a rename is label-only; ids never move).
- **Number:** 0167 rather than 0159. Seven threads were building against this repository at
  once on 2026-09-03 and 0155–0159 were already claimed on unmerged branches, so this took
  a number clear of all of them. The gap is deliberate; a collision would not have been.

## The decision, in one sentence

The submenu that derives one document from another is named after the **source document's
own role**, read from the pack — `Add document from Script` in a YouTube video project,
`Add document from Message` in a Campaign — so no writer is told they are cutting from a
script they do not have.

## The defect, and its cause

`File ▸ Add document ▸ Add document from Script` had its ROWS read from pack data since
ADR 0038: one per Format the open document declares it turns into (`repurposeTargets`).
The one part of the submenu that still named a project type by hand was its own **label**,
written out as a literal in `apps/studio/src/app/commands.ts` and again, to match against,
in `apps/studio/src/app/contextMenus.ts`.

That literal said "Script", which is the source role of one project type. The Campaign
(ADR 0158) is written from a **Message**, so its writer deriving an email read that they
were adding a document from a Script — and every project type after it would have read the
same wrong word. The same cause reached three more surfaces: the greyed row's reason
("Only a script is made into other documents."), the notice a derivation posts ("the script
is untouched"), and the Help page, which read one Format id out of the registry by hand.

## What changed

- **`Format.sourceRoleLabel`** (`packages/core/src/types.ts`) — the word a document written
  in this Format is called while another is cut from it. Declared beside
  `repurposeTargets`, because that field is what makes a Format a source at all. The
  Video script declares `'Script'`, which is why the video's menu row is byte-for-byte
  the row it has always shown; it is deliberately not the Format's own label
  ("Video script"), because those are ADR 0023's two levels and the menu names the
  document.
- **`sourceRoleLabelFor(format)`** (`packages/core/src/derivedDocument.ts`) — the reader,
  falling back to the Format's own label. The fallback is for a pack this studio did not
  write; a first-party Format that leaned on it would say "Add document from Video
  script", and the guard below refuses that.
- **`deriveSubmenuPath(ctx)`** (`commands.ts`) — one function, two callers, so the menu bar
  and the document row's right-click menu compute the path the same way. `contextMenus.ts`
  can now hold a path RESOLVER rather than a fixed array; a fixed array would have matched
  the video's label and drawn an empty right-click menu inside a campaign.
- **`defaultSourceRoleLabel()`** (`packages/packs/src/registry.ts`) — what the submenu is
  called with nothing open. The library still draws it, greyed, so it still needs a name,
  and the honest one is the source document of the production `File ▸ New project` offers
  first. Data, not a literal: today it resolves to "Script", exactly what the library's
  File menu has always shown.
- **The greyed row's reason** is now a fact about the open Format —
  `Nothing is made from a Newsletter.` — rather than a claim about scripts.
- **The derivation notice** names the source role: "…and the Script is untouched",
  "…and the Message is untouched".
- **The Help page** `new-from-script` is built from EVERY Format that declares targets
  instead of from `format.long-video` by hand, and names each one's row in that Format's
  own role. Its title moved from "One script, many outputs" to "One document, many
  outputs" for the same reason the menu label moved; the page id did not move (ADR 0039).

Ids did not move: every command is still `file.newFromScript.*`, and the help topic is
still `new-from-script`.

## The guard

`apps/studio/src/app/deriveMenuSourceRole.test.ts` holds three obligations:

1. Every Format that declares `repurposeTargets` declares `sourceRoleLabel`. This is what
   makes the Campaign's Message declare its word when that branch lands: without it, the
   gate fails rather than the menu quietly saying "Add document from Message" via the
   label fallback — or worse, a later Format falling back to a Format label.
2. The menu and the right-click menu both read it — pinned at "Script" and at "Message",
   the second built from a context alone, which is the whole point: same registry, same
   rows, different word, no code change.
3. No product source file writes the label out by hand again. The scan reads the file
   rather than matching it, because a regex cannot tell a literal from the same words
   quoted in a comment, and this repository's comments quote the row constantly. Only a
   complete, un-interpolated string literal counts, so a Help paragraph naming the YouTube
   video type's own row inside a sentence about that type stays legal prose.

## Limits, stated

- **The chrome is English.** The studio's UI is English-only (`FR-U216`, Arabic UI not
  built), so there is no Arabic catalogue of this menu to fix. The one Arabic surface that
  names a source document is the hand-off packet's item labels, which are already per-recipe
  pack data (`publishRecipes.ts`, `publishRecipeVocab.ts`) and name the recipe's own items
  rather than a menu row. When the Arabic chrome is built, `sourceRoleLabel` is the field it
  needs a second entry for — this ADR is where that obligation is recorded.
- **The guard proves the word is data; only a person proves it is the right word.** A pack
  could declare a source role nobody says out loud. The walkthrough is the check.
- **`defaultSourceRoleLabel()`'s last branch is unreachable** with first-party packs (the
  video type is offered and seeds a Script). It exists so the submenu can never be drawn
  with an empty word.
