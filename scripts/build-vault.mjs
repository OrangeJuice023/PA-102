// Builds vault/ (Obsidian + Quartz) from the content sources in scripts/topics.mjs.
// Each source is never rewritten: notes are produced by splitting on "## ",
// promoting heading levels by one, converting callouts, and wrapping the
// first mention of each concept in a [[wikilink]] whose alias is the
// original text. Run: node scripts/build-vault.mjs
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { CONCEPTS } from "./concepts.mjs"
import { OCT3_FORMAT } from "./oct3-format.mjs"
import { OWNER_DEFINITIONS } from "./owner-definitions.mjs"
import { SOURCES, TOPICS, dirOf } from "./topics.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const vault = path.join(root, "vault")

// ---- load -------------------------------------------------------------
const loaded = {}
for (const [key, rel] of Object.entries(SOURCES)) {
  const text = fs.readFileSync(path.join(root, rel), "utf8").replace(/\r\n/g, "\n")
  const lines = text.split("\n")
  const starts = lines.flatMap((l, i) => (l.startsWith("## ") ? [i] : []))
  const entries = TOPICS.filter((t) => t.source === key)
  if (starts.length !== entries.length) {
    throw new Error(`Expected ${entries.length} "##" sections in ${rel}, found ${starts.length}`)
  }
  loaded[key] = {
    preamble: lines.slice(0, starts[0]).join("\n").trim(),
    sections: starts.map((s, i) => ({
      heading: lines[s].slice(3).trim(),
      body: lines
        .slice(s + 1, starts[i + 1] ?? lines.length)
        .join("\n")
        .trim(),
    })),
  }
}

const NV = "\\[NEEDS VERIFICATION\\]"

