/** The page a project of jokes keeps all of them on (ADR 0262). */
import { JOKES_FORMAT } from '@katib/packs/standUp'
import type { useStudio } from '@/features/session/StudioProvider'

export const isJokes = (formatId: string | null | undefined) => formatId === JOKES_FORMAT.id
/** The project's page of jokes, as the list has it. */
export const jokesPage = ({ documents, activeProject }: Pick<ReturnType<typeof useStudio>, 'documents' | 'activeProject'>) => documents.find((doc) => isJokes(doc.formatId) && doc.projectId === activeProject?.id)
