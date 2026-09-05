# The copy checks, walked in a real browser — 2026-09-04

The unit is ADR 0191. This is the browser pass behind it: real Chromium at
`http://localhost:5175`, a Campaign project made from the empty Library, nothing stubbed.
Screenshots were taken at each step and are not committed (they are a session artefact);
what is recorded here is what the screen SAID, transcribed.

## 1. A Campaign, and its brief now asks two questions where it asked one

`New project ▸ Campaign` opens on a Message with a Proposition and a Pillar.
The Brief node reads, in order:

> What this copy must do · The one idea · Who it's for · What they should do ·
> Tone of voice · **Must say** · **Must not say**

Seven fields where ADR 0158 shipped six. "Must say" carries the trade's own word in its
help line ("Agencies call these the mandatories") and asks for one item to a line; "Must
not say" is the new box beside it.

Typed into them:

```
Must say        Prices include VAT
                - Over 18s only
Must not say    guaranteed
                cheapest
```

The `- ` on the second line is deliberate: it is what a person types in a text box, and
`briefTerms` strips it rather than searching the copy for a hyphen.

## 2. Copy that trips each check

Into the Message's Proposition:

> Warm rooms all winter — the best boiler cover in town. Prices include VAT, and the work
> is guaranteed.

## 3. `View ▸ Review writing`

The shelf says **3 to look at**, with three chips — `Must say 1`, `Must not say 1`,
`Superlatives 1` — and three rows:

| Kind | Row | Where |
|---|---|---|
| MUST SAY | The must-say line "Over 18s only" does not appear in this document. | Brief |
| MUST NOT SAY | The must-not-say term "guaranteed" appears in "Proposition". | Proposition |
| SUPERLATIVES | The superlative "best" appears in "Proposition". | Proposition |

Four things this pass was looking for, all of them confirmed on the screen:

- **"Prices include VAT" is NOT reported.** It is in the copy, so there is nothing to say.
- **"Over 18s only" IS reported, and its row says "Brief"** — the one finding in this
  engine that is about the document as a whole and therefore has nowhere in the text to
  point at.
- **Coverage did not fire at all**, on a document with an empty Pillar. The Message does
  not declare it (ADR 0191 §1).
- **No modal, no colour, no score.** Three rows in the same list as every other
  observation, each one ignorable.

Clicking the MUST SAY row **opened the Brief**, which is where the line it names is
written. That is the whole of what a row pointing at nowhere-in-the-text can usefully do.

## 4. The same checks on a YouTube video, which must NOT have them

A second project, `New project ▸ YouTube video`, with a script typed to trip the same
words:

> This is just really the best camera and our leading lens.

`View ▸ Review writing` says **5 to look at**: `Filler 2`, `Coverage 3`. And that is all.

- **No Superlatives chip**, though "best" and "leading" are both in the sentence: the two
  video Formats do not declare that check.
- **No Must say or Must not say chip**: the video's brief profile declares neither field,
  so there are no terms and nothing to say — the check is not disabled anywhere, it simply
  has nothing to read.
- **Coverage DOES fire**, three times, on the empty Hook, Payoff beat and CTA — the half of
  Coverage the Message gives up.

This is the seam stated as a screen rather than as a claim: the same engine, the same run,
two kinds of writing, two different lists.

## What this pass did not check

The Arabic path is covered by tests (`copyChecks.test.ts` — a term matched through its
proclitic, and Superlatives silent in Arabic) and was not typed into the browser here.
Hand off and export are untouched by this unit.
