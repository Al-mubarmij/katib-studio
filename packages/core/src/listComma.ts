/** WHAT STANDS BETWEEN TWO THINGS IN A LANGUAGE (ADR 0243): «، » in Arabic, and «؛ » between two that have commas of their own. By itself, because the studio's start
 *  says it, and the counts and the names of `listWords.ts` come with the files that need them (ADR 0129). */
export const listComma = (code: string): string => (code.startsWith('ar') ? '، ' : ', ')
export const listSemicolon = (code: string): string => (code.startsWith('ar') ? '؛ ' : '; ')
