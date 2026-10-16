# Following a collaborator

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-16._

- **Pattern:** Pressing another person's face in the row of faces makes your view follow theirs: where they go in the file, you go, until you stop following or move on your own. The reverse, asking everyone to follow you, is Figma's spotlight.
- **Sources:** nine, read on the date below. Of the three products, only Figma makes a press on a face follow that person; Notion's press on a face and Docs' Enter on a name in its list of collaborators jump once to where the person is, and Docs follows a person's edits only as a list read aloud for screen readers. The record follows Figma, as ADR 0236's row S-16 names it. Figma's help gives one way to stop following, its "Stop following" button; tldraw's code, a browser editor like the studio, also stops following when the follower moves the view themselves, goes to another page, or the person followed leaves. The record takes both, since they do not conflict. On whether the person followed is told, Figma says it does not tell them; tldraw's people list marks "Following you". The record follows Figma.
  - Figma Learn, "Present to collaborators using spotlight": https://help.figma.com/hc/en-us/articles/360040322673-Present-to-collaborators-using-spotlight ("Anyone with can view or can edit access to a file or prototype can follow."; "Click on the user's avatar in the menu bar to automatically follow them."; "We will display a border around your canvas, in the color of the person's avatar. A message displays at the top of the screen to show who you are following."; "To stop following the user, click Stop following"; "Note: We won't tell someone if you follow them."; the spotlight steps)
  - Figma Learn, "Facilitate meetings with spotlight" (FigJam): https://help.figma.com/hc/en-us/articles/5025214483351-Facilitate-meetings-with-spotlight ("If you click on another person's avatar, you will begin to follow their view of the board.")
  - Figma Learn, "Spotlight yourself or other presenters" (Figma Slides): https://help.figma.com/hc/en-us/articles/24260248467735-Spotlight-yourself-or-other-presenters
  - Figma Learn, "How many people can be in a file at once?": https://help.figma.com/hc/en-us/articles/1500006775761-How-many-people-can-be-in-a-file-at-once ("Figma and FigJam will always show the cursors of anyone being followed by other participants."; people who can only view can still "Follow someone in a file")
  - Figma blog, "Figma feature highlight: Observation Mode" (2018-08-02): https://www.figma.com/blog/figma-feature-highlight-observation-mode/ ("you can click on any face in the upper right hand corner")
  - tldraw, its own source code: https://github.com/tldraw/tldraw/blob/main/packages/editor/src/lib/editor/Editor.ts (`stopFollowingUser` keeps the view where it is, "commit the current camera to the store", and runs when the follower's camera is set, on the scroll wheel and on a pinch, on `setCurrentPage`, on `zoomToUser`, and when the person followed can no longer be found), https://github.com/tldraw/tldraw/blob/main/packages/tldraw/src/lib/ui/components/DefaultFollowingIndicator.tsx (a border in the followed person's colour), https://github.com/tldraw/tldraw/blob/main/packages/tldraw/src/lib/ui/components/SharePanel/DefaultPeopleMenuItem.tsx, and the strings in https://github.com/tldraw/tldraw/blob/main/assets/translations/main.json (`action.stop-following`: "Stop following"; `people-menu.leading`: "Following you")
  - Figma Forum, "Click to follow feature: when you stop following a user in the file, have a 'Return to your last location' tooltip": https://forum.figma.com/suggest-a-feature-11/click-to-follow-feature-when-you-stop-following-a-user-in-the-file-have-a-return-to-your-last-location-tooltip-just-like-when-going-to-a-master-from-an-instance-17582 (a request for a way back to where the follower was)
  - Google Docs Editors Help, "Collaborate and comment with a screen reader": https://support.google.com/docs/answer/6239410 ("To jump to a collaborator's location in the file, on the collaborator's name in the list, press Enter."; "Show live edits"; "The collaborator must be active to follow their live edits.")
  - Notion Help Center, "Sharing & permissions": https://www.notion.com/help/sharing-and-permissions ("Clicking on an active avatar will jump you to the part of the page where they're reading or typing.")
- **Date:** 2026-09-25

## Elements