// ---- transforms ---------------------------------------------------------
const promoteHeadings = (md) => md.replace(/^(#{3,6}) /gm, (_, h) => h.slice(1) + " ")

function convertCallouts(md) {
  return md
    .split("\n")
    .flatMap((line) => {
      let m = line.match(/^> \*\*Check:\*\* (.*)$/)
      if (m) return ["> [!warning] Check", `> ${m[1]}`]
      m = line.match(/^\*\*In plain words:\*\* (.*)$/)
      if (m) return ["> [!plain] In plain words", `> ${m[1]}`]
      return [line]
    })
    .join("\n")
}

// Topics 3.3–4.1: the heading tag becomes a banner at the top of the note.
// In 3.3 the source paragraph that opens with the tag becomes the banner body.
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

function verificationBanner(md) {
  const para = new RegExp(`^\\*\\*${escapeRe(NV)} (.*)$`, "m")
  const m = md.match(para)
  if (m) {
    return md.replace(para, `> [!verify] ${NV}\n> **${m[1]}`)
  }
  return `> [!verify] ${NV}\n\n${md}`
}

// Practice questions: each answer moves directly under its question as a
// folded callout ("Show answer"). Supports multi-part practice sections
// (Written exam, Essay prompts, Jeopardy bank, Final Jeopardy) while
// remaining backwards-compatible with the original single-list format.
function practice(md) {
  const items = (block) =>
    block
      .trim()
      .split(/\n(?=\d+\. )/)
      .map((s) => s.trim())

  if (md.includes("### Written exam practice questions")) {
    const parts = md.split(
      /^### (?=Written exam practice questions|Essay and synthesis prompts|Jeopardy question bank|Final Jeopardy)/m,
    )
    const intro = parts[0].trim()
    const outParts = []
    if (intro) outParts.push(intro)

    for (const part of parts.slice(1)) {
      if (part.startsWith("Written exam practice questions")) {
        const [wIntro, wRest] = part.split(/^#### Questions\n/m)
        const [qs, as] = wRest.split(/^#### Answer key\n/m)
        const q = items(qs)
        const a = items(as)
        if (q.length !== a.length)
          throw new Error(`Written Q/A mismatch: ${q.length} vs ${a.length}`)
        const pairs = q.map((question, i) => {
          const ans = a[i].replace(/^\d+\. /, "")
          return `${question}\n\n> [!answer]- Show answer\n> ${ans}`
        })
        const headerText = wIntro.replace(/^Written exam practice questions\n*/, "").trim()
        const headerBlock = headerText ? `\n\n${headerText}` : ""
        outParts.push(
          `### Written exam practice questions${headerBlock}\n\n#### Questions\n\n${pairs.join("\n\n")}`.trim(),
        )
      } else if (part.startsWith("Jeopardy question bank") || part.startsWith("Final Jeopardy")) {
        const transformed = part.replace(
          /^##### Answer\n([\s\S]*?)(?=(?:\n#### |\n### |$))/gm,
          (match, ansText) => {
            const cleaned = ansText
              .trim()
              .split("\n")
              .map((l) => `> ${l}`)
              .join("\n")
            return `> [!answer]- Show answer\n${cleaned}\n`
          },
        )
        outParts.push("### " + transformed.trim())
      } else {
        outParts.push("### " + part.trim())
      }
    }
    return outParts.join("\n\n")
  } else {
    const [intro, rest] = md.split(/^### Questions\n/m)
    const [qs, as] = rest.split(/^### Answer key\n/m)
    const q = items(qs)
    const a = items(as)
    if (q.length !== a.length) throw new Error("Question/answer count mismatch")
    const out = q.map((question, i) => {
      const answer = a[i].replace(/^\d+\. /, "")
      return `${question}\n\n> [!answer]- Show answer\n> ${answer}`
    })
    return `${intro.trim()}\n\n### Questions\n\n${out.join("\n\n")}`
  }
}

function oct3Format(md) {
  for (const [from, to] of OCT3_FORMAT) {
    if (md.split(from).length !== 2) throw new Error(`OCT 3: expected exactly one "${from}"`)
    md = md.replace(from, to)
  }
  return md
}

// Wrap the first mention of each concept (outside headings, callout titles
// and existing links). Returns the new markdown and the concepts linked.
// Concepts are global: both coverages link the same registry, so a concept's
// "Where it appears" spans midterm and finals notes.
function linkConcepts(md, noteFile) {
  const linked = []
  const out = md.split("\n")
  for (const c of CONCEPTS) {
    if (c.exclude?.includes(noteFile)) continue
    let done = false
    for (let i = 0; i < out.length && !done; i++) {
      const line = out[i]
      if (/^#/.test(line) || /^> \[!/.test(line)) continue
      const re = new RegExp(c.pattern.source, c.pattern.flags.replace("g", "") + "g")
      let m
      while ((m = re.exec(line))) {
        const before = line.slice(0, m.index)
        const opens = (before.match(/\[\[/g) || []).length
        const closes = (before.match(/\]\]/g) || []).length
        if (opens > closes) continue // inside an existing link
        const text = m[0]
        const sep = line.trimStart().startsWith("|") ? "\\|" : "|"
        const link = text === c.name ? `[[${c.name}]]` : `[[${c.name}${sep}${text}]]`
        out[i] = before + link + line.slice(m.index + text.length)
        linked.push(c.name)
        done = true
        break
      }
    }
  }
  return { md: out.join("\n"), linked }
}

const yamlStr = (s) => JSON.stringify(s)
function frontmatter(obj) {
  const rows = Object.entries(obj)
    .filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) =>
      Array.isArray(v)
        ? `${k}:\n${v.map((x) => `  - ${x}`).join("\n")}`
        : `${k}: ${typeof v === "string" ? yamlStr(v) : v}`,
    )
  return `---\n${rows.join("\n")}\n---\n`
}

for (const name of Object.keys(OWNER_DEFINITIONS)) {
  if (!CONCEPTS.some((c) => c.name === name))
    throw new Error(`Owner definition for unknown concept "${name}"`)
}

const sourceLabel = (owner) => (owner.source ? `Source: ${owner.source}` : "Source not given")

// The owner's fuller definition as a "Definition" card (callout), with its source.
function ownerCard(name) {
  const owner = OWNER_DEFINITIONS[name]
  const body = `${owner.text}\n\n*${sourceLabel(owner)}*`
  const quoted = body.split("\n").map((line) => (line ? `> ${line}` : ">"))
  return ["> [!plain] Definition", ...quoted].join("\n")
}

const sourceTexts = Object.values(loaded).map(
  (s) => s.preamble + "\n" + s.sections.map((x) => x.body).join("\n"),
)
for (const c of CONCEPTS) {
  for (const row of c.definition.split("\n")) {
    if (!sourceTexts.some((t) => t.includes(row))) {
      throw new Error(`Definition for "${c.name}" is not verbatim from the content sources: ${row}`)
    }
  }
}

// ---- build ----------------------------------------------------------------
fs.rmSync(path.join(vault, "Topics"), { recursive: true, force: true })
fs.rmSync(path.join(vault, "Concepts"), { recursive: true, force: true })
fs.rmSync(path.join(vault, "Finals"), { recursive: true, force: true })
fs.mkdirSync(path.join(vault, "Topics"), { recursive: true })
fs.mkdirSync(path.join(vault, "Concepts"), { recursive: true })
fs.mkdirSync(path.join(vault, "Finals"), { recursive: true })

const appearances = new Map(CONCEPTS.map((c) => [c.name, []]))
const titles = {}

TOPICS.forEach((t, i) => {
  const sec = loaded[t.source].sections[t.section]
  const needsVerification = sec.heading.includes(NV)
  const title = sec.heading.replace(NV, "").trim()
  titles[`${dirOf(t.coverage)}/${t.file}`] = title
  const tags = [...(t.tags ?? []), ...(needsVerification ? ["needs-verification"] : [])]

  let body = sec.body
  if (t.verbatim) {
    for (const c of CONCEPTS) {
      if ((c.verbatimPattern ?? c.pattern).test(body)) appearances.get(c.name).push(i)
    }
    body = oct3Format(body)
  } else {
    if (t.practice) body = practice(body)
    body = promoteHeadings(body)
    body = convertCallouts(body)
    if (needsVerification) body = verificationBanner(body)
    if (t.link !== false) {
      const r = linkConcepts(body, t.file)
      body = r.md
      r.linked.forEach((name) => appearances.get(name).push(i))
    }
  }

  const fm = frontmatter({
    title,
    topic: t.topic,
    order: i,
    coverage: t.coverage,
    group: t.group,
    tags,
  })
  fs.writeFileSync(
    path.join(vault, dirOf(t.coverage), `${t.file}.md`),
    `${fm}\n# ${title}\n\n${body}\n`,
  )
})

const notePath = (t) => `${dirOf(t.coverage)}/${t.file}`
for (const c of CONCEPTS) {
  const where = appearances.get(c.name).map((idx) => TOPICS[idx])
  const fm = frontmatter({
    title: c.name,
    tags: ["concept"],
    topics: where.map((t) => yamlStr(`[[${notePath(t)}]]`)),
  })
  // The two brains stay segregated: appearances group by coverage.
  const links = (ts) => ts.map((t) => `- [[${notePath(t)}|${titles[notePath(t)]}]]`).join("\n")
  const groups = []
  const mid = where.filter((t) => t.coverage === "midterm")
  const fin = where.filter((t) => t.coverage === "finals")
  if (mid.length) groups.push(`**Midterm**\n\n${links(mid)}`)
  if (fin.length) groups.push(`**Finals**\n\n${links(fin)}`)
  const list = groups.join("\n\n")
  const origin = TOPICS.find((t) => t.file === c.source && t.coverage === "midterm")
  const copied = `*Copied from [[${notePath(origin)}|${titles[notePath(origin)]}]].*`
  const definition = OWNER_DEFINITIONS[c.name]
    ? `${ownerCard(c.name)}\n\n**From the reviewer, word for word:**\n\n${c.definition}\n\n${copied}`
    : `${c.definition}\n\n${copied}`
  const md = `${fm}\n# ${c.name}\n\n${definition}\n\n## Where it appears\n\n${list}\n`
  fs.writeFileSync(path.join(vault, "Concepts", `${c.name}.md`), md)
}

// Home page: the coverage selector. Its body stays empty: the site renders
// the selector UI (quartz/components/pa102/CoverageHome.tsx) and each
// coverage keeps its own contents page (Midterm.md, Finals.md).
fs.writeFileSync(path.join(vault, "index.md"), `${frontmatter({ title: "Welcome to PA 102" })}\n`)

// Coverage home pages: the source preamble, then links to every topic of
// that coverage grouped like the site's tab bar (navigation only, no
// reviewer text added). Finals has no notes yet, so it gets a coming-soon
// page instead of an empty list.
function coverageHome(coverage, title, sourceKey, emptyNote) {
  const entries = TOPICS.filter((t) => t.coverage === coverage)
  const groups = [...new Set(entries.map((t) => t.group))]
  const contents =
    entries.length === 0
      ? emptyNote
      : groups
          .map((group) => {
            const links = entries
              .filter((t) => t.group === group)
              .map((t) => `- [[${notePath(t)}|${titles[notePath(t)]}]]`)
            return `**${group}**\n\n${links.join("\n")}`
          })
          .join("\n\n")
  const preamble = loaded[sourceKey].preamble.replace(/^# .*\n+/, "")
  return `${frontmatter({ title, coverage })}\n${preamble}\n\n## Contents\n\n${contents}\n\n[[index|← Choose a coverage]]\n`
}

fs.writeFileSync(
  path.join(vault, "Midterm.md"),
  coverageHome("midterm", "PA 102 Midterm Reviewer", "reviewer", ""),
)
fs.writeFileSync(
  path.join(vault, "Finals.md"),
  coverageHome(
    "finals",
    "PA 102 Finals Reviewer",
    "finals",
    "The finals discussions are being prepared from the course materials and will appear here.",
  ),
)

// Second Brain pages: one per coverage. Each lists the concepts appearing in
// that coverage (alphabetical) with the copied definition and the topics it
// connects. The interactive map is drawn by the website
// (quartz/components/pa102/SecondBrainGraph.tsx); in Obsidian use Graph view.
const shortName = (t) => (t?.topic ? `Topic ${t.topic}` : t.file.replace(/^\d+ /, ""))
function conceptBlocks(coverage) {
  return [...CONCEPTS]
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter((c) => appearances.get(c.name).some((idx) => TOPICS[idx].coverage === coverage))
    .map((c) => {
      const topics = appearances
        .get(c.name)
        .map((idx) => TOPICS[idx])
        .filter((t) => t.coverage === coverage)
        .map((t) => `[[${notePath(t)}|${shortName(t)}]]`)
        .join(" · ")
      // Prefer the owner's fuller definition here; the concept note keeps both.
      const owner = OWNER_DEFINITIONS[c.name]
      const definition = owner ? `${owner.text}\n\n*${sourceLabel(owner)}*` : c.definition
      return `### [[${c.name}]]\n\n${definition}\n\n**Connects:** ${topics}`
    })
    .join("\n\n")
}
fs.writeFileSync(
  path.join(vault, "Second Brain.md"),
  `${frontmatter({ title: "Second Brain", coverage: "midterm" })}\n# Second Brain\n\n## Concepts\n\n${conceptBlocks("midterm")}\n`,
)
const finalsBlocks = conceptBlocks("finals")
fs.writeFileSync(
  path.join(vault, "Finals Second Brain.md"),
  `${frontmatter({ title: "Finals Second Brain", coverage: "finals" })}\n# Finals Second Brain\n\n## Concepts\n\n${
    finalsBlocks ||
    "No finals concepts yet. Concept links will appear here once the finals discussions are written."
  }\n`,
)

// ---- report ---------------------------------------------------------------
const midCount = TOPICS.filter((t) => t.coverage === "midterm").length
const finCount = TOPICS.filter((t) => t.coverage === "finals").length
const single = CONCEPTS.filter((c) => appearances.get(c.name).length < 2)
console.log(
  `Wrote ${midCount} midterm notes, ${finCount} finals notes, and ${CONCEPTS.length} concept notes.`,
)
for (const c of CONCEPTS) {
  const where = appearances.get(c.name).map((idx) => notePath(TOPICS[idx]))
  console.log(`  ${c.name}: ${where.join(", ")}`)
}
if (single.length) console.log(`\nIn fewer than 2 topics: ${single.map((c) => c.name).join(", ")}`)
