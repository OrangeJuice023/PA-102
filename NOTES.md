# Project notes and diary

Running log for the owner and any AI agent working on this repo. Newest entry
on top. Add a line whenever you change something by hand or decide something.

## Status

- [x] Step 10 (2026-12-09): brains segregated (concept notes split "Where it
  appears" by coverage); finals study aids shipped (23 "In plain words"
  glosses + Key-terms section per topic, all grounded in adopted text).
  UI batch shipped earlier: floating Display panel, wide landing, sticky
  tabs, centered focus (taste gate re-passed, 0 FAIL).
- [x] Step 9 (2026-12-09): Chapter 5 shipped — Topics 5.1 (friction/ADR, from
  Second Year PDF pp. 53–59), 5.2 (street-level/citizenship, pp. 60–63), 5.3
  (Nancarrow thesis + video pointers, thinly sourced, Check-flagged); 4.x gap
  fills (Ayer, Ifurung, Cariño digests; PCTC from official EO texts — all
  Check-flagged web research, not lecture notes). Practice bank is 50 items.
  "OSS" appears in NONE of the 4 sources searched (88pp + 75pp PDFs, 71pp
  Galindez, nov7 docx) — asked owner; suspected OSG typo.
- [x] Step 8 (2026-12-09): finals content shipped — Topics 4.2–4.7 adopted
  from the reviewed PR #1 draft (owner-reviewed 4.2–4.5 wording kept),
  scrubbed, cross-links rewritten to Finals/ paths; new 36-item practice
  bank (10 T/F, 15 agency ID, 1 matching set, 5 scenarios, 5 coverage
  checks) written from the adopted text with answer key. Finals home,
  tabs, practice toggle, and Second Brain (13 concepts) all live.
