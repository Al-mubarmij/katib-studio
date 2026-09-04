import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * ADR 0163 §8 — an Arabic run marked italic renders UPRIGHT, because the alternative is a
 * synthesised shear of unspecified angle leaning the way Arabic designers do not lean.
 *
 * The mechanism is a real italic `@font-face` per Arabic family whose source is that
 * family's own upright file, scoped by `unicode-range` to the Arabic blocks, so the browser
 * matches instead of synthesising and decides per codepoint. `fonts.css` is a GENERATED,
 * re-vendored file, so the italic faces live in a hand-written one beside it — and this
 * guard is what makes a re-vendor that adds an Arabic weight fail here rather than ship a
 * slant nobody notices.
 */

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../packages/ui/src')
const generated = readFileSync(resolve(root, 'fonts.css'), 'utf8')
const upright = readFileSync(resolve(root, 'fonts-arabic-upright.css'), 'utf8')
const base = readFileSync(resolve(root, 'base.css'), 'utf8')

/** The Arabic block every Arabic-covering face in this repo declares first. */
const ARABIC_BLOCK = 'U+0600-06FF'

type Face = { family: string; style: string; weight: string; arabic: boolean }

function faces(css: string): Face[] {
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => {
    const body = m[1] ?? ''
    const read = (prop: string) => new RegExp(`${prop}\\s*:\\s*([^;]+);`).exec(body)?.[1]?.trim() ?? ''
    return {
      family: read('font-family').replace(/['"]/g, ''),
      style: read('font-style'),
      weight: read('font-weight'),
      arabic: read('unicode-range').includes(ARABIC_BLOCK),
    }
  })
}

describe('Arabic italic renders upright (ADR 0163 §8)', () => {
  it('declares an italic face for every Arabic upright face the generated stylesheet ships', () => {
    const needed = faces(generated)
      .filter((f) => f.arabic && f.style === 'normal')
      .map((f) => `${f.family} ${f.weight}`)
    const have = new Set(
      faces(upright)
        .filter((f) => f.arabic && f.style === 'italic')
        .map((f) => `${f.family} ${f.weight}`),
    )
    expect(needed.length).toBeGreaterThan(0)
    expect([...new Set(needed)].filter((k) => !have.has(k))).toEqual([])
  })

  it('sources each italic face from its own family’s upright file, never a second download', () => {
    const generatedSrc = new Set(
      [...generated.matchAll(/src:\s*url\(([^)]+)\)/g)].map((m) => m[1]),
    )
    const uprightSrc = [...upright.matchAll(/src:\s*url\(([^)]+)\)/g)].map((m) => m[1])
    expect(uprightSrc.length).toBeGreaterThan(0)
    expect(uprightSrc.filter((u) => !generatedSrc.has(u))).toEqual([])
  })

  it('scopes every italic face to Arabic, so Latin in the same run keeps its real italic', () => {
    expect(faces(upright).every((f) => f.style === 'italic' && f.arabic)).toBe(true)
  })

  it('is imported, because an unimported stylesheet is a slant that came back', () => {
    expect(base).toContain("@import './fonts-arabic-upright.css';")
  })
})
