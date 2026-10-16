# A link visitor without an account

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-13._

- **Pattern:** Someone opens a shared link without signing in. The file opens at the role the link gives, and everyone in it sees them as an anonymous animal. They are asked to sign in only for the one thing that needs a name: a comment.
- **Sources:** ten, read on the date below. On who shows as an animal, Google Docs is the one that says: anyone not invited by name, signed in or not ("the rule is about the grant, not the identity", grounding part A §4); Canva and Notion speak only of people not logged in. The record follows Docs, as ADR 0236 §2a names it. The animal face is Docs' and Canva's, two products that reached it on their own; Figma's FigJam open session asks the visitor to type a name instead. Editing without an account at an edit link is Docs', Canva's and FigJam's; Notion asks visitors to log in to edit. The record follows the three. On comments the sources split: Canva, Notion, FigJam's open sessions and tldraw.com all ask a visitor without an account to sign in first; for Docs, only a 2019 news article (TechTalks) says a signed-out comment is filed under "Anonymous", and Google's own pages say nothing either way. The record follows the four, the most common form and the only one stated first-hand, and gives Docs' "Anonymous" comment author no row.
  - Google Docs Editors Help, "Anonymous or unknown people in a file": https://support.google.com/docs/answer/2494888 ("People you didn't invite individually will show as anonymous animals when they're in the file."; "People you invite individually will show by name when they're in the file."; "You can only see other people's names when you give them individual permission to view a file or if they are part of a mailing list."; "When someone opens the file multiple times. It may take some time for people no longer viewing to disappear.")
  - Google Drive Help, "Share files from Google Drive": https://support.google.com/docs/answer/2494822 ("Anyone with the link: Anyone who has the link can use your file, without signing in to their Google Account."; "People who aren't signed in to a Google Account show up as anonymous animals in your file."; the steps under "Share a file or folder publicly")
  - Google Docs Editors Help, "Learn more about access to Google files": https://support.google.com/docs/answer/16722399 (the three roles in the Docs' own words)
  - Mental Floss, Claire Shefchik, "The Origins of the 'Anonymous Animals' in Your Google Docs" (2018, updated 2023, quoting Google's spokeswoman Kyree Harmon): https://www.mentalfloss.com/culture/internet/wild-things-why-google-docs-feature-anonymous-animals (the row of animal icons at the right-hand corner; "Anonymous Animals"; the 73 animals; "you can't choose your animal")
  - TechTalks, Ben Dickson, "Do publicly shared Google Docs reveal your identity?" (2019-03-18, read 2026-09-24): https://bdtechtalks.com/2019/03/18/google-docs-link-sharing-identity-privacy/ ("Anonymous Badger," "Anonymous Kraken" and "Anonymous Camel"; version history's "All anonymous users"; a signed-in visitor's comment carries their name)
  - Canva Help Center, "Collaborate with anyone": https://www.canva.com/help/collaborate-with-anyone/ ("their picture will be an animal illustration, rather than their initials or photo"; what a guest not logged in can and cannot do; commenting: "They need to sign up or log in to Canva to do this.")
  - Notion Help Center, "Sharing & permissions": https://www.notion.com/help/sharing-and-permissions ("Anyone on the web with link: ... even if they aren't part of your workspace or aren't a Notion user. Note that page visitors will need to be logged into Notion if they want to comment on or edit your page.")
  - Figma Learn, "Invite visitors to an open session" (FigJam): https://help.figma.com/hc/en-us/articles/4410786053911-Invite-visitors-to-an-open-session ("Enter your name or a fun alias."; "Open sessions don't currently support audio conversations and comments with visitors. To use these features, you need to log in or create an account."; its table of what a visitor may do)
  - Figma Learn, "See viewer history for your files": https://help.figma.com/hc/en-us/articles/29638316371479-See-viewer-history-for-your-files ("Visitors to a file from a public link, open session, or those outside your team or organization will not be recorded in view history and can only see current viewers")
  - tldraw.com's own words, "Sign in to comment", already recorded in `sign-in-when-an-app-works-signed-out.md` row 2, from https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/public/tla/locales/en.json
- **Date:** 2026-09-25

## Elements

_Rows 1 to 5 are where the person sharing sets the link (Docs' Share dialog). Rows 6 to 8 are what everyone sees of a visitor. Row 9 is what the visitor meets when they try to comment._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Anyone with the link | Under "General access" in the Share dialog; opens the file to anyone who has the link (Docs). |
| 2 | text | Anyone who has the link can use your file, without signing in to their Google Account. | Docs' help describing row 1; the help does not show the line as it reads in the dialog. |
| 3 | menu item | Viewer | The role a link gives, chosen beside row 1: "You can find the file, but you can't change or add comments." (Docs) |
| 4 | menu item | Commenter | "You can add comments and make suggestions, but you can't change the file's content." (Docs) A visitor without an account who opens a Commenter link reads, and signs in to comment (row 9). |
| 5 | menu item | Editor | "You can make changes to the file, accept or reject suggestions, and add comments." (Docs) A visitor without an account edits without signing in (Docs, Canva, FigJam). |
| 6 | other control | — | The visitor's face in the row of faces (`faces-of-who-is-here.md`): an animal picture in place of a photo or initials (Docs; Canva: "an animal illustration, rather than their initials or photo"). The animal is picked for them from the list below, and they cannot choose it (Mental Floss). |
| 7 | text | Anonymous [animal] | The visitor's name wherever the file names the people in it, such as "Anonymous Badger" (TechTalks). People invited by name show by name instead (Docs). |
| 8 | text | All anonymous users | The name version history gives to every change made by people not invited by name (TechTalks). |
| 9 | button | Sign in to comment | Takes the place of the comment box for a visitor without an account; opens sign-in (tldraw; Canva, Notion and FigJam ask the same in their own words). After signing in, their comment carries their own name (TechTalks, of Docs). |

The animals, as Mental Floss lists Google's 73: Alligator, Anteater, Armadillo, Aurochs, Axolotl, Badger, Bat, Beaver, Buffalo, Camel, Capybara, Chameleon, Cheetah, Chinchilla, Chipmunk, Chupacabra, Cormorant, Coyote, Crow, Dingo, Dinosaur, Dolphin, Duck, Elephant, Ferret, Fox, Frog, Giraffe, Gopher, Grizzly, Hedgehog, Hippo, Hyena, Ibex, Ifrit, Iguana, Jackal, Jackalope, Kangaroo, Koala, Kraken, Lemur, Leopard, Liger, Llama, Manatee, Mink, Monkey, Moose, Narwhal, Nyan Cat, Orangutan, Otter, Panda, Penguin, Platypus, Pumpkin, Python, Quagga, Rabbit, Raccoon, Rhino, Sheep, Shrew, Skunk, Slow Loris, Squirrel, Tiger, Turtle, Walrus, Wolf, Wolverine, Wombat. Google's spokeswoman: "we certainly wouldn't want to double up on any animal and cause confusion."

## Steps

1. The person sharing opens Share, sets General access to Anyone with the link (row 1), picks the role (rows 3 to 5), presses "Copy link", then "Done", and sends the link (Docs).
2. Someone opens the link without signing in. The file opens at the link's role; nothing asks them to sign in (Docs: "without signing in to their Google Account"; Notion: "even if they ... aren't a Notion user").
3. Everyone in the file sees a new face in the row: an animal, named "Anonymous [animal]" (rows 6 and 7). Someone who opens the link twice may show as two animals for a while (Docs). The person sharing cannot see who a visitor is: names show only for people given permission one by one (Docs); Figma likewise leaves visitors from a public link out of its record of who viewed a file.
4. With an Editor link, the visitor edits. Their changes are filed in version history under "All anonymous users" (row 8).
5. The visitor goes to comment. In place of the comment box they meet Sign in to comment (row 9), which opens the sign-in dialog of `sign-in-when-an-app-works-signed-out.md`. Signed in, they comment under their own name, and in Docs they still show as an animal in the row of faces unless they were invited by name.
6. Beyond the link's role, a visitor without an account may not invite anyone or change the link: Canva's guest "can't access any other share options, like inviting people via email" and may not "Change design link permissions"; a FigJam visitor may not "Change share settings" or "View the file's version history". When the visitor leaves, their face leaves the row, which "may take some time" (Docs).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 6 | — | Four animals, Panda, Rabbit, Squirrel and Turtle, given in turn; a fifth visitor at once repeats the first. Lucide, the studio's glyph source, draws four of Google's 73 | ADR 0236 §2a; `research/lucide-animal-glyphs.md` |
| 8 | All anonymous users | Only changes made with no account are filed under it. Someone signed in at the link keeps their name in the history, since the history does not record who was invited by name at the time, and filing by today's list would rename a removed member's past work | ADR 0236 §2a |
| 9 | Sign in to comment | On a phone, Add comment opens sign-in straight away, as tldraw's comment tool does: the box on the keyboard would hold no field. A comment's Resolve, Edit and Delete are greyed with "Sign in to comment." | ADR 0236 §2a, a control a role cannot use stays greyed with its reason |
| Step 6 | Sign in to see version history. | Version history is greyed for a visitor with no account, as FigJam's may not view it; the studio greys a control with its reason rather than hiding it. "Request edit access" opens sign-in, as a request is made by name | ADR 0236 §2a |
