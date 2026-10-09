/**
 * THE IMPORT'S FAILURE WORDS (ADR 0174), a module of their own for the reason
 * `./backCatalogueWordImport` is one. Rollup assigns a whole module to the entry chunk the
 * moment anything in the entry reaches it; the studio says these words from the entry, when a
 * file cannot be read at all, while everything that prepares a file is reached on demand
 * (`apps/studio/src/shared/fileImports.ts`). Apart, the preparation stays out of the entry
 * (ADR 0129).
 */

export type BackCatalogueImportFailure =
  | 'unsupported-file'
  | 'unreadable-file'
  | 'empty-file'

export function backCatalogueFailureMessage(reason: BackCatalogueImportFailure): string {
  switch (reason) {
    case 'unsupported-file':
      return 'Not a .txt, Markdown or Word (.docx) file.'
    case 'unreadable-file':
      return 'Could not read this file.'
    case 'empty-file':
      return 'The file is empty.'
  }
}
