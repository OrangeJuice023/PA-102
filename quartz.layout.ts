import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import * as PA from "./quartz/components/pa102"
import { coverageOf } from "./quartz/components/pa102/topics"

// Sidebar lists the current coverage's topic notes in reviewer order
// (midterm filenames are numbered 00–16). Concept notes and the Second
// Brain page belong to the Second Brain tab, so they are left out here.
// Each coverage gets its own explorer (filters must stay self-contained:
// Explorer serializes them into the page). The Finals home file shares its
// "Finals" slug segment with the Finals folder, so the finals explorer
// keeps the folder but drops the file.
const explorerSort = (
  a: { isFolder: boolean; slugSegment: string },
  b: { isFolder: boolean; slugSegment: string },
) => {
  if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1
  return a.slugSegment.localeCompare(b.slugSegment, undefined, { numeric: true })
}

const midtermExplorer = Component.Explorer({
  title: "Topics",
  folderDefaultState: "open",
  folderClickBehavior: "collapse",
  filterFn: (node) =>
    !["tags", "Concepts", "Second-Brain", "Finals", "Finals-Second-Brain", "Midterm"].includes(
      node.slugSegment,
    ),
  sortFn: explorerSort,
})

const finalsExplorer = Component.Explorer({
  title: "Topics",
  folderDefaultState: "open",
  folderClickBehavior: "collapse",
  filterFn: (node) =>
    node.slugSegment === "Finals"
      ? node.isFolder
      : !["tags", "Concepts", "Second-Brain", "Finals-Second-Brain", "Topics", "Midterm"].includes(
          node.slugSegment,
        ),
  sortFn: explorerSort,
})

const coverageExplorer = [
  Component.ConditionalRender({
    component: finalsExplorer,
    condition: (page) => coverageOf(page.fileData) === "finals",
  }),
  Component.ConditionalRender({
    // The coverage selector shows no topic tree: it must not favor either
    // coverage before the student has chosen one.
    component: midtermExplorer,
    condition: (page) => coverageOf(page.fileData) === "midterm",
  }),
]

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [PA.ReadingToolbar(), PA.TopicTabs()],
  afterBody: [PA.PrevNext()],
  footer: PA.NoFooter(),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    // The landing carries its own h1; the article title would duplicate it.
    Component.ConditionalRender({
      component: Component.ArticleTitle(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    // The coverage selector is not an article; "1 min read" would be noise.
    Component.ConditionalRender({
      component: Component.ContentMeta({ showReadingTime: true }),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.TagList(),
    PA.CoverageHome(),
    PA.AnswerToggle(),
    PA.SecondBrainGraph(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Search(),
    ...coverageExplorer,
  ],
  right: [
    // The landing hides the whole right rail: it has its own navigation.
    Component.ConditionalRender({
      component: Component.DesktopOnly(Component.TableOfContents()),
      condition: (page) => page.fileData.slug !== "index",
    }),
    // Also loads the graph script that draws the Second Brain maps, so keep it
    // in the layout; it is only hidden (not removed) on the Second Brain pages
    // and the landing.
    Component.ConditionalRender({
      component: Component.Graph({
        localGraph: { showTags: false },
        globalGraph: { showTags: false, opacityScale: 2 },
      }),
      condition: (page) =>
        page.fileData.slug !== "index" &&
        page.fileData.slug !== "Second-Brain" &&
        page.fileData.slug !== "Finals-Second-Brain",
    }),
    Component.ConditionalRender({
      component: Component.Backlinks(),
      condition: (page) => page.fileData.slug !== "index",
    }),
  ],
}

// components for pages that display lists of pages (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.ArticleTitle(), Component.ContentMeta()],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Search(),
    ...coverageExplorer,
  ],
  right: [],
}
