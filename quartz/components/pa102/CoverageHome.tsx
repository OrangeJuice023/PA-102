import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import { FullSlug, resolveRelative } from "../../util/path"
import {
  FINALS_SECOND_BRAIN_SLUG,
  FINALS_SLUG,
  MIDTERM_SLUG,
  SECOND_BRAIN_SLUG,
  coverageOf,
  topicPages,
} from "./topics"
// @ts-ignore
import script from "./scripts/coverage-home.inline"
import style from "./styles/coverage-home.scss"

// The PA 102 landing: a Letterboxd-style cinema page for the course. The
// class's own room plays as a real-time 3D feature inside letterbox bars,
// and the two exam coverages are its Now Showing / Coming Soon entries.
// Every number is computed from the built pages; the countdown fills in on
// the client with a static date fallback. Renders on the index only.
const CoverageHome: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  if (fileData.slug !== "index" || coverageOf(fileData) !== undefined) return null
  const here = fileData.slug as FullSlug
  const midtermTopics = topicPages(allFiles, "midterm").length
  const finalsTopics = topicPages(allFiles, "finals").length
  const concepts = allFiles.filter((file) => file.slug?.startsWith("Concepts/")).length
  const midtermHref = resolveRelative(here, MIDTERM_SLUG)
  const finalsHref = resolveRelative(here, FINALS_SLUG)

  return (
    <div class="coverage-home">
      <header class="film-hero">
        <div
          class="film-frame"
          data-classroom
          data-midterm-url={midtermHref}
          data-finals-url={finalsHref}
          role="img"
          aria-label="Interactive 3D reconstruction of the PA 102 classroom: smartboard, glass boards, teacher desk, and tablet-arm chairs. Use the coverage buttons below to navigate."
        >
          <div class="film-bar film-bar-top" aria-hidden="true"></div>
          <canvas aria-hidden="true"></canvas>
          <div class="film-bar film-bar-bottom" aria-hidden="true"></div>
          <p class="film-loading" aria-hidden="true">
            <span class="film-loading-pulse"></span>Preparing the room…
          </p>
          <div class="film-fallback">
            <p class="film-fallback-title">PA 102</p>
            <p>The interactive classroom needs WebGL and JavaScript.</p>
            <p>The coverage buttons below work without it.</p>
          </div>
          <p class="hotspot-tip" data-hotspot-tip hidden></p>
        </div>
        <h1 data-reveal style="--ri:0">
          PA 102
        </h1>
        <p class="standfirst" data-reveal style="--ri:1">
          The classroom reviewer for Philippine Administration Thought and Institutions. Midterm is
          ready; finals land December 12.
        </p>
        <p class="countdown" data-countdown data-reveal style="--ri:2">
          <strong data-countdown-days></strong>{" "}
          <span data-countdown-label>Finals · December 12, 2026</span>
        </p>
        <div class="hero-actions" data-reveal style="--ri:3">
          <a class="btn btn-primary" href={midtermHref}>
            Open midterm
          </a>
          <a class="btn btn-tone" href={finalsHref}>
            See finals
          </a>
        </div>
      </header>

      <section class="programme" aria-labelledby="programme-h">
        <div class="section-head" data-reveal style="--ri:0">
          <h2 id="programme-h">The programme</h2>
          <p class="section-count">2 coverages</p>
        </div>
        <ol class="diary">
          <li data-reveal style="--ri:1">
            <a class="diary-row" href={midtermHref}>
              <img src="assets/still-whiteboard.jpg" width="64" height="64" alt="" loading="lazy" />
              <span class="diary-body">
                <span class="diary-top">
                  <strong>Midterm</strong>
                  <span class="diary-status is-ready">Ready</span>
                </span>
                <span class="diary-desc">
                  Foundational Concepts through Topic 4.1, the OCT 3 raw notes, and practice
                  questions.
                </span>
                <span class="diary-note">
                  {midtermTopics} topics · {concepts} concepts
                </span>
              </span>
            </a>
          </li>
          <li data-reveal style="--ri:2">
            <a class="diary-row" href={finalsHref}>
              <img src="assets/still-chairs.jpg" width="64" height="64" alt="" loading="lazy" />
              <span class="diary-body">
                <span class="diary-top">
                  <strong>Finals</strong>
                  <span class="diary-status is-coming">December 12</span>
                </span>
                <span class="diary-desc">Topic 4.2 onwards, from the course materials.</span>
                <span class="diary-note">
                  {finalsTopics > 0 ? `${finalsTopics} topics so far` : "In preparation"}
                </span>
              </span>
            </a>
          </li>
        </ol>
      </section>

      <section class="showing" aria-labelledby="showing-h" data-tabs>
        <h2 id="showing-h" data-reveal style="--ri:0">
          Now showing
        </h2>
        <div class="showcase">
          <img
            class="showcase-photo"
            src="assets/still-smartboard.jpg"
            alt="Commonwealth Government diagram on the smartboard"
            loading="lazy"
            data-reveal
            style="--ri:1"
          />
          <div class="showcase-side" data-reveal style="--ri:2">
            <p class="show-tabs">
              <a href="#show-midterm" data-tab>
                Midterm
              </a>
              <a href="#show-finals" data-tab>
                Finals
              </a>
            </p>
            <div id="show-midterm">
              <p>
                The complete midterm reviewer: every topic, the concept map, and the practice bank.
              </p>
              <p class="show-cells">
                <a class="btn btn-primary" href={midtermHref}>
                  Open reviewer
                </a>
                <a class="btn btn-tone" href={resolveRelative(here, SECOND_BRAIN_SLUG)}>
                  Second Brain
                </a>
              </p>
            </div>
            <div id="show-finals">
              <p>
                Topic 4.2 onwards for the December 12 exam. Discussions are being prepared from the
                course materials.
              </p>
              <p class="show-cells">
                <a class="btn btn-tone" href={finalsHref}>
                  Open reviewer
                </a>
                <a class="btn btn-tone" href={resolveRelative(here, FINALS_SECOND_BRAIN_SLUG)}>
                  Second Brain
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <p class="motif-band" data-reveal style="--ri:0">
        Final exam · December 12, 2026 · NCPAG
      </p>

      <section class="collection" aria-labelledby="collection-h">
        <h2 id="collection-h" data-reveal style="--ri:0">
          The collection
        </h2>
        <div class="stat-tiles">
          <div class="tile tile-tall" data-reveal style="--ri:1">
            <p class="figure">{midtermTopics}</p>
            <p class="cap">topic notes</p>
          </div>
          <div class="tile tile-ink" data-reveal style="--ri:2">
            <p class="figure">{concepts}</p>
            <p class="cap">concept notes</p>
          </div>
          <div class="tile tile-mid" data-reveal style="--ri:3">
            <p class="figure">Dec 12</p>
            <p class="cap">finals exam</p>
          </div>
        </div>
      </section>

      <section class="stills-section" aria-labelledby="stills-h">
        <h2 id="stills-h" data-reveal style="--ri:0">
          Stills from the room
        </h2>
        <figure class="stills" data-gallery data-reveal style="--ri:1">
          <div class="stills-frame">
            <img
              data-frame
              src="assets/still-whiteboard.jpg"
              width="1400"
              height="1045"
              alt="Jones Law chart drawn on the glass board"
              loading="lazy"
            />
            <img
              data-frame
              src="assets/still-smartboard.jpg"
              width="1400"
              height="1116"
              alt="Commonwealth Government diagram on the smartboard"
              loading="lazy"
            />
            <img
              data-frame
              src="assets/still-ceiling.jpg"
              width="1600"
              height="407"
              alt="Projector and ceiling lights"
              loading="lazy"
            />
            <img
              data-frame
              src="assets/still-chairs.jpg"
              width="706"
              height="574"
              alt="Smartboard easel stand and tablet arm"
              loading="lazy"
            />
          </div>
          <figcaption>
            <span data-caption>Jones Law chart, glass board</span>
            <span data-caption>Commonwealth diagram, smartboard</span>
            <span data-caption>Projector and ceiling lights</span>
            <span data-caption>Easel stand and tablet arm</span>
          </figcaption>
        </figure>
        <p class="stills-hint">Tap the frame to advance.</p>
      </section>

      <footer class="close">
        <h2 class="sr-only">PA 102</h2>
        <p class="block-mark" aria-label="PA 102" data-reveal style="--ri:0">
          <span aria-hidden="true">P</span>
          <span aria-hidden="true">A</span>
          <span aria-hidden="true">1</span>
          <span aria-hidden="true">0</span>
          <span aria-hidden="true">2</span>
        </p>
        <ul class="close-links" data-reveal style="--ri:1">
          <li>
            <a href={midtermHref}>Midterm</a>
          </li>
          <li>
            <a href={finalsHref}>Finals</a>
          </li>
          <li>
            <a href={resolveRelative(here, SECOND_BRAIN_SLUG)}>Midterm Second Brain</a>
          </li>
          <li>
            <a href={resolveRelative(here, FINALS_SECOND_BRAIN_SLUG)}>Finals Second Brain</a>
          </li>
        </ul>
        <p class="close-line" data-reveal style="--ri:2">
          PA 102 reviewer · Final exam December 12, 2026
        </p>
      </footer>
    </div>
  )
}

CoverageHome.afterDOMLoaded = script
CoverageHome.css = style

export default (() => CoverageHome) satisfies QuartzComponentConstructor
