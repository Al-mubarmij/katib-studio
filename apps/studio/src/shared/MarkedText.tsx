import { Fragment } from 'react'
import { markClassName, textRuns, type TextMark } from '@katib/core'

/**
 * A stored string, drawn with the writer's own formatting over it (ADR 0035).
 *
 * ONE component, so every read-only surface that shows a section's prose shows the same
 * thing the canvas and the handed-off file show. It exists because of a walkthrough
 * finding: the in-app Editor handoff preview rendered the body as plain text while
 * `editor-handoff.html` — the very file it previews — rendered the bold. A preview that
 * disagrees with what it previews is worse than no preview.
 *
 * The class names come from core's own `markClassName`, which is also what the exported
 * HTML writes, so "Blue" is one thing in the canvas, in the prompter, in this preview and
 * in the file somebody else opens.
 */
export function MarkedText({ text, marks }: { text: string; marks: readonly TextMark[] }) {
  const runs = textRuns(text, marks)
  if (runs.length === 1 && runs[0]?.marks.length === 0) return <>{text}</>
  return (
    <>
      {runs.map((run, index) => (
        <Fragment key={index}>
          {run.marks.length === 0 ? (
            run.text
          ) : (
            <span className={run.marks.map(markClassName).join(' ')}>{run.text}</span>
          )}
        </Fragment>
      ))}
    </>
  )
}
