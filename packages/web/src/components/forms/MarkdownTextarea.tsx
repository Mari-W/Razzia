import {
  type ComponentProps,
  type KeyboardEvent,
  type Ref,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react"

type Props = Omit<ComponentProps<"textarea">, "value"> & {
  value?: string
  ref?: Ref<HTMLTextAreaElement>
}

const FENCE = "```"

/** True when the caret sits inside an open ``` fence. */
const insideFence = (text: string, caret: number) =>
  (text.slice(0, caret).split(FENCE).length - 1) % 2 === 1

/**
 * A textarea for Markdown text: grows with its content, and inside a
 * ``` code fence Tab indents instead of moving focus.
 */
const MarkdownTextarea = ({ value = "", ref, onKeyDown, ...props }: Props) => {
  const inner = useRef<HTMLTextAreaElement | null>(null)

  const setRef = useCallback(
    (el: HTMLTextAreaElement | null) => {
      inner.current = el

      if (typeof ref === "function") {
        ref(el)
      } else if (ref) {
        ref.current = el
      }
    },
    [ref],
  )

  useLayoutEffect(() => {
    const el = inner.current

    if (!el) {
      return
    }

    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e)

    const el = e.currentTarget

    if (
      e.defaultPrevented ||
      e.key !== "Tab" ||
      e.shiftKey ||
      !insideFence(el.value, el.selectionStart)
    ) {
      return
    }

    e.preventDefault()
    el.setRangeText("  ", el.selectionStart, el.selectionEnd, "end")
    // React only notices the edit through an input event.
    el.dispatchEvent(new Event("input", { bubbles: true }))
  }

  return (
    <textarea
      {...props}
      ref={setRef}
      value={value}
      rows={1}
      onKeyDown={handleKeyDown}
      className={`resize-none overflow-hidden ${props.className ?? ""}`}
    />
  )
}

export default MarkdownTextarea
