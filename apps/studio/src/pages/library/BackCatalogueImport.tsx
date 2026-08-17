import { useRef, useState } from 'react'
import { type Format, type Project } from '@katib/core'
import { Bidi } from '@katib/ui'
import { type BackCatalogueFileResult } from '@/features/session/StudioProvider'

interface BackCatalogueImportProps {
  projects: readonly Project[]
  formats: readonly Format[]
  onImport: (files: readonly File[], choice: { formatId: string; projectId: string }) => Promise<BackCatalogueFileResult[]>
  onClose: () => void
}

/** An inline Library work area: selection once, a batch once, factual results retained. */
export function BackCatalogueImport({ projects, formats, onImport, onClose }: BackCatalogueImportProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [projectId, setProjectId] = useState(projects[0]?.id ?? 'default')
  const [formatId, setFormatId] = useState(formats[0]?.id ?? '')
  const [results, setResults] = useState<BackCatalogueFileResult[] | null>(null)
  const [running, setRunning] = useState(false)

  const run = async () => {
    const files = Array.from(fileRef.current?.files ?? [])
    if (files.length === 0 || !formatId) return
    setRunning(true)
    setResults(await onImport(files, { projectId, formatId }))
    setRunning(false)
  }
  const imported = results?.filter((result) => result.imported).length ?? 0
  const failed = (results?.length ?? 0) - imported

  return (
    <section className="library-import" aria-label="Import older writing">
      <div className="library-import__head">
        <div>
          <span className="w-card-title library__section-label">Import older writing</span>
          <p>Choose the project and format once. Imported work is marked as having no known source trail.</p>
        </div>
        <button type="button" className="library-import__close" onClick={onClose}>Close</button>
      </div>
      <div className="library-import__choices">
        <label>Project
          <select value={projectId} onChange={(event) => setProjectId(event.target.value)} disabled={running}>
            {projects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
          </select>
        </label>
        <label>Format
          <select value={formatId} onChange={(event) => setFormatId(event.target.value)} disabled={running}>
            {formats.map((format) => <option key={format.id} value={format.id}>{format.label}</option>)}
          </select>
        </label>
        <label>Files
          <input ref={fileRef} type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" multiple disabled={running} />
        </label>
        <button type="button" className="library-import__run" onClick={() => void run()} disabled={running || !formatId}>
          {running ? 'Importing…' : 'Import files'}
        </button>
      </div>
      {results && (
        <div className="library-import__results" aria-live="polite">
          <p>{imported} imported; {failed} not imported.</p>
          <ul>
            {results.map((result, index) => (
              <li key={`${result.filename}-${index}`}>
                <Bidi>{result.filename}</Bidi> — {result.imported ? 'Imported.' : result.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
