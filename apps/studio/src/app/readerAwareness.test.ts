import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  MARKET_SOPHISTICATION_MOVES,
  READER_AWARENESS_MOVES,
  copyScaffold,
} from '@katib/core/copyScaffolds'
import { craftTemplate } from '@katib/core/craftCatalogue'
import {
  BLANK_PROJECT_TYPE,
  LONG_VIDEO_BRIEF_PROFILE,
  LONG_VIDEO_PROJECT_TYPE,
  TUTORIAL_PROJECT_TYPE,
  briefFieldFor,
  briefProfiles,
  craftProfileFor,
  craftProfiles,
  listProjectTypes,
} from '@katib/packs'
import { CAMPAIGN_BRIEF_PROFILE, CAMPAIGN_PROJECT_TYPE } from '@katib/packs/campaign'

/**
 * THE READER IN THE BRIEF (ADR 0192) — the two seams this unit opened, guarded where
 * both sides of each one are visible at once.
 *
 * The app is the only place that can hold these: the ladder RUNGS are the brief's, in
 * `@katib/packs`, and what the copy must DO at each rung is craft, in `@katib/core`.
 * Neither package can see the other's half, so a rung added to one and forgotten in the
 * other would ship silently. That is the failure these tests exist for.
 */

describe('the closed-choice brief field', () => {
  it('gives every choice field a set to choose from, and no other field one', () => {
    for (const profile of briefProfiles()) {
      for (const field of profile.fields) {
        if (field.shape === 'choice') {
          const choices = field.choices ?? []
          expect(choices.length, `${profile.id}/${field.id} offers nothing`).toBeGreaterThan(1)
          const ids = choices.map((choice) => choice.id)
          expect(new Set(ids).size, `${profile.id}/${field.id} repeats a choice id`).toBe(ids.length)
          for (const choice of choices) {
            expect(choice.label.trim()).not.toBe('')
            expect(choice.help.trim(), `${choice.id} says nothing`).not.toBe('')
          }
          // A closed choice is never a text box, so it has no example text to show.
          expect(field.placeholder, `${field.id} carries a placeholder`).toBeUndefined()
        } else {
          expect(field.choices, `${profile.id}/${field.id} carries a list nothing reads`).toBeUndefined()
        }
      }
    }
  })

  it('asks the two rungs on the campaign brief and on no other', () => {
    const awareness = briefFieldFor(CAMPAIGN_BRIEF_PROFILE, 'reader-awareness')
    const sophistication = briefFieldFor(CAMPAIGN_BRIEF_PROFILE, 'market-sophistication')
    expect(awareness?.shape).toBe('choice')
    expect(sophistication?.shape).toBe('choice')
    // The video brief is untouched: four lines, none of them a choice.
    expect(LONG_VIDEO_BRIEF_PROFILE.fields.map((field) => field.shape)).toEqual([
      'block',
      'block',
      'line',
      'block',
    ])
  })

  it('names exactly the rungs the craft side knows — both directions', () => {
    /*
     * The load-bearing assertion of this file. Adding a sixth stage of awareness to the
     * brief without giving it a move in core would put a rung in front of a writer that
     * the drawer then says nothing about; adding a move without the rung would ship
     * prose nothing can reach. Both fail here.
     */
    const chosen = (fieldId: string): string[] =>
      (briefFieldFor(CAMPAIGN_BRIEF_PROFILE, fieldId)?.choices ?? []).map((choice) => choice.id)
    expect(chosen('reader-awareness').sort()).toEqual(Object.keys(READER_AWARENESS_MOVES).sort())
    expect(chosen('market-sophistication').sort()).toEqual(
      Object.keys(MARKET_SOPHISTICATION_MOVES).sort(),
    )
    // And they are asked in the published order, which is the order they climb in.
    expect(chosen('reader-awareness')).toEqual([
      'unaware',
      'problem-aware',
      'solution-aware',
      'product-aware',
      'most-aware',
    ])
  })
})

