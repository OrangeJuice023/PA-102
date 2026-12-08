import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
// @ts-ignore
import script from "./scripts/answers.inline"
import style from "./styles/answers.scss"

// "Show all / Hide all answers" for a coverage's Practice Questions note.
// The answers themselves are folded "answer" callouts written by
// scripts/build-vault.mjs.
const PRACTICE_GROUPS = ["Practice", "Finals Practice"]
const AnswerToggle: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const group = (fileData.frontmatter as Record<string, unknown> | undefined)?.group
  if (typeof group !== "string" || !PRACTICE_GROUPS.includes(group)) {
    return null
  }
  return (
    <div class="answer-toggle">
      <button type="button" class="answer-toggle-button" aria-pressed="false">
        Show all answers
      </button>
    </div>
  )
}

AnswerToggle.afterDOMLoaded = script
AnswerToggle.css = style

export default (() => AnswerToggle) satisfies QuartzComponentConstructor
