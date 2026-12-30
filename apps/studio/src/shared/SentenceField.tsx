import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type Ref } from 'react'
import { cn, fieldDir } from '@katib/ui'
import './sentenceField.css'

/**
 * A BOX FOR A SENTENCE: one line that grows as the sentence does, and never hides the rest of it past
 * its edge. A sentence has no line ends: Return is done, and a pasted one loses its own.
 */
export function SentenceField({ value, className, fieldRef, onChange, onKeyDown, ...rest }: { value: string; fieldRef?: Ref<HTMLTextAreaElement> } & Omit<ComponentPropsWithoutRef<'textarea'>, 'value' | 'rows'>) {
  const own = useRef<HTMLTextAreaElement>(null)
  // Where the browser does not size a field to its words by itself (`field-sizing`).
  useLayoutEffect(() => {
    const field = own.current
    if (!field || globalThis.CSS?.supports('field-sizing', 'content')) return
    field.style.blockSize = 'auto'
    field.style.blockSize = `${field.scrollHeight}px`
  }, [value])
  return (
    <textarea
      ref={(element) => {
        own.current = element
        if (typeof fieldRef === 'function') fieldRef(element)
        else if (fieldRef) fieldRef.current = element
      }}
      rows={1}
      className={cn('w-sentence', className)}
      value={value}
      enterKeyHint="done"
      {...fieldDir(value, rest.placeholder)}
      {...rest}
      onChange={(event) => {
        if (event.target.value.includes('\n')) event.target.value = event.target.value.replace(/\s*\n\s*/g, ' ')
        onChange?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
        event.preventDefault()
        event.currentTarget.blur()
      }}
    />
  )
}
