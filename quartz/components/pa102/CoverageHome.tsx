import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import { FullSlug, resolveRelative } from "../../util/path"
import { FINALS_SLUG, MIDTERM_SLUG, coverageOf, topicPages } from "./topics"
import style from "./styles/coverage-home.scss"

// Coverage selector on the home page (slug "index", rendered nowhere else).
// Two cards lead to the independently navigated Midterm and Finals
// coverages. Counts are computed from the built pages, so the finals card
// honestly reports an empty reviewer until its notes exist.
const CoverageHome: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if (fileData.slug !== "index" || coverageOf(fileData) !== undefined) return null
  const here = fileData.slug as FullSlug
  const midtermTopics = topicPages(allFiles, "midterm").length
  const finalsTopics = topicPages(allFiles, "finals").length
  const concepts = allFiles.filter((file) => file.slug?.startsWith("Concepts/")).length

  return (
    <section class="coverage-home" aria-label="Choose an exam coverage">
      <p class="coverage-course">Philippine Administration Thought and Institutions</p>
      <p class="coverage-sub">A comprehensive study companion for Public Administration 102.</p>
      <div class="coverage-cards">
        <a class="coverage-card" href={resolveRelative(here, MIDTERM_SLUG)}>
          <h2>Midterm Coverage</h2>
          <p class="card-desc">
            Foundational Concepts through Topic 4.1, the OCT 3 raw notes, and practice questions.
          </p>
          <p class="card-meta">
            {midtermTopics} topic notes · {concepts} concept notes
          </p>
          <span class="card-cta">Open the midterm reviewer →</span>
        </a>
        <a class="coverage-card" href={resolveRelative(here, FINALS_SLUG)}>
          <h2>Finals Coverage</h2>
          <p class="card-desc">Topic 4.2 onwards, from the course materials.</p>
          <p class="card-meta">
            Final exam · December 12, 2026
            {finalsTopics > 0 ? ` · ${finalsTopics} topic notes` : ""}
          </p>
          {finalsTopics === 0 ? (
            <span class="card-note">Discussions are being prepared — check back soon.</span>
          ) : (
            <span class="card-cta">Open the finals reviewer →</span>
          )}
        </a>
      </div>
    </section>
  )
}

CoverageHome.css = style

export default (() => CoverageHome) satisfies QuartzComponentConstructor