- [x] Step 7 (2026-12-09): production serves via Vercel
  (https://finalpa102.vercel.app/), NOT Cloudflare — all topic/coverage URLs
  404'd because extensionless Quartz links need `cleanUrls`. Fix: `vercel.json`
  (`cleanUrls: true` + build/output pins). Verified live: Midterm, Finals,
  all topics, both Second Brains return 200. wrangler.jsonc left untouched.
- [x] Step 6 (2026-12-09): Letterboxd-style landing with a real-time 3D
      classroom (three.js, built from the room dossier; smartboard shows a live
      PA 102 screen, right glass board carries the photographed Jones chart).
      Coverage diary, Midterm/Finals showcase tabs, stat tiles, room stills,
      finals countdown. Taste-skill gate: lint clean, inspect 0 FAIL (off-centre
      allowed: Quartz sidebar chrome). Critique rounds: 8.1, no open problems.
- [x] Step 6 (2026-12-09): finals Second Brain (`Finals Second Brain.md` +
      scoped map: finals notes and their concepts only). Empty-state copy until
      finals notes exist; midterm map output unchanged.
- [x] Step 5 (2026-12-08): two-coverage foundation. Home is a Midterm/Finals
      selector; `content/finals-reviewer.md` (empty source) + `vault/Finals/` hold
      the future finals reviewer; midterm notes keep their URLs and behavior.
      Finals home is an honest coming-soon page until its notes exist.
- [x] Step 5 (2026-12-08): reviewer scrubbed of personal names (78 reviewer
      substitutions + 3 concept source-labels + 1 script comment). Rule going
      forward: no student/owner/lecturer names anywhere in site content; scholar
      citations (Weber, Morales, Agabin) and public/historical figures stay.
- [x] Step 1: vault built and approved (17 topic notes, 26 concept notes).
- [x] Step 2: Quartz v4 + Reviewer tab, approved 2026-10-06.
      The Second Brain tab link 404s until step 3.
- [x] Cloudflare Workers config (`wrangler.jsonc`, static assets from `public/`).
      Worker name is `pa-102` to match the Worker in Cloudflare (builds fail on a
      name mismatch).
      Deploy command `npx wrangler deploy`; wrangler.jsonc `build.command` runs
      `npm run build` first, so the dashboard build command can stay empty.
      (2026-10-06: first Cloudflare deploy failed because no build ran and
      public/ did not exist.)
- [x] Step 3: Second Brain tab built 2026-10-06 (map, concept list with
      definitions, topics each concept connects). Awaiting owner's review.
- [x] GitHub: `OrangeJuice023/PA-102-reviewer` is PUBLIC by the owner's choice
      (2026-10-06; earlier specs said private, the owner reversed that). The
      remote URL pins the OrangeJuice023 account; its login lives in Windows Git
      Credential Manager. The `gh` CLI is still logged in as `gervi-kodeacross`
      (work account): do not use `gh` for this repo without checking the account.

## Open items

- PR #1 (`add-topics-4-2-to-4-7`, unmerged, awaiting owner review) overlaps the
  new finals track: its `content/reviewer-4-2-to-4-7.md` (Topics 4.2–4.7) is
  the candidate seed for `content/finals-reviewer.md`. Do NOT merge it blindly:
  its tab groups predate the coverage split, and its text still carries the
  pre-scrub names. Merge strategy after owner review: adopt its sections into
  `content/finals-reviewer.md`, register them in `scripts/topics.mjs` as
  `Finals/<topic#> <title>.md`, scrub names, rebuild, verify.
- Finals content is unwritten: `content/finals-reviewer.md` holds only its
  preamble. Intake is ready (2026-12-08 agent inventory): the 88-page Second
  Year PDF mixes student case digests (pp. 2–31) with instructor lecture notes
  (pp. 32–88, non-chronological); strong on 4.2-legislative, independent
  bodies, fiscal, GOCCs (RA 10149 + 2 cases), ADR; stubs for military, local,
  crises; Art VIII text missing. All 7 board photos are midterm-era (no
  finals boards). Gaps/ambiguities logged in the session's intake report.
- Classroom 3D (Phase 4) has its reference dossier (2026-12-08): 2 wide shots
  - 7 board photos inventoried (Huawei smartboard on easel stand, 2 glass
    boards, teacher desk + credenza, tablet-arm chairs, door with slit window,
    rear window bank + ACs seen only in reflection). Blind spots: rear wall
    direct view, side walls, exact dimensions.
- Reference files are not in `references/` yet (4 old PDFs + LTD-Midterms-Message.docx).

## Decisions

- 2026-12-09: Finals source = PR #1's `reviewer-4-2-to-4-7.md` text adopted
  into `content/finals-reviewer.md` (7 sections: 4.2–4.7 + practice), NOT a
  branch merge: PR #1's tab groups predate the coverage split and its text
  carried pre-scrub names. Adoption rewrote branch-internal links
  (`[[14x …]]` → `[[Finals/…]]`), normalized 2 bare Check notes to callouts,
  applied the 2026-12-08 scrub rules (12 substitutions), and dropped the
  drafter's reference-filename comment (provenance: Nov 7 docx wins; Second
  Year + Galindez (2) PDFs cross-check; all gitignored locals). PR #1 can be
  closed on GitHub (owner action; gh CLI here is the work account).
- 2026-12-09: Finals practice is authored (not quoted): 36 items in the
  legacy Questions/Answer-key shape, each grounded in the adopted 4.2–4.7
  text with section cites in answers, plus an explicit not-the-real-exam
  disclaimer. Coverage inventory lists both coverages factually; excluded
  topics are NEVER asserted — Section D prep stays an inventory + placement
  self-checks until official coverage is complete.
- 2026-12-09: No new concepts for finals yet: the shared 27-concept registry
  gained finals appearances (13 concepts), so both Second Brains differ
  honestly. Agency-as-concept entries and ADR/SLB lecture material
  (Second Year PDF pp. 53–63) are scoped follow-ups, not shipped.
