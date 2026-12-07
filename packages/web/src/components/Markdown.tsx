import { FittedCode } from "@razzia/web/components/QuestionCode"
import clsx from "clsx"
import type { ElementType } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

interface HastNode {
  type: string
  value?: string
  tagName?: string
  properties?: { className?: unknown }
  children?: HastNode[]
}

const textOf = (node: HastNode): string =>
  node.type === "text"
    ? (node.value ?? "")
    : (node.children ?? []).map(textOf).join("")

const languageOf = (node?: HastNode) => {
  const classes = node?.properties?.className
  const list = Array.isArray(classes) ? classes : []
  const match = list.map(String).find((name) => name.startsWith("language-"))

  return match ? match.slice("language-".length) : ""
}

const buildComponents = (maxCodeFont: number): Components => ({
  pre: ({ node }) => {
    const code = (node as HastNode | undefined)?.children?.find(
      (child) => child.tagName === "code",
    )
    const source = code ? textOf(code).replace(/\n$/, "") : ""

    return (
      <FittedCode
        code={{ language: languageOf(code), source }}
        className="my-1 max-h-[45svh] font-normal"
        maxFont={maxCodeFont}
      />
    )
  },
  code: ({ children }) => (
    <code className="rounded bg-black/15 px-1 py-0.5 font-mono text-[0.9em]">
      {children}
    </code>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="underline"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="list-inside list-disc text-left">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-inside list-decimal text-left">{children}</ol>
  ),
  img: ({ src, alt }) => (
    <img src={src} alt={alt ?? ""} className="inline max-h-60 rounded-md" />
  ),
})

// Cached per font size: a fresh object each render would remount every block.
const componentCache = new Map<number, Components>()

const componentsFor = (maxCodeFont: number) => {
  let cached = componentCache.get(maxCodeFont)

  if (!cached) {
    cached = buildComponents(maxCodeFont)
    componentCache.set(maxCodeFont, cached)
  }

  return cached
}

interface Props {
  children?: string
  className?: string
  as?: ElementType
  /** Largest font size (px) for fenced code blocks. */
  maxCodeFont?: number
  /** Marks the block as a level-2 heading for assistive technology. */
  heading?: boolean
}

/**
 * Renders question and answer text as Markdown (GFM, no raw HTML).
 * Fenced code blocks are syntax highlighted and shrink to fit.
 */
const Markdown = ({
  children = "",
  className,
  as: Tag = "div",
  maxCodeFont = 16,
  heading,
}: Props) => (
  <Tag
    {...(heading ? { role: "heading", "aria-level": 2 } : {})}
    className={clsx(
      "flex min-w-0 flex-col gap-2 [&_p]:wrap-break-word",
      className,
    )}
  >
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={componentsFor(maxCodeFont)}
    >
      {children}
    </ReactMarkdown>
  </Tag>
)

export default Markdown
