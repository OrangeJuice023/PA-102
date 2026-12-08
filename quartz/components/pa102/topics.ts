import { QuartzPluginData } from "../../plugins/vfile"
import { FullSlug } from "../../util/path"

// Reviewer tab groups per coverage, in tab-bar order. Topic notes carry
// `coverage`, `group` and `order` in their frontmatter (written by
// scripts/build-vault.mjs). Midterm groups are unchanged since day one.
export type Coverage = "midterm" | "finals"
export const MIDTERM_GROUPS = ["Start", "Topic 2", "Topic 3", "Topic 4", "Oct 3", "Practice"]
export const FINALS_GROUPS = ["Finals", "Finals Practice"]
export const SECOND_BRAIN = "Second Brain"
export const SECOND_BRAIN_SLUG = "Second-Brain" as FullSlug
export const FINALS_SECOND_BRAIN_SLUG = "Finals-Second-Brain" as FullSlug
export const MIDTERM_SLUG = "Midterm" as FullSlug
export const FINALS_SLUG = "Finals" as FullSlug

export const secondBrainSlugFor = (coverage: Coverage): FullSlug =>
  coverage === "finals" ? FINALS_SECOND_BRAIN_SLUG : SECOND_BRAIN_SLUG

export const groupsFor = (coverage: Coverage): string[] =>
  coverage === "finals" ? FINALS_GROUPS : MIDTERM_GROUPS

const frontmatterOf = (file: QuartzPluginData) =>
  (file.frontmatter ?? {}) as Record<string, unknown>

// Which coverage a page belongs to. The build stamps `coverage` on every
// note and coverage home, so frontmatter wins; the slug rules below cover
// the selector (index, belongs to none) and shared pages such as concepts,
// which default to midterm.
export function coverageOf(file: QuartzPluginData): Coverage | undefined {
  const frontmatter = frontmatterOf(file).coverage
  if (frontmatter === "midterm" || frontmatter === "finals") return frontmatter
  const slug = file.slug ?? ""
  if (slug === "index") return undefined
  if (slug === "Finals" || slug === "Finals-Second-Brain" || slug.startsWith("Finals/"))
    return "finals"
  return "midterm"
}

export const isTopic = (file: QuartzPluginData) =>
  file.slug?.startsWith("Topics/") || file.slug?.startsWith("Finals/") || false

export function topicPages(allFiles: QuartzPluginData[], coverage?: Coverage): QuartzPluginData[] {
  return allFiles
    .filter(isTopic)
    .filter((file) => coverage === undefined || coverageOf(file) === coverage)
    .sort((a, b) => Number(frontmatterOf(a).order ?? 0) - Number(frontmatterOf(b).order ?? 0))
}

// Which tab a page belongs to. Concept notes live under the Second Brain tab.
// The midterm home behaves like the old index (Start tab).
export function groupOf(file: QuartzPluginData): string | undefined {
  const slug = file.slug ?? ""
  if (
    slug.startsWith("Concepts/") ||
    slug === SECOND_BRAIN_SLUG ||
    slug === FINALS_SECOND_BRAIN_SLUG
  )
    return SECOND_BRAIN
  if (slug === "Midterm") return "Start"
  if (slug === "index") return undefined
  const group = frontmatterOf(file).group
  return typeof group === "string" ? group : undefined
}

// Short sub-tab label: the topic number when there is one ("2.1–2.2"),
// otherwise the filename without its number ("How to Use").
export function shortLabel(file: QuartzPluginData): string {
  const topic = frontmatterOf(file).topic
  if (typeof topic === "string" && topic.length > 0) return topic
  const segment = (file.slug ?? "").split("/").pop() ?? ""
  return segment.replace(/^\d+-/, "").replace(/-/g, " ")
}

export const titleOf = (file: QuartzPluginData) => String(frontmatterOf(file).title ?? file.slug)
