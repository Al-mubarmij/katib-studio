# An alert on a phone

_A pattern record (ADR 0237), for the phone design's §3.11 (`../phone-design-2026-09-26/phone-design.md`) and unit P0 of ADR 0247. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Pattern:** a small box centred over the dimmed screen asks the person one thing at the moment it matters: to confirm an act that cannot be undone, or to know that a change did not save and what to do about it. It names the situation, says one sentence more if that helps, and offers two or three buttons; one of them is always the safe way out.
- **Sources:**
  - Apple HIG, Alerts, https://developer.apple.com/design/human-interface-guidelines/alerts (JSON source under https://developer.apple.com/tutorials/data/design/human-interface-guidelines/alerts.json; change log February 2, 2024): "In all platforms, alerts display a title, optional informative text, and up to three buttons." "Write a title that clearly and succinctly describes the situation." "Include informative text only if it adds value." "In general, place the button people are most likely to choose on the trailing side in a row of buttons or at the top in a stack of buttons." "Cancel buttons are typically on the leading side of a row or at the bottom of a stack." "Always use the title "Cancel" for a button that cancels an alert's action." "If there's a destructive action, include a Cancel button to give people a clear, safe way to avoid the action." "Use the destructive style to identify a button that performs a destructive action people didn't deliberately choose." Escape on an attached keyboard dismisses it. "Use an action sheet — not an alert — to offer choices related to an intentional action." (`research/phone-app-map-and-notices.md` §9.)
  - The phone design's §3.11 lays it out: centred, 270px wide, the sheets' colour, radius 14; the title 17 semibold and the message 13, both centred; buttons 44px, parted by hairlines, side by side when two short ones fit, stacked otherwise; the destructive one in red; the screen behind dimmed. Part 9 names the alerts a phone has.
- **Date:** 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — (the dimmed screen behind) | nothing: the alert must be answered |
| 2 | heading | [the situation: "Permanently delete project", "This change did not save"] | names what is being asked |
| 3 | text | [one sentence more, only if it helps: "Your work is still on screen."] | says what the person needs to decide |
| 4 | button | Cancel | the safe way out: leading in a row, last in a stack; Escape and the system back do the same |
| 5 | button | [the act: "Permanently delete", "Try again"] | does it; in red where it destroys |

## Steps

1. The person asks for an act that cannot be undone, or a change fails to save. The alert rises over the dimmed screen with the keyboard on Cancel.
2. The person taps the act. It runs and the alert goes. Or they tap Cancel, press Escape or go back, and nothing happens. Where no button is a Cancel ("Keep these timings?", No and Yes), Escape and the system back answer nothing: they return to what was asked about (`timing-a-rehearsal.md`).

## Sizes, states and gestures

- 270 wide, centred; buttons 44 tall; two buttons in a row when both labels fit their half, else a stack; three always stack.
- The screen behind is inert while it is up. No swipe dismisses it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 5 | the act is the desk's own words for it, not a new phrasing ("Permanently delete", from the Trash's confirm) | one word, one thing across desk and phone | ADR 0039; the phone design's Part 9 |