- 2026-12-09: Landing art direction (taste skill, one-motif, seed 1863437241):
  the cinema frame / letterbox bars are the motif; palette taken from the
  Letterboxd brief instead of the dealt one (dark #14181c ground, green
  now-showing, amber coming-soon — a real subject pair: two coverages).
  Sections: film hero, programme diary, showcase tabs, exam band, stat tiles,
  stills crossfade, block-mark close. All imagery is the room's own faceless
  crops in `vault/assets/` (also the 3D whiteboard texture). Live thing: the
  finals countdown. Recorded deviations: showcase h3s removed (inspector
  eyebrow rule); phone stat tiles are strips, not stepped; gallery frame is
  landscape 16:10 (stills are landscape); 4 stills, not 5–7 (only 4 honest
  faceless crops exist).
- 2026-12-09: three@0.187 (+@types/three) bundled by Quartz esbuild, index
  page only (~1.3MB postscript.js). `three/addons/…` needs moduleResolution
  bundler, which breaks 4 Quartz imports, so OrbitControls comes from
  `three/examples/jsm/…` (still shipped; revisit if three drops it).
  tsconfig stays `"moduleResolution": "node"`.
- 2026-12-09: 3D room is primitives-only from the OBSERVED dossier (no
  invented architecture); hotspots reuse real meshes (smartboard → Midterm,
  chart board → Finals) with the HUD buttons as the accessible path.
  Reduced-motion renders statically; no-WebGL/no-JS falls back to a static
  panel with working links. A raycast bug (missing setFromCamera) was caught
  by the hotspot click test, not by reading.
- 2026-12-09: Second Brain is now per coverage (list + map); concept NOTES
  stay shared. Midterm page output unchanged except its new frontmatter.
  Graph script drops Topics/\* and unlinked concepts on the finals map.
- 2026-12-09: Landing hides the right rail, ArticleTitle, and ContentMeta
  (it has its own h1/nav); reviewer pages keep all chrome.
- 2026-12-08: Coverage split. `coverageOf()` (slug-based) scopes tabs,
  explorer, and prev/next per coverage. Midterm keeps `vault/Topics/` and all
  URLs; finals live in `vault/Finals/`. `vault/index.md` is the selector (no
  tab bar, no topic tree, no reading time); `vault/Midterm.md` carries the old
  home's contents; `vault/Finals.md` is coming-soon until notes exist.
  Concepts stay GLOBAL (one Second Brain; "Where it appears" spans both
  coverages) to support cross-coverage study. Midterm/Finals homes are
  excluded from whole-site graph hubs like the old index was. Side effect:
  every midterm topic now lists "PA 102 Midterm Reviewer" in Backlinks (the
  old index never appeared there).
- 2026-12-08: Finals note filenames will be `Finals/<topic#> <title>.md`
  (e.g. `Finals/4.2 Legislative and Judicial Bureaucracies.md`); links are
  folder-qualified (`[[Finals/…]]`) so a future finals practice bank can reuse
  the "Practice Questions" filename without ambiguity.
- 2026-12-08: Name scrub. "Galindez('s)" → "a classmate('s)"; "Sir('s)" →
  "the lecture('s)"/"Lecture …"/"the lecturer('s)"; byline handle dropped;
  "LTD" initials dropped. Kept: SIR (Jocano academic acronym), scholar
  citations, public/historical figures, and "SWX" (section code, confirmed by
  the Second Year PDF header — not a personal name). OCT 3 section had zero
  hits, untouched. New site content must keep this rule.
- 2026-12-08: `references/` (gitignored) now holds `midterms/` (empty, for the
  4 old PDFs + docx) and `finals/{raw-pdfs,raw-documents,images,processed-notes}/`
  with the Second Year PDF, 7 lecture-board photos, and 2 classroom photos.
- 2026-10-06: Owner supplied fuller definitions for 13 concepts (from Galindez's
  notes, the SWX class notes, the 2–3.7 notes, Sir's Oct 3 guide and the
  reviewer). They live in `scripts/owner-definitions.mjs` and show as a
  "Definition" card with the source, ABOVE the word-for-word reviewer line,
  which is kept. The Second Brain list shows the owner's version. Note: the SWX
  class notes are the 177-page set the reviewer had deliberately left out.
