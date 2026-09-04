/** @katib/core — the shared domain vocabulary + the length/runtime engine. */
export * from './types'
export * from './runtime'
export * from './pace'
export * from './document'
export * from './textRange'
export * from './textMarks'
export * from './breathMarks'
export * from './translations'
export * from './translatorNotes'
export * from './numerals'
export * from './bidiIsolate'
export * from './anchor'
export * from './matcher'
export * from './takes'
export * from './lineage'
export * from './persistence'
export * from './checks'
export * from './craft'
// `scaffoldSheets` only — the copy-scaffold CATALOGUE is reached at
// `@katib/core/copyScaffolds`, deliberately NOT from this barrel, so its credits and
// step notes travel with the drawer that shows them rather than with the entry chunk
// (the measurement is ADR 0188's; the shape is ADR 0187 §9's).
export * from './scaffoldSheets'
export * from './ideaSets'
export * from './craftInstruments'
// NOT re-exported here on purpose: `./craftCatalogue` is a subpath export
// (`@katib/core/craftCatalogue`). It builds its two catalogues by joining ids to prose
// with `.map()` at module scope, and a bundler will not remove work like that from a
// module it can reach — so re-exported here, where the barrel itself sits in the app's
// ENTRY chunk, the Craft drawer's credits ride in the bundle every writer downloads to
// open the library. Measured: 1.69 kB of first-load JS. Reached by its own path, the
// catalogue chunks with the drawer that renders it (ADR 0187 §9, ADR 0129).
export * from './export'
export * from './search'
export * from './backCatalogueImport'
export * from './backCatalogueWordImport'
export * from './searchNormalization'
export * from './arabicText'
export * from './arabicSpelling'
export * from './arabicOperations'
export * from './tension'
export * from './version'
export * from './compareVersions'
export * from './findReplace'
export * from './packaging'
export * from './targets'
export * from './brief'
export * from './documentDeliverables'
export * from './sentences'
export * from './captions'
export * from './csv'
export * from './publishChrome'
export * from './derivedSpans'
export * from './deliverableExports'
export * from './project'
export * from './ktbFormat'
export * from './ktb'
export * from './deliverables'
export * from './zip'
export * from './publish'
export * from './shortDocument'
export * from './derivedDocument'
export * from './sectionSplit'
