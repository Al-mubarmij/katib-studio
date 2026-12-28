/**
 * THE NOTEBOOK'S MONTH (ADR 0262 point 7): the notes that were given a day, those that went out on the day
 * they did, and the rest at the foot, for the Campaign's Calendar and for a phone's list of days. It is
 * read from the list of notes, so a thousand of them are not opened for it.
 */
import { useMemo, useState } from 'react'
import { NOTE_FORMAT_ID, type StudioDocument } from '@katib/core'
import { dayOf, hourOf, inOrder, todayIn, type Day } from '@katib/core/posts'
import { fetchTypeData } from '@katib/packs'
import { POST_STAGES } from '@katib/packs/posts'
import { homeOf } from '@/features/session/notes'
import { errorNotice, partNotLoaded } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { TIME, when } from '@/shared/when'
import { useMonthOf, type Month, type Post } from '../calendar/monthActs'
import { kindRows, newPost } from '../calendar/startPost'
import { useType } from '../typeParts'
import { howMany, NEW_NOTE, NOTE } from './noteWords'
import { useNotes, type NoteRow } from './useNotes'

/** "X · Thread · 9:00 AM". */
const placeOf = ({ kind }: NoteRow, hour: string | null) => [kind ?? NOTE, ...(hour ? [when(`2000-01-01T${hour}`, TIME)] : [])].join(' · ')
const OUT = POST_STAGES.find(({ out }) => out)!

export function useNoteMonth(): Month {
  const { notes, published, openId } = useNotes()
  const { projects, changeDocument, createDocument, showNotice } = useStudio()
  const acts = useType()?.acts
  const home = homeOf(projects) ?? null
  /** Where one stands from the moment it is moved until that is kept. */
  const [moving, setMoving] = useState<ReadonlyMap<string, Day | null>>(new Map())

  const posts = useMemo(() => {
    const rows = [...notes, ...published]
    const byId = new Map(rows.map((row) => [row.id, row]))
    const docs = rows.map(({ id, title, publishedAt, day, hour }) => ({ id, title, sections: [], day: publishedAt ? todayIn(undefined, new Date(publishedAt)) : (moving.has(id) ? (moving.get(id) ?? undefined) : day), hour }) as unknown as StudioDocument)
    return inOrder(docs).map((doc): Post => {
      const row = byId.get(doc.id)!
      const [day, hour] = [dayOf(doc), hourOf(doc)]
      const fixed = row.publishedAt !== undefined
      return { id: doc.id, title: row.title || NEW_NOTE, doc, day, hour, platform: '', place: placeOf(row, fixed ? null : hour), creator: null, idea: null, stage: fixed ? OUT : POST_STAGES[0]!, pinned: false, unsaved: false, fixed }
    })
  }, [notes, published, moving])

  const change = (id: string, edit: (doc: StudioDocument) => StudioDocument) => {
    const doc = posts.find((post) => post.id === id)?.doc
    if (!doc) return
    setMoving((now) => new Map(now).set(id, dayOf(edit(doc))))
    void changeDocument(id, edit).then((done) => {
      setMoving((now) => new Map([...now].filter(([one]) => one !== id)))
      if (!done) showNotice(errorNotice('Sorry, that could not be changed.'))
    })
  }
  const start = (day: Day) => (formatId: string) =>
    void Promise.resolve(fetchTypeData([formatId])).then(
      () => acts && newPost({ activeProject: home, createDocument }, acts.goToSection, formatId, { day }),
      () => showNotice(partNotLoaded()),
    )
  return useMonthOf({
    projectId: home?.id ?? null,
    openId: openId ?? undefined,
    ready: true,
    posts,
    change,
    plain: {
      begin: (day) => [{ kind: 'action', id: NOTE_FORMAT_ID, label: NOTE, run: () => start(day)(NOTE_FORMAT_ID) }, { kind: 'separator', id: 'kinds' }, ...kindRows(start(day))],
      counted: howMany,
    },
  })
}
