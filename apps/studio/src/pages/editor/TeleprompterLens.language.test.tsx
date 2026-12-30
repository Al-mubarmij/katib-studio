/**
 * The prompter says which language each line is in (ADR 0240 §5). A prompter line keeps
 * the direction the writer set on its paragraph (ADR 0175), so it cannot take `autoDir`
 * whole: it gains `lang` beside its own `dir`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { TeleprompterLens } from './TeleprompterLens'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([])
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}
const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let savedLang = ''

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  savedLang = document.documentElement.lang
  document.documentElement.lang = 'en'
  vi.stubGlobal('requestAnimationFrame', () => 1)
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
})
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  document.documentElement.lang = savedLang
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

async function mountPrompter(body: string): Promise<HTMLElement> {
  let latest: StudioValue | null = null
  function Harness() {
    latest = useStudio()
    return <TeleprompterLens onPick={() => undefined} rehearsing={false} onMove={() => undefined} />
  }
  const storage = createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <PreferencesProvider storage={storage}>
        <StudioProvider storage={storage}>
          <Harness />
        </StudioProvider>
      </PreferencesProvider>,
    ),
  )
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
  })
  const sectionId = studio().activeDocument!.sections[0]!.id
  act(() => studio().editSection(sectionId, { title: 'المقدمة', body }))
  return host
}

describe('the prompter marks each line with its language (ADR 0240 §5)', () => {
  it('an Arabic line carries lang="ar" beside its own dir; an English line carries none', async () => {
    const page = await mountPrompter('كان المفاعل غير مستقر بالفعل.\n\nThe reactor was already unstable.')
    const lines = [...page.querySelectorAll<HTMLElement>('.tp-line:not(.tp-cue-line)')]
    const arabic = lines.find((line) => line.textContent?.includes('المفاعل'))
    const english = lines.find((line) => line.textContent?.includes('reactor'))
    expect(arabic?.getAttribute('lang')).toBe('ar')
    expect(arabic?.getAttribute('dir')).toBe('rtl')
    expect(english?.getAttribute('dir')).toBe('ltr')
    expect(english?.hasAttribute('lang')).toBe(false)
    // The section's cue header is the writer's title too.
    expect(page.querySelector('.tp-cue')?.getAttribute('lang')).toBe('ar')
  })
})
