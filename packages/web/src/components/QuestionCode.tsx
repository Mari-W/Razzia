import type { QuestionCode as QuestionCodeType } from "@razzia/common/types/game"
import clsx from "clsx"
import type { HLJSApi, LanguageFn } from "highlight.js"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import "./code-theme.css"

const LANGUAGE_PATH = "/node_modules/highlight.js/es/languages/"

const languages = import.meta.glob<{ default: LanguageFn }>([
  "/node_modules/highlight.js/es/languages/*.js",
  "!**/*.js.js",
])

export const CODE_LANGUAGES = Object.keys(languages).map((path) =>
  path.slice(LANGUAGE_PATH.length, -".js".length),
)

let hljs: HLJSApi | undefined = undefined

const loadLanguage = async (language: string) => {
  const [core, grammar] = await Promise.all([
    import("highlight.js/lib/core"),
    languages[`${LANGUAGE_PATH}${language}.js`](),
  ])

  hljs = core.default
  hljs.registerLanguage(language, grammar.default)
}

const useHighlightedCode = ({ language, source }: QuestionCodeType) => {
  const [, setLoaded] = useState<string>()

  useEffect(() => {
    if (!CODE_LANGUAGES.includes(language) || hljs?.getLanguage(language)) {
      return
    }

    let active = true

    loadLanguage(language).then(() => {
      if (active) {
        setLoaded(language)
      }
    })

    return () => {
      active = false
    }
  }, [language])

  return hljs?.getLanguage(language)
    ? hljs.highlight(source, { language }).value
    : undefined
}

interface Props {
  code: QuestionCodeType
}

export const HighlightedCode = ({ code }: Props) => {
  const html = useHighlightedCode(code)

  return html ? (
    <code className="razzia-code" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <code className="razzia-code">{code.source}</code>
  )
}

// Font sizes in px between which the code is scaled to fit its box.
const MIN_FONT = 4
const STEPS = 8

const overflows = (el: HTMLElement) =>
  el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1

/**
 * Picks the largest font size (up to maxFont) at which the whole code block
 * fits its box, so it never needs scroll bars. Only if even MIN_FONT does not
 * fit, scrolling is allowed as a last resort.
 */
const useFittedFont = (maxFont: number, deps: unknown[]) => {
  const ref = useRef<HTMLPreElement>(null)
  const [fit, setFit] = useState({ font: maxFont, scroll: false })

  useLayoutEffect(() => {
    const el = ref.current

    if (!el) {
      return
    }

    let frame = 0

    const measure = () => {
      const previous = el.style.fontSize
      el.style.overflow = "hidden"

      const fitsAt = (font: number) => {
        el.style.fontSize = `${font}px`

        return !overflows(el)
      }

      let font = maxFont

      if (!fitsAt(maxFont)) {
        let lo = MIN_FONT
        let hi = maxFont

        for (let i = 0; i < STEPS; i += 1) {
          const mid = (lo + hi) / 2

          if (fitsAt(mid)) {
            lo = mid
          } else {
            hi = mid
          }
        }

        font = Math.floor(lo * 4) / 4
      }

      const scroll = !fitsAt(font)
      el.style.fontSize = previous
      el.style.overflow = ""

      setFit((old) =>
        old.font === font && old.scroll === scroll ? old : { font, scroll },
      )
    }

    measure()

    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }

    // The box is sized by its content, so growing room only shows up as a
    // window resize, shrinking room also as a resize of the parent.
    const observer = new ResizeObserver(schedule)
    observer.observe(el.parentElement ?? el)
    window.addEventListener("resize", schedule)
    document.fonts.ready.then(measure)

    return () => {
      observer.disconnect()
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
    // oxlint-disable-next-line
  }, [maxFont, ...deps])

  return { ref, ...fit }
}

interface FittedCodeProps {
  code: QuestionCodeType
  className?: string
  maxFont?: number
}

/** A highlighted code block that shrinks its font instead of scrolling. */
export const FittedCode = ({
  code,
  className,
  maxFont = 16,
}: FittedCodeProps) => {
  const html = useHighlightedCode(code)
  const { ref, font, scroll } = useFittedFont(maxFont, [code.source, html])

  return (
    <pre
      ref={ref}
      className={clsx(
        "min-h-0 w-full min-w-0 touch-auto rounded-md bg-black/80 p-[1em] text-left leading-snug text-white",
        scroll ? "overflow-auto" : "overflow-hidden",
        className,
      )}
      style={{ fontSize: `${font}px` }}
    >
      {html ? (
        <code
          className="razzia-code"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <code className="razzia-code">{code.source}</code>
      )}
    </pre>
  )
}

const QuestionCode = ({ code }: { code?: QuestionCodeType }) => {
  if (!code?.source) {
    return null
  }

  return (
    <div className="flex max-h-[45svh] min-h-0 w-full max-w-3xl shrink">
      <FittedCode code={code} />
    </div>
  )
}

export default QuestionCode
