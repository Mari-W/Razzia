import MarkdownTextarea from "@razzia/web/components/forms/MarkdownTextarea"
import Markdown from "@razzia/web/components/Markdown"
import { hasMarkdown } from "@razzia/web/features/quizz/components/QuestionEditor/QuestionEditorTitle"
import { useQuizzEditor } from "@razzia/web/features/quizz/contexts/quizz-editor-context"
import clsx from "clsx"
import { Lightbulb } from "lucide-react"
import type { ChangeEvent } from "react"
import { useTranslation } from "react-i18next"

const QuestionEditorNote = () => {
  const { currentQuestion, currentIndex, updateQuestion } = useQuizzEditor()
  const { t } = useTranslation()

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    updateQuestion(currentIndex, { note: e.target.value || undefined })
  }

  return (
    <div className="z-10 mx-auto flex w-full max-w-3xl flex-col gap-1">
      <label
        className={clsx(
          "bg-background flex w-full cursor-text items-start gap-3 rounded-xl px-4 py-3 shadow-sm transition-opacity",
          !currentQuestion.note &&
            "opacity-60 focus-within:opacity-100 hover:opacity-100",
        )}
      >
        <Lightbulb className="text-primary mt-0.5 size-5 shrink-0" />
        <MarkdownTextarea
          value={currentQuestion.note ?? ""}
          onChange={handleChange}
          aria-label={t("quizz:question.note")}
          placeholder={t("quizz:question.notePlaceholder")}
          className={clsx(
            "placeholder:text-muted-foreground text-foreground min-w-0 flex-1 bg-transparent font-semibold outline-none",
            currentQuestion.note?.includes("\n") && "font-mono text-sm",
          )}
        />
      </label>
      {hasMarkdown(currentQuestion.note) && (
        <Markdown className="text-foreground rounded-xl bg-white px-4 py-3 font-semibold shadow-sm">
          {currentQuestion.note}
        </Markdown>
      )}
    </div>
  )
}

export default QuestionEditorNote
