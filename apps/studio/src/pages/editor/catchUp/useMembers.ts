/** THE MEMBERS OF A SHARED PROJECT BY NAME, for a field that says whom something is for (ADR 0259 points 7, 9). */
import type { AskedPerson } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { useServerAnswer } from './catchUpServer'

/** Each by the name the field knows them by: two of one name are told apart by their address. */
export function useMembers(): { person: AskedPerson; name: string }[] {
  const { activeProject, liveRole } = useStudio()
  const [server] = useServerAnswer(liveRole === null ? null : (activeProject?.sharedId ?? null))
  // One who only views has no way to answer.
  const people = server?.answer?.people.filter(({ role }) => role !== 'viewer') ?? []
  return people.map(({ userId, name, email }) => ({ person: { id: userId, name }, name: email ? `${name} (${email})` : name }))
}
