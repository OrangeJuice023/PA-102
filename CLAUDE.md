# PA 102 Reviewer: agent guide

Study site for the PA 102 midterm. Read `NOTES.md` first: it is the running
diary of decisions, open questions, and what the owner changed by hand.

## Source of truth

- `content/reviewer.md` is the midterm source. Never rewrite, summarize, or add facts.
- `content/finals-reviewer.md` is the finals source (Topic 4.2 onwards):
  7 sections (4.2–4.7 adopted from the reviewed PR #1 draft + a 36-item
  practice bank). Same verbatim rules: lecture text is never rewritten,
  only the practice bank is authored (grounded, with section cites).
- "OCT 3 - RAW NOTES" stays word for word (checked byte for byte).
- Keep every table, "Check:" note, and `[NEEDS VERIFICATION]` tag.
- No personal names anywhere in site content: no student/owner/lecturer names
  or initials (scrubbed 2026-12-08). Scholar citations (Weber, Morales,
  Agabin), public/historical figures, and the SIR acronym stay.
- `PA 102 Midterm Reviewer.md` in the repo root is the original export, kept
  untouched and not committed. Edit `content/reviewer.md` instead.

## Reference files (cross-checking only)

`content/reviewer.md` was written from these. They are NOT site content: never
copy text from them into the vault. Use them only to answer "is the reviewer
faithful to the source?" and log any finding in `NOTES.md` for the owner.
Local copies go in `references/` (gitignored: personal and classmate notes).

| File                                                                | What it is                                              | Covers                                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------- |
| `03Oct2026-LTD-Async-Summary-102 (1).pdf`                           | Sir's Oct 3 asynchronous study guide                    | Presidency and Executive Bureaucracy (= OCT 3 - RAW NOTES)                |
| `PA 102 2-3.7 notes so far - for my eyes only (2).pdf`              | Owner's own lecture notes                               | Topics 2 to 3.7                                                           |
| `4,1 hyper pangulo storyline.pdf`                                   | Owner's 4.1 notes                                       | Topic 4.1                                                                 |
| `Copy of PA102 NOTES - Galindez.pdf`                                | Classmate's lecture notes                               | Foundational, 2 to 2.5, 3.3 to 3.7, 4.1 (main cross-check for 3.3 to 4.1) |
| `LTD-Midterms-Message.docx`                                         | Lecturer's midterms message                             | Exam format and coverage only                                             |
| `[Second Year] PA 102 Notes .pdf` (`references/finals/raw-pdfs/`)   | Student case digests + instructor lecture notes, 88 pp. | Finals 4.2+ (strong) + midterm back-matter                                |
| 7 lecture-board photos (`references/finals/images/lecture-boards/`) | Whiteboard/smartboard lecture captures                  | Midterm-era diagrams (regime types, OP, colonial org charts)              |
| 2 classroom photos (`references/finals/images/classroom/`)          | Room reference for the Phase 4 3D homepage              | Not lecture content                                                       |

Priority when they disagree (from reviewer.md): Sir's own materials win.

## Layout

- `vault/`: Obsidian vault, also the Quartz content folder. GENERATED from
  the content sources except `vault/.obsidian/`.
  - `vault/Topics/`: midterm notes, one per `##` heading, numbered `00`–`16`.
  - `vault/Finals/`: finals notes (empty until finals sections are written).
  - `vault/Concepts/`: one note per concept (data in `scripts/concepts.mjs`).
    Exception to the verbatim rule: `scripts/owner-definitions.mjs` holds fuller
    definitions the owner wrote; they render as a sourced "Definition" card and
    never replace the word-for-word reviewer line.
  - `vault/index.md`: the coverage selector (empty body; the site renders it).
    `vault/Midterm.md` / `vault/Finals.md`: per-coverage contents pages.
  - `vault/assets/`: faceless room crops (landing stills + 3D whiteboard
    texture). Hand-maintained; the build never touches this folder.
  - Second Brain is per coverage (`vault/Second Brain.md`,
    `vault/Finals Second Brain.md`); concept notes stay shared.
- `scripts/topics.mjs`: registry shared by build and verify (source file +
  section + coverage per note). Add finals entries here, files as
  `Finals/<topic#> <title>.md`.