describe('the craft catalogue, declared per project type', () => {
  it('gives every project type a profile that exists', () => {
    for (const type of listProjectTypes()) {
      // A show names none: the story structures measure a drama (ADR 0238). Its Method list
      // still offers the writer's own constraints. A count has no story to measure (ADR 0261), and
      // nobody tells a comic the shape of a joke (ADR 0262).
      if (['project.podcast', 'project.count', 'project.stand-up'].includes(type.id)) {
        expect(type.craftProfileId).toBeUndefined()
        continue
      }
      expect(
        craftProfileFor(type.craftProfileId),
        `${type.id} names a craft profile nothing resolves`,
      ).not.toBeNull()
    }
  })

  it('names only methods a catalogue actually has', () => {
    // A dangling id is inert by design, but an id that is dangling by ACCIDENT is a row
    // a writer never sees and nobody notices is missing.
    for (const profile of craftProfiles()) {
      for (const id of profile.methodIds) {
        expect(
          craftTemplate(id) ?? copyScaffold(id),
          `${profile.id} names ${id}, which no catalogue has`,
        ).not.toBeNull()
      }
    }
  })

  it('offers a campaign the copy structures and a video the story ones', () => {
    const copy = craftProfileFor(CAMPAIGN_PROJECT_TYPE.craftProfileId)
    const story = craftProfileFor(LONG_VIDEO_PROJECT_TYPE.craftProfileId)
    expect(story?.methodIds).toEqual(['act-ruler', 'beat-sheet', 'scene-card'])
    // A campaign is offered no story structure: an act ruler measures a drama in acts,
    // and a campaign tells no story (the same reason its brief traces no spine).
    for (const id of copy?.methodIds ?? []) {
      expect(craftTemplate(id), `a campaign is offered the story method ${id}`).toBeNull()
    }
    expect((copy?.methodIds ?? []).length).toBeGreaterThan(5)
  })

  it('leaves every project made before this file exactly as it was', () => {
    // The blank type is what an untyped project on disk resolves to, and the tutorial is
    // an ordinary project in every respect — both keep the three methods the drawer has
    // always shown them.
    for (const type of [BLANK_PROJECT_TYPE, TUTORIAL_PROJECT_TYPE]) {
      expect(craftProfileFor(type.craftProfileId)?.methodIds).toEqual([
        'act-ruler',
        'beat-sheet',
        'scene-card',
      ])
    }
  })
})

describe('the catalogue stays out of the file a writer waits for', () => {
  /**
   * The seam ADR 0192 opened, and the one a later edit undoes without noticing: the copy
   * scaffolds are reached at `@katib/core/copyScaffolds`, NOT from the barrel, and only
   * the Craft tab — a lazy chunk with its own budget row — may name that path. One
   * `import { COPY_SCAFFOLDS } from '@katib/core/copyScaffolds'` in the provider, a
   * command, or any always-loaded module and ten credits and forty-one step notes ride
   * in the entry chunk. `startupChunks.test.ts` catches it only if the CHUNK moves; this
   * catches the import itself, which is where it starts.
   *
   * The same shape ADR 0180 used for Ideate's catalogue, stated as a path rather than a
   * value because the subpath is the whole mechanism here.
   */
  const SRC = resolve(__dirname, '..')
  const ALLOWED = ['pages/editor/CraftTab.tsx']

  function sources(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const full = join(dir, name)
      if (statSync(full).isDirectory()) return sources(full)
      return /\.tsx?$/.test(name) ? [full] : []
    })
  }

  it('is named by the craft drawer and by nothing else', () => {
    const offenders = sources(SRC)
      .filter((file) => readFileSync(file, 'utf8').includes("@katib/core/copyScaffolds"))
      .map((file) => relative(SRC, file).replaceAll('\\', '/'))
      .filter((file) => !ALLOWED.includes(file) && !/\.test\.tsx?$/.test(file))
    expect(offenders, 'a module outside the craft drawer names the copy-scaffold catalogue').toEqual([])
  })
})
