import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { type Format, type Project } from '@katib/core'
import { BackCatalogueImport } from './BackCatalogueImport'

function project(id: string, title: string): Project {
  return { id, title, createdAt: '', updatedAt: '', documentIds: [], sharedMaterials: [] }
}

const FORMAT: Format = {
  id: 'format.real',
  family: 'test',
  label: 'Real format',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

describe('BackCatalogueImport', () => {
  it('offers real project and pack choices once, plus a multi-file constrained picker', () => {
    const markup = renderToStaticMarkup(
      <BackCatalogueImport
        projects={[project('rome', "Rome's roads")]}
        formats={[FORMAT]}
        defaultProjectId="rome"
        onImport={() => Promise.resolve([])}
        onClose={() => undefined}
      />,
    )
    expect(markup).toContain("Rome&#x27;s roads")
    expect(markup).toContain('Real format')
    expect(markup).toContain('multiple')
    expect(markup).toContain('.txt,.md,.markdown')
    expect(markup).toContain('no known source trail')
  })

  /**
   * THE DEFAULT IS NEVER THE FALLBACK (ADR 0049 §2).
   *
   * This panel used to be handed every project the studio holds, in
   * `withDefaultProject`'s order — which puts the invisible "Writing" FIRST — and it
   * pre-selected `projects[0]`. So the one destination the writer never chose was the
   * one the studio proposed. The caller now decides both the list and the starting
   * choice; these pin what the panel does with them.
   */
  it('starts on the project it was given, not on the first row', () => {
    const markup = renderToStaticMarkup(
      <BackCatalogueImport
        projects={[project('default', 'Writing'), project('rome', "Rome's roads")]}
        formats={[FORMAT]}
        defaultProjectId="rome"
        onImport={() => Promise.resolve([])}
        onClose={() => undefined}
      />,
    )
    // Both are offered — "Writing" is in the list because it still holds the writer's
    // work — but the selected one is the real project.
    expect(markup).toContain('Writing')
    expect(markup).toMatch(/<select[^>]*>[\s\S]*?<option value="rome" selected/)
  })

  it('says a project is needed rather than offering a broken import', () => {
    const markup = renderToStaticMarkup(
      <BackCatalogueImport
        projects={[]}
        formats={[FORMAT]}
        defaultProjectId={null}
        onImport={() => Promise.resolve([])}
        onClose={() => undefined}
      />,
    )
    expect(markup).toContain('Make a project first')
    // Nothing half-working is left on screen: no empty project menu, no file picker
    // and no run button that could only fail.
    expect(markup).not.toContain('<select')
    expect(markup).not.toContain('type="file"')
    expect(markup).not.toContain('Import files')
    // The way out is still there.
    expect(markup).toContain('Close')
  })
})
