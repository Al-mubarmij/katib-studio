# The phone wall, and what it becomes

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The wall is ADR 0150's; lifting it is the owner's decision alone._

- **Journey:** a writer, or an invitee, opens the deployed studio on a phone.
- **Who walks it:** everyone who taps a link to the studio on a phone: a writer trying it, an invitee from an email.
- **Primary product:** none offers a wall of this kind for a whole product and then lifts it piece by piece; the corpus's precedents for an honest limit are Figma's view-only mobile and Descript's absent mobile editor (ADR 0110 AC-8.2).
- **Cross-checks:** the HIG's rule that functionality does not change with space; the desk's `invited-by-email.md`, variant 4.
- **Sources:**
  - Apple HIG, Layout: https://developer.apple.com/design/human-interface-guidelines/layout ("Don't change your app's functionality based on the space it occupies.")
  - The studio: `apps/studio/src/app/SmallScreenGate.tsx` (read 2026-09-25): "Katib Studio needs a bigger screen." and «استديو الكاتب يحتاج شاشة أكبر.», an "العربية" / "English" switch, shown when `VITE_SMALL_SCREEN_GATE=1`.
  - The studio: `docs/studio/reference/patterns/journeys/invited-by-email.md`, variant 4: "2 steps, 1 email, 0 typed, and no project."
- **Date:** 2026-09-25

## The path (today, deployed)

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | opens app.katibstudio.com | the wall: one line, a language switch | — (ADR 0150) | "Katib Studio needs a bigger screen." |
| 2 | inbox | an invitee taps "Open" in the email on a phone | the link signs them in on the server; the wall shows; the link is now used | `invited-by-email.md` | "Select Open." (Google) |

**Counts:** 1 screen and no path · an invitation: 2 steps, 1 email, 0 typed, and no project.

## Variants

- **What it becomes, when the phone shape lands:** nothing. The phone gets the stack of the journey file, all of it at once: the library, the project, the document, the sheets, the menus. Lifting it for the library alone would leave a phone that opens projects it cannot write in, the half-dropped feature ADR 0008 forbids.
- **Until then, for an invitee:** the invitation should not be used up behind the wall. Either the sign-in the email carries waits until a screen can use it (the wall does not consume it), or the wall, reached from an invitation, says in one line that the project is shared with them and opens on a larger screen. Which one is the owner's.
- **In Arabic:** the wall already has its Arabic line and switch.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | the invitation is kept, or the wall says the project is shared | today the invitee is signed in, shown the wall, and the link is gone | for the owner |
| 1 | the wall stays until the whole phone shape lands | the wall is the studio's honest signal (ADR 0110 AC-8.2); a partial lift would be a half-dropped feature | for the owner; ADR 0150 |
