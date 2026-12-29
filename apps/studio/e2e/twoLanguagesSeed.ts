/**
 * THE CAMPAIGN IN MARCH (`reference/copywriting-studio/08-one-real-job.md`, jobs 15, 37, 54 and 58): the page in
 * Arabic and the page in English, each written for its own readers, and the rest of forty-five pages in one
 * list. For the walks of C9-9 (ADR 0259 point 12). Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import { launchRecords, openLaunch, treeRow, type LaunchLanguage, type Page_ } from './launchSeed'

export const NAMES = {
  arabic: 'الصفحة بالعربية', english: 'English page',
  /** The pages of the list that a folder is made for. */
  emails: ['Welcome', 'Your coffee is resting', 'Out for delivery', 'How was it'],
} as const

/** She wrote the English for its own readers: another headline, an answer on refunds the Arabic has under its
 *  questions, and no line about guests in the majlis. */
export const ARABIC: Page_ = {
  id: 'page-ar', title: NAMES.arabic, format: 'landing-page',
  parts: [
    ['headline', 'ما نحمّصها إلا إذا طلبتها.', 'العنوان الرئيسي'],
    ['subhead', 'نحمّص يوم الأربعاء وتوصلك الأحد، بـ89 ريالًا في الشهر.', 'العنوان الفرعي'],
    ['cta', 'اطلب قبل ظهر الثلاثاء', 'نداء للفعل'],
    ['section', 'قهوة تليق بضيوف المجلس.', 'للضيوف'],
    ['section', 'تطلب قبل ظهر الثلاثاء، نحمّص الأربعاء، وتوصلك الأحد.', 'كيف تعمل'],
    ['objection', 'توقف الاشتراك متى ما تبي، من حسابك.', 'كيف ألغي؟'],
    ['closing-cta', 'اطلب أول كيس', 'النداء الأخير'],
  ],
}
export const ENGLISH: Page_ = {
  id: 'page-en', title: NAMES.english, format: 'landing-page',
  parts: [
    ['headline', "Your coffee hasn't been roasted yet.", 'Headline'],
    ['subhead', 'Roasted on Wednesday, at your door on Sunday. 89 riyals a month.', 'Subhead'],
    ['cta', 'Order by Tuesday noon', 'Call to action'],
    ['section', 'Order by Tuesday noon. We roast on Wednesday. It arrives on Sunday.', 'How it works'],
    ['objection', 'Stop any time, from your account.', 'How do I cancel?'],
    ['objection', 'If you do not like it, we refund the bag.\n\nThe next one is on us.', 'What if I do not like it?'],
    ['closing-cta', 'Order your first bag', 'Closing call to action'],
  ],
}
export const TIED = { otherLanguage: { 'page-ar': { page: 'page-en', in: 'ar' }, 'page-en': { page: 'page-ar', in: 'en' } } }

const email = (id: string, title: string): Page_ => ({ id, title, format: 'newsletter', parts: [['hook', `${title}.`]] })
export const more = (pages = 45): Page_[] => {
  const named = [ARABIC, ...NAMES.emails.map((title, at) => email(`email-${at}`, title)), ENGLISH]
  // Those of the launch that stand in this list: the Message, the landing page, an email and the lines.
  return [...named, ...Array.from({ length: Math.max(0, pages - named.length - 4) }, (_, at) => email(`rest-${at}`, `Reminder ${at + 1}`))]
}

export const openMarch = (page: Page, language: LaunchLanguage = 'en', metadata?: Record<string, unknown>, pages?: number) => openLaunch(page, language, more(pages), metadata)
export const marchRecords = (language: LaunchLanguage, metadata?: Record<string, unknown>, pages?: number) => launchRecords(language, more(pages), metadata)

/** The project as it is kept on this device. */
export const keptProject = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ documentIds: string[]; metadata: Record<string, unknown> }>((resolve, reject) => {
        const open = indexedDB.open('katib-studio')
        open.onerror = () => reject(new Error(String(open.error)))
        open.onsuccess = () => {
          const get = open.result.transaction('projects').objectStore('projects').get('rawa')
          get.onsuccess = () => {
            open.result.close()
            resolve(get.result as never)
          }
        }
      }),
  )

/** The rows of the tree by their names, from the first of the pages on. */
export const names = (page: Page) => page.locator('[data-tree-document-id], [data-tree-folder-id]').locator('.pt-label').allTextContents()
export async function dragRow(page: Page, from: string, to: string, half: 'top' | 'bottom' | 'middle' = 'middle'): Promise<void> {
  const { height } = (await treeRow(page, to).boundingBox())!
  await treeRow(page, from).dragTo(treeRow(page, to), { sourcePosition: { x: 60, y: height / 2 }, targetPosition: { x: 60, y: height * { top: 0.2, bottom: 0.8, middle: 0.5 }[half] } })
}
export { expect, treeRow }
