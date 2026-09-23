# Writing together, walked: two browser tabs through the live relay

_ADR 0235, unit T1-5. Walked by the main session (Fable 5.1) on 2026-09-17 and 2026-09-18 in the Claude desktop app's browser pane: twice against a local dev server and the live relay, once against the deployed app at app.katibstudio.com. Each walk is a writer in one tab and a guest in another. What each found and what changed is in ADR 0235's limits._

## The deployed walk, 2026-09-18

| Step | Writer's tab | Guest's tab | Seen |
|---|---|---|---|
| 1 | New project, YouTube video; `File ▸ Write together…` | | The window opens over the page: Your name, Start (disabled until a name is typed) |
| 2 | Types Monzir, Start | | `Starting…` for a few seconds; then the invitation in a read-only field, Copy invitation, the sentence, `Monzir (you)`, End for everyone. Footer: `Writing together · only you` |
| 3 | | Opens the invitation | The arrival screen in the phone wall's whole-screen look: Write together, Your name, Continue, one line under it |
| 4 | | Types Maha, Continue | The writer's page in the writer's own column; the strip reads `Maha (you) · Monzir · Leave`, two colours |
| 5 | | Types a line in Hook | |
| 6 | Reads the page | | The line is there with Maha's caret flag at its end; footer `Unsaved changes · Writing together · 2 people · 7 words` |
| 7 | `File ▸ Save` | | `Saved 2:39 PM`, 7 words |
| 8 | `File ▸ Write together…`, End for everyone | | Writer: one notice, `Writing together ended.`; the footer line is gone. Guest: the page is gone, `The writer ended it.` |
| 9 | Reloads, opens the project | | The guest's line is in the saved document |

## The two local walks, 2026-09-17, and what they found

Same steps against `localhost:5175` and the live relay, before and after the fixes. The first walk found the window dead to focus and clicks (mounted inside the shell's inert region), the guest's list without the writer, the writer's caret two sections below the writer, one colour for two people, the guest's page against the screen's edge, a window with no padding, a Start that sat unchanged while connecting, and nothing in the chrome saying a session was on once the window closed. The second walk, after the fixes, found none of them. The typing itself, both ways, worked on the first walk.

## Blind spots of this walk

The browser pane's Return key does not submit a form (a known blind spot, `browser-harness-blindness.md`); Continue and Start were clicked. Both tabs share one browser profile, so the guest tab's storage is the writer's; a guest's browser keeping nothing is proven by the unit's tests, not by this walk. No phone, no Android keyboard, no Arabic typed during a session: see ADR 0235's limits and open-questions §B.
