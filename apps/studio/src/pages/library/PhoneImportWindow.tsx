/**
 * IMPORT OLDER WRITING ON A PHONE (the phone design's §4.4, mock 82): the desk's older-writing
 * panel (`BackCatalogueImport.tsx`) as a window (§3.2), from the Library's New menu.
 *
 * Its bar: "Cancel", "Import older writing", and "Import" last, dimmed until files are chosen.
 * One card of three rows: "Project", a choice of the writer's projects (with none, the desk's
 * line "Make a project first, then come back."); "Format", a choice of the desk's formats; and
 * "Files", whose "Choose files…" opens the phone's file picker. The chosen files list under it,
 * a 48px row each, and a swipe removes one. A choice pushes its option list inside the window,
 * with Back. After Import the results take the form's place: "[n] imported; [n] not imported."
 * and a row per file with how it went, and the window closes by its close glyph.
 *
 * The import itself is the desk's (`useOlderWritingImport`): one project and one format for the
 * batch, and the same results.
 *
 * Precedent: `reference/patterns/a-create-button-and-its-menu.md` (Import older writing, the
 * desk panel's words), `reference/patterns/a-window-on-a-phone.md`,
 * `reference/patterns/controls-on-a-phone.md` (a choice row and its option list) and
 * `reference/patterns/choosing-a-file-on-a-phone.md`, as the phone design's §4.4 lays them out.
 */
import { apart } from '@/shared/words'
import { useRef, useState } from 'react'
import { Words } from '@katib/ui'
import { Sheet } from '@/shared/phone/Sheet'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { backTo, CLOSE_LABEL } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { OLDER_WRITING_FILES, useOlderWritingImport, type BackCatalogueImportProps } from './BackCatalogueImport'
import './phoneLibrary.css'

export type PhoneImportProps = BackCatalogueImportProps & { open: boolean }

const TITLE = 'Import older writing'

export function PhoneImportWindow({ open, ...props }: PhoneImportProps) {
  // A fresh form each time the window opens.
  if (!open) return null
  return <OpenImportWindow {...props} />
}

function OpenImportWindow({ projects, formats, defaultProjectId, onImport, onClose }: BackCatalogueImportProps) {
  const job = useOlderWritingImport({ formats, defaultProjectId, onImport })
  const [files, setFiles] = useState<readonly File[]>([])
  const [page, setPage] = useState<'form' | 'project' | 'format'>('form')
  const pickerRef = useRef<HTMLInputElement>(null)
  const done = job.results !== null
  const onForm = page === 'form'
  const projectTitle = projects.find((project) => project.id === job.projectId)?.title ?? ''
  const formatLabel = formats.find((format) => format.id === job.formatId)?.label ?? ''
  const toForm = () => setPage('form')

  return (
    <Sheet
      open
      kind="window"
      title={page === 'project' ? 'Project' : page === 'format' ? 'Format' : TITLE}
      onClose={onClose}
      // A form not yet sent: Cancel leading, Import last; its results close by the glyph.
      cancel={onForm && !done ? onClose : undefined}
      act={
        onForm && !done && !job.noDestination
          ? { label: 'Import', onAct: () => void job.run(files), disabled: files.length === 0 || job.running }
          : undefined
      }
      close={done ? { label: CLOSE_LABEL } : null}
      back={onForm ? undefined : { accessibleName: backTo(TITLE), onBack: toForm }}
      holdOnSwipe={files.length > 0 && !done}
    >
      {page === 'project' ? (
        <OptionList
          legend="Project"
          options={projects.map((project) => ({ id: project.id, label: project.title }))}
          value={job.projectId}
          onChoose={(id, how) => {
            job.setProjectId(id)
            if (how === 'tap') toForm()
          }}
        />
      ) : page === 'format' ? (
        <OptionList
          legend="Format"
          options={formats.map((format) => ({ id: format.id, label: format.label }))}
          value={job.formatId}
          onChoose={(id, how) => {
            job.setFormatId(id)
            if (how === 'tap') toForm()
          }}
        />
      ) : done ? (
        <ListGroup>
          <ListRow title={`${job.imported} imported; ${job.failed} not imported.`} />
          {(job.results ?? []).map((result, index) => (
            <ListRow
              key={`${result.filename}-${index}`}
              title={result.filename}
              detail={result.imported ? 'Imported.' : result.reason}
              // A Word file can carry things this studio's document has no place for; they are
              // named on the file's own row (ADR 0174).
              extra={result.left && result.left.length > 0 ? `Not brought across: ${apart(result.left, '; ')}.` : undefined}
            />
          ))}
        </ListGroup>
      ) : (
        <>
          <ListGroup>
            {job.noDestination ? (
              <ListRow title="Project" disabled reason="Make a project first, then come back." />
            ) : (
              <ChoiceRow label="Project" answer={projectTitle} onPress={() => setPage('project')} />
            )}
            <ChoiceRow label="Format" answer={formatLabel} onPress={() => setPage('format')} />
            <ListRow
              title="Files"
              value="Choose files…"
              className="phone-import__files"
              disabled={job.noDestination || job.running}
              onPress={() => pickerRef.current?.click()}
            />
          </ListGroup>
          {files.length > 0 ? (
            <ul className="phone-items phone-items--grouped phone-import__chosen" aria-label="Files">
              {files.map((file, index) => (
                <SwipeRow
                  key={`${file.name}-${index}`}
                  className="phone-item phone-item--1"
                  fullSwipe
                  acts={[
                    {
                      id: 'remove',
                      label: 'Remove',
                      destructive: true,
                      onAct: () => setFiles((chosen) => chosen.filter((_, at) => at !== index)),
                    },
                  ]}
                >
                  <div className="phone-item__main">
                    <span className="phone-item__text">
                      <Words className="phone-item__line1">
                        {file.name}
                      </Words>
                    </span>
                  </div>
                </SwipeRow>
              ))}
            </ul>
          ) : null}
          <input
            ref={pickerRef}
            className="phone-import__picker"
            type="file"
            accept={OLDER_WRITING_FILES}
            multiple
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              const chosen = Array.from(event.target.files ?? [])
              if (chosen.length > 0) setFiles((was) => [...was, ...chosen])
              // The same file can be chosen again after it was removed.
              event.target.value = ''
            }}
          />
        </>
      )}
    </Sheet>
  )
}
