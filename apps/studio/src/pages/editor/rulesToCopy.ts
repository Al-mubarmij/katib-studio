/**
 * RULES FROM ANOTHER PROJECT (ADR 0257 VD-17): which projects have any, what each of its rules would do
 * here, and the lists after the ones taken have come in. One reading for the desk's window
 * (`CopyRules.tsx`) and the phone's (`PhoneCopyRules.tsx`), ADR 0046.
 *
 * A project is offered for the rules its writer wrote. A project type's own rules, which every new
 * project of that type starts with, are nothing to copy.
 */
import { useContext, useEffect, useMemo, useState } from 'react'
import { resolveJobConstraints, setConstraintIn, withProjectConstraints, withReviewList, wordingRulesOf, type WordingRule } from '@katib/core'
import { AccountReactContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { copyName, type SharedCopy } from '@/shared/persistence/sharedCopiesStore'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

export const RULE_KINDS = ['say-instead', 'review-list'] as const
export type RuleKind = (typeof RULE_KINDS)[number]
export type Rules = Readonly<Record<RuleKind, readonly WordingRule[]>>

export interface ProjectWithRules {
  id: string
  title: string
  updatedAt: string
  rules: Rules
}

/** One rule of another project, against the rules here. */
export interface RuleToCopy {
  key: string
  kind: RuleKind
  rule: WordingRule
  /** The rule here with the same words, which this one would take the place of. */
  here?: WordingRule
  /** It is here already, word for word. */
  same: boolean
}

interface Held {
  id: string
  sharedId?: string
  title: string
  updatedAt: string
  metadata?: Record<string, unknown>
}

const projectOf = (copy: SharedCopy): Held | null => {
  const record = Object.values(copy.snapshot?.records.collections.project ?? {})[0] as Partial<Held> | undefined
  return record ? { id: copy.sharedId, sharedId: copy.sharedId, title: copyName(copy), updatedAt: String(record.updatedAt ?? ''), metadata: record.metadata } : null
}

/** The other projects whose writer has written rules, the one changed last first. */
export function projectsWithRules(own: readonly Held[], copies: readonly SharedCopy[], open: Pick<Held, 'id' | 'sharedId'>): ProjectWithRules[] {
  const held = new Set(own.flatMap(({ sharedId }) => sharedId ?? []))
  const shared = copies.filter((copy) => copy.endedAt === undefined && (copy.listing?.trashedAt ?? null) === null && !held.has(copy.sharedId)).flatMap((copy) => projectOf(copy) ?? [])
  return [...own, ...shared]
    .filter((project) => project.id !== open.id && (open.sharedId === undefined || project.sharedId !== open.sharedId))
    .map(({ id, title, updatedAt, metadata }) => {
      const list = resolveJobConstraints({ metadata })
      return { id, title, updatedAt, rules: { 'say-instead': wordingRulesOf(list), 'review-list': wordingRulesOf(list, 'review-list') } }
    })
    .filter(({ rules }) => RULE_KINDS.some((kind) => rules[kind].length > 0))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** A rule's words as the match reads them: in any order, whatever the case. */
const wordsOf = (rule: WordingRule): string => JSON.stringify([...new Set(rule.avoid.map((word) => word.normalize('NFC').trim().toLowerCase()))].sort())
const saysOf = (rule: WordingRule): string => JSON.stringify([rule.instead?.trim() ?? '', rule.reason?.trim() ?? ''])

/** What each rule of another project would do here. */
export function rulesToCopy(from: Rules, here: Rules): RuleToCopy[] {
  return RULE_KINDS.flatMap((kind) =>
    from[kind].map((rule, at) => {
      const like = here[kind].find((one) => wordsOf(one) === wordsOf(rule))
      const same = like !== undefined && saysOf(like) === saysOf(rule)
      return { key: `${kind}-${at}`, kind, rule, same, ...(like && !same && { here: like }) }
    }),
  )
}

/** One kind's list with the rules taken: in the place of the ones with the same words, or after them. */
export function withTaken(here: readonly WordingRule[], taken: readonly RuleToCopy[]): WordingRule[] {
  const list = [...here]
  for (const { rule } of taken) {
    const at = list.findIndex((one) => wordsOf(one) === wordsOf(rule))
    if (at < 0) list.push(rule)
    else list[at] = rule
  }
  return list
}

/** The window's own state, and the one act: every rule ticked comes in as one step to undo. */
export function useRulesToCopy() {
  const { projects, activeProject, jobConstraints, changeProject } = useStudio()
  const { sharedCopies } = useStudioStorage()
  const status = useContext(AccountReactContext)?.status
  const personId = status?.kind === 'signed-in' ? status.person.id : null
  const [copies, setCopies] = useState<readonly SharedCopy[]>([])
  useEffect(() => {
    let live = true
    void (personId === null ? Promise.resolve([]) : sharedCopies.list(personId).catch(() => [])).then((found) => {
      if (live) setCopies(found)
    })
    return () => {
      live = false
    }
  }, [sharedCopies, personId, activeProject?.id])

  const [chosen, setChosen] = useState<string | null>(null)
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set())
  const offered = useMemo(() => (activeProject ? projectsWithRules(projects, copies, activeProject) : []), [projects, copies, activeProject])
  const project = offered.find(({ id }) => id === chosen) ?? offered[0]
  const here: Rules = { 'say-instead': wordingRulesOf(jobConstraints), 'review-list': wordingRulesOf(jobConstraints, 'review-list') }
  const rules = project ? rulesToCopy(project.rules, here) : []
  const free = rules.filter(({ same }) => !same)
  const taken = free.filter(({ key }) => !left.has(key))
  return {
    offered,
    project,
    rules,
    all: free.length > 0 && taken.length === free.length,
    none: taken.length === 0,
    nothingNew: free.length === 0,
    isTaken: (key: string) => taken.some((one) => one.key === key),
    choose: (id: string) => {
      setChosen(id)
      setLeft(new Set())
    },
    toggle: (key: string) => setLeft((now) => new Set(now.has(key) ? [...now].filter((one) => one !== key) : [...now, key])),
    toggleAll: () => setLeft(new Set(taken.length === free.length ? free.map(({ key }) => key) : [])),
    copy: () =>
      changeProject((now) => {
        const of = (kind: RuleKind) => taken.filter((one) => one.kind === kind)
        const [say, check] = [of('say-instead'), of('review-list')]
        const worded = say.length > 0 ? withProjectConstraints(now, setConstraintIn(jobConstraints, 'say-instead', { rules: withTaken(here['say-instead'], say) })) : now
        return check.length > 0 ? withReviewList(worded, withTaken(here['review-list'], check)) : worded
      }),
  }
}

export type RulesToCopyJob = ReturnType<typeof useRulesToCopy>
