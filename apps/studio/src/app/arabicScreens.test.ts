/**
 * EVERY SCREEN IS WALKED WITH ARABIC IN IT, OR LEFT OUT BY NAME (ADR 0243, "What holds it"). The walk is
 * `e2e/arabicEverywhere.spec.ts` with the phone's and the tablet's; which part of it comes to which file is in
 * `e2e/arabicScreens.ts`. Both sides are read from the source, so a screen, a type or a Format added tomorrow
 * is named here before anybody has thought to look at it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { listFormats, listProjectTypes } from '@katib/packs'
import { describe, expect, it } from 'vitest'
import { everyKind } from '../../e2e/arabicSeed'
import { drawsAScreen, LEFT_OUT, SCREENS } from '../../e2e/arabicScreens'

const SRC = join(__dirname, '..')
const WALKS = join(SRC, '../e2e')
const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.tsx') && !file.includes('.test.'))
const walked = Object.values(SCREENS).flatMap((part) => Object.keys(part))

describe('every screen is walked with Arabic in it', () => {
  it('names each file that draws a screen under a part of the walk, or leaves it out with a reason', () => {
    const nowhere = files.filter((file) => drawsAScreen(file, readFileSync(join(SRC, file), 'utf8')) && !walked.includes(file) && !(file in LEFT_OUT))
    expect(nowhere, 'No walk opens these. Take a page of Arabic to each in a step of e2e/arabicEverywhere.spec.ts (or phone-, tablet-), and write it under that part in e2e/arabicScreens.ts.').toEqual([])
  })

  it('names no file twice, and none that is gone', () => {
    const all = [...walked, ...Object.keys(LEFT_OUT)]
    expect(all.filter((file, at) => !files.includes(file) || all.indexOf(file) !== at)).toEqual([])
  })

  it('has a walk for each part', () => {
    const specs = ['arabicEverywhere', 'phone-arabic-everywhere', 'tablet-arabic-everywhere'].map((name) => readFileSync(join(WALKS, `${name}.spec.ts`), 'utf8')).join('\n')
    expect(Object.keys(SCREENS).filter((part) => !specs.includes(`'${part}'`))).toEqual([])
  })

  it('walks a page of every Format, in a project of every type that has pages', async () => {
    const kinds = await everyKind()
    const formats = new Set(kinds.flatMap(({ pages }) => pages.map(({ format }) => format)))
    const why = 'Give it a page in src/app/everyFileInArabic.seed.ts: e2e/arabicSeed.ts walks what is there.'
    expect(listProjectTypes().map(({ id }) => id).filter((id) => id !== 'project.blank' && !kinds.some(({ type }) => type === id)), why).toEqual([])
    expect(listFormats().map(({ id }) => id).filter((id) => !formats.has(id)), why).toEqual([])
  })
})