_Rows 1 to 5 are following someone; rows 6 to 11 are spotlight, where the person asks everyone to follow them._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | Another person's face in the row of faces (`faces-of-who-is-here.md`). Pressing it starts following them (Figma). Anyone who can view can follow (Figma). |
| 2 | other control | — | While following: a border around the whole view, in the colour of the followed person's face (Figma; tldraw draws the same border in the person's colour). |
| 3 | text | [name] | While following: a message at the top of the screen saying who is followed (Figma: "A message displays at the top of the screen to show who you are following"; Figma publishes no other words of it). |
| 4 | button | Stop following | At the top of the view while following; ends it (Figma; tldraw's menu item has the same words, and its code leaves the view where it is). |
| 5 | button | Ask to spotlight | Shown when the pointer rests on another person's face; asks that person to spotlight themselves, which they "can accept or reject" (Figma). |
| 6 | other control | Multiplayer tools | The menu that opens from the person's own face in the row (Figma: "Hover over your avatar in the toolbar and click to open the Multiplayer tools dropdown menu"). |
| 7 | menu item | Spotlight me | In row 6's menu; asks everyone in the file to follow you (Figma). |
| 8 | button | Not now | In the notice everyone else gets; they "have a few seconds to click Not now before automatically being shown your view of the file" (Figma). |
| 9 | other control | — | While spotlighting: your face in the row has "a dashed border", and you "see how many people are following you" (Figma; the words of the count are not published). |
| 10 | button | Stop | "To stop a spotlight, click Stop at the top of your canvas." (Figma) |
| 11 | button | Follow | In the message at the top of the screen, for someone who left a spotlight still running: "click Follow from the message at the top of the screen" to rejoin (Figma). |

## Steps

1. Two or more people are in the file, each with a face in the row. The person presses another's face (row 1). Their view goes to where that person is and moves with them from then on: "you will see their actions and cursor" (Figma), and spotlight, the same following started from the other side, tracks "each movement you make on the canvas, including actions like zooming in or switching between pages" (Figma); tldraw's code moves the follower to each page the person goes to. The border (row 2) and the message (row 3) appear.
2. The person followed is not told (Figma: "We won't tell someone if you follow them."). The follower's own cursor still shows to others, and Figma always shows the cursor of anyone being followed.
3. Following ends when the follower presses Stop following (row 4); in tldraw's code it also ends when the follower scrolls, zooms or pinches the view, goes to another page, or the person followed leaves the file. The border and the message go and the view stays where it is. No source takes the follower back to where they were; a Figma forum request asks for a "Return to your last location" tooltip.
4. Spotlight: the person opens Multiplayer tools from their own face (row 6) and picks Spotlight me (row 7). Everyone else gets a notice with Not now (row 8); after a few seconds, anyone who did not press it follows the spotlighted person as in step 1. The spotlighted face gets its dashed border and the count (row 9) until Stop (row 10). Someone who leaves a running spotlight can rejoin with Follow (row 11).
5. For comparison, Notion and Docs do not follow: pressing a face in Notion, or pressing Enter on a name in Docs' list of collaborators, jumps once to where that person is reading or typing, and the view then stays with the person who pressed.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | — | Pressing the face of the person followed again stops following, as the face is a button that stays pressed while following (WAI-ARIA's pressed button) | ADR 0236 S-16 |
| 2 | — | The border goes round the page, the part of the studio that follows the person, in the colour of their face and caret | ADR 0236 S-16 |
| 3 | — | The person's name in their colour, in the editor's top bar before the faces: the studio's top of the screen | ADR 0236 S-16 |
| Step 1 | — | In another document, that document opens and the follower's caret lands at the person's, since a page open in the studio always has a caret; in the same document only the view moves, to keep the person's caret in sight | ADR 0236 S-16 |
| Step 3 | — | Following also ends when the follower presses on the page or types, as the view then moves to their own caret: tldraw's rule that the follower moving the view ends it | ADR 0236 S-16 |
| 5 | — | Spotlight, rows 5 to 11, is left out | ADR 0236 S-16, named open in the unit's report |
