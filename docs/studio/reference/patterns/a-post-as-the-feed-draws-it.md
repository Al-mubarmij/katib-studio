# A post as the feed draws it

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** the writer sees the caption as a reader first sees it, folded, and opens it.
- **Sources:**
  - Planable, https://planable.io/guides/content-approvals-in-planable/ (read through a fetch tool 2026-12-26): a post shown "exactly as it will appear on the social platform".
  - Buffer, "Using notification publishing", https://support.buffer.com/articles/using-notification-publishing-gvZQiMxVa2 (read through a fetch tool 2026-12-26): the preview of a post on the phone before it is posted.
  - Typefully (from search text): the preview beside the editor, a count for each post of a thread, a double line break that starts the next post.
  - The studio's own Meta card (ADR 0233, `previewFrames.ts`): a drawing with grey plates for what the studio does not hold, folded by the width of the page and three lines, and never turned into a file.
  - **Not confirmed:** where Instagram or TikTok folds a caption. Neither publishes it. About 125 characters is the trade's habit. The frame folds at two lines, and that number is the studio's.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [platform] feed | Names the frame; its menu has the others this post can be drawn in. |
| 2 | text | [account] | A grey bar until the studio holds the account's name (Profile, C10-9). |
| 3 | text | [the words on the picture] | Drawn on a plain plate where the picture will be. The picture itself, once there is one ([the-picture-in-a-post.md](the-picture-in-a-post.md)). |
| 4 | text | [the caption] | Folded as the feed folds it. |
| 5 | link | more · less | Opens the caption, and folds it again. There only where the words are cut. |
| 6 | text | [used] of [most] | The count, in the unit the platform counts in, only where the platform publishes a limit. |
| 7 | heading | Counts | In the Inspector, and in Properties on a phone: each part with its count under its own name. |
| 8 | fact | Hashtags · Mentions | How many the caption has, where the platform limits them and there is one. |
| 9 | button | Copy caption · Copy post | Copies the words in one piece. Copy post is X's: its one post, or the post of a thread that is selected. |
| 10 | text | [n] characters left of 280. | Under each post of a thread, in the words every count is said in (ADR 0208). |
| 11 | text | Nothing written yet | A post with no words. |

## Steps

1. The writer types the caption. The frame follows.
2. They press more. The caption opens in place, and closes with less.

## Sizes, states and gestures

- Beside the page on the desk; it gives way as any pane does ([the-reading-pane-beside-the-editor.md](the-reading-pane-beside-the-editor.md)). On a phone it is Preview, full screen.
- What the frame is called: Instagram feed, Instagram reel, X post, X thread, TikTok feed, Snapchat Spotlight. Close preview and Resize preview are the pane's, for a screen reader.
- Its place at the desk is the writer's: closed, it stays closed for every post, until Preview or Default layout.
- `more` stands on the side the caption begins. On a phone and a tablet it is 44 pixels high.
- A line is drawn in the direction it will be read in once pasted: the one the writer set, else the script most of its words are in. A line of Arabic that opens with a Latin word or a number takes one invisible mark in front, and so does English that opens with an Arabic quotation.
- The caption copied is said in a notice: “Caption copied.” Refused, it says so in the same place.
- No platform's logo or colours. No like, comment or share buttons.
- A post with no picture on X has no plate.
- Copy caption copies the whole caption with its line breaks.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 5 | more | Instagram writes it in small letters at the caption's end; kept as it is, in the frame only. | ADR 0258 |
| 1 | X post | X shows a post and not a caption in a feed. | ADR 0258 |
| 4 | no note under it | The frame draws the writer's own post, and nobody chooses among its words as with an ad. | ADR 0258 |
| 7 | Counts | The sources put a count under the field; the studio's page has no fields, and its facts stand in the Inspector. | ADR 0258 |