- `scripts/build-vault.mjs`: splits the sources, converts callouts, links the
  first mention of each concept. Concept definitions must be verbatim (found
  in either source). Concepts are global across coverages.
- `scripts/verify-vault.mjs`: word-level check of every note against its
  source section; fails on stale notes the registry no longer generates.

## Website (Quartz v4.5.2)

- `npm run dev` rebuilds the vault, verifies it, and serves http://localhost:8080.
  `npm run build` does the same into `public/`. `npm run check` type-checks.
- Site-specific code (keep changes here when possible):
  - `quartz.config.ts`, `quartz.layout.ts`
  - `quartz/components/pa102/`: reading toolbar (themes, A-/A+, focus),
    grouped topic tabs, prev/next, practice "Show all answers", coverage
    selector. `topics.ts` `coverageOf()` scopes tabs, explorer, and prev/next
    per coverage (midterm default; `Finals…` slugs are finals; index is
    neither and shows no tab bar, topic tree, right rail, or article title).
- `CoverageHome` (index only) is the cinema landing: three.js classroom
  (`scripts/coverage-home.inline.ts`: scene, countdown, tabs, gallery,
  reveals), Letterboxd-dark fixed palette, room stills. three.js comes from
  npm (`three`, `@types/three`); import OrbitControls from
  `three/examples/jsm/…` (see NOTES.md 2026-12-09). Landing changes run the
  taste-skill gate (`lint.mjs` + `inspect.mjs --allow off-centre`, 0 FAIL).
  - `quartz/styles/custom.scss`: sepia theme, `--pa-*` tokens, typography,
    callouts, tables, focus mode, reduced motion, print.
  - `quartz/plugins/transformers/dropTitleHeading.ts`: drops the vault's `# Title`
    line on the site (ArticleTitle already shows it).
- Patches inside Quartz itself (re-apply if Quartz is upgraded; search "PA 102 change"):
  - `quartz/components/scripts/explorer.inline.ts`: scroll only the sidebar list
    to the active topic (upstream also scrolled the page).
  - `quartz/plugins/transformers/ofm.ts` `calloutRegex`: titles may contain "]".
  - `quartz/components/scripts/graph.inline.ts`: nodes colored by type
    (`--pa-node-topic/concept/oct3`; `Finals/` counts as topic), ring on the
    current note, labels start visible when `opacityScale` > 1, and whole-site
    graphs (depth -1) leave out the home, both coverage homes, and both
    Second Brain pages (they link to everything). On the finals map it also
    drops `Topics/*` and unlinked concepts.
- Second Brain: `vault/Second Brain.md` is generated by `scripts/build-vault.mjs`
  (concepts A–Z, verbatim definitions, "Connects" links). The map above it is
  `quartz/components/pa102/SecondBrainGraph.tsx`, drawn by Quartz's graph script,
  so the Graph component must stay in the layout (it is only hidden there).
- `lightningcss-win32-x64-msvc` is an optional dependency because Quartz's lockfile
  lacks the Windows binary.
- `scripts/dev/shot.mjs` and `scripts/dev/inspect.mjs` drive headless Edge for
  screenshots and in-page checks while the dev server runs.

## After changing a content source, topics.mjs, or concepts.mjs

```
node scripts/build-vault.mjs
node scripts/verify-vault.mjs
```

Expected verify output: OCT 3 byte-for-byte OK (after undoing the formatting in
`scripts/oct3-format.mjs`), everything else OK except 3.3 (its two NEEDS VERIFICATION
tags merge into one banner) and Practice Questions (answers move under their
questions as "Show answer" callouts, so the "Answer key" heading and answer
numbers are gone). No STALE lines. Anything else is a regression.

Do not hand-edit files in `vault/Topics`, `vault/Finals`, or `vault/Concepts`;
they are overwritten on every build. Log any decision in `NOTES.md`.

## Callout types (Obsidian snippet + Quartz CSS share these names)

`warning` titled "Check" (amber, "Check:" notes; `check` is reserved as an alias of green `success`), `verify` (yellow NEEDS VERIFICATION banner),
`plain` (tinted "In plain words" card), `answer` (folded, practice answers).
