/**
 * A COUNT IN THE PAGE BESIDE THE WRITING (ADR 0261): the material's own words, line by line, with its
 * number drawn large and its examples apart. Each line keeps its line break, so the text of the page is
 * the material's text to the letter, and what is selected, linked or found in it falls where it does in
 * any other material (`pageText.ts`).
 *
 * Fetched with the first of them (ADR 0129); until it is here they are plain lines.
 *
 * Precedent: `reference/patterns/a-piece-started-from-something-found.md`.
 */
import type { ReactNode } from 'react'
import { safeAddress } from '@katib/core/count'
import { proofLines } from '@katib/core/countProof'
import type { MaterialItem } from '@katib/core'
import { autoDir } from '@katib/ui'
import './proof.css'

export default function ProofText({ material, words }: { material: MaterialItem; words: (start: number, end: number) => ReactNode }) {
  const { body } = material
  const lines = proofLines(material)
  if (!lines) return words(0, body.length)
  return lines.map(({ kind, start, end }) => {
    const text = body.slice(start, end)
    const last = Math.min(end + 1, body.length)
    // "31 of 100": what it came to, and what it is out of.
    const space = kind === 'number' ? text.indexOf(' ') : -1
    const address = kind === 'address' ? safeAddress(text) : undefined
    return (
      <span key={start} className={`proof proof--${kind}`} {...(kind === 'address' ? { dir: 'ltr' } : autoDir(text))}>
        {space > 0 ? (
          <>
            <span className="proof__came">{words(start, start + space)}</span>
            {words(start + space, last)}
          </>
        ) : address ? (
          <>
            {/* The page takes a caret, where a link is not followed; this one is its own. */}
            <a href={address} target="_blank" rel="noopener noreferrer" contentEditable={false}>
              {words(start, end)}
            </a>
            {words(end, last)}
          </>
        ) : (
          words(start, last)
        )}
      </span>
    )
  })
}
