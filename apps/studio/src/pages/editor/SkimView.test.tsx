import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { type Format, type Section } from '@katib/core'
import { SkimView } from './SkimView'

const customFormat: Format = {
  id: 'custom',
  family: 'test',
  label: 'Custom',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [{ role: 'opening', label: 'Custom Opening' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

const sections: Section[] = [
  { id: 's1', role: 'opening', title: 'First', body: 'The first line.' },
  { id: 's2', role: 'cold-open', title: 'Second', body: 'The second line.' },
]

describe('Skim section markers', () => {
  it('uses the Format label and title-cases an unknown-role fallback', () => {
    const markup = renderToStaticMarkup(
      <SkimView sections={sections} format={customFormat} onPick={() => undefined} />,
    )
    const host = document.createElement('div')
    host.innerHTML = markup

    expect([...host.querySelectorAll('.ed-section-marker')].map((node) => node.textContent)).toEqual([
      'Custom Opening',
      'Cold Open',
    ])
  })
})
