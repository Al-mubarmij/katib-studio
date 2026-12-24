# Words to check, and rules copied from another project

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-17 of ADR 0257 (roadmap row P34-voice): the row Words to check on the constraints rack (`apps/studio/src/pages/editor/CraftTab.tsx`), its line in Review writing, and the window that copies rules from another project, on the desk and on a phone (`apps/studio/src/pages/editor/CopyRules.tsx`, `apps/studio/src/pages/phone/PhoneCopyRules.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** a list of words that are only looked for and never replaced; and one window that takes chosen items from another file into this one.
- **Sources:**
  - Vale, "existence", https://docs.vale.sh/checks/existence, and "Styles", https://docs.vale.sh/topics/styles (both read first-hand 2026-12-24). A rule is a list of words and a message. Every use of a word is reported with that message, and nothing is offered in its place. A rule that does offer a word is another kind, `substitution`.
  - Google Slides, "Import slides", as Indiana University teaches it, https://ittrainingcontent.iu.edu/training/gslides/files/pc/inserting-slides-from-another-presentation.html (read 2026-12-24). The writer picks a presentation, sees its slides, chooses them or presses All, and presses one button. What arrives is this presentation's own.
  - Microsoft, Word's Organizer, "Copy styles", https://support.microsoft.com/en-us/office/87c7dde7-670c-43f4-a033-33309c86b61e (read first-hand 2026-12-24). It opens with a file already shown, its items listed, and copies the ones chosen with Copy.
  - Apple, Photos User Guide, "Import photos and videos", https://support.apple.com/guide/photos/phtcca765b2b/mac (read first-hand 2026-12-24). What is already in the library is kept apart from what is new.
  - The form is the studio's: a window that ends in an act, with Cancel beside it (`version-history-in-a-document.md`), and on a phone the choice row and its page (`controls-on-a-phone.md`).
  - **Where they differ:** Slides takes a second copy of a slide it already has. Word replaces a style of the same name. Here a rule that is the same in every word is left as it is, and one with the same words and another reason or replacement takes the place of the one here, which its line says before Copy is pressed.
  - **Not confirmed:** Google's own help page for Import slides was not found, and Microsoft's page does not say what the Organizer does with a name that is already there.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Copy rules from another project… | On the rack, after its rules. Opens the window. |
| 2 | heading | Copy rules from another project | The window's name. |
| 3 | menu | Project | The projects that have rules of their own, the one changed last chosen first. |
| 4 | checkbox | All rules | Ticks every rule, or none. |
| 5 | heading | [a kind of rule, as the rack names it] | One for each kind the project has. |
| 6 | checkbox | [the rule's words] | Takes this rule, or leaves it. Ticked to begin with. |
| 7 | text | You say “[the word to say instead]”. | Under a rule that has one. |
| 8 | text | [the reason] | The writer's own, as typed. |
| 9 | text | Already here | A rule that is the same in every word. It cannot be ticked. |
| 10 | text | Replaces the rule here. | A rule here has the same words and says otherwise. |
| 11 | button | Copy | Brings the ticked rules in, as one step to undo. |
| 12 | button | Cancel | Closes the window. |

## Steps

1. In Craft, under Constraints, the writer ticks Words to check, types a word and, if they like, why.
2. They run Review writing. Each place the script uses the word is a line of its own, with their reason. Pressing it goes to the words. Ignore sets that place aside, as it does for any finding.
3. In the next project they press Copy rules from another project. The window opens on the project changed last, its rules ticked.
4. They choose another project if they want one, untick what they do not want, and press Copy. The rules are this project's from then on, and the project they came from is as it was.
5. One Undo takes back everything that Copy brought.

## Sizes, states and gestures

- The button is there only when another project on this device, or on the account, has rules its writer wrote.
- With nothing ticked, Copy is off.
- A rule here with the same words keeps its place in the list when it is replaced.
- On the desk a rule's words stand beside their tick, in either language. On a phone each line reads from its own side, as every row there does, and all of it is on the screen.
- On a phone the window is a sheet with Cancel and Copy in its bar. Project is a row that opens the list of projects, and each rule is a row to tick.
- Someone who can only read or comment sees the button greyed, with why.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Words to check | The rack's row and the finding's kind. Vale names a rule by its file. The plan's "Check before air" was for the video alone, and the rack is every format's. | ADR 0257 |
| 1 | Words to look at before this goes out, and why. It holds in every document of the job. | The row's one line, as every row of the rack has. | ADR 0187; ADR 0257 |
| 1 | Check “[word]” | A rule's own name in the rack, beside the shipped Instead of “[word]”. | ADR 0227; ADR 0257 |
| 7 | “[word]” is here. | The finding's line where the writer gave no reason, the wording rule's own words. | ADR 0227 |
| 2 | Copy rules | The sheet's name on a phone, where the whole name has no room between Cancel and Copy. | ADR 0257 |
| 4 | All rules | Slides' All is a word beside its slides; a tick box says what it holds. | ADR 0257 |
| 10 | Replaces the rule here: [what it says] | What the writer would lose, before they press Copy. | ADR 0257 |
| 10 | Replaces the rule here: | The same on the desk, where what it says is on the lines below. | ADR 0257 |
