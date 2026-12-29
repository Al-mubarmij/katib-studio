/** The rows of the facts a view shows in the Inspector for what is selected in it (ADR 0238, ADR
 *  0258), and the stage an episode or a post is at. */
import type { ReactNode } from 'react'
import type { Format } from '@katib/core'
import { ProjectLimit, useProjectWrites, useWrites } from '@/shared/projectLimit'

/** Rows that take their limit by themselves, where all of them change what the project keeps for all its pages
 *  (`useProjectWrites`). */
export const ProjectsOwn = ({ children }: { children: ReactNode }) => <ProjectLimit.Provider value={useProjectWrites().limit}>{children}</ProjectLimit.Provider>

export function Row({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="ed-insp-row">
      {htmlFor ? (
        <label className="w-label ed-insp-key" htmlFor={htmlFor}>
          {label}
        </label>
      ) : (
        <span className="w-label ed-insp-key">{label}</span>
      )}
      {children}
    </div>
  )
}

export function StageSelect({ stages, value, onChoose, id, label, tabIndex }: { stages: NonNullable<Format['stages']>; value: string; onChoose: (id: string) => void; id?: string; label?: string; tabIndex?: number }) {
  const edits = useWrites()
  return (
    <select id={id} aria-label={label} tabIndex={tabIndex} className="w-value ed-insp-select" value={value} {...edits.choose((event) => onChoose(event.target.value))}>
      {stages.map((stage) => (
        <option key={stage.id} value={stage.id}>
          {stage.label}
        </option>
      ))}
    </select>
  )
}
