# A set of candidates to test

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-12 of ADR 0257 (roadmap row P34-title): the A/B test mark on a title and on a thumbnail text, and the Hook group in Packaging, on the desk and on a phone (`apps/studio/src/pages/editor/packaging/HookTakes.tsx`, `PackagingView.tsx`, `PhonePackaging.tsx`), and the test set in the hand-off. Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** a video has several titles, several thumbnails and several openings to choose from. One of each is in use. Up to three titles and three thumbnails go into a test, and viewers' watch time settles it. How the opening holds people is measured apart, over its first 30 seconds.
- **Sources:**
  - YouTube Help, "A/B test titles & thumbnails", https://support.google.com/youtube/answer/16391400 (read first-hand 2026-12-23, English and Arabic; https://support.google.com/youtube/answer/13861714 is the same page). The control is "A/B Testing", in the Title box and under Thumbnail. The test takes up to 3 of each. It is not for Shorts, scheduled lives, or a premiere until it is over. With no clear winner, the first one uploaded stays. The Arabic page calls it «اختبار A/B».
  - YouTube Help, "Measure key moments for audience retention", https://support.google.com/youtube/answer/9314415 (read first-hand 2026-12-23, English and Arabic). The intro is how much of the audience still watches after the first 30 seconds. The report needs a video of at least 60 seconds.
  - GOV.UK Design System, "Character count", https://design-system.service.gov.uk/components/character-count/, as the studio ships it (`CharacterCount.tsx`, ADR 0024): silent until 75% of the limit, and the sentence itself says when it is over.
  - Final Draft's Alternate Dialogue, as the studio ships it (Takes, ADR 0140): the versions of one passage, one of them on the page, and choosing another puts it there.
  - The studio's own: "Chosen" and "Choose 2" on a candidate (ADR 0024), "Your read" (`timing-a-rehearsal.md`), "Set your own pace" (ADR 0163).
  - **Where they differ:** YouTube uploads the test's own copies, so the set is made in the test's window. Here the candidates are already listed, so the mark is on each one, as Google Ads pins a headline where it stands in its list (ADR 0024).
  - **Not confirmed:** what YouTube Studio's own field shows once three titles are in it. A fourth is refused here in the studio's form for a control that is off, with the number as the reason.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Intro | The opening, measured. |
| 2 | other control | Chosen | One of the openings, titles or thumbnails: the one in use. |
| 3 | other control | — (the opening's words) | Puts that opening in use. |
| 4 | text | [n] seconds | How long it runs. |
| 5 | text | first 30 seconds | What YouTube measures. |
| 6 | other control | A/B Testing | Puts this title or thumbnail in the test. |
| 7 | text | up to 3 | The most a test takes. |

## Steps

1. The writer opens Packaging. Under the titles and thumbnail texts, Hook lists each take of the hook with how long it runs. The one in the script is Chosen.
2. They choose another. It goes into the script, and the one that was there stays in the list. One Undo takes it back.
3. As a take nears 30 seconds its time says that YouTube measures the first 30; past them it says how many seconds more.
4. They tick A/B test on up to three titles and up to three thumbnail texts. A fourth is off and says why.
5. The hand-off's title and thumbnail files list the test's set under its own heading, the chosen one first, since YouTube keeps the first when no one wins.

## Sizes, states and gestures

- On a phone the takes are rows with the tick trailing, since a tap only chooses, and A/B test is a switch on a candidate's own screen; the row of a marked candidate says A/B test.
- A take the writer has read aloud, and whose words are still the ones read, shows that time in place of the estimate.
- With one take there is one row and the way to its section, where takes are added.
- A Short shows none of this: YouTube tests none and measures no intro under 60 seconds.
- No colour marks a long opening. Thirty seconds is what is measured, not a limit.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Hook | The studio's and the Format's word for the opening section. | ADR 0002; ADR 0024 |
| 3 | Choose [n] | The words the titles above already have. | ADR 0024; ADR 0046 |
| 3 | Go to | Before the section's title. The takes are kept with the section, so the group points there. | ADR 0013; ADR 0140 |
| 3 | Untitled section | A section with no title, in the words the chapters use. | ADR 0024 |
| 3 | Nothing written yet. | A take, or a script, with no words. | ADR 0050 |
| 4 | About [n seconds] | Counted from the words, so it is said to be an estimate. | ADR 0004 |
| 4 | : [n seconds] | After whose read it is (`timing-a-rehearsal.md`): a time that was measured, beside the estimates. | ADR 0257 |
| 5 | . [destination] measures the first [window]. | The destination is named; the number is its own. | ADR 0002; ADR 0257 |
| 5 | , [n] more than the [window] [destination] measures. | Past the window, in the sentence and not in a colour. | ADR 0004; ADR 0024 |
| 6 | A/B test | The page's own name for one test, on a control that adds to it. | ADR 0257 |
| 7 | [destination] tests up to [n] titles. | Why a fourth is off. | ADR 0047; ADR 0257 |
| 7 | [destination] tests up to [n] thumbnails. | Why a fourth is off. | ADR 0047; ADR 0257 |
| 7 | Counted [at whose pace] | On an Arabic hook timed at the English pace, whose pace it is. | ADR 0163 |
| 7 | Set your own pace | On an Arabic hook timed at the English pace, the way to the writer's own. | ADR 0163 |
