/**
 * The projects the checks of "Words to check" read (VD-17, ADR 0257), in English and in Arabic. Not
 * a `.spec` file.
 *
 * The project under test has one script of two paragraphs that uses one word bare and with what
 * attaches to it. Beside it stand a project that keeps rules of both kinds, changed last; an older
 * one that keeps one rule; and one that keeps none. In the first, one rule is already here word for
 * word, one has the same words as a rule here and says otherwise, and the rest are new.
 */
import { expect, type Page } from '@playwright/test'
import type { WordingRule } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const CHANGED = '2026-02-12T09:00:00.000Z'

export const CHECK = {
  en: {
    project: 'The ferry film',
    section: 'Opening',
    first: 'The company says the compensation was paid in June. Nobody saw the compensation.',
    second: 'The boat left at nine.',
    word: 'compensation',
    /** Where the script says it, as it stands on the page. */
    said: ['compensation', 'compensation'],
    reason: 'Ask the lawyer first',
    other: 'Season one',
    older: 'The pilot',
    none: 'The empty one',
    here: { avoid: ['boat'], instead: 'ship', reason: 'The crew say ship' },
    there: { avoid: ['boat'], instead: 'ferry', reason: 'The line’s own word' },
    fresh: { avoid: ['utilise'], instead: 'use' },
    name: { avoid: ['Captain Ross'], reason: 'Not named before the hearing' },
    pilot: { avoid: ['exclusive'] },
  },
  ar: {
    project: 'فيلم العبّارة',
    section: 'البداية',
    first: 'تقول الشركة إن التعويض دُفع في يونيو. لم ير أحد أي تعويض.',
    second: 'وبالتعويض انتهت القصة، وغادر القارب في التاسعة.',
    word: 'تعويض',
    said: ['التعويض', 'تعويض', 'وبالتعويض'],
    reason: 'اسأل المحامي أولًا',
    other: 'الموسم الأول',
    older: 'الحلقة التجريبية',
    none: 'المشروع الفارغ',
    here: { avoid: ['القارب'], instead: 'السفينة', reason: 'هكذا يسميها الطاقم' },
    there: { avoid: ['القارب'], instead: 'العبّارة', reason: 'هذا اسمها عند الشركة' },
    fresh: { avoid: ['قام بـ'], instead: 'الفعل نفسه' },
    name: { avoid: ['القبطان سالم'], reason: 'لا يُذكر اسمه قبل الجلسة' },
    pilot: { avoid: ['حصري'] },
  },
} as const

export type CheckLanguage = keyof typeof CHECK
export const LANGUAGES = ['en', 'ar'] as const

const rule = (from: { avoid: readonly string[]; instead?: string; reason?: string }): WordingRule => ({ ...from, avoid: [...from.avoid], changed: CHANGED })

/** What the project under test is written with. */
export interface CheckOptions {
  /** Its own list of words to check: none, or the one word with its reason. */
  list?: boolean
  /** Its own wording rule for the word the other project has a rule for. */
  wording?: boolean
  /** Leave out the other projects. */
  alone?: boolean
}

export const bodyOf = (language: CheckLanguage): string => `${CHECK[language].first}\n\n${CHECK[language].second}`

/** The rules of the project under test, as its record keeps them. */
export const rulesOf = (language: CheckLanguage, { list = false, wording = false }: CheckOptions = {}): Record<string, unknown> => {
  const w = CHECK[language]
  return {
    ...(list ? { reviewList: [rule({ avoid: [w.word], reason: w.reason })] } : {}),
    ...(wording ? { constraints: [{ id: 'say-instead', rules: [rule(w.here)] }] } : {}),
  }
}

export async function writeCheckProjects(page: Page, language: CheckLanguage, options: CheckOptions = {}): Promise<void> {
  const w = CHECK[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const project = async (id: string, title: string, day: string, metadata: Record<string, unknown>, body: string): Promise<void> => {
    const at = `2026-12-${day}T09:00:00.000Z`
    await putRecord(page, 'documents', {
      id: `${id}-doc`, projectId: id, title, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: at, updatedAt: at,
      sections: [{ id: `${id}-s1`, title: w.section, body }],
    })
    await putRecord(page, 'projects', {
      id, title, createdAt: at, updatedAt: at, documentIds: [`${id}-doc`], sharedMaterials: [],
      metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: 'ar' } : {}), ...metadata },
    })
  }
  await project('check-one', w.project, '22', rulesOf(language, options), bodyOf(language))
  if (!options.alone) {
    await project('check-other', w.other, '20', {
      constraints: [{ id: 'say-instead', rules: [rule(w.there), rule(w.fresh)] }],
      reviewList: [rule({ avoid: [w.word], reason: w.reason }), rule(w.name)],
    }, w.second)
    await project('check-older', w.older, '10', { reviewList: [rule(w.pilot)] }, w.second)
    await project('check-none', w.none, '21', {}, w.second)
  }
  await reloadInLibrary(page)
}
