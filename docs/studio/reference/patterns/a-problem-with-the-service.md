# A problem with the service

_A pattern record (ADR 0237), written by the main session on 2026-09-24 for ADR 0237's unit C-2: what the person reads when an action fails for a reason that is not theirs to fix (the service did not answer, or could not do what was asked)._

- **Pattern:** Telling the person that something failed on the service's side, and what to do.
- **Sources:** GOV.UK Design System, "Problem with the service pages": https://design-system.service.gov.uk/patterns/problem-with-the-service-pages/ (its heading, its "Try again later." line, and its list of words to avoid: technical codes such as 500 or "bad request", and "We are experiencing technical difficulties")
- **Date:** 2026-09-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Sorry, there is a problem with the service | Says the failure is the service's, not the person's |
| 2 | text | Try again later. | Says what to do |

## Steps

1. An action fails on the service's side. The person reads rows 1 and 2 where the failed action was, and nothing technical.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