- 2026-10-06: Centralization and Decentralization split into two concept notes
  (owner gave separate definitions). Centralization's reviewer line is the
  "Logic of extraction ... one nation → one central state" bullet from 3.6.

- 2026-10-06: Second Brain lists each concept once with its definition and its
  "Connects" topics (spec items 2 and 3 merged per concept). Home and Second
  Brain pages are left out of the whole-site map so they don't become hubs.
- 2026-10-06: Graph nodes are colored by type everywhere (sidebar graph too);
  the current note is marked with a ring instead of a color. Tag nodes are off.
- 2026-10-06: "Created with Quartz" footer removed (owner request).

- 2026-10-06: "Check:" notes use the `warning` callout titled "Check" (`check` is
  an Obsidian/Quartz alias of green `success`).
- 2026-10-06: Font is Atkinson Hyperlegible Next (Google Fonts, cached locally at
  build). Its slashed zero is intentional (0 vs O).
- 2026-10-06: Focus mode hides both sidebars and the tab bar; the reading toolbar
  stays so it can be turned off (Escape also works). Saved like theme and size.
- 2026-10-06: Single-page tab groups (Topic 4, Oct 3, Practice) link straight to
  their page instead of opening a one-item sub-tab row.
- 2026-10-06: Reviewer sidebar lists only Topics; concept notes live under the
  Second Brain tab.
- 2026-10-06: No analytics, RSS, sitemap or social preview images (local use only).

- 2026-10-06: Owner approved step 1 samples, the 3.3 banner merge, and answers
  under each question.
- 2026-10-06: Owner's named concept list is always included, even where a
  concept appears in only one topic (Diskarte, Pakikisama, Hiya, Pagdamay,
  Philippine Constabulary, Police Power, Due Process, Mestizo Legal System,
  Federalism).
- 2026-10-06: Added Martial Law, Judicial Review, Filipino First Policy,
  Informal Institutions, Patronage, Unincorporated Territory, Emergency Powers.
  Emergency Powers takes its definition from OCT 3 (Sir's wording).
- 2026-10-06: "Centralization vs Decentralization" renamed "Decentralization";
  second line "Model: one nation → one central state ..." added as context.
  Mentions of "centralized/centralization" still link to it.
- 2026-10-06: OCT 3 restores Sir's PDF formatting (bold run-in labels, italic
  "ad interim"); no word changes. List lives in `scripts/oct3-format.mjs`.
- 2026-10-06: OCT 3 gets no wikilinks. Concepts mentioned there list it under
  "Where it appears" (link from the concept side only).
- 2026-10-06: Patronage is not linked in 3.2 (royal patronage of the alcalde
  mayor, a different sense). Autonomy is not linked in 3.3 ("Filipino autonomy"
  there means self-rule under the US).
- 2026-10-06: Headings promoted one level per note (`##` becomes the note's H1).
- 2026-10-06: First mention of a concept is linked per note, not once per site.
  Headings and callout titles are never linked. How to Use gets no links.
- 2026-10-06: Constitutional Supremacy links "supreme law" in 2.1–2.2, because the
  exact phrase appears there only in a heading.
- 2026-10-06: Topics 3.3–4.1: the heading tag `[NEEDS VERIFICATION]` becomes a
  yellow banner at the top. In 3.3 the source paragraph that starts with the
  same tag becomes the banner body, so 3.3 shows the tag once instead of twice.
- 2026-10-06: Practice Questions: each answer sits under its question in a
  folded "Show answer" callout. The "Answer key" heading is dropped.
- 2026-10-06: The "Not in the notes, please verify:" blockquote in 2.1–2.2 stays
  a plain blockquote (it is not a "Check:" note).

## Changelog

- 2026-10-06: Concepts 19 → 26, Decentralization rename, OCT 3 formatting.
- 2026-10-06: Repo set up at `D:\PA 102`. Source copied byte-identical from
  `PA 102 Midterm Reviewer.md`. Vault build + verify scripts added.
