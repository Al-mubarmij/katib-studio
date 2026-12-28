# A month in its feed

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Campaign's Feed (roadmap row C10, ADR 0258). Provenance: Opus 5.6 · subagent · 2026-12-28._

- **Pattern:** the posts of a plan are read one under another, each whole, as the person who follows the account will read them.
- **Sources:**
  - Planable, https://planable.io/guides/content-approvals-in-planable/ (read through a fetch tool 2026-12-26) and its help site (from search text): the same posts in four views, Feed, Calendar, Grid and List; Feed shows each post at its real size, one under another, in the order they go out.
  - The studio's own frames, [a-post-as-the-feed-draws-it.md](a-post-as-the-feed-draws-it.md), and its month, [a-month-of-posts.md](a-month-of-posts.md), whose view control names Month and Feed.
  - **Where they differ:** Planable's Feed is one account's. The studio's is the month's, with the platform and the idea chosen over it as over the month, since it holds no accounts.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | Feed | The view, chosen beside Calendar. |
| 2 | heading | [day] | The day over its posts, with its note. |
| 3 | heading | [title] | The post's name. A press selects it, a second opens it; on a phone a tap opens it. |
| 4 | text | [hour] · [place] · [stage] | When, where, and where it stands. |
| 5 | text | [a post, as its platform shows it] | The whole of it, nothing folded. |

## Steps

1. Over the month the writer chooses Feed. The same month stands as its posts, one under another, from the first to go out. A post that was selected is the one it opens on.
2. The months turn as they do on the Calendar, and a platform or an idea narrows both.
3. A press on a post shows its facts. Return, or a second press, opens it.

## Sizes, states and gestures

- A post is as wide as a phone, in the middle of the page.
- A film is stepped through and a carousel's slides turned in their place. Nothing is moved, folded or counted here.
- Posts with no day are not in it, and their place at the foot is not shown: a follower never sees them.
- Right to left, a day, a note and a title each stand on the side their own words begin.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Month | The other view, where Planable has Calendar: the page itself is called Calendar here. | ADR 0258 |
| 1 | Month or Feed | The name of the control for a screen reader. | ADR 0046 |
| 2 | · [note] | The day's note after its day, as on the Calendar on a phone. | ADR 0258 |
| 4 | Unsaved | A post whose words wait for Save, as on the Calendar. | ADR 0258 |
| 5 | No posts this month. | A month with nothing on it. | ADR 0258 |
