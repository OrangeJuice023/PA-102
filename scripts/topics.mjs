// Topic-note registry shared by build-vault.mjs and verify-vault.mjs.
// Each entry maps one "##" section of a content source to its note file.
// Array order is the reviewer order (frontmatter `order`).
//
// Coverages: "midterm" notes live in vault/Topics/ (URLs unchanged since
// day one); "finals" notes live in vault/Finals/. The two coverages never
// share a folder, so their topic lists cannot merge by accident.
//
// To add finals content: append "##" sections to content/finals-reviewer.md
// and add one entry per section here, e.g.
//   { file: "4.2 Legislative and Judicial Bureaucracies", source: "finals",
//     section: 0, coverage: "finals", group: "Finals", topic: "4.2" },
// A finals practice bank goes in group "Finals Practice", e.g.
//   { file: "Practice Questions", source: "finals", section: 1,
//     coverage: "finals", group: "Finals Practice", practice: true },
export const SOURCES = {
  reviewer: "content/reviewer.md",
  finals: "content/finals-reviewer.md",
}

export const TOPICS = [
  {
    file: "00 How to Use",
    source: "reviewer",
    section: 0,
    coverage: "midterm",
    group: "Start",
    link: false,
  },
  {
    file: "01 Foundational Concepts",
    source: "reviewer",
    section: 1,
    coverage: "midterm",
    group: "Start",
  },
  {
    file: "02 Topic 2",
    source: "reviewer",
    section: 2,
    coverage: "midterm",
    group: "Topic 2",
    topic: "2",
  },
  {
    file: "03 Topic 2.1-2.2",
    source: "reviewer",
    section: 3,
    coverage: "midterm",
    group: "Topic 2",
    topic: "2.1–2.2",
  },
  {
    file: "04 Topic 2.3",
    source: "reviewer",
    section: 4,
    coverage: "midterm",
    group: "Topic 2",
    topic: "2.3",
  },
  {
    file: "05 Topic 2.4",
    source: "reviewer",
    section: 5,
    coverage: "midterm",
    group: "Topic 2",
    topic: "2.4",
  },
  {
    file: "06 Topic 2.5",
    source: "reviewer",
    section: 6,
    coverage: "midterm",
    group: "Topic 2",
    topic: "2.5",
  },
  {
    file: "07 Topic 3.1",
    source: "reviewer",
    section: 7,
    coverage: "midterm",
    group: "Topic 3",
    topic: "3.1",
  },
  {
    file: "08 Topic 3.2",
    source: "reviewer",
    section: 8,
    coverage: "midterm",
    group: "Topic 3",
    topic: "3.2",
  },
  {
    file: "09 Topic 3.3",
    source: "reviewer",
    section: 9,
    coverage: "midterm",
    group: "Topic 3",
    topic: "3.3",
  },
  {
    file: "10 Topic 3.4",
    source: "reviewer",
    section: 10,
    coverage: "midterm",
    group: "Topic 3",
    topic: "3.4",
  },
  {
    file: "11 Topic 3.5",
    source: "reviewer",
    section: 11,
    coverage: "midterm",
    group: "Topic 3",
    topic: "3.5",
  },
  {
    file: "12 Topic 3.6",
    source: "reviewer",
    section: 12,
    coverage: "midterm",
    group: "Topic 3",
    topic: "3.6",
  },
  {
    file: "13 Topic 3.7",
    source: "reviewer",
    section: 13,
    coverage: "midterm",
    group: "Topic 3",
    topic: "3.7",
  },
  {
    file: "14 Topic 4.1",
    source: "reviewer",
    section: 14,
    coverage: "midterm",
    group: "Topic 4",
    topic: "4.1",
  },
  {
    file: "15 OCT 3 Raw Notes",
    source: "reviewer",
    section: 15,
    coverage: "midterm",
    group: "Oct 3",
    verbatim: true,
    tags: ["oct3"],
  },
  {
    file: "16 Practice Questions",
    source: "reviewer",
    section: 16,
    coverage: "midterm",
    group: "Practice",
    practice: true,
  },
  {
    file: "4.2 The Legislative and Judicial Bureaucracies",
    source: "finals",
    section: 0,
    coverage: "finals",
    group: "Finals",
    topic: "4.2",
  },
  {
    file: "4.3 Constitutional Commissions and Independent Bodies",
    source: "finals",
    section: 1,
    coverage: "finals",
    group: "Finals",
    topic: "4.3",
  },
  {
    file: "4.4 The Fiscal, Financial, and Monetary Bureaucracy",
    source: "finals",
    section: 2,
    coverage: "finals",
    group: "Finals",
    topic: "4.4",
  },
  {
    file: "4.5 The Government Corporate and Enterprise Bureaucracy",
    source: "finals",
    section: 3,
    coverage: "finals",
    group: "Finals",
    topic: "4.5",
  },
  {
    file: "4.6 The Military, Uniformed, and Security Bureaucracy",
    source: "finals",
    section: 4,
    coverage: "finals",
    group: "Finals",
    topic: "4.6",
  },
  {
    file: "4.7 Local, Regional, and Intergovernmental Bureaucracies",
    source: "finals",
    section: 5,
    coverage: "finals",
    group: "Finals",
    topic: "4.7",
  },
  {
    file: "Practice Questions",
    source: "finals",
    section: 6,
    coverage: "finals",
    group: "Finals Practice",
    practice: true,
  },
]

// Note folder per coverage. Midterm keeps the original vault/Topics/.
export const dirOf = (coverage) => (coverage === "finals" ? "Finals" : "Topics")
