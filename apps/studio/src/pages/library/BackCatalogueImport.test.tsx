import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BackCatalogueImport } from './BackCatalogueImport'

describe('BackCatalogueImport', () => {
  it('offers real project and pack choices once, plus a multi-file constrained picker', () => {
    const markup = renderToStaticMarkup(
      <BackCatalogueImport
        projects={[{ id: 'default', title: 'Writing', createdAt: '', updatedAt: '', documentIds: [], sharedMaterials: [] }]}
        formats={[{ id: 'format.real', family: 'test', label: 'Real format', lengthUnit: 'words', editorSurface: 'prose', structureTemplate: [], timelineLanes: [], previewLenses: [], shipPresets: [], repurposeTargets: [], methodTags: [] }]}
        onImport={() => Promise.resolve([])}
        onClose={() => undefined}
      />,
    )
    expect(markup).toContain('Writing')
    expect(markup).toContain('Real format')
    expect(markup).toContain('multiple')
    expect(markup).toContain('.txt,.md,.markdown')
    expect(markup).toContain('no known source trail')
  })
})
