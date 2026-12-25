import { Fragment, type ReactNode } from 'react'
import { markClassName, markSemanticTag, textRuns, type TextMark, type TextRun } from '@katib/core'

/**
 * A stored string, drawn with the writer's own formatting over it (ADR 0035).
 *
 * ONE component, so every read-only surface that shows a section's prose shows the same
 * thing the canvas and the handed-off file show. It exists because of a walkthrough
 * finding: the in-app Editor handoff preview rendered the body as plain text while
 * `editor-handoff.html` — the very file it previews — rendered the bold. A preview that
 * disagrees with what it previews is worse than no preview.
 *
 * Which kind gets a semantic element (`<strong>`, `<em>`, `<u>`, `<s>`) rather than a
 * styled `<span>` is `markSemanticTag` — the SAME decision `runsToHtml` makes for the file a
 * recipient opens (an accessibility-audit fix: this component used to wrap every kind
 * in a `<span>`, so bold and italic text was silent to a screen reader everywhere this
 * component is used — the prompter and every read-only preview). The class names still
 * come from core's own `markClassName`, so "Blue" is one thing in the canvas, in the
 * prompter, in this preview and in the file somebody else opens.
 */
export function MarkedText({ text, marks }: { text: string; marks: readonly TextMark[] }) {
  const runs = textRuns(text, marks)
  if (runs.length === 1 && runs[0]?.marks.length === 0) return <>{text}</>
  return <MarkedRuns runs={runs} />
}

/** The same, for words already cut into runs: a page's blocks (`ManuscriptBlock.runs`). */
export function MarkedRuns({ runs }: { runs: readonly TextRun[] }) {
  return runs.map((run, index) => <Fragment key={index}>{markedRun(run.text, run.marks)}</Fragment>)
}

/** Innermost first, matching `runsToHtml`: the declaration order reads outermost-last. */
function markedRun(text: string, marks: readonly TextMark[]): ReactNode {
  return [...marks].reverse().reduce<ReactNode>((node, mark) => {
    const tag = markSemanticTag(mark.kind)
    if (tag === 'strong') return <strong>{node}</strong>
    if (tag === 'em') return <em>{node}</em>
    if (tag === 'u') return <u>{node}</u>
    if (tag === 's') return <s>{node}</s>
    return <span className={markClassName(mark)}>{node}</span>
  }, text)
}
