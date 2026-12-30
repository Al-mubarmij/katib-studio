# A fact, and every place it stands

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit C9-6 (ADR 0259 point 5). Provenance: Opus 5.6 · subagent · 2026-12-29. How a name opens from its list and shows its places is [a-names-own-page.md](a-names-own-page.md); a yes and who gave it, [an-approval.md](an-approval.md); whom a question is for, [ask-and-catch-up.md](ask-and-catch-up.md); words replaced over many pages, [words-found-across-the-project.md](words-found-across-the-project.md)._

- **Pattern:** what the work claims is kept once, with its words in each language, when it is true, what proves it and who ruled on it. It lists every place that says it, and those that still say it as it was.
- **Sources:**
  - Veeva Vault Help, "Using Claims Management", https://commercial.veevavault.help/en/lr/57395/ (read through a fetch tool 2026-12-29): the library a regulated company keeps its claims in. A claim has its text, a state (Draft, In Review, Approved, Withdrawn), its **References**, and **Where Used**, a list of the documents that say it. Its "Match Text" is what a passage must say to count as the claim.
  - Veeva Vault Help, "Configuring Claims Management", https://commercial.veevavault.help/en/lr/18372/ (read through a fetch tool 2026-12-29): one claim is tied to many places of many documents.
  - Notion's row opened as a page and Obsidian's mentions, as read in [a-names-own-page.md](a-names-own-page.md): the list, the page, the places and the way back.
  - Visual Studio Code's replace across files, as read in [words-found-across-the-project.md](words-found-across-the-project.md): a replace on each row, and one for all.
  - Google Docs' approvals pane, as read in [an-approval.md](an-approval.md): who answered, and what.
  - **Where they differ:** Veeva links a claim to a place by its own matching or by hand, and has seven stages with a role for each. Here a place is found by the words each time it is looked for, and is linked only by the writer; there are three states and no roles. Veeva holds one language to a claim. A claim here has its words in both.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | — (the library's name) | The list of claims. |
| 2 | button | — (the row, by the claim's text) | Opens the claim. |
| 3 | field | Name | What the claim is called in the list. |
| 4 | field | Match Text | The words that say it. |
| 5 | field | Status | Where it stands. |
| 6 | heading | References | What proves it, each a passage of a source. |
| 7 | button | Remove | Takes a reference, or an older wording, off the claim. |
| 8 | heading | Where Used | Every place that says it. |
| 9 | button | — (a place: its document and the words round it) | Goes to those words. |
| 10 | button | Replace | Puts the new words in one place. |
| 11 | button | Replace all | Puts them in every place listed that can take them. |
| 12 | heading | Answers | Who answered it, what they said, and when. |

## Steps

1. The writer selects words on a page, or in a source, and keeps them as a fact. A line says it was kept, with the way to it.
2. She opens it, writes its words in the other language, and what it depends on. Its places are listed under the words, from every page, in both languages.
3. Words that say it another way she links by hand, from the page. They are listed with the others.
4. Somebody rules on it: who, on which day and why. An overruled one stays in the list, struck through.
5. The words change. The places that still say the old ones are listed first, each with Replace, and Replace all. One Undo takes it back. A linked place is opened and rewritten by hand, or marked as still right.
6. Several facts are sent as one page to somebody with no account, who approves each or asks for a change. The answer stands on its fact.

On a phone the row opens the fact's own screen, and Back returns to the list.

## Sizes, states and gestures

- A fact nobody has ruled on says so, and its price is neither blank nor a guess.
- Where the same amount is written in other digits, or with another word for the currency, it is the same place. A number inside a longer one is not.
- A place Ignored is listed under Not changed, is counted nowhere, and Replace all passes over it. It is about those words in that sentence: written again, the sentence is listed again.
- A page marked Final is replaced only by the press on its own row, and a published one is listed with no press.
- The words of a fact on the page that is open are shown with its condition in Properties, once typing has stopped.
- A member who may only comment reads all of it, and may approve or ask for a change.
- Places are found when the list or the fact is on the screen, never while somebody types.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Facts | The tree's word, since it holds what is settled, overruled and still open. | ADR 0259 point 5 |
| 1 | No facts yet. | The list with nothing in it. | ADR 0259 point 5 |
| 1 | Add a fact | Starts one with no words, as a price nobody has decided. | ADR 0259 point 5 |
| 1 | Back to Facts | The way back, as a name's page has it. | `a-names-own-page.md` |
| 2 | Untitled | A fact with neither a name nor words. | ADR 0039 |
| 2 | Kept as a fact. | The words were kept. The act is “Keep as a fact”; no source has the words. | ADR 0259 point 5 |
| 4 | Arabic | The words, a field for each language. | ADR 0259 point 5 |
| 4 | English | The words, a field for each language. | ADR 0259 point 5 |
| 4 | Before | The wordings it had, each with the days it stood. | ADR 0259 point 5 |
| 4 | From | The first day of a wording. | ADR 0259 point 5 |
| 4 | Until | The last day of a wording. | ADR 0259 point 5 |
| 4 | Remove “[words]” | The button's name for a screen reader. | ADR 0259 point 5 |
| 4 | Only if | What it depends on. Veeva has no field for it. | ADR 0259 point 5 |
| 4 | Only if [condition] | The same, in the list and in Properties. | ADR 0259 point 5 |
| 5 | State | Not decided, Settled or Overruled: a writer's three, for Veeva's seven stages. | ADR 0259 point 5 |
| 5 | Not decided | Nobody has ruled. | ADR 0259 point 5 |
| 5 | Settled | Somebody ruled for it. | ADR 0259 point 5 |
| 5 | Overruled | Somebody ruled against it. | ADR 0259 point 5 |
| 5 | By | Who ruled; beside a question, by when. | ADR 0259 point 5 |
| 5 | Changed since settled | Said in other words since somebody ruled for it, as an approved line says it; *Changed since overruled* for the other. | `an-approval.md` |
| 5 | Settled by | The same, as a phone's field says it. | ADR 0259 point 5 |
| 5 | Still said | The places of an overruled fact, all of them to change, as “Still 89” heads the places of an old price. | ADR 0259 point 5 |
| 5 | Overruled by | The same, as a phone's field says it. | ADR 0259 point 5 |
| 5 | On | The day of the ruling. | ADR 0259 point 5 |
| 5 | Why | The reason. | ADR 0259 point 5 |
| 5 | Question | Whom it waits for, and by when, while nobody has ruled. | `ask-and-catch-up.md` |
| 5 | For | Whom it waits for. | `ask-and-catch-up.md` |
| 6 | Fact | The Inspector's heading: what is chosen. | ADR 0259 point 5 |
| 6 | No fact selected. | The Inspector beside the list. | `an-inspector-with-nothing-chosen.md` |
| 6 | Proof | One passage of one source. | ADR 0259 point 5 |
| 6 | Choose… | Opens the sources, to select the words. | ADR 0259 point 5 |
| 6 | Change | The same, once there is one; on a phone, the words of a change asked for. | ADR 0259 point 5 |
| 6 | Open | Goes to the passage, to a place, or to the fact. | ADR 0039 |
| 6 | Proof of | The menu over words selected in a source, with the facts' names. | ADR 0259 point 5 |
| 6 | Proof of… | The same, as its button says it. | ADR 0259 point 5 |
| 6 | Proof of “[name]” | The button there while one fact waits for its proof. | ADR 0259 point 5 |
| 6 | Keep as a fact | In the same bar, for words that are a fact themselves. | ADR 0259 point 5 |
| 6 | None | A project with no source to choose. | ADR 0259 point 5 |
| 6 | Remove the proof | The button's name for a screen reader. | ADR 0259 point 5 |
| 6 | Cancel | Lets go of the waiting proof. | ADR 0039 |
| 6 | Said by | Who said it, when that is no source of the project's. | ADR 0259 point 5 |
| 8 | Now | The places that say it as it is; an amount stands by itself, “109”. | ADR 0259 point 5 |
| 8 | Still [words] | The places that say it as it was. | ADR 0259 point 5 |
| 8 | [number] places | In the list. | `a-names-own-page.md` |
| 8 | 1 place | In the list. | `a-names-own-page.md` |
| 8 | Not on any page. | The fact no page says. | ADR 0259 point 5 |
| 8 | linked to this fact | On a place the writer linked. | ADR 0259 point 5 |
| 8 | Handed over as it was | Who has the fact as it was before it changed, each with how many places and the moment they were given them. | ADR 0259 point 9 |
| 8 | Nobody named | A folder that was made for nobody in particular. | ADR 0259 point 9 |
| 9 | Open: [place] | The button's name for a screen reader. | ADR 0259 point 5 |
| 9 | Facts said here | The card in Properties, of the section in hand. | ADR 0259 point 5 |
| 9 | Said as it was | On that card, where the page says the older words. | ADR 0259 point 5 |
| 9 | Unlink | On that card: the words no longer rest on the fact. | ADR 0259 point 5 |
| 10 | [act]: [page], [words] | The same, on a phone, for either act. | ADR 0259 point 5 |
| 10 | Replace: [place] | The button's name for a screen reader. | ADR 0259 point 5 |
| 10 | Still right | On a linked place: read since the fact changed, and right. No source has the words. | ADR 0259 point 5 |
| 10 | Still right: [place] | The button's name for a screen reader. | ADR 0259 point 5 |
| 10 | Ignore | On a place that says the old words on purpose. Checks' word for the same act; no source has it here. | ADR 0177 |
| 10 | Ignore: [place] | The button's name for a screen reader. | ADR 0177 |
| 10 | Restore | On that place, under Not changed. | ADR 0177 |
| 10 | Restore: [place] | The button's name for a screen reader. | ADR 0177 |
| 11 | Delete | The fact, with Undo in the line that says so. | ADR 0039 |
| 12 | Approve | As on a page. | `an-approval.md` |
| 12 | Approved | As on a page. | `an-approval.md` |
| 12 | Request a change | As on a page. | `an-approval.md` |
| 12 | Request a change… | As on a page. | `an-approval.md` |
| 12 | Send | The change asked for. | `an-approval.md` |
| 12 | Send a page… | Several facts, as one page. | `an-approval.md` |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| Kept as a fact. | toast, with Open | Keep as a fact | `facts/factActs.ts` |
| [name] is a fact already. | toast, with Open | Keep as a fact, on words that are one | `facts/factActs.ts` |
| Linked to [name]. | toast, with Open | Link to a fact | `facts/factActs.ts` |
| [name] was deleted. | toast, with Undo | Delete | `facts/factActs.ts` |
| [number] places replaced in [number] pages. | toast, with Undo | Replace, Replace all | `facts/useFacts.ts` |
