/** A COMIC'S JOKES AND A SET OF THEM (ADR 0262 SU-2), as a project from another device would arrive. */
import { expect, type Page } from '@playwright/test'
import { setTargetMinutes, wordsMark, type Project, type Section, type StudioDocument } from '@katib/core'
import { storedDocuments } from './countSeed'
import { openLibrary, reloadInLibrary } from './library'
import { putRecord } from './libraryLoadHelpers'
import type { Comic } from './standUpSeed'

const NOW = '2026-12-28T09:00:00.000Z'

/** Eight jokes: a name, a line, and how long her read of it was, in seconds. The fifth has no name and no read. */
export const ACT: Record<Comic, { project: string; set: string; jokes: readonly (readonly [string, string, number])[] }> = {
  en: {
    project: 'My act',
    set: 'Thursday, the Cellar',
    jokes: [
      ['The wifi', 'My mother calls me whenever the wifi stops, and I drive an hour to fix it.', 95],
      ['Purpose of visit', 'The officer asked me the purpose of my visit, and I said my cousin is getting married.', 145],
      ['Two alarms', 'I set two alarms, one to wake up and one to feel bad about the first.', 70],
      ['The gym', 'I joined a gym in January, and in March the gym called to ask if I was well.', 80],
      ['', 'My uncle gives directions by shops that closed ten years ago, and he is never wrong.', 0],
      ['The router again', 'So I land in Toronto, and the first thing she asks is whether the wifi works there.', 60],
      ['The neighbour’s drill', 'My neighbour has been putting up one shelf since the year I moved in.', 65],
      ['Goodbyes', 'A goodbye in my family takes two hours, and half of it is in the car park.', 90],
    ],
  },
  ar: {
    project: 'نكاتي',
    set: 'الخميس في المقهى',
    jokes: [
      ['النت', 'أمي كل ما يقطع النت تتصل علي، وأمشي ليها ساعة كاملة.', 95],
      ['عرس ود خالتي', 'الموظف سألني جاي ليه، قلت ليه عندي عرس ود خالتي.', 145],
      ['منبهين', 'بعمل منبهين، واحد عشان أصحى وواحد عشان أندم على الأول.', 70],
      ['الجيم', 'اشتركت في الجيم في يناير، وفي مارس اتصلوا يطمنوا علي.', 80],
      ['', 'خالي بيوصف الشوارع بمحلات قفلت من عشرة سنين وما غلط ولا مرة.', 0],
      ['الراوتر تاني', 'نزلت في تورنتو وأول حاجة سألتني عنها أمي النت.', 60],
      ['شنيور الجيران', 'جاري بيركب في رف واحد من السنة السكنت فيها.', 65],
      ['الوداع', 'الوداع عندنا بياخد ساعتين، نصه في الشارع جنب العربية.', 90],
    ],
  },
  mixed: {
    project: 'Khartoum to Toronto',
    set: 'Open mic, Friday',
    jokes: [
      ['The visa', 'الموظف سألني: Purpose of visit? قلت ليه عرس.', 95],
      ['عرس ود خالتي', 'He wrote down: conference. قلت ليه لا، wedding.', 145],
      ['Winter', 'قالوا لي it is only minus ten, وأنا لابس كل حاجة عندي.', 70],
      ['الجيم', 'The gym here has a sauna, يعني زي البيت.', 80],
      ['', 'My uncle calls me at four in the morning وبقول لي صباح الخير.', 0],
      ['The visa again', 'السنة الجاية نفس الموظف, and he says: how was the conference?', 60],
      ['Small talk', 'الناس هنا بيتكلموا عن الجو and I have nothing to add.', 65],
      ['الوداع', 'A goodbye with my family takes two hours, نصه في الشارع.', 90],
    ],
  },
}
/** The one that calls back, and the one it calls. */
export const CALLER = 'joke-5'
export const CALLED = 'joke-0'

export function actDocuments(comic: Comic, order: readonly number[] = [5, 1, 0, 2, 3, 4], minutes: number | null = 10): StudioDocument[] {
  const w = ACT[comic]
  const document = (id: string, kind: string, title: string, sections: Section[]): StudioDocument =>
    ({ id, projectId: 'act', title, formatId: `format.${kind}`, status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, sections }) as unknown as StudioDocument
  const jokes = w.jokes.map(([title, body, seconds], at): Section => ({
    id: `joke-${at}`,
    title,
    body,
    ...(seconds > 0 ? { read: { seconds, words: body.split(/\s+/).length, on: '2026-12-27', mark: wordsMark(body) } } : {}),
    ...(at === 5 ? { [`calls:${CALLED}`]: true } : {}),
  }))
  const set = document('set', 'set', w.set, [{ id: 'blank', title: '', body: '' }, ...order.map((at) => ({ id: `row-${at}`, title: '', body: '', standsFor: `joke-${at}` }))])
  const target = setTargetMinutes(undefined, minutes)
  return [document('jokes', 'jokes', 'Jokes', jokes), target ? { ...set, target } : set]
}

export const actProject = (comic: Comic, documents: readonly StudioDocument[]) =>
  ({
    id: 'act', title: ACT[comic].project, createdAt: NOW, updatedAt: NOW, sharedMaterials: [], documentIds: documents.map(({ id }) => id),
    metadata: { projectTypeId: 'project.stand-up', language: [comic === 'mixed' ? 'en' : comic] },
  }) as unknown as Project

export async function writeAct(page: Page, comic: Comic, documents = actDocuments(comic)): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...actProject(comic, documents) })
  await reloadInLibrary(page)
  await expect(page.getByText(ACT[comic].project, { exact: true }).first()).toBeVisible()
}

/** The jokes in the set, by id, as this device has saved it. */
export const orderKept = async (page: Page): Promise<string[]> => {
  const set = (await storedDocuments(page)).find(({ formatId }) => formatId === 'format.set')
  return (set?.sections ?? []).flatMap((section) => (section as { standsFor?: string }).standsFor ?? [])
}
/** What a list calls a joke. */
export const nameOf = (comic: Comic, at: number) => {
  const [name, line] = ACT[comic].jokes[at]!
  return name || `${line.split(/\s+/).slice(0, 6).join(' ')}…`
}
