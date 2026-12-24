/**
 * The kinds a material may be given (ADR 0257 VD-15), as data (ADR 0002): a short list out of
 * Zotero's item types, in its own words in English and in Arabic
 * (`research/writer-set-rules-claim-marks-and-reports.md` §5). What a source is, never how good it is.
 */
import type { MaterialKind } from '@katib/core'

const kind = (id: string, label: string, ar: string, one: string, many: string): MaterialKind => ({ id, label, labels: { ar }, one, many })

export const MATERIAL_KINDS: readonly MaterialKind[] = [
  kind('interview', 'Interview', 'مقابلة', 'an interview', 'interviews'),
  kind('report', 'Report', 'تقرير', 'a report', 'reports'),
  kind('book', 'Book', 'كتاب', 'a book', 'books'),
  kind('journal-article', 'Journal article', 'مقالة في دورية', 'a journal article', 'journal articles'),
  kind('newspaper-article', 'Newspaper article', 'مقالة في جريدة', 'a newspaper article', 'newspaper articles'),
  kind('magazine-article', 'Magazine article', 'مقالة في مجلة', 'a magazine article', 'magazine articles'),
  kind('web-page', 'Web page', 'صفحة ويب', 'a web page', 'web pages'),
  kind('video', 'Video recording', 'تسجيل فيديو', 'a video recording', 'video recordings'),
  kind('audio', 'Audio recording', 'تسجيل صوتي', 'an audio recording', 'audio recordings'),
  kind('dataset', 'Dataset', 'مجموعة البيانات', 'a dataset', 'datasets'),
  kind('statute', 'Statute', 'قانون', 'a statute', 'statutes'),
  kind('letter', 'Letter', 'خطاب', 'a letter', 'letters'),
]
