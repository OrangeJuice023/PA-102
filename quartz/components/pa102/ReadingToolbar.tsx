import { QuartzComponent, QuartzComponentConstructor } from "../types"
// @ts-ignore
import script from "./scripts/reading-prefs.inline"
import style from "./styles/toolbar.scss"

// Theme (light / sepia / dark), text size (A- / A+) and focus mode.
// Without JS this renders as an inline toolbar; the script upgrades it to a
// floating action button that opens a settings panel, so reading controls
// never take over the page header.
const ReadingToolbar: QuartzComponent = () => (
  <div class="reading-toolbar" role="toolbar" aria-label="Reading settings">
    <button type="button" class="toolbar-fab" aria-expanded="false" aria-controls="reading-settings" hidden>
      Display
    </button>
    <div class="toolbar-panel" id="reading-settings">
      <div class="toolbar-group theme-picker" role="group" aria-label="Color theme">
        <button type="button" data-theme-choice="light" aria-pressed="false">
          Light
        </button>
        <button type="button" data-theme-choice="sepia" aria-pressed="false">
          Sepia
        </button>
        <button type="button" data-theme-choice="dark" aria-pressed="false">
          Dark
        </button>
      </div>
      <div class="toolbar-group text-size" role="group" aria-label="Text size">
        <button type="button" data-size-step="-1" aria-label="Smaller text">
          A−
        </button>
        <span class="text-size-value" aria-live="polite">
          18px
        </span>
        <button type="button" data-size-step="1" aria-label="Larger text">
          A+
        </button>
      </div>
      <button type="button" class="focus-toggle" aria-pressed="false">
        Focus
      </button>
    </div>
  </div>
)

ReadingToolbar.beforeDOMLoaded = script
ReadingToolbar.css = style

export default (() => ReadingToolbar) satisfies QuartzComponentConstructor
