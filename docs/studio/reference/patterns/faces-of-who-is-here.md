# Faces of who is here

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-16._

- **Pattern:** A row of small round faces at the top of a shared file shows who is in it now: each person's picture, or their initial on a colour when they have none, faded while they are idle, named when the pointer rests on it, and a count for the people the row has no room for.
- **Sources:** eleven, read on the date below. Where the row sits: at the top right in Google Docs and Figma, in a bar across the top of the page in Notion; the record follows Docs and Figma. Who is in it: Docs and Figma show the people in the file now, and Figma includes the person's own face; Notion shows everyone with access and fades those not on the page. The record follows Docs and Figma for who is shown, and fades a face as Notion does and as a guide to Docs describes. A face without a picture: Figma and tldraw show one initial on a colour, Google's accounts show "initials"; the record follows Figma and tldraw. How many faces fit: none of the three products publishes it, and Docs says only that "a blue circle showing the number of additional collaborators" sits to the right of the faces. Atlassian's design system shows at most five places and, when there are more people, "+N" in the last place, with the rest listed when the pointer rests on it; tldraw shows five other people, then the person's own face, then the count without a "+". The record follows Atlassian's, the design system's own pattern and the one source that gives both the number of places and the words. Atlassian's usage page says "For groups larger than six, five avatars are displayed"; its code shows four faces and the count in the fifth place once there are more than five, and the record follows the code, which is what the screen shows.
  - Google Docs Editors Help, "Chat with others in a file": https://support.google.com/docs/answer/2494891 ("Tip: If there are many collaborators in the file, at the top right, to the right of the avatars, there will be a blue circle showing the number of additional collaborators.")
  - Google Docs Editors Help, "Collaborate and comment with a screen reader": https://support.google.com/docs/answer/6239410 ("If all collaborators are inactive, there's no list of collaborators. When the list is present, only active collaborators are listed.")
  - Google Docs Editors Help, "Anonymous or unknown people in a file": https://support.google.com/docs/answer/2494888 ("It may take some time for people no longer viewing to disappear.")
  - Google Account Help, "Change your Google Account picture, name & other info": https://support.google.com/accounts/answer/14165181 ("If you haven't added a profile picture yet, you'll see your initials instead.")
  - MakeUseOf, Autumn Parsons, "A Complete Guide to Using Collaborative Tools in Google Docs" (2023-02-06): https://www.makeuseof.com/guide-to-collaborative-tools-google-docs/ ("their profile picture will appear at the top of your screen with a color border. If they're there but inactive, it'll appear faded. You also can see exactly where they are by looking at their cursor in the corresponding color.")
  - Figma Learn, "Update your name or avatar": https://help.figma.com/hc/en-us/articles/360041034433-Update-your-name-or-avatar ("When you view a file or prototype, Figma adds your avatar to the toolbar and your name on your multiplayer cursor. This allows everyone to see who is currently accessing the file."; "If you haven't added an avatar, we will identify you by a colored circle with your first initial.")
  - Figma Learn, "See viewer history for your files" (paid plans): https://help.figma.com/hc/en-us/articles/29638316371479-See-viewer-history-for-your-files ("click your avatar in the right sidebar. The dropdown will show you who is Currently viewing your file and anyone who Previously viewed your file."; "greyed out avatars, with time stamps revealing the last time they viewed the file")
  - Figma blog, "Figma feature highlight: Observation Mode" (2018-08-02): https://www.figma.com/blog/figma-feature-highlight-observation-mode/ ("click on any face in the upper right hand corner")
  - Notion Help Center, "Sharing & permissions", "See who else can access a page": https://www.notion.com/help/sharing-and-permissions ("their profile photos can be seen in the bar at the very top of the page"; "An avatar appears faded out if that person is not currently looking at the page."; "Hovering over an avatar will show you the person's name, email, and when they were last on the page."; "you'll see their avatars move next to the blocks they are looking at or editing")
  - Atlassian Design System, Avatar group, usage: https://atlassian.design/components/avatar-group/usage ("Stack: Shows five avatars maximum"; "Additional avatars are represented as an avatar with the text +N"; "When hovering over the truncated avatar, a dropdown menu shows the truncated user names."), and its code, `@atlaskit/avatar-group` 14.3.9: https://cdn.jsdelivr.net/npm/@atlaskit/avatar-group@14.3.9/dist/es2019/components/avatar-group.js (`MAX_COUNT` stack 5, and four faces with the count in the fifth place when there are more; each face's tooltip is the person's name) and https://cdn.jsdelivr.net/npm/@atlaskit/avatar-group@14.3.9/dist/es2019/components/more-indicator.js (the count shown as "+" and the number, at most 99; read aloud as `${displayCount} more people`)
  - tldraw, its own source code: https://github.com/tldraw/tldraw/blob/main/packages/tldraw/src/lib/ui/components/SharePanel/DefaultPeopleMenuFacePile.tsx (five faces of others, then the person's own, then the count; a face without a picture is the first character of the name on the person's colour)
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The row of faces at the top right of the file (Docs, Figma), one for each person in the file now, the person's own included (Figma). |
| 2 | other control | — | A face: the person's profile picture in a circle (Docs, Figma, Notion). A visitor without an account shows as an animal (`a-link-visitor-without-an-account.md`). |
| 3 | text | [initial] | In place of a picture: the first letter of the person's name on a coloured circle (Figma: "a colored circle with your first initial"; tldraw). |
| 4 | other control | — | A border around each face in the person's colour, the colour of their cursor on the page (Docs, as MakeUseOf describes it; Figma's follow border is "in the color of the person's avatar"). |
| 5 | other control | — | A face shown faded while the person is in the file but not active, and unfaded when they are (Docs, as MakeUseOf describes it; Notion: "faded out if that person is not currently looking at the page"). |
| 6 | text | [name] | Shown when the pointer rests on a face (Atlassian's tooltip; Notion). |
| 7 | text | [email address] | Under row 6 (Notion, which also shows "when they were last on the page", in words it does not publish). |
| 8 | text | +[N] | In the last of five places when more than five people are in the file: four faces, then the number of the rest (Atlassian; Docs' "blue circle showing the number of additional collaborators"). |
| 9 | text | [N] more people | Row 8's label, read aloud (Atlassian). |
| 10 | other control | — | A list of the rest, each face with its name, opened when the pointer rests on row 8 (Atlassian). |
| 11 | text | Currently viewing | In the menu opened from the person's own face: the people in the file now (Figma, paid plans; the menu is `following-a-collaborator.md` row 6). |
| 12 | text | Previously viewed | Under row 11: people who viewed the file before, "greyed out avatars, with time stamps revealing the last time they viewed the file" (Figma, paid plans). |

## Steps

1. The person opens a file others are in. The row at the top right shows a face for each person in it now, their own included (rows 1 to 3).
2. Someone joins: their face appears. Someone leaves: their face goes, which "may take some time" (Docs). Someone stays but goes idle: their face fades until they are active again (row 5).
3. The person rests the pointer on a face: the name shows (row 6), with the email address in Notion (row 7).
4. More than five people are in the file: the fifth place holds +[N] (row 8), and resting the pointer on it lists the rest (row 10).
5. The person presses another's face: they follow that person (`following-a-collaborator.md`). Notion instead jumps once to where the person is reading or typing. Pressing their own face opens Figma's Multiplayer tools, where paid plans list who is viewing now and who viewed before (rows 11 and 12).
6. On the page itself, Notion also moves each person's face "next to the blocks they are looking at or editing"; Docs and Figma show a named cursor there instead (grounding part A §4). No source read for this record puts faces beside a list of pages or documents, and the grounding found none either.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | People here | The row of faces, named for a screen reader as one list (ADR 0046); not shown | ADR 0236 S-16 |
| 1 | — | The person's own face is not in the row: their account's face stands one place along, in the account corner (`account-menu.md`), and a second one beside it would repeat it. Docs' help names only collaborators in the row. Figma's own face opens Multiplayer tools, which the studio does not have (`following-a-collaborator.md` rows 6 to 11) | ADR 0236 S-16, named open in the unit's report |
| 2 | — | The picture is the one Google sign-in gives the account; someone who signed in with an emailed code has none and shows their initial (row 3). A picture that does not load shows the initial too | ADR 0236 §4 |
| 5 | — | A face fades while that person's studio is out of sight (another tab, or the window hidden), the one sign of being idle a browser gives without watching the person | ADR 0236 S-16 |
| 7 | — | No email address on hover: Docs, Figma and Atlassian show the name alone, and a person in by the link has no address to show | ADR 0236 S-16, named open in the unit's report |
| 9 | [N] more people | Row 8 is a button, and a press opens row 10, so the keyboard reaches the rest (WCAG 2.1.1); the pointer resting on it shows nothing more | ADR 0046 |
| 10 | People here | The list of the rest is a menu of their names, each one pressed to follow that person, named for a screen reader as the row is | ADR 0236 S-16 |
| 11 | — | Left out with row 12: the studio keeps no record of who viewed a project before | ADR 0236 S-16 |
| Step 6 | — | The studio's project tree showed small faces beside each document until S-16. A search on 2026-10-16 found no published Figma behaviour of faces beside its pages either, so the tree shows none; following a person (step 5) takes the follower to their document | ADR 0236 S-16 |
