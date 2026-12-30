import { apart } from '@/shared/words'
import { useRef, useState } from 'react'
import { type Format, type Project } from '@katib/core'
import { Bidi } from '@katib/ui'
import { type BackCatalogueFileResult } from '@/features/session/StudioProvider'

export interface BackCatalogueImportProps {
  /**
   * The projects this panel may import INTO — already filtered by the caller through
   * `offerableProjects`, so the invisible fallback is in this list only while it really
   * holds documents, and a project the writer never made is never a destination.
   */
  projects: readonly Project[]
  formats: readonly Format[]
  /**
   * Which project to start on — the project the writer is inside if there is one, and
   * otherwise the one they worked in most recently. NULL means there is no project to
   * import into yet, and then the panel says so rather than pre-selecting the fallback,
   * which is exactly what it used to do (ADR 0049 §2: the fallback takes no new intake).
   */
  defaultProjectId: string | null
  onImport: (files: readonly File[], choice: { formatId: string; projectId: string }) => Promise<BackCatalogueFileResult[]>
  onClose: () => void
}

/** The files older writing comes in as: plain text, Markdown and Word. */
export const OLDER_WRITING_FILES =
  '.txt,.md,.markdown,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

/**
 * One import of older writing, for the desk's panel and the phone's window alike: the project
 * and the format chosen once, the batch run once, and its results kept.
 */
export function useOlderWritingImport({
  formats,
  defaultProjectId,
  onImport,
}: Pick<BackCatalogueImportProps, 'formats' | 'defaultProjectId' | 'onImport'>) {
  const [projectId, setProjectId] = useState(defaultProjectId ?? '')
  const [formatId, setFormatId] = useState(formats[0]?.id ?? '')
  const [results, setResults] = useState<BackCatalogueFileResult[] | null>(null)
  const [running, setRunning] = useState(false)
  const run = async (files: readonly File[]) => {
    if (files.length === 0 || !formatId || !projectId) return
    setRunning(true)
    setResults(await onImport(files, { projectId, formatId }))
    setRunning(false)
  }
  const imported = results?.filter((result) => result.imported).length ?? 0
  return {
    projectId,
    setProjectId,
    formatId,
    setFormatId,
    results,
    running,
    run,
    imported,
    failed: (results?.length ?? 0) - imported,
    // Older writing has to land in a project like everything else, so with nowhere to put
    // it the import offers nothing and says the one thing that would fix it. The front door
    // behind it always has "New project" on it, which is why this is a sentence rather than
    // a second button (ADR 0013: one fact, one home).
    noDestination: defaultProjectId === null,
  }
}

/** An inline Library work area: selection once, a batch once, factual results retained. */
export function BackCatalogueImport({ projects, formats, defaultProjectId, onImport, onClose }: BackCatalogueImportProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const { projectId, setProjectId, formatId, setFormatId, results, running, run, imported, failed, noDestination } =
    useOlderWritingImport({ formats, defaultProjectId, onImport })

  return (
    <section className="library-import" aria-label="Import older writing">
      <div className="library-import__head">
        <div>
          <span className="w-card-title library__section-label">Import older writing</span>
          <p>
            {noDestination
              ? 'Older writing is imported into a project. Make a project first, then come back.'
              : 'Choose the project and format once. Imported work is marked as having no known source trail.'}
          </p>
        </div>
        <button type="button" className="library-import__close" onClick={onClose}>Close</button>
      </div>
      {!noDestination && (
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
            <input
              ref={fileRef}
              type="file"
              accept={OLDER_WRITING_FILES}
              multiple
              disabled={running}
            />
          </label>
          <button type="button" className="library-import__run" onClick={() => void run(Array.from(fileRef.current?.files ?? []))} disabled={running || !formatId}>
            {running ? 'Importing…' : 'Import files'}
          </button>
        </div>
      )}
      {results && (
        <div className="library-import__results" aria-live="polite">
          <p>{imported} imported; {failed} not imported.</p>
          <ul>
            {results.map((result, index) => (
              <li key={`${result.filename}-${index}`}>
                <Bidi>{result.filename}</Bidi> — {result.imported ? 'Imported.' : result.reason}
                {/*
                  A Word file can carry things this studio's document has no place for.
                  They are named here, on the file's own line, because a writer who is
                  not told cannot go and get them back (ADR 0174).
                */}
                {result.left && result.left.length > 0 && (
                  <p className="w-note library-import__left">Not brought across: {apart(result.left, '; ')}.</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
